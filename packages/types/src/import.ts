/** `row` is the row number in the uploaded sheet. */
export type ImportRowMessage = { row: number; message: string };

/** Nothing is imported when there are errors. */
export type ImportResult = {
  created: number;
  skipped: ImportRowMessage[];
  errors: ImportRowMessage[];
};
