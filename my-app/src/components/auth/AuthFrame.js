import Link from "next/link";
import { Workflow } from "lucide-react";

export default function AuthFrame({ children, footer, heading, subtitle }) {
  return (
    <main className="auth-frame flex min-h-screen items-center justify-center bg-[#f7f8fc] px-4 py-10">
      <div className="w-full max-w-[440px]">
        <Link
          href="/"
          className="mb-8 flex items-center justify-center gap-3"
          aria-label="FreelanceFlow"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-600 text-white shadow-sm shadow-violet-200">
            <Workflow size={21} strokeWidth={2.2} />
          </span>
          <span className="text-xl font-bold tracking-tight text-[#242238]">
            Freelance<span className="text-violet-600">Flow</span>
          </span>
        </Link>

        <section className="rounded-2xl border border-[#eeedf4] bg-white p-6 shadow-[0_12px_42px_rgba(34,30,65,0.07)] sm:p-8">
          <h1 className="text-2xl font-bold tracking-tight text-[#242238]">
            {heading}
          </h1>
          <p className="mt-2 text-sm leading-6 text-[#85869a]">{subtitle}</p>
          <div className="mt-7">{children}</div>
          {footer && (
            <div className="mt-6 border-t border-[#f0eff5] pt-5 text-center text-sm text-[#77788b]">
              {footer}
            </div>
          )}
        </section>
        <p className="mt-6 text-center text-xs text-[#a0a0ae]">
          Your freelance work, flowing smoothly.
        </p>
      </div>
    </main>
  );
}
