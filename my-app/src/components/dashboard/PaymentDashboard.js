"use client";

import Link from "next/link";
import { ArrowUpRight, CircleDollarSign, Wallet } from "lucide-react";
import useClients from "../../hooks/useClients";
import usePayments from "../../hooks/usePayments";
import useToday from "../../hooks/useToday";
import { formatINR } from "../../lib/clientUtils";
import { getPaymentTotals } from "../../lib/paymentUtils";

const cards = [
  { label: "Total Earnings", key: "received", icon: CircleDollarSign, tone: "bg-emerald-50 text-emerald-600" },
  { label: "Outstanding Payments", key: "outstanding", icon: Wallet, tone: "bg-rose-50 text-rose-600" },
  { label: "Monthly Earnings", key: "thisMonth", icon: ArrowUpRight, tone: "bg-blue-50 text-blue-600" },
];

function displayDate(value) {
  const [year, month, day] = value.slice(0, 10).split("-").map(Number);
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, month - 1, day)));
}

export function DashboardPaymentStats() {
  const { projects } = usePayments();
  const today = useToday();
  const totals = getPaymentTotals(projects, today);

  return cards.map(({ label, key, icon: Icon, tone }) => (
    <article className="card p-4 sm:p-5" key={key}>
      <div className="flex items-start justify-between">
        <p className="text-[11px] font-medium text-[#85869a]">{label}</p>
        <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${tone}`}>
          <Icon size={17} strokeWidth={1.9} />
        </span>
      </div>
      <p className="mt-3 text-[24px] font-bold tracking-tight text-[#242238]">
        {formatINR(totals[key])}
      </p>
      <p className="mt-2 text-[10px] text-[#a0a0ae]">
        {key === "received"
          ? "From recorded project transactions"
          : key === "outstanding"
            ? "Across agreed project balances"
            : "Payments received this month"}
      </p>
    </article>
  ));
}

export function DashboardRecentPayments() {
  const { payments } = usePayments();
  const { clients } = useClients();
  const clientById = new Map(clients.map((client) => [client.id, client]));
  const recentPayments = [...payments]
    .sort((first, second) =>
      second.paymentDate.localeCompare(first.paymentDate),
    )
    .slice(0, 5);

  return (
    <section className="card p-5 sm:p-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-[14px] font-semibold text-[#323247]">Recent Payments</h2>
          <p className="mt-1 text-[11px] text-[#9999a9]">Latest recorded client transactions.</p>
        </div>
        <Link className="text-[11px] font-semibold text-violet-600 hover:text-violet-800" href="/payments">
          View all
        </Link>
      </div>
      {recentPayments.length ? (
        <div className="divide-y divide-[#f3f2f7]">
          {recentPayments.map((payment) => (
            <div className="flex items-center gap-3 py-3.5 first:pt-1" key={payment.id}>
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                <CircleDollarSign size={16} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[11px] font-semibold text-[#3d3d51]">
                  {clientById.get(payment.clientId)?.name || "Former client"} · {payment.paymentType}
                </p>
                <p className="mt-1 truncate text-[10px] text-[#9999a9]">
                  {payment.projectTitle} · {displayDate(payment.paymentDate)}
                </p>
              </div>
              <span className="whitespace-nowrap text-[11px] font-semibold text-emerald-700">
                +{formatINR(payment.amount)}
              </span>
            </div>
          ))}
        </div>
      ) : (
        <p className="py-4 text-[11px] text-[#9999a9]">
          No recorded payments yet. <Link className="font-semibold text-violet-700" href="/payments">Record a payment</Link>
        </p>
      )}
    </section>
  );
}
