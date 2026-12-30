import type { ZodType } from "zod";
import type { AuthUser, ImportResult, ImportRowMessage } from "@mahatha/types";
import {
  createCustomerSchema,
  createProductSchema,
  type CreateCustomerInput,
  type CreateProductInput,
  type ImportRowsInput,
} from "@mahatha/validation";
import { prisma } from "../config/prisma";
import * as auditRepository from "../repositories/audit.repository";
import * as customerRepository from "../repositories/customer.repository";
import * as ledgerRepository from "../repositories/ledger.repository";
import * as productRepository from "../repositories/product.repository";
import * as unitRepository from "../repositories/unit.repository";

type Parsed<T> = { row: number; data: T };

function parseRows<T>(
  rows: ImportRowsInput["rows"],
  schema: ZodType<T>,
  labels: Record<string, string>,
  required: string[],
) {
  const parsed: Parsed<T>[] = [];
  const errors: ImportRowMessage[] = [];

  for (const { row, values } of rows) {
    // Checked first: the number fields would otherwise read a blank as 0.
    const missing = required.filter((field) => !values[field]?.trim());
    if (missing.length > 0) {
      errors.push({ row, message: `${missing.map((field) => labels[field]).join(", ")} required.` });
      continue;
    }

    const result = schema.safeParse(values);
    if (result.success) {
      parsed.push({ row, data: result.data });
    } else {
      const message = result.error.issues
        .map((issue) => `${labels[String(issue.path[0])] ?? issue.path[0]}: ${issue.message}`)
        .join("; ");
      errors.push({ row, message });
    }
  }

  return { parsed, errors };
}

/** Drops rows that match an existing record or an earlier row in the file. */
function skipDuplicates<T>(rows: Parsed<T>[], existingKeys: string[], keyOf: (data: T) => string) {
  const seen = new Set(existingKeys);
  const fresh: Parsed<T>[] = [];
  const skipped: ImportRowMessage[] = [];

  for (const item of rows) {
    const key = keyOf(item.data);
    if (seen.has(key)) {
      skipped.push({ row: item.row, message: "Already exists." });
    } else {
      seen.add(key);
      fresh.push(item);
    }
  }

  return { fresh, skipped };
}

const customerKey = (customer: { name: string; phone?: string | null }) =>
  JSON.stringify([customer.name.trim().toLowerCase(), customer.phone?.trim() ?? ""]);

export async function importCustomers({ rows }: ImportRowsInput, actor: AuthUser): Promise<ImportResult> {
  const { parsed, errors } = parseRows<CreateCustomerInput>(
    rows,
    createCustomerSchema,
    { name: "Name", phone: "Phone", email: "Email", address: "Address", openingBalance: "Opening balance" },
    ["name"],
  );
  if (errors.length > 0) return { created: 0, skipped: [], errors };

  return prisma.$transaction(
    async (tx) => {
      const existing = await customerRepository.findAllCustomers(tx);
      const { fresh, skipped } = skipDuplicates(parsed, existing.map(customerKey), customerKey);
      if (fresh.length === 0) return { created: 0, skipped, errors };

      // Written in batches: a query per row would outlast the transaction.
      const customers = await customerRepository.createCustomers(
        fresh.map(({ data }) => ({
          name: data.name,
          phone: data.phone ?? null,
          email: data.email ?? null,
          address: data.address ?? null,
          openingBalance: data.openingBalance,
        })),
        tx,
      );

      await ledgerRepository.createLedgerEntries(
        customers
          .filter((customer) => Number(customer.openingBalance) !== 0)
          .map((customer) => ({
            customerId: customer.id,
            type: "OPENING_BALANCE" as const,
            amount: customer.openingBalance,
            balanceAfter: customer.openingBalance,
            date: customer.createdAt,
          })),
        tx,
      );

      await auditRepository.createAuditLogs(
        customers.map((customer) => ({
          userId: actor.id,
          userName: actor.name,
          action: "customer.import",
          entityType: "Customer",
          entityId: customer.id,
          summary: `Imported customer ${customer.name}`,
        })),
        tx,
      );

      return { created: customers.length, skipped, errors };
    },
    { maxWait: 10000, timeout: 30000 },
  );
}

const productKey = (product: { name: string }) => product.name.trim().toLowerCase();

export async function importProducts({ rows }: ImportRowsInput, actor: AuthUser): Promise<ImportResult> {
  const { parsed, errors } = parseRows<CreateProductInput>(
    rows,
    createProductSchema,
    { name: "Name", unit: "Unit", mrp: "MRP", sellingPrice: "Selling price", minStockLevel: "Min stock level" },
    ["name", "unit", "mrp", "sellingPrice"],
  );

  // Units must already exist, as when adding one product; keep their spelling.
  const units = new Map((await unitRepository.findUnits()).map((unit) => [unit.name.toLowerCase(), unit.name]));
  for (const { row, data } of parsed) {
    const unit = units.get(data.unit.toLowerCase());
    if (unit) {
      data.unit = unit;
    } else {
      errors.push({ row, message: `Unknown unit "${data.unit}". Add it to the unit list first.` });
    }
  }
  if (errors.length > 0) return { created: 0, skipped: [], errors: errors.sort((a, b) => a.row - b.row) };

  return prisma.$transaction(
    async (tx) => {
      const existing = await productRepository.findProductNames(tx);
      const { fresh, skipped } = skipDuplicates(parsed, existing.map(productKey), productKey);
      if (fresh.length === 0) return { created: 0, skipped, errors };

      // Reserves the whole block of SKU numbers at once.
      const counter = await tx.skuCounter.upsert({
        where: { id: "singleton" },
        create: { id: "singleton", value: fresh.length },
        update: { value: { increment: fresh.length } },
      });
      const firstSku = counter.value - fresh.length + 1;

      const products = await productRepository.createProducts(
        fresh.map(({ data }, index) => ({
          name: data.name,
          sku: `SKU-${String(firstSku + index).padStart(6, "0")}`,
          unit: data.unit,
          mrp: data.mrp,
          sellingPrice: data.sellingPrice,
          minStockLevel: data.minStockLevel,
        })),
        tx,
      );

      await auditRepository.createAuditLogs(
        products.map((product) => ({
          userId: actor.id,
          userName: actor.name,
          action: "product.import",
          entityType: "Product",
          entityId: product.id,
          summary: `Imported product ${product.name}`,
        })),
        tx,
      );

      return { created: products.length, skipped, errors };
    },
    { maxWait: 10000, timeout: 30000 },
  );
}
