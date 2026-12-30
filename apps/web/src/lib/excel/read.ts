import type { ImportField } from "./import-fields";

export type SheetRow = { row: number; values: Record<string, string> };

// "Selling Price", "selling_price" and "SellingPrice" are the same column.
const normalize = (header: string) => header.toLowerCase().replace(/[^a-z0-9]/g, "");

/** The data rows of the first sheet, keyed by field. Blank cells are left out. */
export async function readImportRows(file: File, fields: ImportField[]): Promise<SheetRow[]> {
  const { readSheet } = await import("read-excel-file/browser");

  const [headerRow = [], ...dataRows] = await readSheet(file).catch(() => {
    throw new Error("Could not read that file. Upload an Excel .xlsx file.");
  });

  const headers = headerRow.map((cell) => normalize(String(cell ?? "")));
  const columns = fields.map((field) => ({ ...field, index: headers.indexOf(normalize(field.header)) }));

  const missing = columns.filter((column) => column.required && column.index < 0);
  if (missing.length > 0) {
    throw new Error(`Missing required columns: ${missing.map((column) => column.header).join(", ")}.`);
  }

  return dataRows.flatMap((cells, index) => {
    const values: Record<string, string> = {};
    for (const column of columns) {
      const text = column.index < 0 ? "" : String(cells[column.index] ?? "").trim();
      if (text) values[column.key] = text;
    }
    // +2: sheet rows start at 1, and the first one holds the headers.
    return Object.keys(values).length > 0 ? [{ row: index + 2, values }] : [];
  });
}
