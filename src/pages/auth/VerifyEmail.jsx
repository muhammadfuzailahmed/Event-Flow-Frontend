import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowRight,
  Check,
  CircleAlert,
  LoaderCircle,
  MailCheck,
} from "lucide-react";
import { api } from "../../api/axios";
import toast from "react-hot-toast";

const VerifyEmail = () => {
  const { token } = useParams();
  const navigate = useNavigate();

  const [status, setStatus] = useState("verifying");
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    verifyEmail();
  }, [token]);

  const verifyEmail = async () => {
    
    try {
        await api.post(`/auth/verify-email/${token}`)
        setStatus("success")
        setTimeout(() => {
            navigate("/login")
        }, 2500)
    } catch (error) {
        setStatus("error")
        setErrorMessage(error.response?.data?.message || "Verification link is invalid or expired.")
    }
  };

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#F7F7F5] px-5 py-10">
      <div className="pointer-events-none absolute left-1/2 top-0 h-[400px] w-[600px] -translate-x-1/2 rounded-full bg-[#635BFF]/10 blur-[130px]" />

      <Link
        to="/"
        className="absolute left-6 top-6 text-xl font-bold tracking-[-0.04em] text-[#0C0D10] sm:left-10 sm:top-8"
      >
        eventflow
      </Link>

      <div className="relative w-full max-w-[480px]">
        <div className="rounded-[32px] border border-black/[0.06] bg-white px-6 py-10 shadow-[0_20px_70px_rgba(0,0,0,0.06)] sm:px-10 sm:py-12">

          {status === "verifying" && (
            <div className="text-center">
              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[#EEECFF]">
                <LoaderCircle
                  size={34}
                  strokeWidth={1.8}
                  className="animate-spin text-[#635BFF]"
                />
              </div>

              <p className="mt-8 text-xs font-semibold uppercase tracking-[0.2em] text-[#635BFF]">
                Almost there
              </p>

              <h1 className="mt-3 text-3xl font-semibold tracking-[-0.04em] text-[#0C0D10] sm:text-4xl">
                Verifying your email
              </h1>

              <p className="mx-auto mt-4 max-w-sm text-sm leading-6 text-zinc-500">
                We're confirming your email address. This should only take a
                moment.
              </p>

              <div className="mt-8 flex items-center justify-center gap-2 text-xs text-zinc-400">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#635BFF]" />
                Please don't close this page
              </div>
            </div>
          )}

          {status === "success" && (
            <div className="text-center">
              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[#C7F36B]/30">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#C7F36B]">
                  <Check
                    size={25}
                    strokeWidth={2.5}
                    className="text-[#0C0D10]"
                  />
                </div>
              </div>

              <p className="mt-8 text-xs font-semibold uppercase tracking-[0.2em] text-[#635BFF]">
                You're verified
              </p>

              <h1 className="mt-3 text-3xl font-semibold tracking-[-0.04em] text-[#0C0D10] sm:text-4xl">
                Email verified.
              </h1>

              <p className="mx-auto mt-4 max-w-sm text-sm leading-6 text-zinc-500">
                Your EventFlow account is ready. You can now sign in and start
                discovering events.
              </p>

              <div className="mt-8 rounded-2xl bg-[#F7F7F5] px-5 py-4">
                <div className="flex items-center justify-center gap-3">
                  <LoaderCircle
                    size={16}
                    className="animate-spin text-[#635BFF]"
                  />

                  <p className="text-sm font-medium text-zinc-600">
                    Redirecting you to sign in...
                  </p>
                </div>
              </div>
            </div>
          )}

          {status === "error" && (
            <div className="text-center">
              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-red-50">
                <CircleAlert
                  size={34}
                  strokeWidth={1.8}
                  className="text-red-500"
                />
              </div>

              <p className="mt-8 text-xs font-semibold uppercase tracking-[0.2em] text-red-500">
                Verification failed
              </p>

              <h1 className="mt-3 text-3xl font-semibold tracking-[-0.04em] text-[#0C0D10] sm:text-4xl">
                We couldn't verify your email.
              </h1>

              <p className="mx-auto mt-4 max-w-sm text-sm leading-6 text-zinc-500">
                {errorMessage ||
                  "The verification link may be invalid or expired. You can request a new verification email and try again."}
              </p>

              <div className="mt-8 space-y-3">
                <Link
                  to="/login"
                  className="group flex h-13 w-full items-center justify-center gap-2 rounded-full bg-[#0C0D10] px-6 py-4 text-sm font-semibold text-white transition hover:bg-[#635BFF]"
                >
                  Back to sign in

                  <ArrowRight
                    size={16}
                    className="transition group-hover:translate-x-1"
                  />
                </Link>

                <Link
                  to="/register"
                  className="flex h-13 w-full items-center justify-center gap-2 rounded-full border border-black/10 px-6 py-4 text-sm font-semibold text-[#0C0D10] transition hover:bg-black/[0.03]"
                >
                  <MailCheck size={17} />
                  Create another account
                </Link>
              </div>
            </div>
          )}

        </div>

        <p className="mt-6 text-center text-xs text-zinc-400">
          Secure account verification by EventFlow
        </p>
      </div>
    </main>
  );
};

export default VerifyEmail;