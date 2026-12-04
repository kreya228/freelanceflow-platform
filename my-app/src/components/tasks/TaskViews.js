"use client";

import { useState } from "react";
import Link from "next/link";
import {
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Pencil,
  Trash2,
} from "lucide-react";
import { TASK_STATUSES } from "../../constants/projectData";
import { isTaskOverdue } from "../../lib/taskUtils";

const priorityClasses = {
  Low: "bg-emerald-50 text-emerald-700",
  Medium: "bg-blue-50 text-blue-700",
  High: "bg-orange-50 text-orange-700",
  Urgent: "bg-rose-50 text-rose-700",
};

const statusClasses = {
  "To Do": "bg-slate-100 text-slate-600",
  "In Progress": "bg-blue-50 text-blue-700",
  Completed: "bg-emerald-50 text-emerald-700",
  Pending: "bg-amber-50 text-amber-700",
};

function formatDate(value, options = { day: "numeric", month: "short", year: "numeric" }) {
  if (!value) return "—";
  const [year, month, day] = value.slice(0, 10).split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-IN", {
    ...options,
    timeZone: "UTC",
  }).format(date);
}

export function PriorityBadge({ priority }) {
  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-[9px] font-semibold ${
        priorityClasses[priority] || "bg-slate-100 text-slate-600"
      }`}
    >
      {priority}
    </span>
  );
}

function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-[9px] font-semibold ${
        statusClasses[status] || "bg-slate-100 text-slate-600"
      }`}
    >
      {status}
    </span>
  );
}

function StatusSelect({ task, onChange }) {
  return (
    <select
      aria-label={`Change status for ${task.title}`}
      className="h-8 max-w-[130px] rounded-lg border border-[#e7e5ef] bg-white px-2 text-[10px] font-medium text-[#55556a] outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100"
      onChange={(event) => onChange(task, event.target.value)}
      value={task.status}
    >
      {TASK_STATUSES.map((status) => (
        <option key={status}>{status}</option>
      ))}
    </select>
  );
}

export function EmptyTasks({ title = "No tasks found", description = "Try adjusting your search or filters." }) {
  return (
    <div className="flex min-h-[220px] flex-col items-center justify-center px-6 text-center">
      <span className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
        <Check size={19} />
      </span>
      <h3 className="text-[14px] font-semibold text-[#323247]">{title}</h3>
      <p className="mt-1.5 max-w-[330px] text-[11px] leading-5 text-[#85869a]">
        {description}
      </p>
    </div>
  );
}

export function TaskListView({ tasks, today, onEdit, onDelete, onStatusChange }) {
  if (tasks.length === 0) return <EmptyTasks />;

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[970px] border-collapse text-left">
        <thead>
          <tr className="border-y border-[#f1f0f5] bg-[#fbfbfd] text-[9px] font-semibold uppercase tracking-[0.07em] text-[#9999a9]">
            <th className="px-5 py-3 font-semibold">Task Name</th>
            <th className="px-4 py-3 font-semibold">Project</th>
            <th className="px-4 py-3 font-semibold">Client</th>
            <th className="px-4 py-3 font-semibold">Due Date</th>
            <th className="px-4 py-3 font-semibold">Priority</th>
            <th className="px-4 py-3 font-semibold">Status</th>
            <th className="px-5 py-3 text-right font-semibold">Actions</th>
          </tr>
        </thead>
        <tbody>
          {tasks.map((task) => {
            const overdue = isTaskOverdue(task, today);
            return (
              <tr
                className="border-b border-[#f4f3f7] transition last:border-0 hover:bg-[#fcfbfe]"
                key={task.id}
              >
                <td className="max-w-[260px] px-5 py-3.5">
                  <p className={`truncate text-[11px] font-semibold ${overdue ? "text-rose-700" : "text-[#3d3d51]"}`}>
                    {task.title}
                  </p>
                  {overdue && <p className="mt-1 text-[9px] font-medium text-rose-600">Overdue</p>}
                </td>
                <td className="px-4 py-3.5">
                  <Link
                    className="text-[10px] font-medium text-violet-700 hover:text-violet-900"
                    href={`/projects/${encodeURIComponent(task.projectId)}`}
                  >
                    {task.projectTitle}
                  </Link>
                </td>
                <td className="px-4 py-3.5 text-[10px] text-[#77788b]">
                  {task.clientName || "Former client"}
                </td>
                <td className={`whitespace-nowrap px-4 py-3.5 text-[10px] ${overdue ? "font-semibold text-rose-700" : "text-[#77788b]"}`}>
                  {formatDate(task.dueDate)}
                </td>
                <td className="px-4 py-3.5"><PriorityBadge priority={task.priority} /></td>
                <td className="px-4 py-3.5"><StatusSelect onChange={onStatusChange} task={task} /></td>
                <td className="px-5 py-3.5">
                  <div className="flex justify-end gap-1">
                    <button
                      aria-label={`Edit ${task.title}`}
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-[#85869a] transition hover:bg-violet-50 hover:text-violet-700"
                      onClick={() => onEdit(task)}
                      type="button"
                    >
                      <Pencil size={14} />
                    </button>
                    <button
                      aria-label={`Delete ${task.title}`}
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-[#85869a] transition hover:bg-rose-50 hover:text-rose-600"
                      onClick={() => onDelete(task, "Task")}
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

export function TaskKanbanView({ tasks, today, onEdit, onDelete, onStatusChange }) {
  return (
    <div className="grid gap-4 xl:grid-cols-3">
      {TASK_STATUSES.map((status) => {
        const columnTasks = tasks.filter((task) => task.status === status);
        return (
          <section className="min-w-0 rounded-xl bg-[#f7f7fb] p-3" key={status}>
            <div className="mb-3 flex items-center justify-between px-1">
              <div className="flex items-center gap-2">
                <StatusBadge status={status} />
                <span className="text-[10px] font-semibold text-[#85869a]">
                  {columnTasks.length}
                </span>
              </div>
            </div>
            <div className="space-y-2.5">
              {columnTasks.length === 0 ? (
                <p className="rounded-lg border border-dashed border-[#dedde7] px-3 py-6 text-center text-[10px] text-[#9999a9]">
                  No tasks in this column
                </p>
              ) : (
                columnTasks.map((task) => {
                  const overdue = isTaskOverdue(task, today);
                  return (
                    <article className="rounded-xl border border-[#eeedf4] bg-white p-3.5 shadow-[0_2px_8px_rgb(34_30_65/3%)]" key={task.id}>
                      <div className="flex items-start justify-between gap-2">
                        <h3 className={`text-[11px] font-semibold leading-4 ${overdue ? "text-rose-700" : "text-[#3d3d51]"}`}>
                          {task.title}
                        </h3>
                        <div className="flex shrink-0">
                          <button
                            aria-label={`Edit ${task.title}`}
                            className="flex h-7 w-7 items-center justify-center rounded-md text-[#9999a9] hover:bg-violet-50 hover:text-violet-700"
                            onClick={() => onEdit(task)}
                            type="button"
                          >
                            <Pencil size={12} />
                          </button>
                          <button
                            aria-label={`Delete ${task.title}`}
                            className="flex h-7 w-7 items-center justify-center rounded-md text-[#9999a9] hover:bg-rose-50 hover:text-rose-600"
                            onClick={() => onDelete(task, "Task")}
                            type="button"
                          >
                            <Trash2 size={12} />
                          </button>
                        </div>
                      </div>
                      <p className="mt-1.5 line-clamp-2 text-[10px] leading-4 text-[#85869a]">
                        {task.description}
                      </p>
                      <Link
                        className="mt-2 inline-flex max-w-full truncate text-[9px] font-medium text-violet-700 hover:text-violet-900"
                        href={`/projects/${encodeURIComponent(task.projectId)}`}
                      >
                        {task.projectTitle}
                      </Link>
                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                        <PriorityBadge priority={task.priority} />
                        <span className={`inline-flex items-center gap-1 text-[9px] ${overdue ? "font-semibold text-rose-700" : "text-[#85869a]"}`}>
                          <CalendarDays size={11} />
                          {formatDate(task.dueDate, { day: "numeric", month: "short" })}
                          {overdue ? " · overdue" : ""}
                        </span>
                      </div>
                      <div className="mt-3 border-t border-[#f1f0f5] pt-2.5">
                        <StatusSelect onChange={onStatusChange} task={task} />
                      </div>
                    </article>
                  );
                })
              )}
            </div>
          </section>
        );
      })}
    </div>
  );
}

export function TaskCalendarView({ tasks, today, onEdit }) {
  const [visibleMonth, setVisibleMonth] = useState(
    () => new Date(Date.UTC(2026, 11, 1)),
  );
  const year = visibleMonth.getUTCFullYear();
  const month = visibleMonth.getUTCMonth();
  const firstWeekday = new Date(Date.UTC(year, month, 1)).getUTCDay();
  const daysInMonth = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const monthLabel = new Intl.DateTimeFormat("en-IN", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(visibleMonth);
  const days = [
    ...Array.from({ length: firstWeekday }, () => null),
    ...Array.from({ length: daysInMonth }, (_, index) => index + 1),
  ];
  const tasksByDate = new Map();
  for (const task of tasks) {
    tasksByDate.set(task.dueDate, [
      ...(tasksByDate.get(task.dueDate) || []),
      task,
    ]);
  }

  return (
    <div className="p-4 sm:p-5">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-[13px] font-semibold text-[#323247]">{monthLabel}</h2>
        <div className="flex gap-1">
          <button
            aria-label="Previous month"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#e9e8ef] text-[#77788b] hover:bg-violet-50 hover:text-violet-700"
            onClick={() =>
              setVisibleMonth(new Date(Date.UTC(year, month - 1, 1)))
            }
            type="button"
          >
            <ChevronLeft size={15} />
          </button>
          <button
            aria-label="Next month"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#e9e8ef] text-[#77788b] hover:bg-violet-50 hover:text-violet-700"
            onClick={() =>
              setVisibleMonth(new Date(Date.UTC(year, month + 1, 1)))
            }
            type="button"
          >
            <ChevronRight size={15} />
          </button>
        </div>
      </div>
      <div className="grid grid-cols-7 border-l border-t border-[#eeedf4]">
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
          <div
            className="border-b border-r border-[#eeedf4] bg-[#fbfbfd] px-1 py-2 text-center text-[9px] font-semibold uppercase tracking-wide text-[#9999a9] sm:px-2"
            key={day}
          >
            {day}
          </div>
        ))}
        {days.map((day, index) => {
          if (!day) {
            return <div className="min-h-[90px] border-b border-r border-[#eeedf4] bg-[#fbfbfd]/60 sm:min-h-[112px]" key={`empty-${index}`} />;
          }
          const date = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
          const dayTasks = tasksByDate.get(date) || [];
          const isToday = date === today;
          return (
            <div className="min-h-[90px] border-b border-r border-[#eeedf4] p-1.5 sm:min-h-[112px] sm:p-2" key={date}>
              <span className={`flex h-6 w-6 items-center justify-center rounded-full text-[10px] ${isToday ? "bg-violet-600 font-semibold text-white" : "text-[#77788b]"}`}>
                {day}
              </span>
              <div className="mt-1 space-y-1">
                {dayTasks.slice(0, 2).map((task) => (
                  <button
                    className={`block w-full truncate rounded px-1.5 py-1 text-left text-[8px] font-medium sm:text-[9px] ${
                      isTaskOverdue(task, today)
                        ? "bg-rose-50 text-rose-700"
                        : task.status === "Completed"
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-violet-50 text-violet-700"
                    }`}
                    key={task.id}
                    onClick={() => onEdit(task)}
                    title={`${task.title} · ${task.projectTitle}`}
                    type="button"
                  >
                    {task.title}
                  </button>
                ))}
                {dayTasks.length > 2 && (
                  <p className="px-1 text-[8px] text-[#85869a]">
                    +{dayTasks.length - 2} more
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function DeadlineList({ title, tasks, today, emptyMessage }) {
  return (
    <section className="card p-4 sm:p-5">
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 className="text-[12px] font-semibold text-[#323247]">{title}</h2>
        <span className="rounded-full bg-[#f5f4fa] px-2 py-1 text-[9px] font-semibold text-[#77788b]">
          {tasks.length}
        </span>
      </div>
      {tasks.length === 0 ? (
        <p className="py-4 text-[10px] text-[#9999a9]">{emptyMessage}</p>
      ) : (
        <div className="divide-y divide-[#f3f2f7]">
          {tasks.map((task) => {
            const overdue = isTaskOverdue(task, today);
            return (
              <div className="flex items-center gap-3 py-3 first:pt-1 last:pb-0" key={task.id}>
                <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${overdue ? "bg-rose-50 text-rose-600" : "bg-violet-50 text-violet-600"}`}>
                  <Clock3 size={14} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className={`truncate text-[10px] font-semibold ${overdue ? "text-rose-700" : "text-[#55556a]"}`}>
                    {task.title}
                  </p>
                  <p className="mt-1 truncate text-[9px] text-[#9999a9]">
                    {task.projectTitle} · {formatDate(task.dueDate)}
                  </p>
                </div>
                <PriorityBadge priority={task.priority} />
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

export function MilestonesTimeline({ milestones, onEdit, onDelete, onToggle }) {
  if (milestones.length === 0) {
    return (
      <div className="px-5 py-8">
        <EmptyTasks
          description="Add project checkpoints to keep important dates and approvals on track."
          title="No milestones yet"
        />
      </div>
    );
  }

  return (
    <div className="divide-y divide-[#f3f2f7]">
      {milestones.map((milestone) => (
        <article className="flex flex-wrap items-start gap-3 px-4 py-4 sm:px-5" key={milestone.id}>
          <button
            aria-label={milestone.status === "Completed" ? `Mark ${milestone.title} pending` : `Mark ${milestone.title} completed`}
            className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border transition ${
              milestone.status === "Completed"
                ? "border-emerald-200 bg-emerald-50 text-emerald-600"
                : "border-[#dedde7] bg-white text-transparent hover:border-violet-300"
            }`}
            onClick={() => onToggle(milestone)}
            type="button"
          >
            <Check size={13} />
          </button>
          <div className="min-w-[180px] flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className={`text-[11px] font-semibold ${milestone.status === "Completed" ? "text-[#9999a9] line-through" : "text-[#3d3d51]"}`}>
                {milestone.title}
              </h3>
              <StatusBadge status={milestone.status} />
            </div>
            <p className="mt-1 text-[10px] leading-4 text-[#85869a]">{milestone.description}</p>
            <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[9px] text-[#9999a9]">
              <Link
                className="font-medium text-violet-700 hover:text-violet-900"
                href={`/projects/${encodeURIComponent(milestone.projectId)}`}
              >
                {milestone.projectTitle}
              </Link>
              <span className="inline-flex items-center gap-1">
                <CalendarDays size={11} /> Target {formatDate(milestone.targetDate)}
              </span>
            </div>
          </div>
          <div className="ml-auto flex gap-1">
            <button
              aria-label={`Edit ${milestone.title}`}
              className="flex h-8 w-8 items-center justify-center rounded-lg text-[#85869a] transition hover:bg-violet-50 hover:text-violet-700"
              onClick={() => onEdit(milestone)}
              type="button"
            >
              <Pencil size={14} />
            </button>
            <button
              aria-label={`Delete ${milestone.title}`}
              className="flex h-8 w-8 items-center justify-center rounded-lg text-[#85869a] transition hover:bg-rose-50 hover:text-rose-600"
              onClick={() => onDelete(milestone, "Milestone")}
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
