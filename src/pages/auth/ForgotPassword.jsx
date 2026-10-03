import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Mail,
  ShieldCheck,
} from "lucide-react";
import toast from "react-hot-toast";
import { api } from "../../api/axios";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [emailSent, setEmailSent] = useState(false);

  const handleForgotPassword = async () => {
    if (!email.trim()) {
      toast.error("Enter your email address.");
      return;
    }

    try {
      setLoading(true);

      await api.post("/auth/forgot-password", {
        email
      });

      setEmailSent(true);
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Unable to send password reset email."
      );
    } finally {
      setLoading(false);
    }
  };

  if (emailSent) {
    return (
      <main className="min-h-screen bg-[#F7F7F5] text-[#0C0D10]">
        <div className="mx-auto flex min-h-screen max-w-lg flex-col justify-center px-5 py-16 sm:px-8">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#C7F36B]">
            <Check size={27} strokeWidth={2.5} />
          </div>

          <p className="mt-8 text-xs font-bold uppercase tracking-[0.2em] text-black/35">
            Check your inbox
          </p>

          <h1 className="mt-3 text-4xl font-semibold tracking-[-0.055em] sm:text-5xl">
            Reset link sent.
          </h1>

          <p className="mt-5 text-sm leading-6 text-black/50">
            If an EventFlow account exists for{" "}
            <span className="font-semibold text-black/70">
              {email}
            </span>
            , you'll receive an email with instructions to reset your
            password.
          </p>

          <div className="mt-10 border-y border-black/[0.08] py-6">
            <div className="flex items-start gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#EEECFF]">
                <Mail size={18} className="text-[#635BFF]" />
              </div>

              <div>
                <p className="font-semibold">Didn't receive it?</p>

                <p className="mt-1.5 text-sm leading-6 text-black/45">
                  Check your spam folder or make sure you entered the
                  correct email address.
                </p>
              </div>
            </div>
          </div>

          <button
            onClick={() => setEmailSent(false)}
            className="mt-8 flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#0C0D10] px-6 py-4 text-sm font-semibold text-white transition hover:bg-black/80"
          >
            Try another email
          </button>

          <Link
            to="/login"
            className="mt-4 flex items-center justify-center gap-2 py-3 text-sm font-semibold text-black/45 transition hover:text-black"
          >
            <ArrowLeft size={16} />
            Back to sign in
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#F7F7F5] text-[#0C0D10]">
      <div className="mx-auto flex min-h-screen max-w-lg flex-col justify-center px-5 py-16 sm:px-8">
        <Link
          to="/"
          className="mb-14 w-fit text-xl font-bold tracking-[-0.05em]"
        >
          eventflow
        </Link>

        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#635BFF]">
          Account recovery
        </p>

        <h1 className="mt-4 text-4xl font-semibold tracking-[-0.055em] sm:text-5xl">
          Forgot your password?
        </h1>

        <p className="mt-5 max-w-md text-sm leading-6 text-black/50">
          Enter the email associated with your EventFlow account.
          We'll send you a secure link to create a new password.
        </p>

        <div className="mt-10">
          <label
            htmlFor="email"
            className="text-xs font-bold uppercase tracking-[0.14em] text-black/40"
          >
            Email address
          </label>

          <div className="mt-3 flex items-center gap-3 border-b border-black/15 pb-3 transition focus-within:border-[#635BFF]">
            <Mail size={18} className="shrink-0 text-black/30" />

            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  handleForgotPassword();
                }
              }}
              placeholder="you@example.com"
              autoComplete="email"
              className="w-full bg-transparent text-base outline-none placeholder:text-black/25"
            />
          </div>
        </div>

        <button
          onClick={handleForgotPassword}
          disabled={loading}
          className="mt-9 flex w-full cursor-pointer items-center justify-between rounded-full bg-[#635BFF] px-6 py-4 text-sm font-semibold text-white transition hover:bg-[#554DE8] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <span>
            {loading ? "Sending reset link..." : "Send reset link"}
          </span>

          {!loading && <ArrowRight size={18} />}
        </button>

        <Link
          to="/login"
          className="mt-5 flex items-center justify-center gap-2 py-3 text-sm font-semibold text-black/45 transition hover:text-black"
        >
          <ArrowLeft size={16} />
          Back to sign in
        </Link>

        <div className="mt-10 flex items-center justify-center gap-2 text-xs font-medium text-black/30">
          <ShieldCheck size={14} />
          Secure account recovery
        </div>
      </div>
    </main>
  );
};

export default ForgotPassword;