"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Building2,
  Eye,
  FolderKanban,
  Mail,
  Pencil,
  Plus,
  Search,
  Trash2,
  UserCheck,
  UsersRound,
  UserX,
} from "lucide-react";
import useClients from "../../hooks/useClients";
import { formatINR, getClientPaymentTotal, getClientProjects } from "../../lib/clientUtils";
import { ClientFormModal, DeleteClientDialog } from "./ClientModals";

const filters = [
  { label: "All Clients", value: "all" },
  { label: "Active", value: "Active" },
  { label: "Inactive", value: "Inactive" },
];

const sortOptions = [
  { label: "Newest First", value: "newest" },
  { label: "Oldest First", value: "oldest" },
  { label: "Name A-Z", value: "name-asc" },
  { label: "Name Z-A", value: "name-desc" },
];

const statsIcons = [
  { label: "Total Clients", icon: UsersRound, tone: "violet" },
  { label: "Active Clients", icon: UserCheck, tone: "green" },
  { label: "Inactive Clients", icon: UserX, tone: "slate" },
  { label: "Total Projects", icon: FolderKanban, tone: "blue" },
];

const iconToneClasses = {
  violet: "bg-violet-50 text-violet-600",
  green: "bg-emerald-50 text-emerald-600",
  slate: "bg-slate-100 text-slate-600",
  blue: "bg-blue-50 text-blue-600",
};

function getClientInitials(name) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

function createClientId() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return `client-${crypto.randomUUID()}`;
  }
  return `client-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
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
        <UserCheck size={13} />
      </span>
      {message}
    </div>
  );
}

function ClientStats({ clients }) {
  const values = {
    "Total Clients": clients.length,
    "Active Clients": clients.filter((client) => client.status === "Active").length,
    "Inactive Clients": clients.filter((client) => client.status === "Inactive").length,
    "Total Projects": clients.reduce(
      (total, client) => total + getClientProjects(client).length,
      0,
    ),
  };

  return (
    <section
      aria-label="Client statistics"
      className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4"
    >
      {statsIcons.map(({ label, icon: Icon, tone }) => (
        <article className="card p-4 sm:p-5" key={label}>
          <div className="flex items-start justify-between">
            <p className="text-[11px] font-medium text-[#85869a]">{label}</p>
            <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${iconToneClasses[tone]}`}>
              <Icon size={17} strokeWidth={1.9} />
            </span>
          </div>
          <p className="mt-3 text-[24px] font-bold tracking-tight text-[#242238]">
            {values[label]}
          </p>
        </article>
      ))}
    </section>
  );
}

function ClientTable({ clients, onEdit, onDelete }) {
  if (clients.length === 0) {
    return (
      <div className="flex min-h-[240px] flex-col items-center justify-center px-6 text-center">
        <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
          <UsersRound size={19} />
        </div>
        <h2 className="text-[14px] font-semibold text-[#323247]">No clients found</h2>
        <p className="mt-1.5 max-w-[320px] text-[11px] leading-5 text-[#85869a]">
          Try another search or filter, or add a new client to your workspace.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[1060px] border-collapse text-left">
        <thead>
          <tr className="border-y border-[#f1f0f5] bg-[#fbfbfd] text-[9px] font-semibold uppercase tracking-[0.07em] text-[#9999a9]">
            <th className="px-5 py-3 font-semibold">Client</th>
            <th className="px-4 py-3 font-semibold">Company</th>
            <th className="px-4 py-3 font-semibold">Email</th>
            <th className="px-4 py-3 font-semibold">Phone</th>
            <th className="px-4 py-3 text-center font-semibold">Projects</th>
            <th className="px-4 py-3 font-semibold">Total Payments</th>
            <th className="px-4 py-3 font-semibold">Status</th>
            <th className="px-5 py-3 text-right font-semibold">Actions</th>
          </tr>
        </thead>
        <tbody>
          {clients.map((client, index) => (
            <tr
              className="border-b border-[#f4f3f7] transition last:border-0 hover:bg-[#fcfbfe]"
              key={client.id}
            >
              <td className="px-5 py-3.5">
                <div className="flex items-center gap-2.5">
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[9px] font-bold ${
                      ["bg-violet-50 text-violet-700", "bg-blue-50 text-blue-700", "bg-amber-50 text-amber-700", "bg-emerald-50 text-emerald-700"][index % 4]
                    }`}
                  >
                    {getClientInitials(client.name)}
                  </span>
                  <span className="whitespace-nowrap text-[11px] font-semibold text-[#3d3d51]">
                    {client.name}
                  </span>
                </div>
              </td>
              <td className="px-4 py-3.5 text-[10px] text-[#77788b]">
                <span className="flex items-center gap-1.5 whitespace-nowrap">
                  <Building2 className="shrink-0 text-[#aaa9b8]" size={13} />
                  {client.company}
                </span>
              </td>
              <td className="px-4 py-3.5 text-[10px] text-[#77788b]">
                <span className="flex items-center gap-1.5 whitespace-nowrap">
                  <Mail className="shrink-0 text-[#aaa9b8]" size={13} />
                  {client.email}
                </span>
              </td>
              <td className="whitespace-nowrap px-4 py-3.5 text-[10px] text-[#77788b]">
                {client.phone}
              </td>
              <td className="px-4 py-3.5 text-center text-[11px] font-medium text-[#55556a]">
                {getClientProjects(client).length}
              </td>
              <td className="whitespace-nowrap px-4 py-3.5 text-[10px] font-medium text-[#55556a]">
                {formatINR(getClientPaymentTotal(client))}
              </td>
              <td className="px-4 py-3.5">
                <span
                  className={`rounded-full px-2.5 py-1 text-[9px] font-semibold ${
                    client.status === "Active"
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {client.status}
                </span>
              </td>
              <td className="px-5 py-3.5">
                <div className="flex justify-end gap-1">
                  <Link
                    aria-label={`View details for ${client.name}`}
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-[#85869a] transition hover:bg-violet-50 hover:text-violet-700"
                    href={`/clients/${encodeURIComponent(client.id)}`}
                    title="View details"
                  >
                    <Eye size={15} />
                  </Link>
                  <button
                    aria-label={`Edit ${client.name}`}
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-[#85869a] transition hover:bg-violet-50 hover:text-violet-700"
                    onClick={() => onEdit(client)}
                    title="Edit client"
                    type="button"
                  >
                    <Pencil size={14} />
                  </button>
                  <button
                    aria-label={`Delete ${client.name}`}
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-[#85869a] transition hover:bg-rose-50 hover:text-rose-600"
                    onClick={() => onDelete(client)}
                    title="Delete client"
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

export default function ClientsManager() {
  const { clients, setClients, ready, storageError } = useClients();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [sortBy, setSortBy] = useState("newest");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingClient, setEditingClient] = useState(null);
  const [deletingClient, setDeletingClient] = useState(null);
  const [toast, setToast] = useState("");

  useEffect(() => {
    if (!toast) return undefined;
    const timeout = window.setTimeout(() => setToast(""), 3200);
    return () => window.clearTimeout(timeout);
  }, [toast]);

  const filteredClients = useMemo(() => {
    const query = search.trim().toLowerCase();
    const result = clients.filter((client) => {
      const matchesStatus = filter === "all" || client.status === filter;
      const matchesSearch =
        !query ||
        [client.name, client.email, client.company].some((value) =>
          value.toLowerCase().includes(query),
        );
      return matchesStatus && matchesSearch;
    });

    return result.sort((first, second) => {
      if (sortBy === "oldest") {
        return new Date(first.createdAt) - new Date(second.createdAt);
      }
      if (sortBy === "name-asc") {
        return first.name.localeCompare(second.name);
      }
      if (sortBy === "name-desc") {
        return second.name.localeCompare(first.name);
      }
      return new Date(second.createdAt) - new Date(first.createdAt);
    });
  }, [clients, filter, search, sortBy]);

  function openCreateForm() {
    setEditingClient(null);
    setIsFormOpen(true);
  }

  function openEditForm(client) {
    setEditingClient(client);
    setIsFormOpen(true);
  }

  function saveClient(formValues) {
    let saved;
    if (editingClient) {
      saved = setClients((current) =>
        current.map((client) =>
          client.id === editingClient.id
            ? { ...client, ...formValues, updatedAt: new Date().toISOString() }
            : client,
        ),
      );
      if (!saved) return;
      setToast(`${formValues.name}’s details have been updated.`);
    } else {
      const newClient = {
        ...formValues,
        id: createClientId(),
        createdAt: new Date().toISOString(),
        projects: [],
        payments: [],
      };
      saved = setClients((current) => [newClient, ...current]);
      if (!saved) return;
      setToast(`${formValues.name} has been added to your clients.`);
    }

    setIsFormOpen(false);
    setEditingClient(null);
  }

  function deleteClient() {
    if (!deletingClient) return;
    const saved = setClients((current) =>
      current.filter((client) => client.id !== deletingClient.id),
    );
    if (!saved) return;
    setToast(`${deletingClient.name} has been removed.`);
    setDeletingClient(null);
  }

  const filteredCounts = {
    all: clients.length,
    Active: clients.filter((client) => client.status === "Active").length,
    Inactive: clients.filter((client) => client.status === "Inactive").length,
  };

  return (
    <div>
      <section className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.13em] text-violet-600">
            Workspace
          </p>
          <h1 className="text-[26px] font-bold tracking-tight text-[#242238]">
            Clients
          </h1>
          <p className="mt-1.5 text-[13px] text-[#85869a]">
            Manage your clients and build stronger relationships.
          </p>
        </div>
        <button
          className="inline-flex h-10 items-center gap-2 rounded-lg bg-violet-600 px-4 text-[11px] font-semibold text-white shadow-sm shadow-violet-200 transition hover:bg-violet-700"
          onClick={openCreateForm}
          type="button"
        >
          <Plus size={15} /> Add New Client
        </button>
      </section>

      {storageError && (
        <div
          className="mb-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-[11px] text-amber-800"
          role="alert"
        >
          {storageError}
        </div>
      )}

      <ClientStats clients={clients} />

      <section className="card overflow-hidden">
        <div className="flex flex-col gap-4 p-4 sm:p-5">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative w-full lg:max-w-[340px]">
              <Search
                aria-hidden="true"
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[#a2a1b0]"
                size={15}
              />
              <input
                aria-label="Search clients by name, email, or company"
                className="h-10 w-full rounded-lg border border-[#e9e8ef] bg-white pl-9 pr-3 text-[11px] text-[#323247] outline-none transition placeholder:text-[#aaa9b8] focus:border-violet-400 focus:ring-2 focus:ring-violet-100"
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search clients..."
                type="search"
                value={search}
              />
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <div
                aria-label="Filter clients by status"
                className="flex items-center gap-1 rounded-lg bg-[#f5f4f9] p-1"
                role="group"
              >
                {filters.map(({ label, value }) => (
                  <button
                    aria-pressed={filter === value}
                    className={`rounded-md px-2.5 py-1.5 text-[10px] font-medium transition sm:px-3 ${
                      filter === value
                        ? "bg-white text-violet-700 shadow-sm"
                        : "text-[#85869a] hover:text-[#55556a]"
                    }`}
                    key={value}
                    onClick={() => setFilter(value)}
                    type="button"
                  >
                    {label}{" "}
                    <span className="ml-0.5 text-[9px] opacity-70">
                      {filteredCounts[value]}
                    </span>
                  </button>
                ))}
              </div>
              <label className="sr-only" htmlFor="client-sort">
                Sort clients
              </label>
              <select
                className="h-9 rounded-lg border border-[#e9e8ef] bg-white px-2.5 text-[10px] font-medium text-[#66667b] outline-none focus:border-violet-400"
                id="client-sort"
                onChange={(event) => setSortBy(event.target.value)}
                value={sortBy}
              >
                {sortOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="flex items-center justify-between text-[10px] text-[#9999a9]">
            <span>
              {ready
                ? `Showing ${filteredClients.length} of ${clients.length} clients`
                : "Loading saved clients..."}
            </span>
            {search && (
              <button
                className="font-medium text-violet-600 hover:text-violet-800"
                onClick={() => setSearch("")}
                type="button"
              >
                Clear search
              </button>
            )}
          </div>
        </div>
        <ClientTable
          clients={filteredClients}
          onDelete={setDeletingClient}
          onEdit={openEditForm}
        />
      </section>

      {isFormOpen && (
        <ClientFormModal
          client={editingClient}
          key={editingClient?.id || "new-client"}
          onClose={() => {
            setIsFormOpen(false);
            setEditingClient(null);
          }}
          onSubmit={saveClient}
        />
      )}
      {deletingClient && (
        <DeleteClientDialog
          client={deletingClient}
          onCancel={() => setDeletingClient(null)}
          onConfirm={deleteClient}
        />
      )}
      <Toast message={toast} />
    </div>
  );
}
