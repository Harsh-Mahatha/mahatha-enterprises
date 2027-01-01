import type { HTMLAttributes } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

export const badgeVariants = cva(
  "inline-flex items-center gap-2 text-[13px] font-semibold",
  {
    variants: {
      variant: {
        default: "text-muted-foreground",
        outline: "font-medium text-foreground",
        success: "text-emerald-800 dark:text-emerald-300 before:bg-emerald-500",
        warning: "text-amber-900 dark:text-amber-300 before:bg-amber-500",
        error: "text-red-800 dark:text-red-300 before:bg-red-500",
        info: "text-foreground before:bg-muted-foreground",
      },
    },
    compoundVariants: [
      { variant: ["success", "warning", "error", "info"], className: "before:size-2 before:rounded-full" },
    ],
    defaultVariants: {
      variant: "default",
    },
  },
);

export type BadgeProps = HTMLAttributes<HTMLSpanElement> & VariantProps<typeof badgeVariants>;

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
