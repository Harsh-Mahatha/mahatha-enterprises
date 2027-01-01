"use client";

import { XIcon as X } from "@solar-icons/react/linear/x";
import { useQuery } from "@tanstack/react-query";
import { CurrencyDisplay } from "@/components/ui/CurrencyDisplay";
import { IconButton } from "@/components/ui/IconButton";
import { Input } from "@/components/ui/Input";
import { TableCell, TableRow } from "@/components/ui/Table";
import { ProductSelect } from "@/features/inventory/components/ProductSelect";
import * as productService from "@/services/api/products";

export type InvoiceLineValue = {
  key: string;
  productId: string;
  quantity: string;
  unitPrice: string;
};

export type InvoiceLineProps = {
  value: InvoiceLineValue;
  lineTotal: string;
  onChange: (value: InvoiceLineValue) => void;
  onRemove: () => void;
  removable: boolean;
};

export function InvoiceLine({ value, lineTotal, onChange, onRemove, removable }: InvoiceLineProps) {
  const { data } = useQuery({
    queryKey: ["products", "select-options"],
    queryFn: () => productService.listProducts({ pageSize: 100 }),
  });

  function handleProductChange(productId: string) {
    const product = data?.items.find((item) => item.id === productId);
    onChange({
      ...value,
      productId,
      unitPrice: product ? product.sellingPrice : value.unitPrice,
    });
  }

  return (
    <TableRow className="@max-2xl:grid @max-2xl:grid-cols-2 @max-2xl:items-center @max-2xl:gap-3 @max-2xl:p-4 @max-2xl:[&_td]:w-full @max-2xl:[&_td]:p-0">
      <TableCell className="@2xl:min-w-[220px] @max-2xl:col-span-2">
        <ProductSelect value={value.productId} onValueChange={handleProductChange} fieldNav />
      </TableCell>
      <TableCell className="w-28">
        <span className="mb-1 block text-sm font-semibold @2xl:hidden">Quantity</span>
        <Input
          aria-label="Quantity"
          type="number"
          step="0.001"
          min="0"
          value={value.quantity}
          onChange={(event) => onChange({ ...value, quantity: event.target.value })}
          data-invoice-nav="true"
        />
      </TableCell>
      <TableCell className="w-32">
        <span className="mb-1 block text-sm font-semibold @2xl:hidden">Price</span>
        <Input
          aria-label="Price"
          type="number"
          step="0.01"
          min="0"
          value={value.unitPrice}
          onChange={(event) => onChange({ ...value, unitPrice: event.target.value })}
          data-invoice-nav="true"
        />
      </TableCell>
      <TableCell className="w-32 font-semibold @2xl:text-right">
        <span className="@2xl:hidden">Total </span>
        <CurrencyDisplay value={Number(lineTotal)} />
      </TableCell>
      <TableCell className="w-12 text-right">
        <IconButton aria-label="Remove line" onClick={onRemove} disabled={!removable}>
          <X className="size-4" />
        </IconButton>
      </TableCell>
    </TableRow>
  );
}
