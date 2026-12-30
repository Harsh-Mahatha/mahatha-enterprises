import type { PaginationMeta } from "@mahatha/types";

export type ExcelColumn<T> = {
  header: string;
  value: (row: T) => string | number | Date | null | undefined;
  width?: number;
};

/** A date with no time of day, such as an invoice date (stored as UTC midnight). */
export function calendarDate(value: string) {
  return new Date(value);
}

/** A moment in time. Excel has no time zones, so shift it to show local time. */
export function localDateTime(value: string) {
  const date = new Date(value);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
}

export async function downloadExcel<T>(name: string, columns: ExcelColumn<T>[], rows: T[]) {
  // Loaded on demand so pages don't carry the library until it's used.
  const { default: writeXlsxFile } = await import("write-excel-file/browser");

  const header = columns.map((column) => ({ value: column.header, fontWeight: "bold" as const }));
  const body = rows.map((row) =>
    columns.map((column) => {
      const value = column.value(row);
      if (value instanceof Date) {
        const midnight = value.getTime() % 86_400_000 === 0;
        return { value, type: Date, format: midnight ? "dd/mm/yyyy" : "dd/mm/yyyy hh:mm" };
      }
      return value === "" || value === undefined ? null : value;
    }),
  );

  const today = localDateTime(new Date().toISOString()).toISOString().slice(0, 10);
  await writeXlsxFile([header, ...body], {
    columns: columns.map((column) => ({ width: column.width ?? 18 })),
    stickyRowsCount: 1,
  }).toFile(`${name}-${today}.xlsx`);
}

/** Every page of a paginated list, so an export isn't limited to what's on screen. */
export async function fetchAll<T>(
  fetchPage: (params: { page: number; pageSize: number }) => Promise<{ items: T[]; meta: PaginationMeta }>,
) {
  const items: T[] = [];
  let totalPages = 1;
  for (let page = 1; page <= totalPages; page += 1) {
    const data = await fetchPage({ page, pageSize: 100 });
    items.push(...data.items);
    totalPages = data.meta.totalPages;
  }
  return items;
}
