"use client";

import {
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import useProjects from "../../hooks/useProjects";
import { PROJECT_STATUSES } from "../../constants/projectData";

const statusColors = {
  Planning: "#8b72ed",
  "In Progress": "#55a4f5",
  "On Hold": "#f5b84f",
  Completed: "#38bd91",
  Cancelled: "#f17c87",
};

function StatusTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;

  const status = payload[0].payload;

  return (
    <div className="rounded-lg border border-[#eeedf4] bg-white px-3 py-2 shadow-lg">
      <p className="text-[11px] text-[#85869a]">{status.name}</p>
      <p className="mt-1 text-[13px] font-semibold text-[#323247]">
        {status.count} projects
      </p>
    </div>
  );
}

export default function ProjectDistributionChart() {
  const { projects } = useProjects();
  const projectStatuses = PROJECT_STATUSES.map((name) => ({
    name,
    count: projects.filter((project) => project.status === name).length,
    color: statusColors[name],
  }));
  const totalProjects = projects.length;

  return (
    <div className="grid grid-cols-1 items-center gap-2 sm:grid-cols-[minmax(160px,0.9fr)_minmax(130px,1fr)]">
      <div className="relative mx-auto h-[205px] w-full max-w-[240px]">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={projectStatuses}
              dataKey="count"
              nameKey="name"
              cx="50%"
              cy="50%"
              innerRadius="65%"
              outerRadius="88%"
              paddingAngle={3}
              stroke="none"
              isAnimationActive={false}
            >
              {projectStatuses.map((status) => (
                <Cell key={status.name} fill={status.color} />
              ))}
            </Pie>
            <Tooltip content={<StatusTooltip />} />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-[27px] font-bold tracking-tight text-[#29283d]">
            {totalProjects}
          </span>
          <span className="text-[10px] text-[#9999a9]">Total projects</span>
        </div>
      </div>
      <ul className="space-y-3 pb-2">
        {projectStatuses.map((status) => (
          <li className="flex items-center justify-between gap-3" key={status.name}>
            <span className="flex items-center gap-2 text-[11px] text-[#77788b]">
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: status.color }}
              />
              {status.name}
            </span>
            <span className="text-[11px] font-semibold text-[#44445a]">
              {status.count}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
