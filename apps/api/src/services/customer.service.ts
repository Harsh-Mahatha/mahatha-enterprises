import type { CreateCustomerInput, ListCustomersQuery, UpdateCustomerInput } from "@mahatha/validation";
import type { AuthUser } from "@mahatha/types";
import { prisma } from "../config/prisma";
import { AppError } from "../middleware/error-handler";
import * as customerRepository from "../repositories/customer.repository";
import * as ledgerRepository from "../repositories/ledger.repository";
import { diffFields, recordAudit } from "./audit.service";

export async function listCustomers(query: ListCustomersQuery) {
  const skip = (query.page - 1) * query.pageSize;
  const [items, totalItems] = await customerRepository.findCustomers({
    search: query.search,
    skip,
    take: query.pageSize,
  });

  return {
    items,
    meta: {
      page: query.page,
      pageSize: query.pageSize,
      totalItems,
      totalPages: Math.max(1, Math.ceil(totalItems / query.pageSize)),
    },
  };
}

export async function getCustomer(id: string) {
  const customer = await customerRepository.findCustomerById(id);
  if (!customer) {
    throw new AppError("Customer not found.", 404, "NOT_FOUND");
  }
  return customer;
}

export async function createCustomer(input: CreateCustomerInput, actor: AuthUser) {
  return prisma.$transaction(async (tx) => {
    const customer = await customerRepository.createCustomer(
      {
        name: input.name,
        phone: input.phone ?? null,
        email: input.email ?? null,
        address: input.address ?? null,
        openingBalance: input.openingBalance,
      },
      tx,
    );

    if (input.openingBalance !== 0) {
      await ledgerRepository.createLedgerEntry(
        {
          customerId: customer.id,
          type: "OPENING_BALANCE",
          amount: input.openingBalance,
          balanceAfter: input.openingBalance,
          date: customer.createdAt,
        },
        tx,
      );
    }

    await recordAudit(
      actor,
      {
        action: "customer.create",
        entityType: "Customer",
        entityId: customer.id,
        summary: `Added customer ${customer.name}`,
        changes: input.openingBalance !== 0 ? { openingBalance: { from: 0, to: input.openingBalance } } : undefined,
      },
      tx,
    );
    return customer;
  });
}

export async function updateCustomer(id: string, input: UpdateCustomerInput, actor: AuthUser) {
  const before = await getCustomer(id);
  return prisma.$transaction(async (tx) => {
    const customer = await customerRepository.updateCustomer(
      id,
      {
        name: input.name,
        phone: input.phone ?? null,
        email: input.email ?? null,
        address: input.address ?? null,
      },
      tx,
    );
    const changes = diffFields(before, customer, ["name", "phone", "email", "address"]);
    await recordAudit(
      actor,
      { action: "customer.update", entityType: "Customer", entityId: id, summary: `Edited customer ${before.name}`, changes },
      tx,
    );
    return customer;
  });
}

export async function setCustomerActive(id: string, active: boolean, actor: AuthUser) {
  const before = await getCustomer(id);
  return prisma.$transaction(async (tx) => {
    const customer = await customerRepository.setCustomerActive(id, active, tx);
    await recordAudit(
      actor,
      {
        action: "customer.status",
        entityType: "Customer",
        entityId: id,
        summary: `${active ? "Activated" : "Deactivated"} customer ${before.name}`,
      },
      tx,
    );
    return customer;
  });
}
