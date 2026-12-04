"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowDownRight,
  ArrowUpRight,
  Banknote,
  CheckCircle2,
  Eye,
  IndianRupee,
  Plus,
  Search,
  Trash2,
  Wallet,
  X,
} from "lucide-react";
import useClients from "../../hooks/useClients";
import usePayments from "../../hooks/usePayments";
import useToday from "../../hooks/useToday";
import { formatINR } from "../../lib/clientUtils";
import { getPaymentTotals, getProjectPaymentTotals } from "../../lib/paymentUtils";
import PaymentModal from "./PaymentModal";

const cardConfig = [
  { title: "Total Earnings", key: "received", icon: IndianRupee, tone: "green" },
  { title: "Pending Payments", key: "outstanding", icon: Wallet, tone: "rose" },
  { title: "Total Transactions", key: "transactions", icon: Banknote, tone: "violet" },
  { title: "This Month's Earnings", key: "thisMonth", icon: ArrowUpRight, tone: "blue" },
];

const toneClasses = {
  green: "bg-emerald-50 text-emerald-600",
  rose: "bg-rose-50 text-rose-600",
  violet: "bg-violet-50 text-violet-600",
  blue: "bg-blue-50 text-blue-600",
};

const statusClasses = {
  Paid: "bg-emerald-50 text-emerald-700",
  Partial: "bg-orange-50 text-orange-700",
  Pending: "bg-rose-50 text-rose-700",
  Received: "bg-emerald-50 text-emerald-700",
};

const selectClassName =
  "h-10 min-w-[132px] rounded-lg border border-[#e9e8ef] bg-white px-3 text-[10px] text-[#55556a] outline-none transition focus:border-violet-400 focus:ring-2 focus:ring-violet-100";

function displayDate(value) {
  if (!value) return "—";
  const [year, month, day] = value.slice(0, 10).split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

function PaymentStatusBadge({ status }) {
  return (
    <span className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-[9px] font-semibold ${statusClasses[status] || "bg-slate-100 text-slate-600"}`}>
      {status}
    </span>
  );
}

function PaymentDetailsModal({ payment, paymentStatus, onClose }) {
  const rows = [
    ["Transaction ID", payment.id],
    ["Client", payment.clientName],
    ["Project", payment.projectTitle],
    ["Payment Date", displayDate(payment.paymentDate)],
    ["Payment Type", payment.paymentType],
    ["Amount", formatINR(payment.amount)],
    ["Payment Method", payment.paymentMethod],
    ["Transaction Reference", payment.transactionReference || "—"],
    ["Project Payment Status", paymentStatus],
  ];
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#201b34]/45 p-4 backdrop-blur-[2px]"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        aria-labelledby="payment-details-title"
        aria-modal="true"
        className="w-full max-w-[500px] overflow-hidden rounded-2xl bg-white shadow-2xl"
        role="dialog"
      >
        <div className="flex items-start justify-between border-b border-[#f0eff5] px-5 py-4">
          <div>
            <h2 className="text-[16px] font-semibold text-[#29283d]" id="payment-details-title">
              Payment Details
            </h2>
            <p className="mt-1 text-[10px] text-[#85869a]">{payment.id}</p>
          </div>
          <button aria-label="Close payment details" className="flex h-8 w-8 items-center justify-center rounded-lg text-[#88889a] hover:bg-[#f5f4fa]" onClick={onClose} type="button">
            <X size={16} />
          </button>
        </div>
        <div className="grid gap-3 p-5 sm:grid-cols-2">
          {rows.map(([label, value]) => (
            <div className="min-w-0 rounded-lg bg-[#faf9fd] p-3" key={label}>
              <p className="text-[9px] font-medium uppercase tracking-wide text-[#a0a0ae]">{label}</p>
              <p className="mt-1.5 break-words text-[11px] font-semibold text-[#44445a]">
                {value}
              </p>
            </div>
          ))}
          {payment.notes && (
            <div className="rounded-lg bg-[#faf9fd] p-3 sm:col-span-2">
              <p className="text-[9px] font-medium uppercase tracking-wide text-[#a0a0ae]">Notes</p>
              <p className="mt-1.5 whitespace-pre-wrap text-[11px] leading-5 text-[#55556a]">{payment.notes}</p>
            </div>
          )}
        </div>
        <div className="flex justify-end border-t border-[#f0eff5] px-5 py-3">
          <button className="h-9 rounded-lg border border-[#e7e5ef] px-4 text-[10px] font-semibold text-[#66667b] hover:bg-[#f8f7fb]" onClick={onClose} type="button">
            Close
          </button>
        </div>
      </section>
    </div>
  );
}

function DeletePaymentDialog({ payment, onCancel, onConfirm }) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#201b34]/45 p-4 backdrop-blur-[2px]"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onCancel();
      }}
    >
      <section aria-labelledby="delete-payment-title" aria-modal="true" className="w-full max-w-[420px] rounded-2xl bg-white p-6 shadow-2xl" role="alertdialog">
        <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-full bg-rose-50 text-rose-600">
          <Trash2 size={19} />
        </div>
        <h2 className="text-[16px] font-semibold text-[#29283d]" id="delete-payment-title">Delete this payment?</h2>
        <p className="mt-2 text-[12px] leading-5 text-[#77788b]">
          Delete the {formatINR(payment.amount)} payment for {payment.projectTitle}? The project balance will be recalculated.
        </p>
        <div className="mt-6 flex justify-end gap-2">
          <button className="h-10 rounded-lg border border-[#e7e5ef] px-4 text-[11px] font-semibold text-[#66667b] hover:bg-[#f8f7fb]" onClick={onCancel} type="button">Cancel</button>
          <button className="h-10 rounded-lg bg-rose-600 px-4 text-[11px] font-semibold text-white hover:bg-rose-700" onClick={onConfirm} type="button">Delete Payment</button>
        </div>
      </section>
    </div>
  );
}

export default function PaymentsManager() {
  const { clients } = useClients();
  const { projects, payments, ready, storageError, recordPayment, deletePayment } = usePayments();
  const today = useToday();
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("All");
  const [methodFilter, setMethodFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [sortBy, setSortBy] = useState("newest");
  const [formOpen, setFormOpen] = useState(false);
  const [detailsPayment, setDetailsPayment] = useState(null);
  const [deletingPayment, setDeletingPayment] = useState(null);
  const [toast, setToast] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!toast) return undefined;
    const timeout = window.setTimeout(() => setToast(""), 3200);
    return () => window.clearTimeout(timeout);
  }, [toast]);

  const clientById = useMemo(
    () => new Map(clients.map((client) => [client.id, client])),
    [clients],
  );
  const paymentsWithNames = useMemo(
    () =>
      payments.map((payment) => ({
        ...payment,
        clientName: clientById.get(payment.clientId)?.name || "Former client",
        projectPaymentStatus: getProjectPaymentTotals(
          projects.find((project) => project.id === payment.projectId),
        ).status,
      })),
    [clientById, payments, projects],
  );
  const totals = useMemo(() => getPaymentTotals(projects, today), [projects, today]);
  const stats = {
    received: totals.received,
    outstanding: totals.outstanding,
    transactions: payments.length,
    thisMonth: totals.thisMonth,
  };
  const filteredPayments = useMemo(() => {
    const query = search.trim().toLowerCase();
    const filtered = paymentsWithNames.filter((payment) => {
      const matchesSearch =
        !query ||
        payment.clientName.toLowerCase().includes(query) ||
        payment.projectTitle.toLowerCase().includes(query) ||
        payment.id.toLowerCase().includes(query) ||
        payment.transactionReference.toLowerCase().includes(query);
      return (
        matchesSearch &&
        (typeFilter === "All" || payment.paymentType === typeFilter) &&
        (methodFilter === "All" || payment.paymentMethod === methodFilter) &&
        (statusFilter === "All" || payment.projectPaymentStatus === statusFilter)
      );
    });
    return filtered.sort((first, second) =>
      sortBy === "oldest"
        ? first.paymentDate.localeCompare(second.paymentDate)
        : second.paymentDate.localeCompare(first.paymentDate),
    );
  }, [methodFilter, paymentsWithNames, search, sortBy, statusFilter, typeFilter]);

  function submitPayment(values) {
    const result = recordPayment(values);
    if (!result.ok) {
      setError(result.error);
      return result;
    }
    setError("");
    setToast(`${formatINR(result.payment.amount)} payment recorded.`);
    setFormOpen(false);
    return result;
  }

  function confirmDelete() {
    if (!deletingPayment) return;
    const result = deletePayment(deletingPayment.id);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setError("");
    setToast(`${formatINR(deletingPayment.amount)} payment deleted.`);
    setDeletingPayment(null);
  }

  const methodOptions = ["Cash", "Bank Transfer", "UPI", "Other"];
  const paymentTypes = ["Advance", "Partial", "Final"];

  return (
    <div className="space-y-5">
      <section className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.13em] text-violet-600">Workspace</p>
          <h1 className="text-[26px] font-bold tracking-tight text-[#242238]">Payments &amp; Earnings</h1>
          <p className="mt-1.5 text-[13px] text-[#85869a]">
            Track your income, received payments, and outstanding balances.
          </p>
        </div>
        <button className="inline-flex h-10 items-center gap-2 rounded-lg bg-violet-600 px-4 text-[11px] font-semibold text-white shadow-sm shadow-violet-200 transition hover:bg-violet-700" onClick={() => setFormOpen(true)} type="button">
          <Plus size={15} /> Record Payment
        </button>
      </section>

      {(storageError || error) && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-[11px] text-amber-800" role="alert">
          {error || storageError}
        </div>
      )}

      <section aria-label="Payment statistics" className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {cardConfig.map(({ title, key, icon: Icon, tone }) => (
          <article className="card p-4 sm:p-5" key={key}>
            <div className="flex items-start justify-between">
              <p className="text-[11px] font-medium text-[#85869a]">{title}</p>
              <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${toneClasses[tone]}`}>
                <Icon size={17} strokeWidth={1.9} />
              </span>
            </div>
            <p className="mt-3 text-[24px] font-bold tracking-tight text-[#242238]">
              {key === "transactions" ? stats[key] : formatINR(stats[key])}
            </p>
            <p className="mt-1 text-[9px] text-[#9999a9]">
              {key === "received"
                ? "Total received from clients"
                : key === "outstanding"
                  ? "Across agreed project balances"
                  : key === "transactions"
                    ? "Recorded received payments"
                    : `Payments received in ${new Intl.DateTimeFormat("en-IN", { month: "long", timeZone: "UTC" }).format(new Date(`${today}T00:00:00Z`))}`}
            </p>
          </article>
        ))}
      </section>

      <section className="card overflow-hidden">
        <div className="flex flex-col gap-3 p-4 sm:p-5">
          <div className="relative w-full xl:max-w-[320px]">
            <Search aria-hidden="true" className="absolute left-3 top-1/2 -translate-y-1/2 text-[#a2a1b0]" size={15} />
            <input
              aria-label="Search payments by client, project, or transaction"
              className="h-10 w-full rounded-lg border border-[#e9e8ef] bg-white pl-9 pr-3 text-[11px] text-[#323247] outline-none transition placeholder:text-[#aaa9b8] focus:border-violet-400 focus:ring-2 focus:ring-violet-100"
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search client, project, transaction..."
              type="search"
              value={search}
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <label className="sr-only" htmlFor="payment-type-filter">Filter by payment type</label>
            <select className={selectClassName} id="payment-type-filter" onChange={(event) => setTypeFilter(event.target.value)} value={typeFilter}>
              <option value="All">All payment types</option>
              {paymentTypes.map((type) => <option key={type}>{type}</option>)}
            </select>
            <label className="sr-only" htmlFor="payment-method-filter">Filter by payment method</label>
            <select className={selectClassName} id="payment-method-filter" onChange={(event) => setMethodFilter(event.target.value)} value={methodFilter}>
              <option value="All">All methods</option>
              {methodOptions.map((method) => <option key={method}>{method}</option>)}
            </select>
            <label className="sr-only" htmlFor="payment-status-filter">Filter by payment status</label>
            <select className={selectClassName} id="payment-status-filter" onChange={(event) => setStatusFilter(event.target.value)} value={statusFilter}>
              <option value="All">All project statuses</option>
              <option value="Paid">Paid</option>
              <option value="Partial">Partial</option>
              <option value="Pending">Pending</option>
            </select>
            <label className="sr-only" htmlFor="payment-sort">Sort payment history</label>
            <select className={selectClassName} id="payment-sort" onChange={(event) => setSortBy(event.target.value)} value={sortBy}>
              <option value="newest">Payment date: Newest first</option>
              <option value="oldest">Payment date: Oldest first</option>
            </select>
          </div>
        </div>
        <div className="overflow-x-auto">
          {filteredPayments.length ? (
            <table className="w-full min-w-[1120px] border-collapse text-left">
              <thead>
                <tr className="border-y border-[#f1f0f5] bg-[#fbfbfd] text-[9px] font-semibold uppercase tracking-[0.07em] text-[#9999a9]">
                  <th className="px-5 py-3 font-semibold">Transaction ID</th>
                  <th className="px-4 py-3 font-semibold">Client Name</th>
                  <th className="px-4 py-3 font-semibold">Project Name</th>
                  <th className="px-4 py-3 font-semibold">Payment Date</th>
                  <th className="px-4 py-3 font-semibold">Payment Type</th>
                  <th className="px-4 py-3 text-right font-semibold">Amount</th>
                  <th className="px-4 py-3 font-semibold">Method</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredPayments.map((payment) => (
                  <tr className="border-b border-[#f4f3f7] transition last:border-0 hover:bg-[#fcfbfe]" key={payment.id}>
                    <td className="max-w-[170px] truncate px-5 py-3.5 text-[9px] font-medium text-[#77788b]" title={payment.id}>
                      {payment.id}
                    </td>
                    <td className="px-4 py-3.5 text-[10px] text-[#55556a]">{payment.clientName}</td>
                    <td className="max-w-[190px] truncate px-4 py-3.5 text-[10px] text-[#55556a]">{payment.projectTitle}</td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-[10px] text-[#77788b]">{displayDate(payment.paymentDate)}</td>
                    <td className="px-4 py-3.5 text-[10px] text-[#77788b]">{payment.paymentType}</td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-right text-[11px] font-semibold text-[#3d3d51]">{formatINR(payment.amount)}</td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-[10px] text-[#77788b]">{payment.paymentMethod}</td>
                    <td className="px-4 py-3.5">
                      <PaymentStatusBadge status={payment.projectPaymentStatus} />
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex justify-end gap-1">
                        <button aria-label={`View transaction ${payment.id}`} className="flex h-8 w-8 items-center justify-center rounded-lg text-[#85869a] hover:bg-violet-50 hover:text-violet-700" onClick={() => setDetailsPayment(payment)} type="button">
                          <Eye size={14} />
                        </button>
                        <button aria-label={`Delete transaction ${payment.id}`} className="flex h-8 w-8 items-center justify-center rounded-lg text-[#85869a] hover:bg-rose-50 hover:text-rose-600" onClick={() => setDeletingPayment(payment)} type="button">
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="flex min-h-[220px] flex-col items-center justify-center px-6 text-center">
              <span className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-violet-50 text-violet-600"><Banknote size={19} /></span>
              <h2 className="text-[14px] font-semibold text-[#323247]">No payments found</h2>
              <p className="mt-1.5 max-w-[330px] text-[11px] leading-5 text-[#85869a]">Change the filters or record a payment to start your history.</p>
            </div>
          )}
        </div>
      </section>

      <section className="card p-4 sm:p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-[13px] font-semibold text-[#323247]">Project Balances</h2>
            <p className="mt-1 text-[10px] text-[#9999a9]">Based on agreed payments, not project budgets.</p>
          </div>
          <span className="inline-flex items-center gap-1 text-[9px] text-[#9999a9]"><ArrowDownRight size={12} /> Outstanding balance</span>
        </div>
        <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
          {projects.map((project) => {
            const balance = getProjectPaymentTotals(project);
            return (
              <Link className="flex items-center justify-between gap-3 rounded-lg border border-[#eeedf4] px-3 py-2.5 transition hover:border-violet-200 hover:bg-violet-50/30" href={`/projects/${encodeURIComponent(project.id)}`} key={project.id}>
                <span className="min-w-0">
                  <span className="block truncate text-[10px] font-semibold text-[#55556a]">{project.title}</span>
                  <span className="mt-1 block text-[9px] text-[#9999a9]">{balance.status} · received {formatINR(balance.received)}</span>
                </span>
                <span className={`shrink-0 text-[10px] font-semibold ${balance.outstanding ? "text-rose-600" : "text-emerald-600"}`}>{formatINR(balance.outstanding)}</span>
              </Link>
            );
          })}
        </div>
      </section>

      {formOpen && (
        <PaymentModal
          clients={clients}
          onClose={() => {
            setFormOpen(false);
            setError("");
          }}
          onSubmit={submitPayment}
          projects={projects}
        />
      )}
      {detailsPayment && (
        <PaymentDetailsModal
          onClose={() => setDetailsPayment(null)}
          payment={detailsPayment}
          paymentStatus={detailsPayment.projectPaymentStatus}
        />
      )}
      {deletingPayment && (
        <DeletePaymentDialog
          onCancel={() => setDeletingPayment(null)}
          onConfirm={confirmDelete}
          payment={deletingPayment}
        />
      )}
      {ready && toast && (
        <div aria-live="polite" className="fixed bottom-5 right-5 z-[60] flex max-w-[calc(100vw-2.5rem)] items-center gap-2 rounded-xl border border-emerald-100 bg-white px-4 py-3 text-[12px] font-medium text-[#3d6652] shadow-xl" role="status">
          <CheckCircle2 size={15} className="text-emerald-600" /> {toast}
        </div>
      )}
    </div>
  );
}
