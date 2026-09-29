import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  UserRound,
} from "lucide-react";
import { GoogleLogin } from "@react-oauth/google";
import toast from "react-hot-toast";
import { api } from "../../api/axios";
import { useAuth } from "../../context/AuthContext";

const Register = () => {
  const navigate = useNavigate();
  const {setUser} = useAuth()
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    if (!name || !email || !password || !confirmPassword) {
      toast.error("Fill all required fields");
      return;
    }

    if (password.length < 8) {
      toast.error("Password should be of minimum 8 characters");
      return;
    }

    if (password !== confirmPassword) {
      toast.error("Passwords does not match");
      return;
    }

    setLoading(true);
    try {
      await api.post("/auth/register", {
        name,
        email,
        password,
      });
      toast.success(
        "Registration successfull. Check your email to verify your account.",
      );
    } catch (error) {
      toast.error("Error occured");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleRegister = async (credentialResponse) => {
    setLoading(true);
    try {
      const response = await api.post("/auth/google-auth", {
        credential: credentialResponse.credential,
      });
      setUser(response.data.data)
      toast.success("Registration successfull.");
      navigate("/");
    } catch (error) {
      const message =
        error.response?.data?.message || "Unable to login. Please try again.";

      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#F7F7F5]">
      <div className="grid min-h-screen lg:grid-cols-2">
        <section className="relative hidden overflow-hidden bg-[#181A20] p-12 text-white lg:flex lg:flex-col lg:justify-between">
          <div className="pointer-events-none absolute -left-32 top-10 h-[420px] w-[420px] rounded-full bg-[#635BFF] opacity-60 blur-[120px]" />

          <div className="pointer-events-none absolute -bottom-36 right-0 h-[450px] w-[450px] rounded-full bg-[#C7F36B] opacity-20 blur-[130px]" />

          <Link
            to="/"
            className="relative z-10 text-xl font-bold tracking-[-0.04em]"
          >
            eventflow
          </Link>

          <div className="relative z-10 max-w-xl">
            <p className="mb-5 text-xs font-semibold uppercase tracking-[0.2em] text-[#A9A4FF]">
              Join EventFlow
            </p>

            <h1 className="text-6xl font-semibold leading-[0.95] tracking-[-0.055em]">
              Find your seat.
              <br />
              Be there.
            </h1>

            <p className="mt-7 max-w-md text-base leading-7 text-zinc-400">
              Create your account to reserve seats, manage bookings and discover
              experiences worth showing up for.
            </p>
          </div>

          <p className="relative z-10 text-xs text-zinc-500">EventFlow</p>
        </section>

        <section className="flex min-h-screen items-center justify-center px-5 py-10 sm:px-8 lg:px-14">
          <div className="w-full max-w-md">
            <Link
              to="/"
              className="mb-10 inline-block text-xl font-bold tracking-[-0.04em] text-[#0C0D10] lg:hidden"
            >
              eventflow
            </Link>

            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#635BFF]">
                Create account
              </p>

              <h2 className="mt-3 text-4xl font-semibold tracking-[-0.045em] text-[#0C0D10] sm:text-5xl">
                Get started.
              </h2>

              <p className="mt-3 text-sm leading-6 text-zinc-500">
                Create your EventFlow account in a few seconds.
              </p>
            </div>

            <div className="mt-8 space-y-4">
              <div>
                <label
                  htmlFor="name"
                  className="mb-2 block text-sm font-medium text-[#0C0D10]"
                >
                  Full name
                </label>

                <div className="flex h-14 items-center gap-3 rounded-2xl border border-black/10 bg-white px-4 transition focus-within:border-[#635BFF] focus-within:ring-4 focus-within:ring-[#635BFF]/10">
                  <UserRound size={18} className="shrink-0 text-zinc-400" />

                  <input
                    id="name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your full name"
                    autoComplete="name"
                    className="h-full w-full bg-transparent text-sm outline-none placeholder:text-zinc-400"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-sm font-medium text-[#0C0D10]"
                >
                  Email address
                </label>

                <div className="flex h-14 items-center gap-3 rounded-2xl border border-black/10 bg-white px-4 transition focus-within:border-[#635BFF] focus-within:ring-4 focus-within:ring-[#635BFF]/10">
                  <Mail size={18} className="shrink-0 text-zinc-400" />

                  <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    autoComplete="email"
                    className="h-full w-full bg-transparent text-sm outline-none placeholder:text-zinc-400"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="mb-2 block text-sm font-medium text-[#0C0D10]"
                >
                  Password
                </label>

                <div className="flex h-14 items-center gap-3 rounded-2xl border border-black/10 bg-white px-4 transition focus-within:border-[#635BFF] focus-within:ring-4 focus-within:ring-[#635BFF]/10">
                  <LockKeyhole size={18} className="shrink-0 text-zinc-400" />

                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Create a password"
                    autoComplete="new-password"
                    className="h-full w-full bg-transparent text-sm outline-none placeholder:text-zinc-400"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((previous) => !previous)}
                    className="text-zinc-400 transition hover:text-[#0C0D10]"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <div>
                <label
                  htmlFor="confirmPassword"
                  className="mb-2 block text-sm font-medium text-[#0C0D10]"
                >
                  Confirm password
                </label>

                <div className="flex h-14 items-center gap-3 rounded-2xl border border-black/10 bg-white px-4 transition focus-within:border-[#635BFF] focus-within:ring-4 focus-within:ring-[#635BFF]/10">
                  <LockKeyhole size={18} className="shrink-0 text-zinc-400" />

                  <input
                    id="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Repeat your password"
                    autoComplete="new-password"
                    className="h-full w-full bg-transparent text-sm outline-none placeholder:text-zinc-400"
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setShowConfirmPassword((previous) => !previous)
                    }
                    className="text-zinc-400 transition hover:text-[#0C0D10]"
                  >
                    {showConfirmPassword ? (
                      <EyeOff size={18} />
                    ) : (
                      <Eye size={18} />
                    )}
                  </button>
                </div>
              </div>

              <button
                type="button"
                onClick={handleRegister}
                disabled={loading}
                className="group flex hover:cursor-pointer h-14 w-full items-center justify-center gap-2 rounded-full bg-[#0C0D10] text-sm font-semibold text-white transition hover:bg-[#635BFF] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <div className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                    Creating account...
                  </>
                ) : (
                  <>
                    Create account
                    <ArrowRight
                      size={17}
                      className="transition group-hover:translate-x-1"
                    />
                  </>
                )}
              </button>
            </div>

            <div className="my-6 flex items-center gap-4">
              <div className="h-px flex-1 bg-black/10" />

              <span className="text-xs font-medium text-zinc-400">OR</span>

              <div className="h-px flex-1 bg-black/10" />
            </div>

            <div className="flex justify-center">
              <GoogleLogin
                onSuccess={handleGoogleRegister}
                onError={() => toast.error("Google sign up failed")}
                theme="outline"
                size="large"
                text="signup_with"
                shape="pill"
              />
            </div>

            <p className="mt-7 text-center text-sm text-zinc-500">
              Already have an account?{" "}
              <Link
                to="/login"
                className="font-semibold text-[#0C0D10] transition hover:text-[#635BFF]"
              >
                Sign in
              </Link>
            </p>
          </div>
        </section>
      </div>
    </main>
  );
};

export default Register;
