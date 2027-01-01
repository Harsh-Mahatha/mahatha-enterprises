import type { InputHTMLAttributes } from "react";
import { MagnifierIcon as Search } from "@solar-icons/react/linear/magnifier";
import { Input } from "@/components/ui/Input";
import { cn } from "@/lib/utils";

export type SearchInputProps = InputHTMLAttributes<HTMLInputElement>;

export function SearchInput({ className, ...props }: SearchInputProps) {
  return (
    <div className="relative w-full sm:max-w-sm">
      <Search className="pointer-events-none absolute left-3 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" />
      <Input
        type="search"
        aria-label={props.placeholder ?? "Search"}
        className={cn("pl-10", className)}
        {...props}
      />
    </div>
  );
}
