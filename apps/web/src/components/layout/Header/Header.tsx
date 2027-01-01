"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { KeyIcon as KeyRound } from "@solar-icons/react/linear/key";
import { LogoutIcon as LogOut } from "@solar-icons/react/linear/logout";
import { HamburgerMenuIcon as Menu } from "@solar-icons/react/linear/hamburger-menu";
import { AltArrowDownIcon } from "@solar-icons/react/linear/alt-arrow-down";
import { InfoCircleIcon } from "@solar-icons/react/linear/info-circle";
import { CalendarIcon } from "@solar-icons/react/linear/calendar";
import { Brand } from "@/components/Brand";
import { AppBreadcrumbs } from "@/components/layout/AppBreadcrumbs";
import { ROLE_LABELS } from "@mahatha/config";
import { IconButton } from "@/components/ui/IconButton";
import {
  Dropdown,
  DropdownContent,
  DropdownItem,
  DropdownLabel,
  DropdownSeparator,
  DropdownTrigger,
} from "@/components/ui/Dropdown";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { useAuth, useCan } from "@/features/auth/context";

export type HeaderProps = {
  onMenuClick: () => void;
};

export function Header({ onMenuClick }: HeaderProps) {
  const { user, logout } = useAuth();
  const nested = usePathname().split("/").length > 2;
  const can = useCan();
  const router = useRouter();

  async function handleLogout() {
    await logout();
    router.push("/login");
  }

  return (
    <header className="flex min-h-[4.5rem] items-center gap-2 border-b bg-card px-4 py-2 sm:px-6 lg:px-8 xl:px-10">
      <IconButton aria-label="Open navigation" className="-ml-2 md:hidden" onClick={onMenuClick}>
        <Menu className="size-4" />
      </IconButton>
      {nested ? (
        <div className="min-w-0"><AppBreadcrumbs /></div>
      ) : (
        <>
          <Link href="/dashboard" className="md:hidden">
            <Brand className="block w-32" />
          </Link>
          <div className="hidden items-center gap-2 text-sm font-medium text-muted-foreground md:flex">
            <CalendarIcon className="size-5" />
            <span suppressHydrationWarning>
              {new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
            </span>
          </div>
        </>
      )}
      <div className="flex-1" />
      <ThemeToggle />
      <Dropdown>
        <DropdownTrigger asChild>
          <button aria-label="Account menu" className="flex items-center gap-3 rounded-md p-1 text-left hover:bg-accent">
            <span className="grid size-9 place-items-center rounded-full bg-secondary text-sm font-bold">
              {user?.name.trim().split(/\s+/).slice(0, 2).map((word) => word[0]).join("").toUpperCase()}
            </span>
            {user && (
              <span className="hidden md:block">
                <span className="block max-w-40 truncate text-sm font-semibold">{user.name}</span>
                <span className="block text-xs text-muted-foreground">{ROLE_LABELS[user.role]}</span>
              </span>
            )}
            <AltArrowDownIcon className="hidden size-4 md:block" />
          </button>
        </DropdownTrigger>
        <DropdownContent align="end">
          {user ? (
            <DropdownLabel>
              {user.name} · {ROLE_LABELS[user.role]}
            </DropdownLabel>
          ) : null}
          <DropdownSeparator />
          {can("password:change") ? (
            <DropdownItem asChild>
              <Link href="/settings/change-password" className="flex items-center gap-2">
                <KeyRound className="size-4" />
                Change password
              </Link>
            </DropdownItem>
          ) : null}
          <DropdownItem asChild>
            <a href="/credits.txt" target="_blank" rel="noreferrer">
              <InfoCircleIcon className="size-4" />
              Design credits
            </a>
          </DropdownItem>
          <DropdownItem onSelect={handleLogout} className="text-destructive">
            <LogOut className="size-4" />
            Log out
          </DropdownItem>
        </DropdownContent>
      </Dropdown>
    </header>
  );
}
