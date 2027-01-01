import type { Metadata } from "next";
import { QueryProvider } from "@/components/providers/QueryProvider";
import { ThemeProvider } from "@/components/providers/ThemeProvider";
import { Toaster } from "@/components/ui/Toast";
import { AuthProvider } from "@/features/auth/context";
import "./globals.css";

export const metadata: Metadata = {
  title: "Zittbooks",
  applicationName: "Zittbooks",
  metadataBase: new URL("https://zittbooks.in"),
  description: "Zittbooks helps teams manage invoices, customer ledgers, payments, and stock in one place.",
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" suppressHydrationWarning className="h-full">
      <body
        className="flex h-full min-h-screen flex-col bg-background text-foreground antialiased"
        suppressHydrationWarning
      >
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
          <QueryProvider>
            <AuthProvider>
              {children}
              <Toaster />
            </AuthProvider>
          </QueryProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
