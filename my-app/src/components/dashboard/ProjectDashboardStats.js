"use client";

import { CheckCircle2, FolderKanban } from "lucide-react";
import useProjects from "../../hooks/useProjects";

const cards = [
  {
    label: "Active Projects",
    icon: FolderKanban,
    tone: "bg-blue-50 text-blue-600",
    count: (projects) =>
      projects.filter((project) =>
        ["Planning", "In Progress", "On Hold"].includes(project.status),
      ).length,
  },
  {
    label: "Completed Projects",
    icon: CheckCircle2,
    tone: "bg-emerald-50 text-emerald-600",
    count: (projects) =>
      projects.filter((project) => project.status === "Completed").length,
  },
];

export default function ProjectDashboardStats() {
  const { projects } = useProjects();

  return cards.map(({ label, icon: Icon, tone, count }) => (
    <article className="card p-4 sm:p-5" key={label}>
      <div className="flex items-start justify-between">
        <p className="text-[11px] font-medium text-[#85869a]">{label}</p>
        <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${tone}`}>
          <Icon size={17} strokeWidth={1.9} />
        </span>
      </div>
      <p className="mt-3 text-[24px] font-bold tracking-tight text-[#242238]">
        {count(projects)}
      </p>
      <p className="mt-2 text-[10px] text-[#a0a0ae]">Based on your project workspace</p>
    </article>
  ));
}
