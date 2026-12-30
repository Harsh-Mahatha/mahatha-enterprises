import type { ImportResult, PaginatedData, Product } from "@mahatha/types";
import { apiRequest, buildQuery } from "./client";

export type ListProductsParams = {
  page?: number;
  pageSize?: number;
  search?: string;
};

export type ProductInput = {
  name: string;
  unit: string;
  mrp: number;
  sellingPrice: number;
  minStockLevel: number;
};

export function listProducts(params: ListProductsParams = {}) {
  return apiRequest<PaginatedData<Product>>(`/api/products${buildQuery(params)}`);
}

export function getProduct(id: string) {
  return apiRequest<Product>(`/api/products/${id}`);
}

export function createProduct(input: ProductInput) {
  return apiRequest<Product>("/api/products", { method: "POST", body: input });
}

export function updateProduct(id: string, input: ProductInput) {
  return apiRequest<Product>(`/api/products/${id}`, { method: "PATCH", body: input });
}

export function setProductActive(id: string, active: boolean) {
  return apiRequest<Product>(`/api/products/${id}/status`, { method: "PATCH", body: { active } });
}

export function importProducts(rows: { row: number; values: Record<string, string> }[]) {
  return apiRequest<ImportResult>("/api/products/import", { method: "POST", body: { rows } });
}
