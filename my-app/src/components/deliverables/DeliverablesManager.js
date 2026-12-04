"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Eye,
  FileCheck2,
  FileText,
  Grid2X2,
  Link2,
  List,
  Pencil,
  Plus,
  Search,
  Send,
  Trash2,
} from "lucide-react";
import useClients from "../../hooks/useClients";
import useDeliverables from "../../hooks/useDeliverables";
import { DELIVERABLE_STATUSES } from "../../constants/projectData";
import { formatFileSize } from "../../lib/deliverableFiles";
import DeliverableModal from "./DeliverableModal";

const statusClasses = {
  Pending: "bg-amber-50 text-amber-700",
  Submitted: "bg-blue-50 text-blue-700",
  Approved: "bg-emerald-50 text-emerald-700",
  "Revision Required": "bg-rose-50 text-rose-700",
};

const statisticCards = [
  { title: "Total Deliverables", key: "total", icon: FileCheck2, tone: "violet" },
  { title: "Pending", key: "pending", icon: FileText, tone: "amber" },
  { title: "Submitted", key: "submitted", icon: Send, tone: "blue" },
  { title: "Approved", key: "approved", icon: CheckCircle2, tone: "green" },
  { title: "Revision Required", key: "revision", icon: Trash2, tone: "rose" },
];

const toneClasses = {
  violet: "bg-violet-50 text-violet-600",
  amber: "bg-amber-50 text-amber-600",
  blue: "bg-blue-50 text-blue-600",
  green: "bg-emerald-50 text-emerald-600",
  rose: "bg-rose-50 text-rose-600",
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

function DeliverableStatusBadge({ status }) {
  return (
    <span className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-[9px] font-semibold ${statusClasses[status] || "bg-slate-100 text-slate-600"}`}>
      {status}
    </span>
  );
}

function StatusSelect({ deliverable, onChange }) {
  return (
    <select
      aria-label={`Update status for ${deliverable.title}`}
      className="h-8 max-w-[145px] rounded-lg border border-[#e7e5ef] bg-white px-2 text-[10px] font-medium text-[#55556a] outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100"
      onChange={(event) => onChange(deliverable, event.target.value)}
      value={deliverable.status}
    >
      {DELIVERABLE_STATUSES.map((status) => (
        <option key={status}>{status}</option>
      ))}
    </select>
  );
}

function AttachmentsSummary({ deliverable }) {
  const files = deliverable.attachments || [];
  const links = deliverable.externalLinks || [];
  const firstFile = files[0];
  const firstLink = links[0];

  if (!firstFile && !firstLink) {
    return <span className="text-[10px] text-[#a0a0ae]">No attachment</span>;
  }

  return (
    <div className="flex min-w-0 flex-col gap-1">
      {firstFile && (
        <span className="inline-flex max-w-[160px] items-center gap-1.5 truncate text-[9px] font-medium text-[#66667b]">
          <FileText className="shrink-0 text-violet-500" size={12} />
          <span className="truncate">{firstFile.name}</span>
          <span className="shrink-0 text-[#aaa9b8]">{formatFileSize(firstFile.size || 0)}</span>
        </span>
      )}
      {firstLink && (
        <a
          className="inline-flex max-w-[160px] items-center gap-1.5 truncate text-[9px] font-medium text-violet-700 hover:underline"
          href={firstLink.url}
          rel="noopener noreferrer"
          target="_blank"
        >
          <Link2 className="shrink-0" size={12} />
          <span className="truncate">{firstLink.label || firstLink.url}</span>
        </a>
      )}
      {(files.length + links.length) > 1 && (
        <span className="text-[8px] text-[#9999a9]">
          +{files.length + links.length - 1} more
        </span>
      )}
    </div>
  );
}

function DeliverableTable({ deliverables, onEdit, onDelete, onStatusChange }) {
  if (deliverables.length === 0) return <EmptyDeliverables />;
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[1120px] border-collapse text-left">
        <thead>
          <tr className="border-y border-[#f1f0f5] bg-[#fbfbfd] text-[9px] font-semibold uppercase tracking-[0.07em] text-[#9999a9]">
            <th className="px-5 py-3 font-semibold">Deliverable Name</th>
            <th className="px-4 py-3 font-semibold">Project Name</th>
            <th className="px-4 py-3 font-semibold">Client Name</th>
            <th className="px-4 py-3 font-semibold">Submission Date</th>
            <th className="px-4 py-3 font-semibold">Attachment</th>
            <th className="px-4 py-3 font-semibold">Status</th>
            <th className="px-4 py-3 font-semibold">Last Updated</th>
            <th className="px-5 py-3 text-right font-semibold">Actions</th>
          </tr>
        </thead>
        <tbody>
          {deliverables.map((item) => (
            <tr className="border-b border-[#f4f3f7] transition last:border-0 hover:bg-[#fcfbfe]" key={item.id}>
              <td className="max-w-[200px] px-5 py-3.5">
                <Link
                  className="block truncate text-[11px] font-semibold text-[#3d3d51] hover:text-violet-700"
                  href={`/deliverables/${encodeURIComponent(item.id)}`}
                >
                  {item.title}
                </Link>
              </td>
              <td className="max-w-[180px] truncate px-4 py-3.5 text-[10px] text-[#77788b]">
                {item.projectTitle}
              </td>
              <td className="px-4 py-3.5 text-[10px] text-[#77788b]">
                {item.clientName || "Former client"}
              </td>
              <td className="whitespace-nowrap px-4 py-3.5 text-[10px] text-[#77788b]">
                {displayDate(item.submissionDate)}
              </td>
              <td className="px-4 py-3.5"><AttachmentsSummary deliverable={item} /></td>
              <td className="px-4 py-3.5">
                <StatusSelect deliverable={item} onChange={onStatusChange} />
              </td>
              <td className="whitespace-nowrap px-4 py-3.5 text-[10px] text-[#77788b]">
                {displayDate(item.updatedAt)}
              </td>
              <td className="px-5 py-3.5">
                <div className="flex justify-end gap-1">
                  <Link
                    aria-label={`View ${item.title}`}
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-[#85869a] transition hover:bg-violet-50 hover:text-violet-700"
                    href={`/deliverables/${encodeURIComponent(item.id)}`}
                  >
                    <Eye size={14} />
                  </Link>
                  <button
                    aria-label={`Edit ${item.title}`}
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-[#85869a] transition hover:bg-violet-50 hover:text-violet-700"
                    onClick={() => onEdit(item)}
                    type="button"
                  >
                    <Pencil size={14} />
                  </button>
                  <button
                    aria-label={`Delete ${item.title}`}
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-[#85869a] transition hover:bg-rose-50 hover:text-rose-600"
                    onClick={() => onDelete(item)}
                    type="button"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function DeliverableGrid({ deliverables, onEdit, onDelete, onStatusChange }) {
  if (deliverables.length === 0) return <EmptyDeliverables />;
  return (
    <div className="grid gap-3 p-4 sm:grid-cols-2 sm:p-5 xl:grid-cols-3">
      {deliverables.map((item) => (
        <article className="flex min-h-[245px] flex-col rounded-xl border border-[#eeedf4] bg-white p-4 transition hover:-translate-y-0.5 hover:shadow-md" key={item.id}>
          <div className="flex items-start justify-between gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
              <FileCheck2 size={16} />
            </span>
            <StatusSelect deliverable={item} onChange={onStatusChange} />
          </div>
          <Link
            className="mt-4 line-clamp-2 text-[13px] font-semibold leading-5 text-[#323247] hover:text-violet-700"
            href={`/deliverables/${encodeURIComponent(item.id)}`}
          >
            {item.title}
          </Link>
          <p className="mt-1 truncate text-[10px] text-[#85869a]">
            {item.projectTitle} · {item.clientName || "Former client"}
          </p>
          <p className="mt-3 line-clamp-2 min-h-[32px] text-[10px] leading-4 text-[#77788b]">
            {item.description}
          </p>
          <div className="mt-3 flex items-center justify-between gap-2 text-[9px] text-[#9999a9]">
            <span>Submission</span>
            <span className="font-medium text-[#66667b]">{displayDate(item.submissionDate)}</span>
          </div>
          <div className="mt-3 border-t border-[#f1f0f5] pt-3">
            <AttachmentsSummary deliverable={item} />
          </div>
          <div className="mt-auto flex items-center justify-end gap-1 border-t border-[#f1f0f5] pt-3">
            <Link
              className="mr-auto inline-flex items-center gap-1 text-[10px] font-semibold text-violet-700 hover:text-violet-900"
              href={`/deliverables/${encodeURIComponent(item.id)}`}
            >
              <Eye size={13} /> Details
            </Link>
            <button
              aria-label={`Edit ${item.title}`}
              className="flex h-8 w-8 items-center justify-center rounded-lg text-[#85869a] hover:bg-violet-50 hover:text-violet-700"
              onClick={() => onEdit(item)}
              type="button"
            >
              <Pencil size={14} />
            </button>
            <button
              aria-label={`Delete ${item.title}`}
              className="flex h-8 w-8 items-center justify-center rounded-lg text-[#85869a] hover:bg-rose-50 hover:text-rose-600"
              onClick={() => onDelete(item)}
              type="button"
            >
              <Trash2 size={14} />
            </button>
          </div>
        </article>
      ))}
    </div>
  );
}

function EmptyDeliverables() {
  return (
    <div className="flex min-h-[230px] flex-col items-center justify-center px-6 text-center">
      <span className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
        <FileCheck2 size={19} />
      </span>
      <h2 className="text-[14px] font-semibold text-[#323247]">No deliverables found</h2>
      <p className="mt-1.5 max-w-[330px] text-[11px] leading-5 text-[#85869a]">
        Change your search or filters, or add a deliverable to a project.
      </p>
    </div>
  );
}

function Toast({ message }) {
  if (!message) return null;
  return (
    <div
      aria-live="polite"
      className="fixed bottom-5 right-5 z-[60] flex max-w-[calc(100vw-2.5rem)] items-center gap-2 rounded-xl border border-emerald-100 bg-white px-4 py-3 text-[12px] font-medium text-[#3d6652] shadow-xl"
      role="status"
    >
      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
        <CheckCircle2 size={13} />
      </span>
      {message}
    </div>
  );
}

export function DeleteDeliverableDialog({ deliverable, onCancel, onConfirm }) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#201b34]/45 p-4 backdrop-blur-[2px]"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onCancel();
      }}
    >
      <section
        aria-labelledby="delete-deliverable-title"
        aria-modal="true"
        className="w-full max-w-[420px] rounded-2xl bg-white p-6 shadow-2xl"
        role="alertdialog"
      >
        <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-full bg-rose-50 text-rose-600">
          <Trash2 size={19} />
        </div>
        <h2 className="text-[16px] font-semibold text-[#29283d]" id="delete-deliverable-title">
          Delete {deliverable.title}?
        </h2>
        <p className="mt-2 text-[12px] leading-5 text-[#77788b]">
          This will remove the deliverable and its stored file attachments.
        </p>
        <div className="mt-6 flex justify-end gap-2">
          <button className="h-10 rounded-lg border border-[#e7e5ef] px-4 text-[11px] font-semibold text-[#66667b] hover:bg-[#f8f7fb]" onClick={onCancel} type="button">
            Cancel
          </button>
          <button className="h-10 rounded-lg bg-rose-600 px-4 text-[11px] font-semibold text-white hover:bg-rose-700" onClick={onConfirm} type="button">
            Delete Deliverable
          </button>
        </div>
      </section>
    </div>
  );
}

export default function DeliverablesManager() {
  const { clients, storageError: clientStorageError } = useClients();
  const {
    projects,
    ready,
    storageError,
    saveDeliverable,
    updateStatus,
    deleteDeliverable,
  } = useDeliverables();
  const [search, setSearch] = useState("");
  const [projectFilter, setProjectFilter] = useState("All");
  const [clientFilter, setClientFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [sortBy, setSortBy] = useState("newest");
  const [view, setView] = useState("list");
  const [formOpen, setFormOpen] = useState(false);
  const [editingDeliverable, setEditingDeliverable] = useState(null);
  const [deletingDeliverable, setDeletingDeliverable] = useState(null);
  const [toast, setToast] = useState("");
  const [actionError, setActionError] = useState("");

  useEffect(() => {
    if (!toast) return undefined;
    const timeout = window.setTimeout(() => setToast(""), 3200);
    return () => window.clearTimeout(timeout);
  }, [toast]);

  const clientById = useMemo(
    () => new Map(clients.map((client) => [client.id, client])),
    [clients],
  );
  const deliverables = useMemo(
    () =>
      projects.flatMap((project) =>
        (project.deliverables || []).map((deliverable) => ({
          ...deliverable,
          projectId: project.id,
          projectTitle: project.title,
          clientId: project.clientId,
          clientName: clientById.get(project.clientId)?.name || "",
        })),
      ),
    [clientById, projects],
  );
  const counts = useMemo(
    () => ({
      total: deliverables.length,
      pending: deliverables.filter((item) => item.status === "Pending").length,
      submitted: deliverables.filter((item) => item.status === "Submitted").length,
      approved: deliverables.filter((item) => item.status === "Approved").length,
      revision: deliverables.filter((item) => item.status === "Revision Required").length,
    }),
    [deliverables],
  );
  const filteredDeliverables = useMemo(() => {
    const query = search.trim().toLowerCase();
    const filtered = deliverables.filter((item) => {
      const matchesSearch =
        !query ||
        item.title.toLowerCase().includes(query) ||
        item.projectTitle.toLowerCase().includes(query) ||
        item.clientName.toLowerCase().includes(query);
      return (
        matchesSearch &&
        (projectFilter === "All" || item.projectId === projectFilter) &&
        (clientFilter === "All" || item.clientId === clientFilter) &&
        (statusFilter === "All" || item.status === statusFilter)
      );
    });
    return filtered.sort((first, second) =>
      sortBy === "oldest"
        ? first.submissionDate.localeCompare(second.submissionDate)
        : second.submissionDate.localeCompare(first.submissionDate),
    );
  }, [clientFilter, deliverables, projectFilter, search, sortBy, statusFilter]);

  function openForm(deliverable = null) {
    setEditingDeliverable(deliverable);
    setActionError("");
    setFormOpen(true);
  }

  async function save(values) {
    const result = await saveDeliverable(values, editingDeliverable);
    if (!result.ok) throw new Error(result.error);
    setToast(
      editingDeliverable
        ? `${values.title} has been updated.`
        : `${values.title} has been added.`,
    );
    setActionError(result.cleanupError || "");
    setFormOpen(false);
    setEditingDeliverable(null);
  }

  function changeStatus(deliverable, status) {
    const result = updateStatus(deliverable.id, status);
    if (!result.ok) {
      setActionError(result.error);
      return;
    }
    setActionError("");
    setToast(`${deliverable.title} marked ${status.toLowerCase()}.`);
  }

  async function confirmDelete() {
    if (!deletingDeliverable) return;
    const result = await deleteDeliverable(deletingDeliverable.id);
    if (!result.ok) {
      setActionError(result.error);
      return;
    }
    setToast(`${deletingDeliverable.title} has been deleted.`);
    setActionError(result.cleanupError || "");
    setDeletingDeliverable(null);
  }

  const effectiveStorageError = storageError || clientStorageError;

  return (
    <div className="space-y-5">
      <section className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.13em] text-violet-600">
            Workspace
          </p>
          <h1 className="text-[26px] font-bold tracking-tight text-[#242238]">
            Deliverables
          </h1>
          <p className="mt-1.5 text-[13px] text-[#85869a]">
            Manage project submissions and track client approvals.
          </p>
        </div>
        <button
          className="inline-flex h-10 items-center gap-2 rounded-lg bg-violet-600 px-4 text-[11px] font-semibold text-white shadow-sm shadow-violet-200 transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-50"
          disabled={!projects.length}
          onClick={() => openForm()}
          type="button"
        >
          <Plus size={15} /> Add New Deliverable
        </button>
      </section>

      {effectiveStorageError && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-[11px] text-amber-800" role="alert">
          {effectiveStorageError}
        </div>
      )}
      {actionError && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-[11px] text-rose-700" role="alert">
          {actionError}
        </div>
      )}
      {!projects.length && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3">
          <p className="text-[11px] text-amber-900">Create a project before adding deliverables.</p>
          <Link className="text-[11px] font-semibold text-violet-700 hover:text-violet-900" href="/projects">Create a project</Link>
        </div>
      )}

      <section aria-label="Deliverable statistics" className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">
        {statisticCards.map(({ title, key, icon: Icon, tone }) => (
          <article className="card p-4 sm:p-5" key={key}>
            <div className="flex items-start justify-between">
              <p className="text-[11px] font-medium text-[#85869a]">{title}</p>
              <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${toneClasses[tone]}`}>
                <Icon size={17} strokeWidth={1.9} />
              </span>
            </div>
            <p className="mt-3 text-[24px] font-bold tracking-tight text-[#242238]">{counts[key]}</p>
          </article>
        ))}
      </section>

      <section className="card overflow-hidden">
        <div className="flex flex-col gap-3 p-4 sm:p-5">
          <div className="relative w-full xl:max-w-[310px]">
            <Search aria-hidden="true" className="absolute left-3 top-1/2 -translate-y-1/2 text-[#a2a1b0]" size={15} />
            <input
              aria-label="Search deliverables, projects, or clients"
              className="h-10 w-full rounded-lg border border-[#e9e8ef] bg-white pl-9 pr-3 text-[11px] text-[#323247] outline-none transition placeholder:text-[#aaa9b8] focus:border-violet-400 focus:ring-2 focus:ring-violet-100"
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search deliverables, projects, clients..."
              type="search"
              value={search}
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <label className="sr-only" htmlFor="deliverable-project-filter">Filter by project</label>
            <select className={selectClassName} id="deliverable-project-filter" onChange={(event) => setProjectFilter(event.target.value)} value={projectFilter}>
              <option value="All">All projects</option>
              {projects.map((project) => <option key={project.id} value={project.id}>{project.title}</option>)}
            </select>
            <label className="sr-only" htmlFor="deliverable-client-filter">Filter by client</label>
            <select className={selectClassName} id="deliverable-client-filter" onChange={(event) => setClientFilter(event.target.value)} value={clientFilter}>
              <option value="All">All clients</option>
              {clients.map((client) => <option key={client.id} value={client.id}>{client.name}</option>)}
            </select>
            <label className="sr-only" htmlFor="deliverable-status-filter">Filter by status</label>
            <select className={selectClassName} id="deliverable-status-filter" onChange={(event) => setStatusFilter(event.target.value)} value={statusFilter}>
              <option value="All">All statuses</option>
              {DELIVERABLE_STATUSES.map((status) => <option key={status}>{status}</option>)}
            </select>
            <label className="sr-only" htmlFor="deliverable-sort">Sort by submission date</label>
            <select className={selectClassName} id="deliverable-sort" onChange={(event) => setSortBy(event.target.value)} value={sortBy}>
              <option value="newest">Submission: Newest first</option>
              <option value="oldest">Submission: Oldest first</option>
            </select>
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#f1f0f5] px-4 py-3 sm:px-5">
          <div className="flex items-center gap-1 rounded-lg bg-[#f7f6fb] p-1">
            {[
              { value: "list", label: "List", icon: List },
              { value: "grid", label: "Grid", icon: Grid2X2 },
            ].map(({ value, label, icon: Icon }) => (
              <button
                aria-pressed={view === value}
                className={`inline-flex h-8 items-center gap-1.5 rounded-md px-3 text-[10px] font-semibold transition ${view === value ? "bg-white text-violet-700 shadow-sm" : "text-[#85869a] hover:text-[#55556a]"}`}
                key={value}
                onClick={() => setView(value)}
                type="button"
              >
                <Icon size={13} /> {label}
              </button>
            ))}
          </div>
          <p className="text-[10px] text-[#9999a9]">
            Showing {filteredDeliverables.length} of {deliverables.length} deliverables
          </p>
        </div>
        {view === "list" ? (
          <DeliverableTable
            deliverables={filteredDeliverables}
            onDelete={setDeletingDeliverable}
            onEdit={openForm}
            onStatusChange={changeStatus}
          />
        ) : (
          <DeliverableGrid
            deliverables={filteredDeliverables}
            onDelete={setDeletingDeliverable}
            onEdit={openForm}
            onStatusChange={changeStatus}
          />
        )}
      </section>

      {formOpen && (
        <DeliverableModal
          deliverable={editingDeliverable}
          onClose={() => {
            setFormOpen(false);
            setEditingDeliverable(null);
          }}
          onSubmit={save}
          projects={projects}
        />
      )}
      {deletingDeliverable && (
        <DeleteDeliverableDialog
          deliverable={deletingDeliverable}
          onCancel={() => setDeletingDeliverable(null)}
          onConfirm={confirmDelete}
        />
      )}
      {ready && <Toast message={toast} />}
    </div>
  );
}
