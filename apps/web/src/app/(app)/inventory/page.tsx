"use client";

import { useState } from "react";
import Link from "next/link";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { ClipboardListIcon as ClipboardList } from "@solar-icons/react/linear/clipboard-list";
import { BoxPlusIcon as PackagePlus } from "@solar-icons/react/linear/box-plus";
import { Button } from "@/components/ui/Button";
import { ErrorState } from "@/components/ui/ErrorState";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/Tabs";
import { PageHeader } from "@/components/layout/PageHeader";
import { Pagination } from "@/components/tables/Pagination";
import { useCan } from "@/features/auth/context";
import { ProductTable } from "@/features/products";
import { StockMovementTable } from "@/features/inventory";
import * as productService from "@/services/api/products";
import * as inventoryService from "@/services/api/inventory";
import { ExportButton } from "@/components/excel";
import { productColumns, stockMovementColumns } from "@/lib/excel/columns";
import { downloadExcel, fetchAll } from "@/lib/excel/workbook";

const PAGE_SIZE = 20;

export default function InventoryPage() {
  const [movementsPage, setMovementsPage] = useState(1);
  const can = useCan();
  const [tab, setTab] = useState("stock");

  const {
    data: products,
    isLoading: productsLoading,
    error: productsError,
    refetch: refetchProducts,
  } = useQuery({
    queryKey: ["products", { pageSize: 100 }],
    queryFn: () => productService.listProducts({ pageSize: 100 }),
  });

  const {
    data: movements,
    isLoading: movementsLoading,
    error: movementsError,
    refetch: refetchMovements,
  } = useQuery({
    queryKey: ["inventory", "movements", { page: movementsPage }],
    queryFn: () => inventoryService.listStockMovements({ page: movementsPage, pageSize: PAGE_SIZE }),
    placeholderData: keepPreviousData,
  });

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Inventory"
        description="Current stock levels and stock movement history."
        actions={
          <>
            {/* Exports whichever tab is open. */}
            <ExportButton
              onExport={async () =>
                tab === "stock"
                  ? downloadExcel(
                      "inventory",
                      productColumns,
                      await fetchAll((params) => productService.listProducts(params)),
                    )
                  : downloadExcel(
                      "stock-history",
                      stockMovementColumns,
                      await fetchAll((params) => inventoryService.listStockMovements(params)),
                    )
              }
            />
            {can("stock:adjust") ? (
              <Button variant="outline" asChild>
                <Link href="/inventory/adjustment">
                  <ClipboardList />
                  Stock adjustment
                </Link>
              </Button>
            ) : null}
            <Button asChild>
              <Link href="/inventory/entry">
                <PackagePlus />
                Stock entry
              </Link>
            </Button>
          </>
        }
      />
      <Tabs value={tab} onValueChange={setTab}>
        <TabsList>
          <TabsTrigger value="stock">Current stock</TabsTrigger>
          <TabsTrigger value="history">Stock history</TabsTrigger>
        </TabsList>
        <TabsContent value="stock">
          {productsError ? (
            <ErrorState description="Could not load products." onRetry={() => refetchProducts()} />
          ) : (
            <ProductTable products={products?.items ?? []} loading={productsLoading} />
          )}
        </TabsContent>
        <TabsContent value="history">
          {movementsError ? (
            <ErrorState description="Could not load stock movements." onRetry={() => refetchMovements()} />
          ) : (
            <div className="flex flex-col gap-4">
              <StockMovementTable movements={movements?.items ?? []} loading={movementsLoading} />
              {movements ? (
                <Pagination
                  page={movements.meta.page}
                  totalPages={movements.meta.totalPages}
                  onPageChange={setMovementsPage}
                />
              ) : null}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
