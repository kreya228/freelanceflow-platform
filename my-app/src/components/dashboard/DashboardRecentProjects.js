"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import useClients from "../../hooks/useClients";
import useProjects from "../../hooks/useProjects";
import { formatINR } from "../../lib/clientUtils";
import { ProjectProgress, ProjectStatusBadge } from "../projects/ProjectVisuals";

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

export default function DashboardRecentProjects() {
  const { projects } = useProjects();
  const { clients } = useClients();
  const clientById = new Map(clients.map((client) => [client.id, client]));
  const recentProjects = projects.slice(0, 3);

  return (
    <section className="card overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-5 sm:px-6">
        <div>
          <h2 className="text-[14px] font-semibold text-[#323247]">Recent Projects</h2>
          <p className="mt-1 text-[11px] text-[#9999a9]">
            A quick look at work in your project workspace.
          </p>
        </div>
        <Link
          href="/projects"
          className="inline-flex items-center gap-1 text-[11px] font-semibold text-violet-600 hover:text-violet-800"
        >
          View all projects <ArrowRight size={13} />
        </Link>
      </div>
      {recentProjects.length ? (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] border-collapse text-left">
            <thead>
              <tr className="border-y border-[#f1f0f5] bg-[#fbfbfd] text-[10px] font-semibold uppercase tracking-[0.07em] text-[#9999a9]">
                <th className="px-6 py-3 font-semibold">Project</th>
                <th className="px-4 py-3 font-semibold">Budget</th>
                <th className="px-4 py-3 font-semibold">Progress</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-6 py-3 font-semibold">Deadline</th>
              </tr>
            </thead>
            <tbody>
              {recentProjects.map((project) => (
                <tr className="border-b border-[#f4f3f7] last:border-0" key={project.id}>
                  <td className="px-6 py-4">
                    <Link
                      className="text-[12px] font-semibold text-[#3d3d51] hover:text-violet-700"
                      href={`/projects/${encodeURIComponent(project.id)}`}
                    >
                      {project.title}
                    </Link>
                    <p className="mt-1 text-[10px] text-[#9999a9]">
                      {clientById.get(project.clientId)?.name || "Former client"}
                    </p>
                  </td>
                  <td className="whitespace-nowrap px-4 py-4 text-[11px] font-medium text-[#55556a]">
                    {formatINR(project.budget)}
                  </td>
                  <td className="px-4 py-4">
                    <ProjectProgress compact project={project} />
                  </td>
                  <td className="px-4 py-4">
                    <ProjectStatusBadge status={project.status} />
                  </td>
                  <td className="whitespace-nowrap px-6 py-4 text-[10px] text-[#77788b]">
                    {displayDate(project.deadline)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="px-6 py-10 text-center text-[11px] text-[#9999a9]">
          Create a project to see it on your dashboard.
        </p>
      )}
    </section>
  );
}
