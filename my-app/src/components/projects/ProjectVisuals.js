import { calculateProjectProgress } from "../../lib/taskUtils";

const statusStyles = {
  Planning: "bg-violet-50 text-violet-700",
  "In Progress": "bg-blue-50 text-blue-700",
  "On Hold": "bg-amber-50 text-amber-700",
  Completed: "bg-emerald-50 text-emerald-700",
  Cancelled: "bg-slate-100 text-slate-600",
};

const priorityStyles = {
  Low: "bg-slate-100 text-slate-600",
  Medium: "bg-blue-50 text-blue-700",
  High: "bg-amber-50 text-amber-700",
  Urgent: "bg-rose-50 text-rose-700",
};

const progressStyles = {
  Planning: "bg-violet-500",
  "In Progress": "bg-blue-500",
  "On Hold": "bg-amber-500",
  Completed: "bg-emerald-500",
  Cancelled: "bg-slate-400",
};

export function ProjectStatusBadge({ status }) {
  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-[9px] font-semibold ${
        statusStyles[status] || "bg-slate-100 text-slate-600"
      }`}
    >
      {status}
    </span>
  );
}

export function ProjectPriorityBadge({ priority }) {
  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-[9px] font-semibold ${
        priorityStyles[priority] || "bg-slate-100 text-slate-600"
      }`}
    >
      {priority}
    </span>
  );
}

export function ProjectProgress({ project, compact = false }) {
  const progress = calculateProjectProgress(project);

  return (
    <div className={compact ? "min-w-[105px]" : "mt-4"}>
      <div className="mb-1.5 flex items-center justify-between text-[9px]">
        <span className="text-[#9999a9]">Progress</span>
        <span className="font-semibold text-[#66667b]">{progress}%</span>
      </div>
      <div
        aria-label={`${project.title} progress`}
        aria-valuemax={100}
        aria-valuemin={0}
        aria-valuenow={progress}
        className="h-1.5 overflow-hidden rounded-full bg-[#f0eff5]"
        role="progressbar"
      >
        <div
          className={`h-full rounded-full ${
            progressStyles[project.status] || "bg-violet-500"
          }`}
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
}

