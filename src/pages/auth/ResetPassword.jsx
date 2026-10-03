import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  LockKeyhole,
  ShieldCheck,
} from "lucide-react";
import toast from "react-hot-toast";
import { api } from "../../api/axios";

const ResetPassword = () => {
  const { token } = useParams();
  const navigate = useNavigate();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] =
    useState(false);

  const [loading, setLoading] = useState(false);
  const [resetComplete, setResetComplete] = useState(false);

  const handleResetPassword = async () => {
    if (!password || !confirmPassword) {
      toast.error("Enter and confirm your new password.");
      return;
    }

    if (password !== confirmPassword) {
      toast.error("Passwords do not match.");
      return;
    }

    if (password.length < 8) {
      toast.error("Password must be at least 8 characters.");
      return;
    }

    try {
      setLoading(true);

      await api.post(`/auth/reset-password/${token}`, {
        newPassword: confirmPassword
      });

      setResetComplete(true);
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Unable to reset password."
      );
    } finally {
      setLoading(false);
    }
  };

  if (resetComplete) {
    return (
      <main className="min-h-screen bg-[#F7F7F5] text-[#0C0D10]">
        <div className="mx-auto flex min-h-screen max-w-lg flex-col justify-center px-5 py-16 text-center sm:px-8">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[#C7F36B]">
            <Check size={33} strokeWidth={2.5} />
          </div>

          <p className="mt-8 text-xs font-bold uppercase tracking-[0.2em] text-black/35">
            Password updated
          </p>

          <h1 className="mt-3 text-4xl font-semibold tracking-[-0.055em] sm:text-5xl">
            You're all set.
          </h1>

          <p className="mx-auto mt-5 max-w-md text-sm leading-6 text-black/50">
            Your EventFlow password has been changed. You can now sign
            in using your new password.
          </p>

          <button
            onClick={() => navigate("/login")}
            className="mt-10 flex w-full cursor-pointer items-center justify-between rounded-full bg-[#635BFF] px-6 py-4 text-sm font-semibold text-white transition hover:bg-[#554DE8]"
          >
            Sign in
            <ArrowRight size={18} />
          </button>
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
          New password
        </p>

        <h1 className="mt-4 text-4xl font-semibold tracking-[-0.055em] sm:text-5xl">
          Create a new password.
        </h1>

        <p className="mt-5 max-w-md text-sm leading-6 text-black/50">
          Choose a new password for your EventFlow account.
        </p>

        <div className="mt-10 space-y-8">
          <div>
            <label
              htmlFor="password"
              className="text-xs font-bold uppercase tracking-[0.14em] text-black/40"
            >
              New password
            </label>

            <div className="mt-3 flex items-center gap-3 border-b border-black/15 pb-3 transition focus-within:border-[#635BFF]">
              <LockKeyhole
                size={18}
                className="shrink-0 text-black/30"
              />

              <input
                id="password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 8 characters"
                autoComplete="new-password"
                className="w-full bg-transparent text-base outline-none placeholder:text-black/25"
              />

              <button
                type="button"
                onClick={() => setShowPassword((current) => !current)}
                className="cursor-pointer text-black/30 transition hover:text-black"
              >
                {showPassword ? (
                  <EyeOff size={18} />
                ) : (
                  <Eye size={18} />
                )}
              </button>
            </div>
          </div>

          <div>
            <label
              htmlFor="confirmPassword"
              className="text-xs font-bold uppercase tracking-[0.14em] text-black/40"
            >
              Confirm password
            </label>

            <div className="mt-3 flex items-center gap-3 border-b border-black/15 pb-3 transition focus-within:border-[#635BFF]">
              <LockKeyhole
                size={18}
                className="shrink-0 text-black/30"
              />

              <input
                id="confirmPassword"
                type={showConfirmPassword ? "text" : "password"}
                value={confirmPassword}
                onChange={(e) =>
                  setConfirmPassword(e.target.value)
                }
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    handleResetPassword();
                  }
                }}
                placeholder="Enter password again"
                autoComplete="new-password"
                className="w-full bg-transparent text-base outline-none placeholder:text-black/25"
              />

              <button
                type="button"
                onClick={() =>
                  setShowConfirmPassword((current) => !current)
                }
                className="cursor-pointer text-black/30 transition hover:text-black"
              >
                {showConfirmPassword ? (
                  <EyeOff size={18} />
                ) : (
                  <Eye size={18} />
                )}
              </button>
            </div>

            {confirmPassword &&
              password !== confirmPassword && (
                <p className="mt-2 text-xs font-medium text-red-500">
                  Passwords don't match.
                </p>
              )}
          </div>
        </div>

        <div className="mt-7 flex items-start gap-3 rounded-2xl bg-[#EEECFF] px-4 py-4">
          <ShieldCheck
            size={17}
            className="mt-0.5 shrink-0 text-[#635BFF]"
          />

          <p className="text-xs leading-5 text-black/55">
            Use at least 8 characters and avoid passwords you use for
            other accounts.
          </p>
        </div>

        <button
          onClick={handleResetPassword}
          disabled={
            loading ||
            !password ||
            !confirmPassword ||
            password !== confirmPassword
          }
          className="mt-8 flex w-full cursor-pointer items-center justify-between rounded-full bg-[#635BFF] px-6 py-4 text-sm font-semibold text-white transition hover:bg-[#554DE8] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <span>
            {loading ? "Updating password..." : "Reset password"}
          </span>

          {!loading && <ArrowRight size={18} />}
        </button>

        <Link
          to="/login"
          className="mt-5 text-center text-sm font-semibold text-black/40 transition hover:text-black"
        >
          Back to sign in
        </Link>
      </div>
    </main>
  );
};

export default ResetPassword;