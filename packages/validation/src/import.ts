import { z } from "zod";

export const MAX_IMPORT_ROWS = 1000;

// Only the envelope is checked here. Each row is validated by the importer so
// that every problem can be reported against its row number.
export const importRowsSchema = z.object({
  rows: z
    .array(
      z.object({
        row: z.number().int().positive(),
        values: z.record(z.string(), z.string()),
      }),
    )
    .min(1, "The sheet has no rows to import.")
    .max(MAX_IMPORT_ROWS, `Import at most ${MAX_IMPORT_ROWS} rows at a time.`),
});
export type ImportRowsInput = z.infer<typeof importRowsSchema>;
