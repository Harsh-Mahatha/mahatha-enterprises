import type { ReactNode } from "react";

export type ReportSummaryItem = {
  label: string;
  value: ReactNode;
};

export type ReportSummaryProps = {
  items: ReportSummaryItem[];
};

export function ReportSummary({ items }: ReportSummaryProps) {
  return (
    <div className="flex flex-wrap gap-x-12 gap-y-4 rounded-lg border border-l-4 border-l-primary bg-card p-5">
      {items.map((item) => (
        <div key={item.label} className="flex min-w-0 flex-[1_1_12rem] flex-col gap-1 [overflow-wrap:anywhere]">
          <span className="text-sm font-medium text-muted-foreground">{item.label}</span>
          <span className="text-2xl font-bold tracking-tight tabular-nums">{item.value}</span>
        </div>
      ))}
    </div>
  );
}
