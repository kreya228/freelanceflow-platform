import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  CircleDollarSign,
  FolderKanban,
  ListTodo,
  Plus,
  RefreshCw,
  Users,
  Wallet,
} from "lucide-react";
import CurrentDate from "../components/dashboard/CurrentDate";
import DashboardRecentProjects from "../components/dashboard/DashboardRecentProjects";
import EarningsChart from "../components/dashboard/EarningsChart";
import ProjectDashboardStats from "../components/dashboard/ProjectDashboardStats";
import ProjectDistributionChart from "../components/dashboard/ProjectDistributionChart";
import {
  DashboardTaskStats,
  DashboardUpcomingDeadlines,
} from "../components/dashboard/TaskDashboard";
import {
  DashboardPaymentStats,
  DashboardRecentPayments,
} from "../components/dashboard/PaymentDashboard";

const statistics = [
  {
    label: "Total Clients",
    value: "24",
    subtitle: "+12% from last month",
    icon: Users,
    tone: "violet",
    trend: true,
  },
];

const activities = [
  { text: "New client Rahul Sharma was added.", time: "2 hours ago", icon: Users, tone: "violet" },
  { text: "E-commerce Website project was created.", time: "4 hours ago", icon: FolderKanban, tone: "blue" },
  { text: "Homepage UI Design task was completed.", time: "Yesterday", icon: CheckCircle2, tone: "green" },
  { text: "Payment of ₹15,000 was recorded.", time: "Yesterday", icon: CircleDollarSign, tone: "amber" },
  { text: "Portfolio Website status was updated.", time: "2 days ago", icon: RefreshCw, tone: "slate" },
];

const quickActions = [
  { label: "Add New Client", href: "/clients", icon: Users, tone: "violet" },
  { label: "Create Project", href: "/projects", icon: FolderKanban, tone: "blue" },
  { label: "Add Task", href: "/tasks", icon: ListTodo, tone: "green" },
  { label: "Record Payment", href: "/payments", icon: Wallet, tone: "amber" },
];

const iconToneClasses = {
  violet: "bg-violet-50 text-violet-600",
  blue: "bg-blue-50 text-blue-600",
  green: "bg-emerald-50 text-emerald-600",
  amber: "bg-amber-50 text-amber-600",
  rose: "bg-rose-50 text-rose-600",
  slate: "bg-slate-100 text-slate-600",
};

function SectionHeading({ title, description, href, linkLabel }) {
  return (
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
      <div>
        <h2 className="text-[14px] font-semibold text-[#323247]">{title}</h2>
        {description && (
          <p className="mt-1 text-[11px] text-[#9999a9]">{description}</p>
        )}
      </div>
      {href && (
        <Link
          className="inline-flex items-center gap-1 text-[11px] font-semibold text-violet-600 hover:text-violet-800"
          href={href}
        >
          {linkLabel} <ArrowRight size={13} />
        </Link>
      )}
    </div>
  );
}

function RecentActivities() {
  return (
    <section className="card p-5 sm:p-6">
      <SectionHeading description="A little progress adds up." title="Recent Activity" />
      <div className="space-y-4">
        {activities.map(({ text, time, icon: Icon, tone }) => (
          <div className="flex gap-3" key={text}>
            <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${iconToneClasses[tone]}`}>
              <Icon size={14} />
            </span>
            <div className="min-w-0 flex-1 border-b border-[#f3f2f7] pb-3 last:border-0 last:pb-0">
              <p className="text-[11px] leading-5 text-[#55556a]">{text}</p>
              <p className="mt-0.5 text-[10px] text-[#a0a0ae]">{time}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function QuickActions() {
  return (
    <section className="card p-5 sm:p-6">
      <SectionHeading description="Get your next task started." title="Quick Actions" />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {quickActions.map(({ label, href, icon: Icon, tone }) => (
          <Link
            className="group flex min-h-[92px] flex-col items-center justify-center gap-2 rounded-xl border border-[#eeedf4] px-3 py-4 text-center transition hover:-translate-y-0.5 hover:border-violet-200 hover:bg-violet-50/40"
            href={href}
            key={label}
          >
            <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${iconToneClasses[tone]}`}>
              <Icon size={17} />
            </span>
            <span className="text-[10px] font-semibold text-[#55556a] group-hover:text-violet-700">
              {label}
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}

export default function DashboardPage() {
  return (
    <div className="space-y-5">
      <section className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <CurrentDate />
          <h1 className="text-[26px] font-bold tracking-tight text-[#242238]">
            Good Morning, Kreya!
          </h1>
          <p className="mt-1.5 text-[13px] text-[#85869a]">
            Here&apos;s what&apos;s happening with your freelance business today.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#e7e5ef] bg-white px-3.5 text-[11px] font-semibold text-[#55556a] transition hover:border-violet-200 hover:bg-violet-50/40"
            href="/clients"
          >
            <Plus size={15} /> Add Client
          </Link>
          <Link
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-violet-600 px-3.5 text-[11px] font-semibold text-white shadow-sm shadow-violet-200 transition hover:bg-violet-700"
            href="/projects"
          >
            <Plus size={15} /> Add Project
          </Link>
        </div>
      </section>

      <section
        aria-label="Freelance business statistics"
        className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3"
      >
        {statistics.map(({ label, value, subtitle, icon: Icon, tone, trend }) => (
            <article className="card p-4 sm:p-5" key={label}>
              <div className="flex items-start justify-between">
                <p className="text-[11px] font-medium text-[#85869a]">{label}</p>
                <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${iconToneClasses[tone]}`}>
                  <Icon size={17} strokeWidth={1.9} />
                </span>
              </div>
              <p className="mt-3 text-[24px] font-bold tracking-tight text-[#242238]">
                {value}
              </p>
              <div className="mt-2 flex items-center gap-1.5 text-[10px]">
                {trend && <ArrowUpRight className="text-emerald-600" size={13} />}
                <span className={trend ? "font-semibold text-emerald-600" : "text-[#77788b]"}>
                  {subtitle}
                </span>
              </div>
            </article>
        ))}
        <ProjectDashboardStats />
        <DashboardPaymentStats />
      </section>

      <DashboardTaskStats />

      <section className="grid grid-cols-1 gap-5 xl:grid-cols-[0.95fr_1.45fr]">
        <article className="card p-5 sm:p-6">
          <SectionHeading
            description="Distribution across all project statuses."
            title="Project Overview"
          />
          <ProjectDistributionChart />
        </article>
        <article className="card p-5 sm:p-6">
          <SectionHeading
            description="Track your freelance income over time."
            title="Earnings Overview"
          />
          <EarningsChart />
        </article>
      </section>

      <DashboardRecentProjects />

      <section className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <DashboardUpcomingDeadlines />
        <DashboardRecentPayments />
        <RecentActivities />
      </section>

      <QuickActions />
    </div>
  );
}
