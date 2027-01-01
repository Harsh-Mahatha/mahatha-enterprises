"use client";

import { Brand } from "@/components/Brand";
import Link from "next/link";
import { usePathname } from "next/navigation";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { XIcon as X } from "@solar-icons/react/linear/x";
import { navItems } from "@/constants/nav";
import { useCan } from "@/features/auth/context";
import { cn } from "@/lib/utils";

function SidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const can = useCan();

  return (
    <nav className="flex flex-1 flex-col gap-1 overflow-y-auto px-3 py-6 lg:px-4">
      {navItems.filter((item) => !item.permission || can(item.permission)).map((item) => {
        const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
        const Icon = item.icon;

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            aria-current={isActive ? "page" : undefined}
            className={cn(
              "flex min-h-11 items-center gap-3 rounded-md px-3 text-[15px] font-medium transition-colors",
              item.href === "/settings" && "mt-6",
              isActive
                ? "bg-navy font-semibold text-white dark:bg-secondary [&_svg]:text-primary"
                : "text-muted-foreground hover:bg-accent hover:text-accent-foreground",
            )}
          >
            <Icon className="size-[21px]" />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

export function Sidebar() {
  return (
    <aside className="sticky top-0 hidden h-dvh w-52 shrink-0 border-r bg-card md:flex md:flex-col lg:w-60">
      <div className="flex h-[4.5rem] shrink-0 items-center border-b border-border px-5 lg:px-6">
        <Link href="/dashboard" aria-label="Zittbooks home"><Brand className="block w-40" /></Link>
      </div>
      <SidebarNav />
    </aside>
  );
}

export type MobileSidebarProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function MobileSidebar({ open, onOpenChange }: MobileSidebarProps) {
  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-40 bg-black/50 md:hidden" />
        <DialogPrimitive.Content aria-describedby={undefined} className="fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-border bg-card md:hidden">
          <DialogPrimitive.Title className="sr-only">Navigation</DialogPrimitive.Title>
          <div className="flex h-[4.5rem] shrink-0 items-center justify-between border-b border-border px-4">
            <Link href="/dashboard" aria-label="Zittbooks home" onClick={() => onOpenChange(false)}><Brand className="block w-40" /></Link>
            <DialogPrimitive.Close className="rounded-sm p-1 hover:bg-accent">
              <X className="size-4" />
              <span className="sr-only">Close navigation</span>
            </DialogPrimitive.Close>
          </div>
          <SidebarNav onNavigate={() => onOpenChange(false)} />
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
