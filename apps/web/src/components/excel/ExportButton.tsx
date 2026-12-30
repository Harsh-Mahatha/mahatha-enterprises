"use client";

import { useState } from "react";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { toast } from "@/components/ui/Toast";

export type ExportButtonProps = {
  /** Fetches the rows and downloads the file. */
  onExport: () => Promise<void>;
};

export function ExportButton({ onExport }: ExportButtonProps) {
  const [busy, setBusy] = useState(false);

  async function handleClick() {
    setBusy(true);
    try {
      await onExport();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not export to Excel.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Button variant="outline" onClick={handleClick} loading={busy}>
      {busy ? null : <Download />}
      Export Excel
    </Button>
  );
}
