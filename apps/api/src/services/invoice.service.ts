import type { CreateInvoiceInput, ListInvoicesQuery, UpdateInvoiceInput } from "@mahatha/validation";
import { calculateInvoice, validateInvoiceCalculation } from "@mahatha/calculations";
import type { AuthUser } from "@mahatha/types";
import { prisma } from "../config/prisma";
import { AppError } from "../middleware/error-handler";
import * as companySettingsService from "./company-settings.service";
import * as customerRepository from "../repositories/customer.repository";
import * as invoiceRepository from "../repositories/invoice.repository";
import * as ledgerRepository from "../repositories/ledger.repository";
import * as paymentRepository from "../repositories/payment.repository";
import * as productRepository from "../repositories/product.repository";
import * as stockMovementRepository from "../repositories/stock-movement.repository";
import { diffFields, recordAudit } from "./audit.service";

export async function listInvoices(query: ListInvoicesQuery) {
  const skip = (query.page - 1) * query.pageSize;
  const [items, totalItems] = await invoiceRepository.findInvoices({
    search: query.search,
    customerId: query.customerId,
    status: query.status,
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

export async function getInvoice(id: string) {
  const invoice = await invoiceRepository.findInvoiceById(id);
  if (!invoice) {
    throw new AppError("Invoice not found.", 404, "NOT_FOUND");
  }
  return invoice;
}

function computeInvoiceStatus(total: number, amountPaid: number): "PAID" | "PARTIAL" | "UNPAID" {
  if (amountPaid <= 0) return "UNPAID";
  if (amountPaid >= total) return "PAID";
  return "PARTIAL";
}

export async function createInvoice(input: CreateInvoiceInput, actor: AuthUser) {
  // Recalculate server-side — the client's numbers are never trusted for persistence.
  const calculation = calculateInvoice({
    items: input.items,
    discounts: input.discounts,
    paymentReceived: input.paymentReceived,
  });

  const issues = validateInvoiceCalculation(calculation);
  if (issues.length > 0) {
    throw new AppError(issues[0].message, 400, "INVALID_INVOICE_CALCULATION");
  }

  const companySettings = await companySettingsService.getCompanySettings();

  const invoiceId = await prisma.$transaction(async (tx) => {
    const customer = await customerRepository.findCustomerById(input.customerId, tx);
    if (!customer) {
      throw new AppError("Customer not found.", 404, "NOT_FOUND");
    }
    if (!customer.active) {
      throw new AppError("Cannot bill an inactive customer.", 400, "CUSTOMER_INACTIVE");
    }

    // Verify every line has sufficient stock before writing anything. Fetched
    // in one round trip rather than one-per-item — this transaction already
    // makes many sequential queries against a remote database, and every
    // extra round trip adds to how long it holds locks on the product rows
    // (and how likely it is to blow past the interactive transaction timeout).
    const productList = await productRepository.findProductsByIds(
      input.items.map((item) => item.productId),
      tx,
    );
    const products = new Map(productList.map((product) => [product.id, product]));
    for (const item of input.items) {
      const product = products.get(item.productId);
      if (!product) {
        throw new AppError("One of the selected products could not be found.", 404, "NOT_FOUND");
      }
      if (!product.active) {
        throw new AppError(`${product.name} is inactive and cannot be sold.`, 400, "PRODUCT_INACTIVE");
      }
      if (Number(product.currentStock) < item.quantity) {
        throw new AppError(`Insufficient stock for ${product.name}.`, 400, "INSUFFICIENT_STOCK");
      }
    }

    // Sequential, race-free invoice numbering (INV-000001, ...).
    const counter = await tx.invoiceCounter.upsert({
      where: { id: "singleton" },
      create: { id: "singleton", value: 1 },
      update: { value: { increment: 1 } },
    });
    const invoiceNumber = `${companySettings.invoicePrefix}${String(counter.value).padStart(6, "0")}`;

    const total = Number(calculation.total);
    const status = computeInvoiceStatus(total, input.paymentReceived);

    const invoice = await invoiceRepository.createInvoice(
      {
        invoiceNumber,
        customerId: input.customerId,
        date: input.date,
        subtotal: Number(calculation.subtotal),
        discountTotal: Number(calculation.discountTotal),
        total,
        amountPaid: input.paymentReceived,
        status,
        notes: input.notes,
        createdById: actor.id,
      },
      tx,
    );

    for (let index = 0; index < input.items.length; index += 1) {
      const item = input.items[index];
      const product = products.get(item.productId)!;

      await invoiceRepository.createInvoiceItem(
        {
          invoiceId: invoice.id,
          productId: item.productId,
          quantity: item.quantity,
          mrp: Number(product.mrp),
          unitPrice: item.unitPrice,
          lineTotal: Number(calculation.lineTotals[index]),
        },
        tx,
      );

      const stockBalanceAfter = Number(product.currentStock) - item.quantity;
      await stockMovementRepository.createStockMovement(
        {
          productId: item.productId,
          type: "SALE",
          quantity: -item.quantity,
          balanceAfter: stockBalanceAfter,
          invoiceId: invoice.id,
          date: input.date,
          createdById: actor.id,
        },
        tx,
      );
      await productRepository.adjustCurrentStock(item.productId, -item.quantity, tx);
    }

    for (const discount of input.discounts) {
      await invoiceRepository.createInvoiceDiscount(
        { invoiceId: invoice.id, description: discount.description, amount: discount.amount },
        tx,
      );
    }

    let paymentId: string | undefined;
    if (input.paymentReceived > 0) {
      const payment = await paymentRepository.createPayment(
        {
          customerId: input.customerId,
          invoiceId: invoice.id,
          amount: input.paymentReceived,
          mode: input.paymentMode!,
          date: input.date,
          createdById: actor.id,
        },
        tx,
      );
      paymentId = payment.id;
    }

    const lastEntry = await ledgerRepository.findLatestLedgerEntry(input.customerId, tx);
    let runningBalance = lastEntry ? Number(lastEntry.balanceAfter) : 0;

    runningBalance += total;
    await ledgerRepository.createLedgerEntry(
      {
        customerId: input.customerId,
        type: "INVOICE",
        amount: total,
        balanceAfter: runningBalance,
        invoiceId: invoice.id,
        date: input.date,
      },
      tx,
    );

    if (paymentId) {
      runningBalance -= input.paymentReceived;
      await ledgerRepository.createLedgerEntry(
        {
          customerId: input.customerId,
          type: "PAYMENT",
          amount: -input.paymentReceived,
          balanceAfter: runningBalance,
          invoiceId: invoice.id,
          paymentId,
          date: input.date,
        },
        tx,
      );
    }

    await recordAudit(
      actor,
      {
        action: "invoice.create",
        entityType: "Invoice",
        entityId: invoice.id,
        summary: `Created invoice ${invoiceNumber} for ${customer.name} (₹${total.toFixed(2)})`,
      },
      tx,
    );

    return invoice.id;
  }, {
    // The default 5s interactive-transaction timeout is tight for this
    // transaction: it's a remote (cross-region) database and this does one
    // round trip per invoice item plus customer/counter/payment/ledger
    // lookups, so it can run long even without contention — and any lock
    // wait on a product row (e.g. a concurrent stock entry) adds on top.
    maxWait: 10000,
    timeout: 15000,
  });

  return invoiceRepository.findInvoiceById(invoiceId);
}

export async function updateInvoice(id: string, input: UpdateInvoiceInput, actor: AuthUser) {
  const existing = await invoiceRepository.findInvoiceById(id);
  if (!existing) {
    throw new AppError("Invoice not found.", 404, "NOT_FOUND");
  }

  // Payments aren't edited here, so they're held fixed and re-validated
  // against the new total the same way createInvoice validates them against
  // the original one.
  const amountPaid = Number(existing.amountPaid);

  const calculation = calculateInvoice({
    items: input.items,
    discounts: input.discounts,
    paymentReceived: amountPaid,
  });

  const issues = validateInvoiceCalculation(calculation);
  if (issues.length > 0) {
    throw new AppError(issues[0].message, 400, "INVALID_INVOICE_CALCULATION");
  }

  await prisma.$transaction(
    async (tx) => {
      const productList = await productRepository.findProductsByIds(
        input.items.map((item) => item.productId),
        tx,
      );
      const products = new Map(productList.map((product) => [product.id, product]));
      for (const item of input.items) {
        const product = products.get(item.productId);
        if (!product) {
          throw new AppError("One of the selected products could not be found.", 404, "NOT_FOUND");
        }
        if (!product.active) {
          throw new AppError(`${product.name} is inactive and cannot be sold.`, 400, "PRODUCT_INACTIVE");
        }
      }

      // Only the net change per product needs to move — stock and its audit
      // trail (StockMovement) are adjusted by the delta between the old and
      // new quantities rather than reversing and reapplying in full.
      const oldQtyByProduct = new Map<string, number>();
      for (const item of existing.items ?? []) {
        oldQtyByProduct.set(item.productId, (oldQtyByProduct.get(item.productId) ?? 0) + Number(item.quantity));
      }
      const newQtyByProduct = new Map<string, number>();
      for (const item of input.items) {
        newQtyByProduct.set(item.productId, (newQtyByProduct.get(item.productId) ?? 0) + item.quantity);
      }
      const affectedProductIds = new Set([...oldQtyByProduct.keys(), ...newQtyByProduct.keys()]);

      for (const productId of affectedProductIds) {
        const delta = (newQtyByProduct.get(productId) ?? 0) - (oldQtyByProduct.get(productId) ?? 0);
        if (delta === 0) continue;

        const product = products.get(productId) ?? (await productRepository.findProductById(productId, tx));
        if (!product) {
          throw new AppError("One of the previously invoiced products could not be found.", 404, "NOT_FOUND");
        }
        if (delta > 0 && Number(product.currentStock) < delta) {
          throw new AppError(`Insufficient stock for ${product.name}.`, 400, "INSUFFICIENT_STOCK");
        }

        const updatedProduct = await productRepository.adjustCurrentStock(productId, -delta, tx);
        await stockMovementRepository.createStockMovement(
          {
            productId,
            type: "ADJUSTMENT",
            quantity: -delta,
            balanceAfter: Number(updatedProduct.currentStock),
            invoiceId: id,
            reason: "Invoice edited",
            date: input.date,
            createdById: actor.id,
          },
          tx,
        );
      }

      // Lines are recreated on edit, but a product that was already on the
      // invoice keeps the MRP it was sold with; only newly added products pick
      // up the current one.
      const existingMrpByProduct = new Map<string, number>();
      for (const item of existing.items ?? []) {
        existingMrpByProduct.set(item.productId, Number(item.mrp));
      }

      await invoiceRepository.deleteInvoiceItems(id, tx);
      await invoiceRepository.deleteInvoiceDiscounts(id, tx);

      for (let index = 0; index < input.items.length; index += 1) {
        const item = input.items[index];
        await invoiceRepository.createInvoiceItem(
          {
            invoiceId: id,
            productId: item.productId,
            quantity: item.quantity,
            mrp: existingMrpByProduct.get(item.productId) ?? Number(products.get(item.productId)!.mrp),
            unitPrice: item.unitPrice,
            lineTotal: Number(calculation.lineTotals[index]),
          },
          tx,
        );
      }

      for (const discount of input.discounts) {
        await invoiceRepository.createInvoiceDiscount(
          { invoiceId: id, description: discount.description, amount: discount.amount },
          tx,
        );
      }

      const total = Number(calculation.total);
      const status = computeInvoiceStatus(total, amountPaid);

      await invoiceRepository.updateInvoice(
        id,
        {
          date: input.date,
          subtotal: Number(calculation.subtotal),
          discountTotal: Number(calculation.discountTotal),
          total,
          status,
          notes: input.notes ?? null,
        },
        tx,
      );

      // The ledger is append-only (see ledger.repository.ts) — a total that
      // changes on edit is recorded as one more INVOICE entry for the
      // difference, never by rewriting the original entry or recomputing
      // every later balanceAfter in the chain.
      const totalDelta = total - Number(existing.total);
      if (totalDelta !== 0) {
        const lastEntry = await ledgerRepository.findLatestLedgerEntry(existing.customerId, tx);
        const runningBalance = (lastEntry ? Number(lastEntry.balanceAfter) : 0) + totalDelta;
        await ledgerRepository.createLedgerEntry(
          {
            customerId: existing.customerId,
            type: "INVOICE",
            amount: totalDelta,
            balanceAfter: runningBalance,
            invoiceId: id,
            date: input.date,
            notes: "Invoice edited",
          },
          tx,
        );
      }

      const describeItems = (items: { productId: string; quantity: unknown; unitPrice: unknown }[]) =>
        items
          .map((item) => {
            const name =
              products.get(item.productId)?.name ??
              existing.items.find((old) => old.productId === item.productId)?.product.name;
            return `${name} × ${Number(item.quantity)} @ ₹${Number(item.unitPrice)}`;
          })
          .sort()
          .join(", ");
      const describeDiscounts = (discounts: { amount: unknown }[]) =>
        discounts.map((discount) => `₹${Number(discount.amount)}`).sort().join(", ");

      await recordAudit(
        actor,
        {
          action: "invoice.update",
          entityType: "Invoice",
          entityId: id,
          summary: `Edited invoice ${existing.invoiceNumber}`,
          changes: diffFields(
            {
              date: existing.date,
              total: Number(existing.total),
              items: describeItems(existing.items),
              discounts: describeDiscounts(existing.discounts),
              notes: existing.notes,
            },
            {
              date: input.date,
              total,
              items: describeItems(input.items),
              discounts: describeDiscounts(input.discounts),
              notes: input.notes ?? null,
            },
            ["date", "total", "items", "discounts", "notes"],
          ),
        },
        tx,
      );
    },
    {
      maxWait: 10000,
      timeout: 15000,
    },
  );

  return invoiceRepository.findInvoiceById(id);
}
