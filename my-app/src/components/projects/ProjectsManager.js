"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  CalendarDays,
  CircleDollarSign,
  Clock3,
  Eye,
  FolderKanban,
  LayoutGrid,
  List,
  Pencil,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import useClients from "../../hooks/useClients";
import useProjects from "../../hooks/useProjects";
import { formatINR } from "../../lib/clientUtils";
import { calculateProjectProgress } from "../../lib/taskUtils";
import {
  PROJECT_PRIORITIES,
  PROJECT_STATUSES,
} from "../../constants/projectData";
import {
  DeleteProjectDialog,
  ProjectFormModal,
} from "./ProjectModals";
import {
  ProjectPriorityBadge,
  ProjectProgress,
  ProjectStatusBadge,
} from "./ProjectVisuals";

const statistics = [
  { title: "Total Projects", status: "all", icon: FolderKanban, tone: "violet" },
  { title: "Planning", status: "Planning", icon: Clock3, tone: "violet" },
  { title: "In Progress", status: "In Progress", icon: LayoutGrid, tone: "blue" },
  { title: "On Hold", status: "On Hold", icon: Clock3, tone: "amber" },
  { title: "Completed", status: "Completed", icon: CircleDollarSign, tone: "green" },
  { title: "Cancelled", status: "Cancelled", icon: Trash2, tone: "slate" },
];

const statToneStyles = {
  violet: "bg-violet-50 text-violet-600",
  blue: "bg-blue-50 text-blue-600",
  amber: "bg-amber-50 text-amber-600",
  green: "bg-emerald-50 text-emerald-600",
  slate: "bg-slate-100 text-slate-600",
};

const sortOptions = [
  { label: "Newest First", value: "newest" },
  { label: "Oldest First", value: "oldest" },
  { label: "Deadline: Nearest First", value: "deadline" },
  { label: "Budget: Highest First", value: "budget-high" },
  { label: "Budget: Lowest First", value: "budget-low" },
];

function displayDate(value) {
  if (!value) return "—";
  const date = new Date(`${value.slice(0, 10)}T00:00:00`);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

function makeProjectId() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return `project-${crypto.randomUUID()}`;
  }
  return `project-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function ProjectCard({ project, clientName, onEdit, onDelete }) {
  return (
    <article className="card flex min-h-[280px] flex-col p-5 transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
            <FolderKanban size={16} />
          </span>
          <div className="min-w-0">
            <h2 className="truncate text-[13px] font-semibold text-[#323247]">
              {project.title}
            </h2>
            <p className="mt-1 truncate text-[10px] text-[#85869a]">{clientName}</p>
          </div>
        </div>
        <ProjectPriorityBadge priority={project.priority} />
      </div>

      <p className="mt-4 line-clamp-2 min-h-[36px] text-[10px] leading-[18px] text-[#77788b]">
        {project.description}
      </p>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <ProjectStatusBadge status={project.status} />
        <span className="text-[12px] font-semibold text-[#44445a]">
          {formatINR(project.budget)}
        </span>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-3 border-t border-[#f1f0f5] pt-3">
        <div>
          <p className="text-[9px] text-[#a0a0ae]">Start date</p>
          <p className="mt-1 flex items-center gap-1 text-[10px] font-medium text-[#66667b]">
            <CalendarDays size={12} className="text-[#a0a0ae]" />
            {displayDate(project.startDate)}
          </p>
        </div>
        <div>
          <p className="text-[9px] text-[#a0a0ae]">Deadline</p>
          <p className="mt-1 flex items-center gap-1 text-[10px] font-medium text-[#66667b]">
            <CalendarDays size={12} className="text-[#a0a0ae]" />
            {displayDate(project.deadline)}
          </p>
        </div>
      </div>

      <ProjectProgress project={project} />

      <div className="mt-auto flex items-center gap-2 border-t border-[#f1f0f5] pt-4">
        <Link
          className="inline-flex h-8 flex-1 items-center justify-center gap-1.5 rounded-lg bg-violet-50 text-[10px] font-semibold text-violet-700 transition hover:bg-violet-100"
          href={`/projects/${encodeURIComponent(project.id)}`}
        >
          <Eye size={13} /> View Details
        </Link>
        <button
          aria-label={`Edit ${project.title}`}
          className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#eeedf4] text-[#85869a] transition hover:border-violet-200 hover:bg-violet-50 hover:text-violet-700"
          onClick={() => onEdit(project)}
          title="Edit project"
          type="button"
        >
          <Pencil size={14} />
        </button>
        <button
          aria-label={`Delete ${project.title}`}
          className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#eeedf4] text-[#85869a] transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
          onClick={() => onDelete(project)}
          title="Delete project"
          type="button"
        >
          <Trash2 size={14} />
        </button>
      </div>
    </article>
  );
}

function ProjectTable({ projects, clients, onEdit, onDelete }) {
  if (projects.length === 0) {
    return <EmptyProjects />;
  }

  const clientById = new Map(clients.map((client) => [client.id, client]));

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[1050px] border-collapse text-left">
        <thead>
          <tr className="border-y border-[#f1f0f5] bg-[#fbfbfd] text-[9px] font-semibold uppercase tracking-[0.07em] text-[#9999a9]">
            <th className="px-5 py-3 font-semibold">Project Name</th>
            <th className="px-4 py-3 font-semibold">Client</th>
            <th className="px-4 py-3 font-semibold">Budget</th>
            <th className="px-4 py-3 font-semibold">Start Date</th>
            <th className="px-4 py-3 font-semibold">Deadline</th>
            <th className="px-4 py-3 font-semibold">Priority</th>
            <th className="px-4 py-3 font-semibold">Status</th>
            <th className="px-4 py-3 font-semibold">Progress</th>
            <th className="px-5 py-3 text-right font-semibold">Actions</th>
          </tr>
        </thead>
        <tbody>
          {projects.map((project) => {
            const client = clientById.get(project.clientId);

            return (
              <tr
                className="border-b border-[#f4f3f7] transition last:border-0 hover:bg-[#fcfbfe]"
                key={project.id}
              >
                <td className="px-5 py-3.5 text-[11px] font-semibold text-[#3d3d51]">
                  {project.title}
                </td>
                <td className="px-4 py-3.5 text-[10px] text-[#77788b]">
                  {client?.name || "Former client"}
                </td>
                <td className="whitespace-nowrap px-4 py-3.5 text-[10px] font-medium text-[#55556a]">
                  {formatINR(project.budget)}
                </td>
                <td className="whitespace-nowrap px-4 py-3.5 text-[10px] text-[#77788b]">
                  {displayDate(project.startDate)}
                </td>
                <td className="whitespace-nowrap px-4 py-3.5 text-[10px] text-[#77788b]">
                  {displayDate(project.deadline)}
                </td>
                <td className="px-4 py-3.5">
                  <ProjectPriorityBadge priority={project.priority} />
                </td>
                <td className="px-4 py-3.5">
                  <ProjectStatusBadge status={project.status} />
                </td>
                <td className="px-4 py-3.5">
                  <ProjectProgress compact project={project} />
                </td>
                <td className="px-5 py-3.5">
                  <div className="flex justify-end gap-1">
                    <Link
                      aria-label={`View details for ${project.title}`}
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-[#85869a] transition hover:bg-violet-50 hover:text-violet-700"
                      href={`/projects/${encodeURIComponent(project.id)}`}
                    >
                      <Eye size={14} />
                    </Link>
                    <button
                      aria-label={`Edit ${project.title}`}
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-[#85869a] transition hover:bg-violet-50 hover:text-violet-700"
                      onClick={() => onEdit(project)}
                      type="button"
                    >
                      <Pencil size={14} />
                    </button>
                    <button
                      aria-label={`Delete ${project.title}`}
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-[#85869a] transition hover:bg-rose-50 hover:text-rose-600"
                      onClick={() => onDelete(project)}
                      type="button"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function EmptyProjects() {
  return (
    <div className="flex min-h-[230px] flex-col items-center justify-center px-6 text-center">
      <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
        <FolderKanban size={19} />
      </div>
      <h2 className="text-[14px] font-semibold text-[#323247]">No projects found</h2>
      <p className="mt-1.5 max-w-[330px] text-[11px] leading-5 text-[#85869a]">
        Change your search or filters to see more projects.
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
        <FolderKanban size={13} />
      </span>
      {message}
    </div>
  );
}

export default function ProjectsManager() {
  const { clients, storageError: clientStorageError } = useClients();
  const { projects, setProjects, ready, storageError } = useProjects();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [priorityFilter, setPriorityFilter] = useState("All");
  const [sortBy, setSortBy] = useState("newest");
  const [view, setView] = useState("grid");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [deletingProject, setDeletingProject] = useState(null);
  const [toast, setToast] = useState("");

  useEffect(() => {
    if (!toast) return undefined;
    const timeout = window.setTimeout(() => setToast(""), 3200);
    return () => window.clearTimeout(timeout);
  }, [toast]);

  const clientById = useMemo(
    () => new Map(clients.map((client) => [client.id, client])),
    [clients],
  );

  const projectCounts = useMemo(
    () =>
      Object.fromEntries([
        ["All", projects.length],
        ...PROJECT_STATUSES.map((status) => [
          status,
          projects.filter((project) => project.status === status).length,
        ]),
      ]),
    [projects],
  );

  const filteredProjects = useMemo(() => {
    const query = search.trim().toLowerCase();
    const result = projects.filter((project) => {
      const clientName = clientById.get(project.clientId)?.name || "";
      const matchesSearch =
        !query ||
        project.title.toLowerCase().includes(query) ||
        clientName.toLowerCase().includes(query);
      const matchesStatus =
        statusFilter === "All" || project.status === statusFilter;
      const matchesPriority =
        priorityFilter === "All" || project.priority === priorityFilter;
      return matchesSearch && matchesStatus && matchesPriority;
    });

    return result.sort((first, second) => {
      if (sortBy === "oldest") {
        return new Date(first.createdAt) - new Date(second.createdAt);
      }
      if (sortBy === "deadline") {
        return new Date(first.deadline) - new Date(second.deadline);
      }
      if (sortBy === "budget-high") return second.budget - first.budget;
      if (sortBy === "budget-low") return first.budget - second.budget;
      return new Date(second.createdAt) - new Date(first.createdAt);
    });
  }, [clientById, priorityFilter, projects, search, sortBy, statusFilter]);

  function openCreateForm() {
    if (!clients.length) return;
    setEditingProject(null);
    setIsFormOpen(true);
  }

  function openEditForm(project) {
    setEditingProject(project);
    setIsFormOpen(true);
  }

  function saveProject(values) {
    const now = new Date().toISOString();
    let updatedProject;
    let saved;

    if (editingProject) {
      updatedProject = {
        ...editingProject,
        ...values,
        progress: calculateProjectProgress(editingProject),
        updatedAt: now,
        activity:
          editingProject.status === values.status
            ? editingProject.activity
            : [
                {
                  id: `${editingProject.id}-activity-${Date.now()}`,
                  type: "status",
                  message: `Status changed to ${values.status}.`,
                  date: now,
                },
                ...(editingProject.activity || []),
              ],
      };
      saved = setProjects((current) =>
        current.map((project) =>
          project.id === editingProject.id ? updatedProject : project,
        ),
      );
      if (!saved) return;
      setToast(`${values.title} has been updated.`);
    } else {
      const id = makeProjectId();
      updatedProject = {
        ...values,
        id,
        progress: 0,
        createdAt: now,
        tasks: [],
        milestones: [],
        deliverables: [],
        payments: [],
        activity: [
          {
            id: `${id}-activity-created`,
            type: "created",
            message: "Project was created.",
            date: now,
          },
        ],
      };
      saved = setProjects((current) => [updatedProject, ...current]);
      if (!saved) return;
      setToast(`${values.title} has been created.`);
    }

    setIsFormOpen(false);
    setEditingProject(null);
  }

  function deleteProject() {
    if (!deletingProject) return;
    const saved = setProjects((current) =>
      current.filter((project) => project.id !== deletingProject.id),
    );
    if (!saved) return;
    setToast(`${deletingProject.title} has been deleted.`);
    setDeletingProject(null);
  }

  const stats = statistics.map((stat) => ({
    ...stat,
    count:
      stat.status === "all"
        ? projects.length
        : projectCounts[stat.status] || 0,
  }));
  const effectiveStorageError = storageError || clientStorageError;

  return (
    <div>
      <section className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.13em] text-violet-600">
            Workspace
          </p>
          <h1 className="text-[26px] font-bold tracking-tight text-[#242238]">
            Projects
          </h1>
          <p className="mt-1.5 text-[13px] text-[#85869a]">
            Manage all your freelance projects in one place.
          </p>
        </div>
        <button
          className="inline-flex h-10 items-center gap-2 rounded-lg bg-violet-600 px-4 text-[11px] font-semibold text-white shadow-sm shadow-violet-200 transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-50"
          disabled={!clients.length}
          onClick={openCreateForm}
          type="button"
        >
          <Plus size={15} /> Create New Project
        </button>
      </section>

      {effectiveStorageError && (
        <div
          className="mb-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-[11px] text-amber-800"
          role="alert"
        >
          {effectiveStorageError}
        </div>
      )}

      <section
        aria-label="Project statistics"
        className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3"
      >
        {stats.map(({ title, count, icon: Icon, tone }) => (
          <article className="card p-4 sm:p-5" key={title}>
            <div className="flex items-start justify-between">
              <p className="text-[11px] font-medium text-[#85869a]">{title}</p>
              <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${statToneStyles[tone]}`}>
                <Icon size={17} strokeWidth={1.9} />
              </span>
            </div>
            <p className="mt-3 text-[24px] font-bold tracking-tight text-[#242238]">
              {count}
            </p>
          </article>
        ))}
      </section>

      {!clients.length && (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3">
          <p className="text-[11px] text-amber-900">
            Add a client before creating a project so the project can be linked
            to the right person.
          </p>
          <Link
            className="text-[11px] font-semibold text-violet-700 hover:text-violet-900"
            href="/clients"
          >
            Add a client
          </Link>
        </div>
      )}

      <section className="card overflow-hidden">
        <div className="flex flex-col gap-4 p-4 sm:p-5">
          <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
            <div className="relative w-full xl:max-w-[310px]">
              <Search
                aria-hidden="true"
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[#a2a1b0]"
                size={15}
              />
              <input
                aria-label="Search projects by title or client"
                className="h-10 w-full rounded-lg border border-[#e9e8ef] bg-white pl-9 pr-3 text-[11px] text-[#323247] outline-none transition placeholder:text-[#aaa9b8] focus:border-violet-400 focus:ring-2 focus:ring-violet-100"
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search projects or clients..."
                type="search"
                value={search}
              />
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <label className="sr-only" htmlFor="project-status-filter">
                Filter projects by status
              </label>
              <select
                className="h-9 rounded-lg border border-[#e9e8ef] bg-white px-2.5 text-[10px] font-medium text-[#66667b] outline-none focus:border-violet-400"
                id="project-status-filter"
                onChange={(event) => setStatusFilter(event.target.value)}
                value={statusFilter}
              >
                <option value="All">All Statuses ({projectCounts.All})</option>
                {PROJECT_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status} ({projectCounts[status]})
                  </option>
                ))}
              </select>
              <label className="sr-only" htmlFor="project-priority-filter">
                Filter projects by priority
              </label>
              <select
                className="h-9 rounded-lg border border-[#e9e8ef] bg-white px-2.5 text-[10px] font-medium text-[#66667b] outline-none focus:border-violet-400"
                id="project-priority-filter"
                onChange={(event) => setPriorityFilter(event.target.value)}
                value={priorityFilter}
              >
                <option value="All">All Priorities</option>
                {PROJECT_PRIORITIES.map((priority) => (
                  <option key={priority} value={priority}>
                    {priority}
                  </option>
                ))}
              </select>
              <label className="sr-only" htmlFor="project-sort">
                Sort projects
              </label>
              <select
                className="h-9 rounded-lg border border-[#e9e8ef] bg-white px-2.5 text-[10px] font-medium text-[#66667b] outline-none focus:border-violet-400"
                id="project-sort"
                onChange={(event) => setSortBy(event.target.value)}
                value={sortBy}
              >
                {sortOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              <div
                aria-label="Project view"
                className="flex rounded-lg bg-[#f5f4f9] p-1"
                role="group"
              >
                <button
                  aria-label="Grid view"
                  aria-pressed={view === "grid"}
                  className={`flex h-7 w-8 items-center justify-center rounded-md transition ${
                    view === "grid"
                      ? "bg-white text-violet-700 shadow-sm"
                      : "text-[#85869a] hover:text-[#55556a]"
                  }`}
                  onClick={() => setView("grid")}
                  type="button"
                >
                  <LayoutGrid size={14} />
                </button>
                <button
                  aria-label="List view"
                  aria-pressed={view === "list"}
                  className={`flex h-7 w-8 items-center justify-center rounded-md transition ${
                    view === "list"
                      ? "bg-white text-violet-700 shadow-sm"
                      : "text-[#85869a] hover:text-[#55556a]"
                  }`}
                  onClick={() => setView("list")}
                  type="button"
                >
                  <List size={15} />
                </button>
              </div>
            </div>
          </div>
          <div className="flex items-center justify-between text-[10px] text-[#9999a9]">
            <span>
              {ready
                ? `Showing ${filteredProjects.length} of ${projects.length} projects`
                : "Loading saved projects..."}
            </span>
            {(search || statusFilter !== "All" || priorityFilter !== "All") && (
              <button
                className="font-medium text-violet-600 hover:text-violet-800"
                onClick={() => {
                  setSearch("");
                  setStatusFilter("All");
                  setPriorityFilter("All");
                }}
                type="button"
              >
                Clear filters
              </button>
            )}
          </div>
        </div>

        {view === "grid" ? (
          filteredProjects.length ? (
            <div className="grid grid-cols-1 gap-4 border-t border-[#f1f0f5] bg-[#fbfbfd] p-4 sm:grid-cols-2 xl:grid-cols-3 sm:p-5">
              {filteredProjects.map((project) => (
                <ProjectCard
                  clientName={
                    clientById.get(project.clientId)?.name || "Former client"
                  }
                  key={project.id}
                  onDelete={setDeletingProject}
                  onEdit={openEditForm}
                  project={project}
                />
              ))}
            </div>
          ) : (
            <EmptyProjects />
          )
        ) : (
          <ProjectTable
            clients={clients}
            onDelete={setDeletingProject}
            onEdit={openEditForm}
            projects={filteredProjects}
          />
        )}
      </section>

      {isFormOpen && (
        <ProjectFormModal
          clients={clients}
          key={editingProject?.id || "new-project"}
          onClose={() => {
            setIsFormOpen(false);
            setEditingProject(null);
          }}
          onSubmit={saveProject}
          project={editingProject}
        />
      )}
      {deletingProject && (
        <DeleteProjectDialog
          onCancel={() => setDeletingProject(null)}
          onConfirm={deleteProject}
          project={deletingProject}
        />
      )}
      <Toast message={toast} />
    </div>
  );
}
