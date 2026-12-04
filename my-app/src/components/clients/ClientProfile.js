"use client";

import Link from "next/link";
import {
  ArrowLeft,
  Building2,
  CalendarDays,
  CheckCircle2,
  CircleDollarSign,
  FolderKanban,
  Mail,
  MapPin,
  Phone,
  Wallet,
} from "lucide-react";
import useClients from "../../hooks/useClients";
import useProjects from "../../hooks/useProjects";
import {
  formatINR,
} from "../../lib/clientUtils";
import { getProjectPaymentTotals } from "../../lib/paymentUtils";

const projectStatusClasses = {
  "In Progress": "bg-blue-50 text-blue-700",
  Planning: "bg-violet-50 text-violet-700",
  "On Hold": "bg-amber-50 text-amber-700",
  Completed: "bg-emerald-50 text-emerald-700",
  Cancelled: "bg-slate-100 text-slate-600",
};

function displayDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

function ProfileStat({ label, value, icon: Icon, tone }) {
  return (
    <article className="card p-4">
      <div className="flex items-start justify-between gap-2">
        <p className="text-[10px] font-medium text-[#85869a]">{label}</p>
        <span className={`flex h-8 w-8 items-center justify-center rounded-lg ${tone}`}>
          <Icon size={15} />
        </span>
      </div>
      <p className="mt-3 text-[19px] font-bold tracking-tight text-[#29283d]">{value}</p>
    </article>
  );
}

function ClientInformation({ client }) {
  const information = [
    { label: "Email address", value: client.email, icon: Mail },
    { label: "Phone number", value: client.phone, icon: Phone },
    { label: "Company", value: client.company, icon: Building2 },
    { label: "Address", value: client.address || "Not provided", icon: MapPin },
    { label: "Created date", value: displayDate(client.createdAt), icon: CalendarDays },
  ];

  return (
    <section className="card p-5 sm:p-6">
      <h2 className="mb-5 text-[14px] font-semibold text-[#323247]">
        Client Information
      </h2>
      <div className="space-y-4">
        {information.map(({ label, value, icon: Icon }) => (
          <div className="flex items-start gap-3" key={label}>
            <Icon className="mt-0.5 shrink-0 text-[#9b9aaa]" size={15} />
            <div className="min-w-0">
              <p className="text-[9px] font-medium uppercase tracking-[0.07em] text-[#a0a0ae]">
                {label}
              </p>
              <p className="mt-1 break-words text-[11px] text-[#55556a]">{value}</p>
            </div>
          </div>
        ))}
      </div>
      <div className="mt-5 border-t border-[#f1f0f5] pt-4">
        <p className="text-[9px] font-medium uppercase tracking-[0.07em] text-[#a0a0ae]">
          Notes
        </p>
        <p className="mt-1.5 whitespace-pre-wrap text-[11px] leading-5 text-[#66667b]">
          {client.notes || "No notes have been added for this client."}
        </p>
      </div>
    </section>
  );
}

function ProjectHistory({ projects }) {
  return (
    <section className="card overflow-hidden">
      <div className="border-b border-[#f1f0f5] px-5 py-4 sm:px-6">
        <h2 className="text-[14px] font-semibold text-[#323247]">Project History</h2>
        <p className="mt-1 text-[10px] text-[#9999a9]">
          {projects.length} project{projects.length === 1 ? "" : "s"} associated with this client
        </p>
      </div>
      {projects.length ? (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] text-left">
            <thead>
              <tr className="border-b border-[#f1f0f5] bg-[#fbfbfd] text-[9px] font-semibold uppercase tracking-[0.07em] text-[#9999a9]">
                <th className="px-5 py-3 font-semibold sm:px-6">Project</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold">Budget</th>
                <th className="px-5 py-3 font-semibold sm:px-6">Deadline</th>
              </tr>
            </thead>
            <tbody>
              {projects.map((project) => (
                <tr className="border-b border-[#f4f3f7] last:border-0" key={project.id}>
                  <td className="px-5 py-3.5 text-[11px] font-medium text-[#44445a] sm:px-6">
                    {project.name}
                  </td>
                  <td className="px-4 py-3.5">
                    <span
                      className={`whitespace-nowrap rounded-full px-2.5 py-1 text-[9px] font-semibold ${
                        projectStatusClasses[project.status] ||
                        "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {project.status}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 text-[10px] text-[#66667b]">
                    {formatINR(project.budget)}
                  </td>
                  <td className="whitespace-nowrap px-5 py-3.5 text-[10px] text-[#77788b] sm:px-6">
                    {displayDate(project.deadline)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="px-6 py-10 text-center text-[11px] text-[#9999a9]">
          No project history is available for this client yet.
        </p>
      )}
    </section>
  );
}

function PaymentHistory({ payments }) {
  return (
    <section className="card overflow-hidden">
      <div className="border-b border-[#f1f0f5] px-5 py-4 sm:px-6">
        <h2 className="text-[14px] font-semibold text-[#323247]">Payment History</h2>
        <p className="mt-1 text-[10px] text-[#9999a9]">
          Recorded payments for this client
        </p>
      </div>
      {payments.length ? (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[570px] text-left">
            <thead>
              <tr className="border-b border-[#f1f0f5] bg-[#fbfbfd] text-[9px] font-semibold uppercase tracking-[0.07em] text-[#9999a9]">
                <th className="px-5 py-3 font-semibold sm:px-6">Transaction</th>
                <th className="px-4 py-3 font-semibold">Type</th>
                <th className="px-4 py-3 font-semibold">Date</th>
                <th className="px-4 py-3 font-semibold">Method</th>
                <th className="px-5 py-3 text-right font-semibold sm:px-6">Amount</th>
              </tr>
            </thead>
            <tbody>
              {payments.map((payment) => (
                <tr className="border-b border-[#f4f3f7] last:border-0" key={payment.id}>
                  <td className="px-5 py-3.5 text-[10px] text-[#55556a] sm:px-6">
                    {payment.notes || payment.transactionReference || "Payment received"}
                  </td>
                  <td className="px-4 py-3.5 text-[10px] text-[#77788b]">
                    {payment.paymentType}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 text-[10px] text-[#77788b]">
                    {displayDate(payment.paymentDate)}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 text-[10px] text-[#77788b]">
                    {payment.paymentMethod || "—"}
                  </td>
                  <td className="whitespace-nowrap px-5 py-3.5 text-right text-[10px] font-semibold text-[#44445a] sm:px-6">
                    {formatINR(payment.amount)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="px-6 py-10 text-center text-[11px] text-[#9999a9]">
          No payment history is available for this client yet.
        </p>
      )}
    </section>
  );
}

export default function ClientProfile({ id }) {
  const { clients, ready, storageError } = useClients();
  const { projects: workspaceProjects } = useProjects();
  const client = clients.find((item) => item.id === id);

  if (!ready) {
    return (
      <div
        aria-label="Loading client profile"
        className="card h-64 animate-pulse"
        role="status"
      />
    );
  }

  if (!client) {
    return (
      <section className="card flex min-h-[300px] flex-col items-center justify-center px-6 text-center">
        <h1 className="text-[18px] font-semibold text-[#29283d]">Client not found</h1>
        <p className="mt-2 text-[12px] text-[#85869a]">
          This client may have been removed from your workspace.
        </p>
        <Link
          className="mt-5 inline-flex items-center gap-2 text-[11px] font-semibold text-violet-600 hover:text-violet-800"
          href="/clients"
        >
          <ArrowLeft size={14} /> Back to clients
        </Link>
        {storageError && (
          <p className="mt-4 max-w-md text-[10px] text-amber-700" role="alert">
            {storageError}
          </p>
        )}
      </section>
    );
  }

  const linkedProjects = workspaceProjects.filter(
    (project) => project.clientId === client.id,
  );
  const projects = linkedProjects.map((project) => ({ ...project, name: project.title }));
  const payments = linkedProjects.flatMap((project) =>
    (Array.isArray(project.payments) ? project.payments : []).map((payment) => ({
      ...payment,
      notes: `${project.title}${payment.notes ? ` · ${payment.notes}` : ""}`,
    })),
  );
  const activeProjects = projects.filter(
    (project) => !["Completed", "Cancelled"].includes(project.status),
  ).length;
  const completedProjects = projects.filter(
    (project) => project.status === "Completed",
  ).length;
  const totalBudget = linkedProjects.reduce(
    (total, project) => total + (Number(project.budget) || 0),
    0,
  );
  const totalAgreedPayments = linkedProjects.reduce(
    (total, project) => total + (Number(project.agreedPayment) || 0),
    0,
  );
  const paymentsReceived = payments.reduce(
    (total, payment) => total + (Number(payment.amount) || 0),
    0,
  );
  const outstandingPayments = linkedProjects.reduce(
    (total, project) =>
      total + getProjectPaymentTotals(project).outstanding,
    0,
  );

  const profileStats = [
    {
      label: "Total Projects",
      value: projects.length,
      icon: FolderKanban,
      tone: "bg-violet-50 text-violet-600",
    },
    {
      label: "Active Projects",
      value: activeProjects,
      icon: CheckCircle2,
      tone: "bg-blue-50 text-blue-600",
    },
    {
      label: "Completed Projects",
      value: completedProjects,
      icon: CheckCircle2,
      tone: "bg-emerald-50 text-emerald-600",
    },
    {
      label: "Total Project Budget",
      value: formatINR(totalBudget),
      icon: CircleDollarSign,
      tone: "bg-amber-50 text-amber-600",
    },
    {
      label: "Total Agreed Payments",
      value: formatINR(totalAgreedPayments),
      icon: Wallet,
      tone: "bg-violet-50 text-violet-600",
    },
    {
      label: "Total Payments Received",
      value: formatINR(paymentsReceived),
      icon: Wallet,
      tone: "bg-emerald-50 text-emerald-600",
    },
    {
      label: "Outstanding Payments",
      value: formatINR(outstandingPayments),
      icon: CircleDollarSign,
      tone: "bg-rose-50 text-rose-600",
    },
  ];

  return (
    <div className="space-y-5">
      <div>
        <Link
          className="mb-4 inline-flex items-center gap-1.5 text-[11px] font-medium text-[#85869a] transition hover:text-violet-700"
          href="/clients"
        >
          <ArrowLeft size={14} /> Back to clients
        </Link>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-100 text-[14px] font-bold text-violet-700">
              {client.name
                .split(/\s+/)
                .slice(0, 2)
                .map((part) => part[0])
                .join("")
                .toUpperCase()}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-[23px] font-bold tracking-tight text-[#242238]">
                  {client.name}
                </h1>
                <span
                  className={`rounded-full px-2.5 py-1 text-[9px] font-semibold ${
                    client.status === "Active"
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {client.status}
                </span>
              </div>
              <p className="mt-1 text-[11px] text-[#85869a]">{client.company}</p>
            </div>
          </div>
          <span className="text-[10px] text-[#9999a9]">
            Client since {displayDate(client.createdAt)}
          </span>
        </div>
      </div>

      {storageError && (
        <div
          className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-[11px] text-amber-800"
          role="alert"
        >
          {storageError}
        </div>
      )}

      <section
        aria-label="Client statistics"
        className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4"
      >
        {profileStats.map((stat) => (
          <ProfileStat key={stat.label} {...stat} />
        ))}
      </section>

      <section className="grid grid-cols-1 gap-5 lg:grid-cols-[0.8fr_1.2fr]">
        <ClientInformation client={client} />
        <div className="card flex min-h-[220px] flex-col justify-center p-5 sm:p-6">
          <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
            <Building2 size={18} />
          </div>
          <h2 className="text-[14px] font-semibold text-[#323247]">
            Working together
          </h2>
          <p className="mt-2 max-w-[420px] text-[11px] leading-5 text-[#85869a]">
            {projects.length
              ? `${client.name} has ${projects.length} project${projects.length === 1 ? "" : "s"} in this workspace. Review project and payment history below.`
              : "There are no projects linked to this client yet. Their project and payment history will appear here when available."}
          </p>
        </div>
      </section>

      <ProjectHistory projects={projects} />
      <PaymentHistory payments={payments} />
    </div>
  );
}
