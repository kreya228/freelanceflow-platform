"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  CalendarDays,
  CheckCircle2,
  Clock3,
  LayoutGrid,
  List,
  ListTodo,
  Plus,
  Search,
  Timer,
} from "lucide-react";
import useClients from "../../hooks/useClients";
import useProjects from "../../hooks/useProjects";
import useToday from "../../hooks/useToday";
import {
  calculateProjectProgress,
  getAllMilestones,
  getAllTasks,
  getTaskStatistics,
  isTaskOverdue,
} from "../../lib/taskUtils";
import {
  DeleteTaskItemDialog,
  MilestoneFormModal,
  TaskFormModal,
} from "./TaskModals";
import {
  DeadlineList,
  MilestonesTimeline,
  TaskCalendarView,
  TaskKanbanView,
  TaskListView,
} from "./TaskViews";

const taskViews = [
  { label: "List", value: "list", icon: List },
  { label: "Kanban", value: "kanban", icon: LayoutGrid },
  { label: "Calendar", value: "calendar", icon: CalendarDays },
];

const statCards = [
  { title: "Total Tasks", key: "total", icon: ListTodo, tone: "violet" },
  { title: "To Do", key: "toDo", icon: Clock3, tone: "slate" },
  { title: "In Progress", key: "inProgress", icon: Timer, tone: "blue" },
  { title: "Completed", key: "completed", icon: CheckCircle2, tone: "green" },
  { title: "Overdue", key: "overdue", icon: AlertCircle, tone: "rose" },
];

const toneClasses = {
  violet: "bg-violet-50 text-violet-600",
  slate: "bg-slate-100 text-slate-600",
  blue: "bg-blue-50 text-blue-600",
  green: "bg-emerald-50 text-emerald-600",
  rose: "bg-rose-50 text-rose-600",
};

const selectClassName =
  "h-10 min-w-[132px] rounded-lg border border-[#e9e8ef] bg-white px-3 text-[10px] text-[#55556a] outline-none transition focus:border-violet-400 focus:ring-2 focus:ring-violet-100";

function createId(prefix) {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function addActivity(project, type, message, date) {
  return [
    {
      id: `${project.id}-activity-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      type,
      message,
      date,
    },
    ...(project.activity || []),
  ];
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

function TaskFilters({
  search,
  onSearch,
  statusFilter,
  onStatusFilter,
  priorityFilter,
  onPriorityFilter,
  sortBy,
  onSortBy,
}) {
  return (
    <div className="flex flex-col gap-3 p-4 sm:p-5 xl:flex-row xl:items-center xl:justify-between">
      <div className="relative w-full xl:max-w-[310px]">
        <Search
          aria-hidden="true"
          className="absolute left-3 top-1/2 -translate-y-1/2 text-[#a2a1b0]"
          size={15}
        />
        <input
          aria-label="Search tasks, projects, or clients"
          className="h-10 w-full rounded-lg border border-[#e9e8ef] bg-white pl-9 pr-3 text-[11px] text-[#323247] outline-none transition placeholder:text-[#aaa9b8] focus:border-violet-400 focus:ring-2 focus:ring-violet-100"
          onChange={(event) => onSearch(event.target.value)}
          placeholder="Search tasks, projects, clients..."
          type="search"
          value={search}
        />
      </div>
      <div className="flex flex-wrap gap-2">
        <label className="sr-only" htmlFor="task-status-filter">Filter tasks by status</label>
        <select
          className={selectClassName}
          id="task-status-filter"
          onChange={(event) => onStatusFilter(event.target.value)}
          value={statusFilter}
        >
          <option value="All">All statuses</option>
          <option value="To Do">To Do</option>
          <option value="In Progress">In Progress</option>
          <option value="Completed">Completed</option>
        </select>
        <label className="sr-only" htmlFor="task-priority-filter">Filter tasks by priority</label>
        <select
          className={selectClassName}
          id="task-priority-filter"
          onChange={(event) => onPriorityFilter(event.target.value)}
          value={priorityFilter}
        >
          <option value="All">All priorities</option>
          <option value="Low">Low</option>
          <option value="Medium">Medium</option>
          <option value="High">High</option>
          <option value="Urgent">Urgent</option>
        </select>
        <label className="sr-only" htmlFor="task-sort">Sort tasks</label>
        <select
          className={selectClassName}
          id="task-sort"
          onChange={(event) => onSortBy(event.target.value)}
          value={sortBy}
        >
          <option value="due">Due Date: Nearest First</option>
          <option value="newest">Newest First</option>
          <option value="oldest">Oldest First</option>
          <option value="priority">Priority: Highest First</option>
        </select>
      </div>
    </div>
  );
}

export default function TasksManager() {
  const { clients, storageError: clientStorageError } = useClients();
  const { projects, setProjects, ready, storageError } = useProjects();
  const today = useToday();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [priorityFilter, setPriorityFilter] = useState("All");
  const [sortBy, setSortBy] = useState("due");
  const [view, setView] = useState("list");
  const [taskFormOpen, setTaskFormOpen] = useState(false);
  const [milestoneFormOpen, setMilestoneFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [editingMilestone, setEditingMilestone] = useState(null);
  const [deletingItem, setDeletingItem] = useState(null);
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
  const tasks = useMemo(
    () =>
      getAllTasks(projects).map((task) => ({
        ...task,
        clientName: clientById.get(
          projects.find((project) => project.id === task.projectId)?.clientId,
        )?.name,
      })),
    [clientById, projects],
  );
  const milestones = useMemo(
    () => getAllMilestones(projects),
    [projects],
  );
  const statistics = useMemo(
    () => getTaskStatistics(tasks, today),
    [tasks, today],
  );

  const filteredTasks = useMemo(() => {
    const query = search.trim().toLowerCase();
    const filtered = tasks.filter((task) => {
      const matchesSearch =
        !query ||
        task.title.toLowerCase().includes(query) ||
        task.projectTitle.toLowerCase().includes(query) ||
        (task.clientName || "").toLowerCase().includes(query);
      return (
        matchesSearch &&
        (statusFilter === "All" || task.status === statusFilter) &&
        (priorityFilter === "All" || task.priority === priorityFilter)
      );
    });
    const priorityRanks = { Low: 1, Medium: 2, High: 3, Urgent: 4 };
    return filtered.sort((first, second) => {
      if (sortBy === "newest") {
        return new Date(second.createdAt || 0) - new Date(first.createdAt || 0);
      }
      if (sortBy === "oldest") {
        return new Date(first.createdAt || 0) - new Date(second.createdAt || 0);
      }
      if (sortBy === "priority") {
        return (priorityRanks[second.priority] || 0) - (priorityRanks[first.priority] || 0);
      }
      return first.dueDate.localeCompare(second.dueDate);
    });
  }, [priorityFilter, search, sortBy, statusFilter, tasks]);

  const upcomingTasks = useMemo(
    () =>
      tasks
        .filter((task) => task.status !== "Completed" && task.dueDate >= today)
        .sort((first, second) => first.dueDate.localeCompare(second.dueDate))
        .slice(0, 5),
    [tasks, today],
  );
  const overdueTasks = useMemo(
    () =>
      tasks
        .filter((task) => isTaskOverdue(task, today))
        .sort((first, second) => first.dueDate.localeCompare(second.dueDate))
        .slice(0, 5),
    [tasks, today],
  );

  function openTaskForm(task = null) {
    setEditingTask(task);
    setTaskFormOpen(true);
  }

  function openMilestoneForm(milestone = null) {
    setEditingMilestone(milestone);
    setMilestoneFormOpen(true);
  }

  function saveTask(values) {
    const existing = editingTask;
    const now = new Date().toISOString();
    const task = {
      ...values,
      id: existing?.id || createId("task"),
      createdAt: existing?.createdAt || now,
      updatedAt: now,
    };
    const statusChanged = existing && existing.status !== task.status;
    const moved = existing && existing.projectId !== task.projectId;
    const saved = setProjects((current) =>
      current.map((project) => {
        const currentTasks = Array.isArray(project.tasks) ? project.tasks : [];
        const hadTask = currentTasks.some((item) => item.id === task.id);
        const nextTasks = currentTasks.filter((item) => item.id !== task.id);
        if (project.id === task.projectId) nextTasks.unshift(task);

        if (!hadTask && project.id !== task.projectId) return project;

        let activity = project.activity || [];
        if (!existing && project.id === task.projectId) {
          activity = addActivity(project, "task", `Task "${task.title}" was added.`, now);
        } else if (existing && statusChanged && project.id === task.projectId) {
          activity = addActivity(
            project,
            "task",
            `Task "${task.title}" status changed to ${task.status}.`,
            now,
          );
        } else if (moved && project.id === task.projectId) {
          activity = addActivity(project, "task", `Task "${task.title}" was added.`, now);
        } else if (moved && project.id === existing.projectId) {
          activity = addActivity(project, "task", `Task "${existing.title}" was moved to another project.`, now);
        }

        return {
          ...project,
          tasks: nextTasks,
          progress: calculateProjectProgress({ tasks: nextTasks }),
          activity,
        };
      }),
    );
    if (!saved) return;
    setToast(existing ? `${task.title} has been updated.` : `${task.title} has been added.`);
    setTaskFormOpen(false);
    setEditingTask(null);
  }

  function changeTaskStatus(task, status) {
    if (task.status === status) return;
    const now = new Date().toISOString();
    const saved = setProjects((current) =>
      current.map((project) => {
        const currentTasks = Array.isArray(project.tasks) ? project.tasks : [];
        if (!currentTasks.some((item) => item.id === task.id)) return project;
        const nextTasks = currentTasks.map((item) =>
          item.id === task.id ? { ...item, status, updatedAt: now } : item,
        );
        return {
          ...project,
          tasks: nextTasks,
          progress: calculateProjectProgress({ tasks: nextTasks }),
          activity: addActivity(
            project,
            "task",
            `Task "${task.title}" status changed to ${status}.`,
            now,
          ),
        };
      }),
    );
    if (saved) setToast(`${task.title} moved to ${status}.`);
  }

  function saveMilestone(values) {
    const existing = editingMilestone;
    const now = new Date().toISOString();
    const milestone = {
      ...values,
      id: existing?.id || createId("milestone"),
      createdAt: existing?.createdAt || now,
      updatedAt: now,
    };
    const saved = setProjects((current) =>
      current.map((project) => {
        const currentMilestones = Array.isArray(project.milestones)
          ? project.milestones
          : [];
        const hadMilestone = currentMilestones.some(
          (item) => item.id === milestone.id,
        );
        const nextMilestones = currentMilestones.filter(
          (item) => item.id !== milestone.id,
        );
        if (project.id === milestone.projectId) nextMilestones.unshift(milestone);
        if (!hadMilestone && project.id !== milestone.projectId) return project;
        return { ...project, milestones: nextMilestones };
      }),
    );
    if (!saved) return;
    setToast(
      existing
        ? `${milestone.title} has been updated.`
        : `${milestone.title} has been added.`,
    );
    setMilestoneFormOpen(false);
    setEditingMilestone(null);
  }

  function toggleMilestone(milestone) {
    const status = milestone.status === "Completed" ? "Pending" : "Completed";
    const saved = setProjects((current) =>
      current.map((project) => {
        if (!project.milestones?.some((item) => item.id === milestone.id)) {
          return project;
        }
        return {
          ...project,
          milestones: project.milestones.map((item) =>
            item.id === milestone.id ? { ...item, status } : item,
          ),
        };
      }),
    );
    if (saved) setToast(`${milestone.title} marked ${status.toLowerCase()}.`);
  }

  function confirmDelete() {
    if (!deletingItem) return;
    const { id, itemType, itemName } = deletingItem;
    const saved = setProjects((current) =>
      current.map((project) => {
        if (itemType === "Task") {
          if (!project.tasks?.some((task) => task.id === id)) return project;
          const tasks = project.tasks.filter((task) => task.id !== id);
          return {
            ...project,
            tasks,
            progress: calculateProjectProgress({ tasks }),
          };
        }
        if (!project.milestones?.some((milestone) => milestone.id === id)) {
          return project;
        }
        return {
          ...project,
          milestones: project.milestones.filter((milestone) => milestone.id !== id),
        };
      }),
    );
    if (!saved) return;
    setToast(`${itemName} has been deleted.`);
    setDeletingItem(null);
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
            Tasks &amp; Milestones
          </h1>
          <p className="mt-1.5 text-[13px] text-[#85869a]">
            Organize your work and track project progress.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#e7e5ef] bg-white px-3.5 text-[11px] font-semibold text-[#55556a] transition hover:border-violet-200 hover:bg-violet-50/40 disabled:cursor-not-allowed disabled:opacity-50"
            disabled={!projects.length}
            onClick={() => openMilestoneForm()}
            type="button"
          >
            <Plus size={15} /> Add Milestone
          </button>
          <button
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-violet-600 px-4 text-[11px] font-semibold text-white shadow-sm shadow-violet-200 transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-50"
            disabled={!projects.length}
            onClick={() => openTaskForm()}
            type="button"
          >
            <Plus size={15} /> Add New Task
          </button>
        </div>
      </section>

      {effectiveStorageError && (
        <div
          className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-[11px] text-amber-800"
          role="alert"
        >
          {effectiveStorageError}
        </div>
      )}

      <section
        aria-label="Task statistics"
        className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-5"
      >
        {statCards.map(({ title, key, icon: Icon, tone }) => (
          <article className="card p-4 sm:p-5" key={key}>
            <div className="flex items-start justify-between">
              <p className="text-[11px] font-medium text-[#85869a]">{title}</p>
              <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${toneClasses[tone]}`}>
                <Icon size={17} strokeWidth={1.9} />
              </span>
            </div>
            <p className="mt-3 text-[24px] font-bold tracking-tight text-[#242238]">
              {statistics[key]}
            </p>
            {key === "toDo" && (
              <p className="mt-1 text-[9px] text-[#9999a9]">Not overdue</p>
            )}
          </article>
        ))}
      </section>

      {!projects.length && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3">
          <p className="text-[11px] text-amber-900">
            Create a project before adding tasks or milestones.
          </p>
          <Link className="text-[11px] font-semibold text-violet-700 hover:text-violet-900" href="/projects">
            Create a project
          </Link>
        </div>
      )}

      <section className="grid gap-4 xl:grid-cols-2">
        <DeadlineList
          emptyMessage="No overdue work. You’re all caught up."
          tasks={overdueTasks}
          today={today}
          title="Overdue Tasks"
        />
        <DeadlineList
          emptyMessage="No upcoming task deadlines."
          tasks={upcomingTasks}
          today={today}
          title="Upcoming Tasks"
        />
      </section>

      <section className="card overflow-hidden">
        <TaskFilters
          onPriorityFilter={setPriorityFilter}
          onSearch={setSearch}
          onSortBy={setSortBy}
          onStatusFilter={setStatusFilter}
          priorityFilter={priorityFilter}
          search={search}
          sortBy={sortBy}
          statusFilter={statusFilter}
        />
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#f1f0f5] px-4 py-3 sm:px-5">
          <div className="flex items-center gap-1 rounded-lg bg-[#f7f6fb] p-1">
            {taskViews.map(({ label, value, icon: Icon }) => (
              <button
                aria-pressed={view === value}
                className={`inline-flex h-8 items-center gap-1.5 rounded-md px-2.5 text-[10px] font-semibold transition sm:px-3 ${
                  view === value
                    ? "bg-white text-violet-700 shadow-sm"
                    : "text-[#85869a] hover:text-[#55556a]"
                }`}
                key={value}
                onClick={() => setView(value)}
                type="button"
              >
                <Icon size={13} /> {label}
              </button>
            ))}
          </div>
          <p className="text-[10px] text-[#9999a9]">
            Showing {filteredTasks.length} of {tasks.length} tasks
          </p>
        </div>
        {view === "list" && (
          <TaskListView
            onDelete={(task) =>
              setDeletingItem({ id: task.id, itemName: task.title, itemType: "Task" })
            }
            onEdit={openTaskForm}
            onStatusChange={changeTaskStatus}
            tasks={filteredTasks}
            today={today}
          />
        )}
        {view === "kanban" && (
          <div className="p-4 sm:p-5">
            <TaskKanbanView
              onDelete={(task) =>
                setDeletingItem({ id: task.id, itemName: task.title, itemType: "Task" })
              }
              onEdit={openTaskForm}
              onStatusChange={changeTaskStatus}
              tasks={filteredTasks}
              today={today}
            />
          </div>
        )}
        {view === "calendar" && (
          <TaskCalendarView
            onEdit={openTaskForm}
            tasks={filteredTasks}
            today={today}
          />
        )}
      </section>

      <section className="card overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#f1f0f5] px-4 py-4 sm:px-5">
          <div>
            <h2 className="text-[13px] font-semibold text-[#323247]">Milestones</h2>
            <p className="mt-1 text-[10px] text-[#9999a9]">
              Important checkpoints across your projects.
            </p>
          </div>
          <span className="rounded-full bg-violet-50 px-2.5 py-1 text-[9px] font-semibold text-violet-700">
            {milestones.filter((milestone) => milestone.status === "Completed").length} of {milestones.length} complete
          </span>
        </div>
        <MilestonesTimeline
          milestones={milestones}
          onDelete={(milestone) =>
            setDeletingItem({
              id: milestone.id,
              itemName: milestone.title,
              itemType: "Milestone",
            })
          }
          onEdit={openMilestoneForm}
          onToggle={toggleMilestone}
        />
      </section>

      {taskFormOpen && (
        <TaskFormModal
          onClose={() => {
            setTaskFormOpen(false);
            setEditingTask(null);
          }}
          onSubmit={saveTask}
          projects={projects}
          task={editingTask}
        />
      )}
      {milestoneFormOpen && (
        <MilestoneFormModal
          milestone={editingMilestone}
          onClose={() => {
            setMilestoneFormOpen(false);
            setEditingMilestone(null);
          }}
          onSubmit={saveMilestone}
          projects={projects}
        />
      )}
      {deletingItem && (
        <DeleteTaskItemDialog
          itemName={deletingItem.itemName}
          itemType={deletingItem.itemType}
          onCancel={() => setDeletingItem(null)}
          onConfirm={confirmDelete}
        />
      )}
      {ready && <Toast message={toast} />}
    </div>
  );
}
