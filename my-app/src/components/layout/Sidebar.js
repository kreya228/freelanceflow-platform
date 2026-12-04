"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  BriefcaseBusiness,
  CheckSquare,
  CircleDollarSign,
  Files,
  LayoutDashboard,
  UsersRound,
  Workflow,
} from "lucide-react";

const navigation = [
  { label: "Dashboard", href: "/", icon: LayoutDashboard },
  { label: "Clients", href: "/clients", icon: UsersRound },
  { label: "Projects", href: "/projects", icon: BriefcaseBusiness },
  { label: "Tasks & Milestones", href: "/tasks", icon: CheckSquare },
  { label: "Deliverables", href: "/deliverables", icon: Files },
  { label: "Payments", href: "/payments", icon: CircleDollarSign },
  { label: "Reports", href: "/reports", icon: BarChart3 },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="sidebar">
      <div className="sidebar-brand-row flex items-center gap-3 px-2">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-600 text-white shadow-sm shadow-violet-200">
          <Workflow size={19} strokeWidth={2.2} />
        </div>
        <span className="text-[17px] font-bold tracking-tight text-[#242238]">
          Freelance<span className="text-violet-600">Flow</span>
        </span>
      </div>

      <p className="sidebar-section-label mb-3 mt-10 px-3 text-[10px] font-bold uppercase tracking-[0.13em] text-[#a0a0b0]">
        Workspace
      </p>
      <nav aria-label="Main navigation" className="sidebar-nav">
        {navigation.map(({ label, href, icon: Icon }) => {
          const active = href === "/" ? pathname === "/" : pathname.startsWith(href);

          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={`sidebar-link ${active ? "sidebar-link-active" : ""}`}
            >
              <Icon size={17} strokeWidth={1.9} />
              <span>{label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="sidebar-footer mt-auto rounded-xl border border-violet-100 bg-violet-50/70 p-4">
        <div className="mb-2 flex items-center gap-2 text-[12px] font-semibold text-[#40377a]">
          <span className="h-2 w-2 rounded-full bg-emerald-500" />
          Your workspace
        </div>
        <p className="text-[11px] leading-5 text-[#77748f]">
          Everything you need to keep your freelance work flowing.
        </p>
      </div>
    </aside>
  );
}
