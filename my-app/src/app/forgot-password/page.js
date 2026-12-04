import Link from "next/link";
import AuthFrame from "../../components/auth/AuthFrame";

export default function ForgotPasswordPage() {
  return (
    <AuthFrame
      heading="Password recovery"
      subtitle="Password reset emails are not configured for this application yet."
      footer={
        <Link className="font-semibold text-violet-600 hover:text-violet-700" href="/login">
          Back to sign in
        </Link>
      }
    >
      <p className="rounded-lg border border-violet-100 bg-violet-50 px-4 py-3 text-sm leading-6 text-[#5d5680]">
        Contact your workspace administrator for help recovering access.
      </p>
    </AuthFrame>
  );
}
