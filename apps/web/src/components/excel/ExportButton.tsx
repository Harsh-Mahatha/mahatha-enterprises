"use client";

import { useState } from "react";
import { DownloadIcon as Download } from "@solar-icons/react/linear/download";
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
    <Button variant="ghost" className="px-2 text-muted-foreground sm:px-3" onClick={handleClick} loading={busy}>
      {busy ? null : <Download />}
      Export Excel
    </Button>
  );
}
