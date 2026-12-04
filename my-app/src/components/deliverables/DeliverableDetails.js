"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  CircleDot,
  ExternalLink,
  FileCheck2,
  Link2,
  Pencil,
  RefreshCw,
  Trash2,
} from "lucide-react";
import { DELIVERABLE_STATUSES } from "../../constants/projectData";
import useClients from "../../hooks/useClients";
import useDeliverables from "../../hooks/useDeliverables";
import DeliverableModal from "./DeliverableModal";
import FileAttachment from "./FileAttachment";
import { DeleteDeliverableDialog } from "./DeliverablesManager";

function formatDate(value, withTime = false) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
    ...(withTime ? { hour: "numeric", minute: "2-digit" } : {}),
  }).format(date);
}

const statusClasses = {
  Pending: "bg-amber-50 text-amber-700",
  Submitted: "bg-blue-50 text-blue-700",
  Approved: "bg-emerald-50 text-emerald-700",
  "Revision Required": "bg-rose-50 text-rose-700",
};

function StatusBadge({ status }) {
  return (
    <span className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-[9px] font-semibold ${statusClasses[status] || "bg-slate-100 text-slate-600"}`}>
      {status}
    </span>
  );
}

function HistoryTimeline({ history }) {
  if (!history.length) {
    return <p className="mt-4 text-[10px] text-[#9999a9]">No updates have been recorded.</p>;
  }

  return (
    <ol className="mt-5 space-y-4">
      {history
        .slice()
        .sort((first, second) => new Date(second.date) - new Date(first.date))
        .map((item) => {
          const Icon = item.action === "created" ? FileCheck2 : item.action === "status" ? RefreshCw : CircleDot;
          return (
            <li className="flex gap-3" key={item.id}>
              <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                item.status === "Approved"
                  ? "bg-emerald-50 text-emerald-600"
                  : item.status === "Revision Required"
                    ? "bg-rose-50 text-rose-600"
                    : "bg-violet-50 text-violet-600"
              }`}>
                <Icon size={14} />
              </span>
              <div className="min-w-0 flex-1 border-b border-[#f3f2f7] pb-3 last:border-0 last:pb-0">
                <p className="text-[11px] text-[#55556a]">{item.message}</p>
                <p className="mt-1 text-[9px] text-[#a0a0ae]">{formatDate(item.date, true)}</p>
              </div>
            </li>
          );
        })}
    </ol>
  );
}

export default function DeliverableDetails({ id }) {
  const router = useRouter();
  const { clients } = useClients();
  const {
    projects,
    ready,
    storageError,
    saveDeliverable,
    updateStatus,
    deleteDeliverable,
  } = useDeliverables();
  const [formOpen, setFormOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");

  if (!ready) {
    return (
      <div aria-label="Loading deliverable details" className="card h-64 animate-pulse" role="status" />
    );
  }

  const project = projects.find((item) =>
    item.deliverables?.some((deliverable) => deliverable.id === id),
  );
  const deliverable = project?.deliverables.find((item) => item.id === id);

  if (!deliverable || !project) {
    return (
      <section className="card flex min-h-[300px] flex-col items-center justify-center px-6 text-center">
        <h1 className="text-[18px] font-semibold text-[#29283d]">Deliverable not found</h1>
        <p className="mt-2 text-[12px] text-[#85869a]">
          This deliverable may have been removed from your workspace.
        </p>
        <Link className="mt-5 inline-flex items-center gap-2 text-[11px] font-semibold text-violet-600 hover:text-violet-800" href="/deliverables">
          <ArrowLeft size={14} /> Back to deliverables
        </Link>
      </section>
    );
  }

  const client = clients.find((item) => item.id === project.clientId);

  async function save(values) {
    const result = await saveDeliverable(values, deliverable);
    if (!result.ok) throw new Error(result.error);
    setFormOpen(false);
    setError(result.cleanupError || "");
    setToast("Deliverable details have been updated.");
  }

  function changeStatus(status) {
    const result = updateStatus(deliverable.id, status);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setError("");
    setToast(`Status changed to ${status}.`);
  }

  async function confirmDelete() {
    const result = await deleteDeliverable(deliverable.id);
    if (!result.ok) {
      setError(result.error);
      setDeleting(false);
      return;
    }
    if (result.cleanupError) setError(result.cleanupError);
    router.push("/deliverables");
  }

  return (
    <div className="space-y-5">
      <div>
        <Link className="mb-4 inline-flex items-center gap-1.5 text-[11px] font-medium text-[#85869a] transition hover:text-violet-700" href="/deliverables">
          <ArrowLeft size={14} /> Back to deliverables
        </Link>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-violet-600">
              Deliverable details
            </p>
            <h1 className="break-words text-[24px] font-bold tracking-tight text-[#242238]">
              {deliverable.title}
            </h1>
            <p className="mt-1.5 text-[11px] text-[#85869a]">
              {project.title} · {client?.name || "Former client"}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={deliverable.status} />
            <button
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#e7e5ef] bg-white px-3 text-[10px] font-semibold text-[#55556a] transition hover:bg-violet-50 hover:text-violet-700"
              onClick={() => setFormOpen(true)}
              type="button"
            >
              <Pencil size={13} /> Edit
            </button>
            <button
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-rose-100 bg-white px-3 text-[10px] font-semibold text-rose-600 transition hover:bg-rose-50"
              onClick={() => setDeleting(true)}
              type="button"
            >
              <Trash2 size={13} /> Delete
            </button>
          </div>
        </div>
      </div>

      {(storageError || error) && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-[11px] text-amber-800" role="alert">
          {error || storageError}
        </div>
      )}
      {toast && (
        <div aria-live="polite" className="rounded-lg border border-emerald-100 bg-emerald-50 px-4 py-3 text-[11px] text-emerald-800" role="status">
          {toast}
        </div>
      )}

      <div className="grid gap-5 xl:grid-cols-[1.1fr_0.9fr]">
        <section className="card p-5 sm:p-6">
          <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-[14px] font-semibold text-[#323247]">Deliverable Information</h2>
              <p className="mt-1 text-[10px] text-[#9999a9]">Submission details and current review status.</p>
            </div>
            <label className="sr-only" htmlFor="detail-deliverable-status">Update deliverable status</label>
            <select
              className="h-9 rounded-lg border border-[#e7e5ef] bg-white px-3 text-[10px] font-semibold text-[#55556a] outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100"
              id="detail-deliverable-status"
              onChange={(event) => changeStatus(event.target.value)}
              value={deliverable.status}
            >
              {DELIVERABLE_STATUSES.map((status) => <option key={status}>{status}</option>)}
            </select>
          </div>
          <p className="whitespace-pre-wrap text-[11px] leading-5 text-[#77788b]">
            {deliverable.description}
          </p>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl bg-[#faf9fd] p-3">
              <p className="text-[9px] font-medium uppercase tracking-wide text-[#a0a0ae]">Project</p>
              <Link className="mt-1.5 block truncate text-[11px] font-semibold text-violet-700 hover:text-violet-900" href={`/projects/${encodeURIComponent(project.id)}`}>
                {project.title}
              </Link>
            </div>
            <div className="rounded-xl bg-[#faf9fd] p-3">
              <p className="text-[9px] font-medium uppercase tracking-wide text-[#a0a0ae]">Client</p>
              {client ? (
                <Link className="mt-1.5 block truncate text-[11px] font-semibold text-violet-700 hover:text-violet-900" href={`/clients/${encodeURIComponent(client.id)}`}>
                  {client.name}
                </Link>
              ) : (
                <p className="mt-1.5 text-[11px] font-semibold text-[#55556a]">Former client</p>
              )}
            </div>
            <div className="rounded-xl bg-[#faf9fd] p-3">
              <p className="text-[9px] font-medium uppercase tracking-wide text-[#a0a0ae]">Submission Date</p>
              <p className="mt-1.5 inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#44445a]">
                <CalendarDays size={13} className="text-[#9999a9]" />
                {formatDate(deliverable.submissionDate)}
              </p>
            </div>
            <div className="rounded-xl bg-[#faf9fd] p-3">
              <p className="text-[9px] font-medium uppercase tracking-wide text-[#a0a0ae]">Created Date</p>
              <p className="mt-1.5 text-[11px] font-semibold text-[#44445a]">
                {formatDate(deliverable.createdAt, true)}
              </p>
            </div>
            <div className="rounded-xl bg-[#faf9fd] p-3">
              <p className="text-[9px] font-medium uppercase tracking-wide text-[#a0a0ae]">Last Updated</p>
              <p className="mt-1.5 text-[11px] font-semibold text-[#44445a]">
                {formatDate(deliverable.updatedAt, true)}
              </p>
            </div>
          </div>
        </section>

        <section className="card overflow-hidden">
          <div className="border-b border-[#f1f0f5] px-5 py-4 sm:px-6">
            <h2 className="text-[14px] font-semibold text-[#323247]">Update History</h2>
            <p className="mt-1 text-[10px] text-[#9999a9]">A timeline of deliverable activity.</p>
          </div>
          <div className="px-5 py-1 sm:px-6">
            <HistoryTimeline history={deliverable.history || []} />
          </div>
        </section>
      </div>

      <section className="card p-5 sm:p-6">
        <div className="mb-4">
          <h2 className="text-[14px] font-semibold text-[#323247]">Attachments &amp; Links</h2>
          <p className="mt-1 text-[10px] text-[#9999a9]">Files and external references included with this work.</p>
        </div>
        {deliverable.attachments?.length || deliverable.externalLinks?.length ? (
          <div className="grid gap-3 lg:grid-cols-2">
            {deliverable.attachments?.map((attachment) => (
              <FileAttachment attachment={attachment} key={attachment.id} />
            ))}
            {deliverable.externalLinks?.map((externalLink) => (
              <a
                className="flex min-w-0 items-center gap-3 rounded-lg border border-[#eeedf4] bg-white p-3 transition hover:border-violet-200 hover:bg-violet-50/30"
                href={externalLink.url}
                key={externalLink.id || externalLink.url}
                rel="noopener noreferrer"
                target="_blank"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                  <Link2 size={16} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[10px] font-semibold text-violet-700">
                    {externalLink.label || externalLink.url}
                  </span>
                  <span className="mt-1 block truncate text-[9px] text-[#9999a9]">{externalLink.url}</span>
                </span>
                <ExternalLink className="shrink-0 text-[#9999a9]" size={14} />
              </a>
            ))}
          </div>
        ) : (
          <p className="rounded-xl border border-dashed border-[#dedde7] px-4 py-8 text-center text-[10px] text-[#9999a9]">
            No attachments or external links have been added.
          </p>
        )}
      </section>

      {formOpen && (
        <DeliverableModal
          deliverable={deliverable}
          onClose={() => setFormOpen(false)}
          onSubmit={save}
          projects={projects}
        />
      )}
      {deleting && (
        <DeleteDeliverableDialog
          deliverable={deliverable}
          onCancel={() => setDeleting(false)}
          onConfirm={confirmDelete}
        />
      )}
    </div>
  );
}
