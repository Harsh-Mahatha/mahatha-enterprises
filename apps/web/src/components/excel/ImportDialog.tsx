"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { UploadIcon as Upload } from "@solar-icons/react/linear/upload";
import type { ImportResult, ImportRowMessage } from "@mahatha/types";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal, ModalContent, ModalDescription, ModalHeader, ModalTitle, ModalTrigger } from "@/components/ui/Modal";
import type { ImportField } from "@/lib/excel/import-fields";
import { readImportRows, type SheetRow } from "@/lib/excel/read";
import { downloadExcel } from "@/lib/excel/workbook";

export type ImportDialogProps = {
  /** Plural, lower case: "customers". */
  noun: string;
  fields: ImportField[];
  importRows: (rows: SheetRow[]) => Promise<ImportResult>;
};

function RowMessages({ title, items }: { title: string; items: ImportRowMessage[] }) {
  if (items.length === 0) return null;
  return (
    <div className="flex flex-col gap-1">
      <p className="font-medium">{title}</p>
      <ul className="max-h-40 overflow-y-auto text-muted-foreground">
        {items.map((item) => (
          <li key={item.row}>
            Row {item.row}: {item.message}
          </li>
        ))}
      </ul>
    </div>
  );
}

function ImportForm({ noun, fields, importRows }: ImportDialogProps) {
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: async (file: File) => importRows(await readImportRows(file, fields)),
    onSuccess: (result) => {
      if (result.created > 0) queryClient.invalidateQueries({ queryKey: [noun] });
    },
  });

  const required = fields.filter((field) => field.required).map((field) => field.header);
  const optional = fields.filter((field) => !field.required).map((field) => field.header);
  const result = mutation.data;

  return (
    <div className="flex flex-col gap-4 text-sm">
      <div className="flex flex-col gap-1">
        <p>
          <span className="font-medium">Required columns:</span> {required.join(", ")}
        </p>
        <p>
          <span className="font-medium">Optional:</span> {optional.join(", ")}
        </p>
        <p className="text-muted-foreground">Other columns are ignored. Existing {noun} are skipped, not updated.</p>
      </div>

      <Button
        variant="outline"
        size="sm"
        className="self-start"
        onClick={() =>
          downloadExcel(
            `${noun}-template`,
            fields.map((field) => ({ header: field.header, value: (row: ImportField[]) => row.find((f) => f.key === field.key)?.example })),
            [fields],
          )
        }
      >
        Download template
      </Button>

      <Input
        type="file"
        accept=".xlsx"
        aria-label="Excel file"
        disabled={mutation.isPending}
        onChange={(event) => {
          const file = event.target.files?.[0];
          // Cleared so that choosing the same, corrected file runs again.
          event.target.value = "";
          if (file) mutation.mutate(file);
        }}
      />

      <div aria-live="polite" className="flex flex-col gap-3">
        {mutation.isPending ? <p>Importing…</p> : null}
        {mutation.error ? <p className="text-destructive">{mutation.error.message}</p> : null}
        {result && result.errors.length > 0 ? (
          <>
            <p className="text-destructive">Nothing was imported. Fix these rows and upload the file again.</p>
            <RowMessages title="Problems" items={result.errors} />
          </>
        ) : null}
        {result && result.errors.length === 0 ? (
          <>
            <p className="font-medium">
              Imported {result.created} {noun}.
            </p>
            <RowMessages title={`Skipped ${result.skipped.length}`} items={result.skipped} />
          </>
        ) : null}
      </div>
    </div>
  );
}

export function ImportDialog(props: ImportDialogProps) {
  return (
    <Modal>
      <ModalTrigger asChild>
        <Button variant="ghost" className="px-2 text-muted-foreground sm:px-3">
          <Upload />
          Import Excel
        </Button>
      </ModalTrigger>
      <ModalContent>
        <ModalHeader>
          <ModalTitle>Import {props.noun}</ModalTitle>
          <ModalDescription>Add new {props.noun} from the first sheet of an Excel file.</ModalDescription>
        </ModalHeader>
        <ImportForm {...props} />
      </ModalContent>
    </Modal>
  );
}
