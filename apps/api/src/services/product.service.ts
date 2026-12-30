import type { CreateProductInput, ListProductsQuery, UpdateProductInput } from "@mahatha/validation";
import type { AuthUser } from "@mahatha/types";
import { prisma } from "../config/prisma";
import { AppError } from "../middleware/error-handler";
import * as productRepository from "../repositories/product.repository";
import * as unitService from "./unit.service";
import { diffFields, recordAudit } from "./audit.service";

export async function listProducts(query: ListProductsQuery) {
  const skip = (query.page - 1) * query.pageSize;
  const [items, totalItems] = await productRepository.findProducts({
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

export async function getProduct(id: string) {
  const product = await productRepository.findProductById(id);
  if (!product) {
    throw new AppError("Product not found.", 404, "NOT_FOUND");
  }
  return product;
}

export async function createProduct(input: CreateProductInput, actor: AuthUser) {
  const unit = await unitService.resolveUnitName(input.unit);

  // Sequential, race-free SKU generation (SKU-000001, ...) in the same
  // transaction as the insert, so a failed create doesn't burn a number.
  return prisma.$transaction(async (tx) => {
    const counter = await tx.skuCounter.upsert({
      where: { id: "singleton" },
      create: { id: "singleton", value: 1 },
      update: { value: { increment: 1 } },
    });

    const product = await productRepository.createProduct(
      {
        name: input.name,
        sku: `SKU-${String(counter.value).padStart(6, "0")}`,
        unit,
        mrp: input.mrp,
        sellingPrice: input.sellingPrice,
        minStockLevel: input.minStockLevel,
      },
      tx,
    );

    await recordAudit(
      actor,
      { action: "product.create", entityType: "Product", entityId: product.id, summary: `Added product ${product.name}` },
      tx,
    );
    return product;
  });
}

export async function updateProduct(id: string, input: UpdateProductInput, actor: AuthUser) {
  const before = await getProduct(id);
  const unit = await unitService.resolveUnitName(input.unit);
  return prisma.$transaction(async (tx) => {
    const product = await productRepository.updateProduct(
      id,
      {
        name: input.name,
        unit,
        mrp: input.mrp,
        sellingPrice: input.sellingPrice,
        minStockLevel: input.minStockLevel,
      },
      tx,
    );
    const changes = diffFields(before, product, ["name", "unit", "mrp", "sellingPrice", "minStockLevel"]);
    await recordAudit(
      actor,
      { action: "product.update", entityType: "Product", entityId: id, summary: `Edited product ${before.name}`, changes },
      tx,
    );
    return product;
  });
}

export async function setProductActive(id: string, active: boolean, actor: AuthUser) {
  const before = await getProduct(id);
  return prisma.$transaction(async (tx) => {
    const product = await productRepository.setProductActive(id, active, tx);
    await recordAudit(
      actor,
      {
        action: "product.status",
        entityType: "Product",
        entityId: id,
        summary: `${active ? "Activated" : "Deactivated"} product ${before.name}`,
      },
      tx,
    );
    return product;
  });
}
