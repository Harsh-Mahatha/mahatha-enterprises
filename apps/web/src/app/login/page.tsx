import type { Metadata } from "next";
import { Brand } from "@/components/Brand";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { LoginForm } from "@/features/auth/components";
import { InvoiceArtwork } from "./InvoiceArtwork";

const description = "Sign in to Zittbooks to manage invoices, customers, payments, and stock.";

export const metadata: Metadata = {
  title: "Sign in | Zittbooks",
  description,
  alternates: { canonical: "/login" },
  robots: { index: true, follow: true },
  openGraph: {
    type: "website",
    url: "/login",
    siteName: "Zittbooks",
    title: "Sign in | Zittbooks",
    description,
    images: [{ url: "/icon.png", width: 192, height: 192, alt: "Zittbooks icon" }],
  },
  twitter: { card: "summary", title: "Sign in | Zittbooks", description, images: ["/icon.png"] },
};

export default function LoginPage() {
  return (
    <main className="grid min-h-dvh flex-1 lg:grid-cols-2">
      <section className="relative flex items-center justify-center px-6 py-20 sm:px-12">
        <div className="absolute top-5 right-5">
          <ThemeToggle />
        </div>
        <div className="w-full max-w-[25rem]">
          <Brand className="mb-12 block w-52" />
          <h1 className="mb-7 text-3xl font-bold tracking-tight">Sign in</h1>
          <LoginForm />
        </div>
      </section>
      <div aria-hidden="true" className="relative hidden overflow-hidden bg-navy lg:block">
        <InvoiceArtwork />
      </div>
    </main>
  );
}
