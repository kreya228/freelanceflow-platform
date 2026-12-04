"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  CircleDollarSign,
  Clock3,
  FileText,
  FolderKanban,
  Plus,
  RefreshCw,
  UserRound,
  Wallet,
} from "lucide-react";
import useClients from "../../hooks/useClients";
import useDeliverables from "../../hooks/useDeliverables";
import usePayments from "../../hooks/usePayments";
import useProjects from "../../hooks/useProjects";
import { formatINR } from "../../lib/clientUtils";
import { getProjectPaymentTotals } from "../../lib/paymentUtils";
import { calculateProjectProgress } from "../../lib/taskUtils";
import DeliverableModal from "../deliverables/DeliverableModal";
import PaymentModal from "../payments/PaymentModal";
import {
  ProjectPriorityBadge,
  ProjectProgress,
  ProjectStatusBadge,
} from "./ProjectVisuals";

const activityIcons = {
  created: FolderKanban,
  status: RefreshCw,
  task: CheckCircle2,
  payment: CircleDollarSign,
};

const taskStatusStyles = {
  Completed: "bg-emerald-50 text-emerald-700",
  "In Progress": "bg-blue-50 text-blue-700",
  "To Do": "bg-slate-100 text-slate-600",
};

function displayDate(value) {
  if (!value) return "—";
  const date = new Date(`${value.slice(0, 10)}T00:00:00`);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

function ProjectOverview({ project, client }) {
  const details = [
    { label: "Project Budget", value: formatINR(project.budget) },
    { label: "Agreed Payment", value: formatINR(project.agreedPayment) },
    { label: "Start Date", value: displayDate(project.startDate) },
    { label: "Deadline", value: displayDate(project.deadline) },
  ];

  return (
    <section className="card p-5 sm:p-6">
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-[14px] font-semibold text-[#323247]">
            Project Overview
          </h2>
          <p className="mt-1 text-[10px] text-[#9999a9]">
            Core details and client information.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <ProjectStatusBadge status={project.status} />
          <ProjectPriorityBadge priority={project.priority} />
        </div>
      </div>
      <p className="mb-5 whitespace-pre-wrap text-[11px] leading-5 text-[#77788b]">
        {project.description}
      </p>
      <div className="grid gap-3 sm:grid-cols-2">
        {details.map((detail) => (
          <div className="rounded-xl bg-[#faf9fd] p-3" key={detail.label}>
            <p className="text-[9px] font-medium uppercase tracking-[0.07em] text-[#a0a0ae]">
              {detail.label}
            </p>
            <p className="mt-1.5 text-[12px] font-semibold text-[#44445a]">
              {detail.value}
            </p>
          </div>
        ))}
      </div>
      <div className="mt-4 rounded-xl border border-[#f0eff5] p-3.5">
        <div className="flex items-center gap-2 text-[10px] font-medium text-[#9999a9]">
          <UserRound size={14} /> Client
        </div>
        {client ? (
          <Link
            className="mt-2 inline-flex flex-wrap items-center gap-2 text-[12px] font-semibold text-violet-700 hover:text-violet-900"
            href={`/clients/${encodeURIComponent(client.id)}`}
          >
            {client.name}
            <span className="font-normal text-[#9999a9]">· {client.company}</span>
          </Link>
        ) : (
          <p className="mt-2 text-[11px] text-[#77788b]">
            This project&apos;s client is no longer available.
          </p>
        )}
      </div>
    </section>
  );
}

function ProjectTasks({ project }) {
  const tasks = Array.isArray(project.tasks) ? project.tasks : [];
  const completedTasks = tasks.filter((task) => task.status === "Completed").length;
  const pendingTasks = tasks.filter((task) => task.status !== "Completed").length;
  const progress = calculateProjectProgress(project);

  return (
    <section className="card overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#f1f0f5] px-5 py-4 sm:px-6">
        <div>
          <h2 className="text-[14px] font-semibold text-[#323247]">Project Tasks</h2>
          <p className="mt-1 text-[10px] text-[#9999a9]">
            {completedTasks} completed · {pendingTasks} pending
          </p>
        </div>
        <Link
          className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#e9e7f2] px-3 text-[10px] font-semibold text-violet-700 transition hover:bg-violet-50"
          href="/tasks"
        >
          <Plus size={13} /> Add Task
        </Link>
      </div>
      <div className="p-5 sm:px-6">
        <div className="mb-4 rounded-xl bg-[#faf9fd] p-4">
          <div className="mb-2 flex items-center justify-between text-[10px]">
            <span className="font-medium text-[#77788b]">Overall progress</span>
            <span className="font-semibold text-[#44445a]">{progress}%</span>
          </div>
          <ProjectProgress project={project} />
        </div>
        {tasks.length ? (
          <ul className="divide-y divide-[#f3f2f7]">
            {tasks.map((task) => (
              <li
                className="flex flex-wrap items-center justify-between gap-2 py-3 first:pt-1 last:pb-1"
                key={task.id}
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  {task.status === "Completed" ? (
                    <CheckCircle2 className="shrink-0 text-emerald-500" size={15} />
                  ) : (
                    <Clock3 className="shrink-0 text-[#aaa9b8]" size={15} />
                  )}
                  <span className="text-[11px] text-[#55556a]">{task.title}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[9px] text-[#9999a9]">
                    {displayDate(task.dueDate)}
                  </span>
                  <span
                    className={`rounded-full px-2 py-1 text-[9px] font-medium ${
                      taskStatusStyles[task.status] || "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {task.status}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="py-5 text-center text-[10px] text-[#9999a9]">
            No tasks have been added to this project yet.
          </p>
        )}
      </div>
    </section>
  );
}

function ProjectDeliverables({ project, onAdd }) {
  const deliverables = Array.isArray(project.deliverables)
    ? project.deliverables
    : [];

  return (
    <section className="card overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#f1f0f5] px-5 py-4 sm:px-6">
        <div>
          <h2 className="text-[14px] font-semibold text-[#323247]">Deliverables</h2>
          <p className="mt-1 text-[10px] text-[#9999a9]">
            Files and handoffs for this project.
          </p>
        </div>
        <button
          className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#e9e7f2] px-3 text-[10px] font-semibold text-violet-700 transition hover:bg-violet-50"
          onClick={onAdd}
          type="button"
        >
          <Plus size={13} /> Add Deliverable
        </button>
      </div>
      {deliverables.length ? (
        <ul className="divide-y divide-[#f3f2f7] px-5 sm:px-6">
          {deliverables.map((deliverable) => (
            <li
              className="flex items-center gap-3 py-3.5"
              key={deliverable.id}
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-50 text-violet-600">
                <FileText size={14} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[11px] font-medium text-[#55556a]">
                  {deliverable.title}
                </span>
                <span className="mt-1 block text-[9px] text-[#9999a9]">
                  Submission {displayDate(deliverable.submissionDate || deliverable.dueDate)}
                  {deliverable.attachments?.length ? ` · ${deliverable.attachments.length} file${deliverable.attachments.length === 1 ? "" : "s"}` : ""}
                  {deliverable.externalLinks?.length ? ` · ${deliverable.externalLinks.length} link${deliverable.externalLinks.length === 1 ? "" : "s"}` : ""}
                </span>
              </span>
              <span className="text-right text-[9px] font-medium text-[#77788b]">
                {deliverable.status}
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="px-6 py-8 text-center text-[10px] text-[#9999a9]">
          No deliverables are attached to this project yet.
        </p>
      )}
    </section>
  );
}

function PaymentOverview({ project, onRecordPayment }) {
  const payments = Array.isArray(project.payments) ? project.payments : [];
  const { agreedPayment, received, outstanding, status } =
    getProjectPaymentTotals(project);

  return (
    <section className="card overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#f1f0f5] px-5 py-4 sm:px-6">
        <div>
          <h2 className="text-[14px] font-semibold text-[#323247]">Payment Overview</h2>
          <p className="mt-1 text-[10px] text-[#9999a9]">
            Project budget, agreed amount, and received transactions.
          </p>
        </div>
        <button
          className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#e9e7f2] px-3 text-[10px] font-semibold text-violet-700 transition hover:bg-violet-50"
          onClick={onRecordPayment}
          type="button"
        >
          <Plus size={13} /> Record Payment
        </button>
      </div>
      <div className="grid grid-cols-1 gap-3 p-5 sm:grid-cols-2 sm:px-6">
        {[
          { label: "Project Budget", amount: project.budget, icon: CircleDollarSign },
          { label: "Agreed Payment", amount: agreedPayment, icon: Wallet },
          { label: "Total Received", amount: received, icon: CheckCircle2 },
          { label: "Outstanding", amount: outstanding, icon: CircleDollarSign },
        ].map(({ label, amount, icon: Icon }) => (
          <div className="rounded-xl bg-[#faf9fd] p-3.5" key={label}>
            <div className="flex items-center gap-1.5 text-[9px] text-[#9999a9]">
              <Icon size={13} /> {label}
            </div>
            <p className="mt-2 text-[14px] font-semibold text-[#3d3d51]">
              {formatINR(amount)}
            </p>
          </div>
        ))}
      </div>
      <div className="flex items-center justify-between border-t border-[#f1f0f5] px-5 py-3 sm:px-6">
        <span className="text-[10px] font-medium text-[#85869a]">Payment Status</span>
        <span className={`rounded-full px-2.5 py-1 text-[9px] font-semibold ${
          status === "Paid"
            ? "bg-emerald-50 text-emerald-700"
            : status === "Partial"
              ? "bg-orange-50 text-orange-700"
              : "bg-rose-50 text-rose-700"
        }`}>{status}</span>
      </div>
      {payments.length ? (
        <div className="overflow-x-auto border-t border-[#f1f0f5]">
          <table className="w-full min-w-[550px] text-left">
            <thead>
              <tr className="bg-[#fbfbfd] text-[9px] font-semibold uppercase tracking-[0.07em] text-[#9999a9]">
                <th className="px-5 py-3 font-semibold sm:px-6">Type</th>
                <th className="px-4 py-3 font-semibold">Date</th>
                <th className="px-4 py-3 font-semibold">Method</th>
                <th className="px-5 py-3 text-right font-semibold sm:px-6">Amount</th>
              </tr>
            </thead>
            <tbody>
              {payments.map((payment) => (
                <tr className="border-t border-[#f4f3f7]" key={payment.id}>
                  <td className="px-5 py-3 text-[10px] text-[#55556a] sm:px-6">
                    {payment.paymentType}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-[10px] text-[#77788b]">
                    {displayDate(payment.paymentDate)}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-[10px] text-[#77788b]">
                    {payment.paymentMethod || "—"}
                  </td>
                  <td className="whitespace-nowrap px-5 py-3 text-right text-[10px] font-semibold text-[#44445a] sm:px-6">
                    {formatINR(payment.amount)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="border-t border-[#f1f0f5] px-6 py-6 text-center text-[10px] text-[#9999a9]">
          No payments have been recorded for this project yet.
        </p>
      )}
    </section>
  );
}

function ProjectActivity({ project }) {
  const activity = Array.isArray(project.activity) ? project.activity : [];
  const sortedActivity = [...activity].sort(
    (first, second) => new Date(second.date) - new Date(first.date),
  );

  return (
    <section className="card p-5 sm:p-6">
      <h2 className="text-[14px] font-semibold text-[#323247]">Project Activity</h2>
      <p className="mt-1 text-[10px] text-[#9999a9]">
        Recent updates from this project.
      </p>
      {sortedActivity.length ? (
        <ul className="mt-5 space-y-4">
          {sortedActivity.map((item) => {
            const Icon = activityIcons[item.type] || RefreshCw;
            return (
              <li className="flex gap-3" key={item.id}>
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-violet-50 text-violet-600">
                  <Icon size={14} />
                </span>
                <div className="min-w-0 flex-1 border-b border-[#f3f2f7] pb-3 last:border-0 last:pb-0">
                  <p className="text-[11px] text-[#55556a]">{item.message}</p>
                  <p className="mt-1 text-[9px] text-[#a0a0ae]">
                    {displayDate(item.date)}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="mt-5 text-[10px] text-[#9999a9]">
          No activity has been recorded yet.
        </p>
      )}
    </section>
  );
}

export default function ProjectDetails({ id }) {
  const { projects, ready, storageError } = useProjects();
  const { clients } = useClients();
  const { saveDeliverable } = useDeliverables();
  const { recordPayment } = usePayments();
  const [deliverableFormOpen, setDeliverableFormOpen] = useState(false);
  const [paymentFormOpen, setPaymentFormOpen] = useState(false);
  const [deliverableToast, setDeliverableToast] = useState("");
  const project = projects.find((item) => item.id === id);

  useEffect(() => {
    if (!deliverableToast) return undefined;
    const timeout = window.setTimeout(() => setDeliverableToast(""), 3200);
    return () => window.clearTimeout(timeout);
  }, [deliverableToast]);

  if (!ready) {
    return (
      <div
        aria-label="Loading project details"
        className="card h-64 animate-pulse"
        role="status"
      />
    );
  }

  if (!project) {
    return (
      <section className="card flex min-h-[300px] flex-col items-center justify-center px-6 text-center">
        <h1 className="text-[18px] font-semibold text-[#29283d]">Project not found</h1>
        <p className="mt-2 text-[12px] text-[#85869a]">
          This project may have been removed from your workspace.
        </p>
        <Link
          className="mt-5 inline-flex items-center gap-2 text-[11px] font-semibold text-violet-600 hover:text-violet-800"
          href="/projects"
        >
          <ArrowLeft size={14} /> Back to projects
        </Link>
        {storageError && (
          <p className="mt-4 max-w-md text-[10px] text-amber-700" role="alert">
            {storageError}
          </p>
        )}
      </section>
    );
  }

  const client = clients.find((item) => item.id === project.clientId);

  async function createProjectDeliverable(values) {
    const result = await saveDeliverable(values);
    if (!result.ok) throw new Error(result.error);
    setDeliverableFormOpen(false);
    setDeliverableToast(`${values.title} has been added.`);
  }

  function createProjectPayment(values) {
    const result = recordPayment(values);
    if (!result.ok) return result;
    setPaymentFormOpen(false);
    setDeliverableToast(`${formatINR(result.payment.amount)} payment recorded.`);
    return result;
  }

  return (
    <div className="space-y-5">
      <div>
        <Link
          className="mb-4 inline-flex items-center gap-1.5 text-[11px] font-medium text-[#85869a] transition hover:text-violet-700"
          href="/projects"
        >
          <ArrowLeft size={14} /> Back to projects
        </Link>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-violet-600">
              Project details
            </p>
            <h1 className="text-[24px] font-bold tracking-tight text-[#242238]">
              {project.title}
            </h1>
            <p className="mt-1.5 text-[11px] text-[#85869a]">
              {client?.name || "Former client"} · Created{" "}
              {displayDate(project.createdAt)}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <ProjectStatusBadge status={project.status} />
            <ProjectPriorityBadge priority={project.priority} />
          </div>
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
      {deliverableToast && (
        <div
          aria-live="polite"
          className="rounded-lg border border-emerald-100 bg-emerald-50 px-4 py-3 text-[11px] text-emerald-800"
          role="status"
        >
          {deliverableToast}
        </div>
      )}

      <section className="grid grid-cols-1 gap-5 xl:grid-cols-[1.05fr_0.95fr]">
        <ProjectOverview client={client} project={project} />
        <ProjectTasks project={project} />
      </section>

      <section className="grid grid-cols-1 gap-5 xl:grid-cols-[0.95fr_1.05fr]">
        <ProjectDeliverables
          onAdd={() => setDeliverableFormOpen(true)}
          project={project}
        />
        <PaymentOverview
          onRecordPayment={() => setPaymentFormOpen(true)}
          project={project}
        />
      </section>

      <ProjectActivity project={project} />
      {deliverableFormOpen && (
        <DeliverableModal
          initialProjectId={project.id}
          onClose={() => setDeliverableFormOpen(false)}
          onSubmit={createProjectDeliverable}
          projects={projects}
        />
      )}
      {paymentFormOpen && (
        <PaymentModal
          clients={clients}
          initialProjectId={project.id}
          onClose={() => setPaymentFormOpen(false)}
          onSubmit={createProjectPayment}
          projects={projects}
        />
      )}
    </div>
  );
}
