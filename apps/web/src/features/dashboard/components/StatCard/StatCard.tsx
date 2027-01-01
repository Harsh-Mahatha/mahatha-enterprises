import Link from "next/link";
import type { Icon } from "@solar-icons/react/lib/types";
import { AltArrowRightIcon } from "@solar-icons/react/linear/alt-arrow-right";
import { cn } from "@/lib/utils";

export type StatCardProps = {
  label: string;
  value: number;
  href: string;
  icon: Icon;
  warning?: boolean;
};

export function StatCard({ label, value, href, icon: Icon, warning }: StatCardProps) {
  return (
    <Link
      href={href}
      className="group flex flex-1 items-center gap-3 px-5 py-4 text-sm font-medium transition-colors hover:bg-muted focus-visible:-outline-offset-2"
    >
      <Icon className={cn("size-6", warning ? "text-primary" : "text-muted-foreground")} />
      {label}
      <span className={cn("ml-auto text-xl font-bold tabular-nums", warning && "text-[#b7470a] dark:text-orange-300")}>
        {value}
      </span>
      <AltArrowRightIcon className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
    </Link>
  );
}
