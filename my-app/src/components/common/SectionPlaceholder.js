import Link from "next/link";
import { ArrowUpRight, Sparkles } from "lucide-react";

export default function SectionPlaceholder({ title, description }) {
  return (
    <div>
      <div className="mb-8">
        <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.13em] text-violet-600">
          Workspace
        </p>
        <h1 className="text-[26px] font-bold tracking-tight text-[#242238]">
          {title}
        </h1>
        <p className="mt-2 text-[13px] text-[#85869a]">{description}</p>
      </div>
      <section className="card flex min-h-[310px] flex-col items-center justify-center px-6 py-12 text-center">
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-50 text-violet-600">
          <Sparkles size={21} />
        </div>
        <h2 className="text-[16px] font-semibold text-[#323247]">
          Your {title.toLowerCase()} workspace is ready
        </h2>
        <p className="mt-2 max-w-[390px] text-[13px] leading-6 text-[#85869a]">
          This section is part of your FreelanceFlow workspace. Management tools
          will be added in a later phase.
        </p>
        <Link
          href="/"
          className="mt-5 inline-flex items-center gap-1.5 text-[12px] font-semibold text-violet-600 hover:text-violet-800"
        >
          Back to dashboard <ArrowUpRight size={14} />
        </Link>
      </section>
    </div>
  );
}
