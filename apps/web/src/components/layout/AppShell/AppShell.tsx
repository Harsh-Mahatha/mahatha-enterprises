"use client";

import { useState, type ReactNode } from "react";
import { Header } from "@/components/layout/Header";
import { MobileSidebar, Sidebar } from "@/components/layout/Sidebar";

export type AppShellProps = {
  children: ReactNode;
};

export function AppShell({ children }: AppShellProps) {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <MobileSidebar open={mobileNavOpen} onOpenChange={setMobileNavOpen} />
      <div className="flex min-w-0 flex-1 flex-col">
        <Header onMenuClick={() => setMobileNavOpen(true)} />
        <main className="mx-auto w-full max-w-[1480px] flex-1 px-4 py-6 sm:px-6 lg:p-8 xl:px-10">
          {children}
        </main>
      </div>
    </div>
  );
}
