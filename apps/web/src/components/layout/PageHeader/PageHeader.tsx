import type { ReactNode } from "react";
import { Heading, Text } from "@/components/ui/Typography";

export type PageHeaderProps = {
  title: string;
  description?: string;
  actions?: ReactNode;
};

export function PageHeader({ title, description, actions }: PageHeaderProps) {
  return (
    <div className="flex flex-col gap-4 flex-wrap sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0 flex flex-col gap-1 [overflow-wrap:anywhere]">
        <Heading as="h1">{title}</Heading>
        {description ? <Text variant="muted">{description}</Text> : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </div>
  );
}
