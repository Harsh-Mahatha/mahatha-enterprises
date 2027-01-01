import Link from "next/link";
import { ChartSquareIcon as BarChart3 } from "@solar-icons/react/linear/chart-square";
import { BoxesIcon as Boxes } from "@solar-icons/react/linear/boxes";
import { ChartSplineIcon as TrendingUp } from "@solar-icons/react/linear/chart-spline";
import { WalletIcon as Wallet } from "@solar-icons/react/linear/wallet";
import { ArrowRightIcon } from "@solar-icons/react/linear/arrow-right";
import { Text } from "@/components/ui/Typography";
import { PageHeader } from "@/components/layout/PageHeader";

const reports = [
  {
    title: "Sales",
    description: "Sales by date and customer.",
    href: "/reports/sales",
    icon: TrendingUp,
  },
  {
    title: "Outstanding",
    description: "Customer balances, highest first.",
    href: "/reports/outstanding",
    icon: Wallet,
  },
  {
    title: "Stock",
    description: "Current stock for every active product.",
    href: "/reports/stock",
    icon: Boxes,
  },
  {
    title: "Stock movements",
    description: "Stock entries, sales and adjustments by date.",
    href: "/reports/stock-movements",
    icon: BarChart3,
  },
];

export default function ReportsPage() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Reports" />
      <div className="max-w-4xl divide-y rounded-xl border bg-card">
        {reports.map((report) => (
          <Link
            key={report.href}
            href={report.href}
            className="group flex items-center gap-4 p-5 transition-colors first:rounded-t-xl last:rounded-b-xl hover:bg-muted sm:p-6"
          >
            <report.icon className="size-7 shrink-0 text-muted-foreground group-hover:text-foreground" />
            <div className="flex-1">
              <h2 className="mb-1 text-lg font-bold">{report.title}</h2>
              <Text variant="muted">{report.description}</Text>
            </div>
            <ArrowRightIcon className="size-5 shrink-0 transition-transform group-hover:translate-x-1" />
          </Link>
        ))}
      </div>
    </div>
  );
}
