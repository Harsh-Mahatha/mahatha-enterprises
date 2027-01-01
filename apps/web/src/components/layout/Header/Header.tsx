"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { KeyIcon as KeyRound } from "@solar-icons/react/linear/key";
import { LogoutIcon as LogOut } from "@solar-icons/react/linear/logout";
import { HamburgerMenuIcon as Menu } from "@solar-icons/react/linear/hamburger-menu";
import { UserIcon as User } from "@solar-icons/react/linear/user";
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
  const can = useCan();
  const router = useRouter();

  async function handleLogout() {
    await logout();
    router.push("/login");
  }

  return (
    <header className="flex h-14 items-center gap-3 border-b border-border px-4">
      <IconButton aria-label="Open navigation" className="md:hidden" onClick={onMenuClick}>
        <Menu className="size-4" />
      </IconButton>
      <div className="flex-1" />
      <ThemeToggle />
      <Dropdown>
        <DropdownTrigger asChild>
          <IconButton aria-label="Account menu">
            <User className="size-4" />
          </IconButton>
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
          <DropdownItem onSelect={handleLogout} className="text-destructive">
            <LogOut className="size-4" />
            Log out
          </DropdownItem>
        </DropdownContent>
      </Dropdown>
    </header>
  );
}
