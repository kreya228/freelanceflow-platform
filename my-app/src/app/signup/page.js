"use client";

import { Eye, EyeOff, LoaderCircle } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import AuthFrame from "../../components/auth/AuthFrame";

const fieldClass =
  "mt-2 h-11 w-full rounded-lg border border-[#e7e5ef] bg-white px-3 text-sm text-[#323247] outline-none transition placeholder:text-[#b2b1bd] focus:border-violet-400 focus:ring-4 focus:ring-violet-100";

export default function SignupPage() {
  const router = useRouter();
  const [values, setValues] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  function updateField(event) {
    setValues((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function submit(event) {
    event.preventDefault();
    setError("");

    if (!values.name.trim()) return setError("Enter your full name.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
      return setError("Enter a valid email address.");
    }
    if (values.password.length < 8) {
      return setError("Your password must be at least 8 characters.");
    }
    if (values.password !== values.confirmPassword) {
      return setError("Your passwords do not match.");
    }

    setLoading(true);
    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Unable to create your account.");
      setSuccess("Account created successfully. Redirecting you to sign in...");
      window.setTimeout(() => router.push("/login"), 900);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthFrame
      heading="Create your account"
      subtitle="Set up your workspace to manage clients, projects, and payments."
      footer={
        <>
          Already have an account?{" "}
          <Link className="font-semibold text-violet-600 hover:text-violet-700" href="/login">
            Sign in
          </Link>
        </>
      }
    >
      <form className="space-y-4" onSubmit={submit}>
        <label className="block text-sm font-medium text-[#55556a]">
          Full name
          <input
            autoComplete="name"
            className={fieldClass}
            name="name"
            onChange={updateField}
            placeholder="Your name"
            required
            value={values.name}
          />
        </label>
        <label className="block text-sm font-medium text-[#55556a]">
          Email address
          <input
            autoComplete="email"
            className={fieldClass}
            name="email"
            onChange={updateField}
            placeholder="you@example.com"
            required
            type="email"
            value={values.email}
          />
        </label>
        <label className="block text-sm font-medium text-[#55556a]">
          Password
          <span className="relative block">
            <input
              autoComplete="new-password"
              className={`${fieldClass} pr-11`}
              minLength={8}
              name="password"
              onChange={updateField}
              placeholder="At least 8 characters"
              required
              type={showPassword ? "text" : "password"}
              value={values.password}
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
        <label className="block text-sm font-medium text-[#55556a]">
          Confirm password
          <span className="relative block">
            <input
              autoComplete="new-password"
              className={`${fieldClass} pr-11`}
              name="confirmPassword"
              onChange={updateField}
              placeholder="Re-enter your password"
              required
              type={showConfirmPassword ? "text" : "password"}
              value={values.confirmPassword}
            />
            <button
              aria-label={showConfirmPassword ? "Hide password" : "Show password"}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#9292a2] hover:text-violet-600"
              onClick={() => setShowConfirmPassword((shown) => !shown)}
              type="button"
            >
              {showConfirmPassword ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </span>
        </label>

        {error && (
          <p className="rounded-lg border border-rose-100 bg-rose-50 px-3 py-2.5 text-sm text-rose-700" role="alert">
            {error}
          </p>
        )}
        {success && (
          <p className="rounded-lg border border-emerald-100 bg-emerald-50 px-3 py-2.5 text-sm text-emerald-700" role="status">
            {success}
          </p>
        )}

        <button
          className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-violet-600 text-sm font-semibold text-white shadow-sm shadow-violet-200 transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-60"
          disabled={loading || Boolean(success)}
          type="submit"
        >
          {loading && <LoaderCircle className="animate-spin" size={17} />}
          {success ? "Account created" : loading ? "Creating account..." : "Create account"}
        </button>
      </form>
    </AuthFrame>
  );
}
