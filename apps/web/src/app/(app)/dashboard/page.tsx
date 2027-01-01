"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ArrowRightIcon } from "@solar-icons/react/linear/arrow-right";
import { BillListIcon } from "@solar-icons/react/linear/bill-list";
import { BoxesIcon } from "@solar-icons/react/linear/boxes";
import { PlusIcon } from "@solar-icons/react/linear/plus";
import { UsersGroupRoundedIcon } from "@solar-icons/react/linear/users-group-rounded";
import { WalletIcon } from "@solar-icons/react/linear/wallet";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/Button";
import { ErrorState } from "@/components/ui/ErrorState";
import { Skeleton } from "@/components/ui/Skeleton";
import { Heading } from "@/components/ui/Typography";
import { StatCard } from "@/features/dashboard";
import { InvoiceTable } from "@/features/invoices";
import { cn } from "@/lib/utils";
import * as dashboardService from "@/services/api/dashboard";
import { formatCurrency } from "@/utils/format";

export default function DashboardPage() {
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["dashboard"],
    queryFn: dashboardService.getDashboardSummary,
  });

  const hasFinancials = data?.todaysSales !== undefined || data?.outstanding !== undefined;

  return (
    <div className="flex flex-col gap-6 lg:gap-8">
      <PageHeader
        title="Dashboard"
        actions={
          <>
            <Button variant="outline" asChild className="px-3 max-[360px]:px-2 sm:px-5">
              <Link href="/payments/new"><WalletIcon />Record payment</Link>
            </Button>
            <Button asChild className="px-3 max-[360px]:px-2 sm:px-5">
              <Link href="/invoices/new"><PlusIcon />New invoice</Link>
            </Button>
          </>
        }
      />

      {isLoading ? (
        <Skeleton className="h-48 w-full" />
      ) : error || !data ? (
        <ErrorState description="Could not load the dashboard." onRetry={() => refetch()} />
      ) : (
        <>
          <div className={cn("grid gap-5", hasFinancials && "lg:grid-cols-[1.5fr_1fr]")}>
            {hasFinancials && (
              <dl className="relative isolate flex flex-col justify-center gap-5 overflow-hidden rounded-xl bg-navy p-6 text-white lg:px-8 dark:border">
                <svg aria-hidden="true" fill="none" viewBox="0 0 210 210" className="absolute inset-y-0 -right-8 -z-10 h-full w-auto opacity-40 sm:right-0 sm:opacity-100 [mask-image:linear-gradient(to_right,transparent,black_24%)]">
                  <defs>
                    <pattern id="grid" width="22" height="22" patternUnits="userSpaceOnUse">
                      <path d="M22 0H0V22" stroke="#e4eaf0" strokeOpacity=".19" />
                    </pattern>
                  </defs>
                  <path fill="url(#grid)" d="M0 0H210V210H0Z" />
                  <g transform="rotate(-20 130 130)" strokeWidth="2">
                    <rect x="70" y="78" width="125" height="180" rx="10" fill="#f47732" />
                    <rect x="52" y="62" width="125" height="180" rx="10" fill="#234661" stroke="#93aabd" />
                    <path d="M35 225V55Q35 45 45 45H123L160 82V225Z" fill="#142b40" stroke="#e4eaf0" />
                    <path d="M123 45V74Q123 82 131 82H160" fill="#f47732" stroke="#e4eaf0" />
                    <path d="M55 79H91" stroke="#f47732" strokeWidth="6" />
                    <path d="M55 110H140M55 128H140M55 146H116" stroke="#e4eaf0" strokeWidth="4" />
                    <path d="M55 174H140" stroke="#93aabd" strokeDasharray="4 4" />
                  </g>
                </svg>
                {data.todaysSales !== undefined && (
                  <div>
                    <dt className="text-sm font-medium text-slate-200">Today’s sales</dt>
                    <dd className="mt-1 text-3xl font-bold tracking-tight tabular-nums [overflow-wrap:anywhere] sm:w-fit sm:bg-navy xl:text-4xl">
                      {formatCurrency(Number(data.todaysSales))}
                    </dd>
                  </div>
                )}
                {data.outstanding !== undefined && (
                  <div>
                    <dt className="text-sm font-medium text-slate-200">Total outstanding</dt>
                    <dd className="text-2xl font-semibold tracking-tight tabular-nums [overflow-wrap:anywhere] sm:w-fit sm:bg-navy">
                      {formatCurrency(Number(data.outstanding))}
                    </dd>
                  </div>
                )}
              </dl>
            )}
            <div className={cn(
              "flex flex-col divide-y overflow-hidden rounded-xl border bg-card",
              !hasFinancials && "xl:flex-row xl:divide-x xl:divide-y-0",
            )}>
              <StatCard icon={BillListIcon} label="Today’s invoices" value={data.todaysInvoiceCount} href="/invoices" />
              <StatCard icon={UsersGroupRoundedIcon} label="Active customers" value={data.totalCustomers} href="/customers" />
              <StatCard icon={BoxesIcon} label="Low stock" value={data.lowStockCount} warning={data.lowStockCount > 0} href="/inventory" />
            </div>
          </div>
          <section>
            <div className="mb-4 flex items-center justify-between">
              <Heading as="h2">Recent invoices</Heading>
              <Link href="/invoices" className="flex items-center gap-2 text-sm font-semibold hover:underline">
                View all <ArrowRightIcon className="size-4" />
              </Link>
            </div>
            <InvoiceTable invoices={data.recentInvoices} />
          </section>
        </>
      )}
    </div>
  );
}
