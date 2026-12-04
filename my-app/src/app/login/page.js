"use client";

import { Eye, EyeOff, LoaderCircle } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import AuthFrame from "../../components/auth/AuthFrame";

const fieldClass =
  "mt-2 h-11 w-full rounded-lg border border-[#e7e5ef] bg-white px-3 text-sm text-[#323247] outline-none transition placeholder:text-[#b2b1bd] focus:border-violet-400 focus:ring-4 focus:ring-violet-100";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function submit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, rememberMe }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Unable to sign in.");
      router.push("/");
      router.refresh();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthFrame
      heading="Welcome back"
      subtitle="Sign in to continue to your FreelanceFlow workspace."
      footer={
        <>
          New to FreelanceFlow?{" "}
          <Link className="font-semibold text-violet-600 hover:text-violet-700" href="/signup">
            Create an account
          </Link>
        </>
      }
    >
      <form className="space-y-5" onSubmit={submit}>
        <label className="block text-sm font-medium text-[#55556a]">
          Email address
          <input
            autoComplete="email"
            className={fieldClass}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@example.com"
            required
            type="email"
            value={email}
          />
        </label>
        <label className="block text-sm font-medium text-[#55556a]">
          Password
          <span className="relative block">
            <input
              autoComplete="current-password"
              className={`${fieldClass} pr-11`}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Enter your password"
              required
              type={showPassword ? "text" : "password"}
              value={password}
            />
            <button
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#9292a2] hover:text-violet-600"
              onClick={() => setShowPassword((shown) => !shown)}
              type="button"
            >
              {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </span>
        </label>
        <div className="flex items-center justify-between gap-3 text-sm">
          <label className="flex items-center gap-2 text-[#77788b]">
            <input
              checked={rememberMe}
              className="h-4 w-4 rounded border-[#d8d6e2] accent-violet-600"
              onChange={(event) => setRememberMe(event.target.checked)}
              type="checkbox"
            />
            Remember me
          </label>
          <Link className="font-medium text-violet-600 hover:text-violet-700" href="/forgot-password">
            Forgot password?
          </Link>
        </div>

        {error && (
          <p className="rounded-lg border border-rose-100 bg-rose-50 px-3 py-2.5 text-sm text-rose-700" role="alert">
            {error}
          </p>
        )}

        <button
          className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-violet-600 text-sm font-semibold text-white shadow-sm shadow-violet-200 transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-60"
          disabled={loading}
          type="submit"
        >
          {loading && <LoaderCircle className="animate-spin" size={17} />}
          {loading ? "Signing in..." : "Sign in"}
        </button>
      </form>
    </AuthFrame>
  );
}
