"use client";

import Link from "next/link";
import {
  AlertCircle,
  CalendarDays,
  CheckCircle2,
  Clock3,
  ListTodo,
} from "lucide-react";
import useProjects from "../../hooks/useProjects";
import useToday from "../../hooks/useToday";
import {
  getAllTasks,
  getTaskStatistics,
  isTaskOverdue,
} from "../../lib/taskUtils";

const cards = [
  { title: "Total Tasks", key: "total", icon: ListTodo, tone: "violet" },
  { title: "Pending Tasks", key: "toDo", icon: Clock3, tone: "slate" },
  { title: "Completed Tasks", key: "completed", icon: CheckCircle2, tone: "green" },
  { title: "Overdue Tasks", key: "overdue", icon: AlertCircle, tone: "rose" },
];

const tones = {
  violet: "bg-violet-50 text-violet-600",
  slate: "bg-slate-100 text-slate-600",
  green: "bg-emerald-50 text-emerald-600",
  rose: "bg-rose-50 text-rose-600",
};

function formatDate(value) {
  const [year, month, day] = value.slice(0, 10).split("-").map(Number);
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, month - 1, day)));
}

export function DashboardTaskStats() {
  const { projects } = useProjects();
  const today = useToday();
  const tasks = getAllTasks(projects);
  const statistics = getTaskStatistics(tasks, today);

  return (
    <section
      aria-label="Task statistics"
      className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4"
    >
      {cards.map(({ title, key, icon: Icon, tone }) => (
        <article className="card p-4 sm:p-5" key={key}>
          <div className="flex items-start justify-between">
            <p className="text-[11px] font-medium text-[#85869a]">{title}</p>
            <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${tones[tone]}`}>
              <Icon size={17} strokeWidth={1.9} />
            </span>
          </div>
          <p className="mt-3 text-[24px] font-bold tracking-tight text-[#242238]">
            {statistics[key]}
          </p>
        </article>
      ))}
    </section>
  );
}

export function DashboardUpcomingDeadlines() {
  const { projects } = useProjects();
  const today = useToday();
  const tasks = getAllTasks(projects)
    .filter((task) => task.status !== "Completed" && task.dueDate >= today)
    .sort((first, second) => first.dueDate.localeCompare(second.dueDate))
    .slice(0, 4);

  return (
    <section className="card p-5 sm:p-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-[14px] font-semibold text-[#323247]">
            Upcoming Deadlines
          </h2>
          <p className="mt-1 text-[11px] text-[#9999a9]">
            The next tasks due across your projects.
          </p>
        </div>
        <Link
          className="inline-flex items-center gap-1 text-[11px] font-semibold text-violet-600 hover:text-violet-800"
          href="/tasks"
        >
          View tasks
        </Link>
      </div>
      {tasks.length ? (
        <div className="divide-y divide-[#f3f2f7]">
          {tasks.map((task) => {
            const overdue = isTaskOverdue(task, today);
            return (
              <Link
                className="flex items-center gap-3 py-3.5 first:pt-1"
                href="/tasks"
                key={task.id}
              >
                <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${overdue ? "bg-rose-50 text-rose-600" : "bg-[#f7f6fc] text-[#7864d2]"}`}>
                  <CalendarDays size={16} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[11px] font-semibold text-[#3d3d51]">
                    {task.title}
                  </p>
                  <p className="mt-1 text-[10px] text-[#9999a9]">
                    {task.projectTitle} · {formatDate(task.dueDate)}
                  </p>
                </div>
                <span className={`shrink-0 rounded-full px-2 py-1 text-[9px] font-semibold ${
                  task.priority === "Urgent" || task.priority === "High"
                    ? "bg-rose-50 text-rose-700"
                    : task.priority === "Medium"
                      ? "bg-amber-50 text-amber-700"
                      : "bg-emerald-50 text-emerald-700"
                }`}>
                  {task.priority}
                </span>
              </Link>
            );
          })}
        </div>
      ) : (
        <p className="py-4 text-[11px] text-[#9999a9]">
          No upcoming task deadlines. <Link className="font-semibold text-violet-700" href="/tasks">View tasks</Link>
        </p>
      )}
    </section>
  );
}
