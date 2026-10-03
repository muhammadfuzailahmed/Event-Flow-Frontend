import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Eye, EyeOff, LockKeyhole, Mail } from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "../../context/AuthContext";
import { api } from "../../api/axios";
import { GoogleLogin } from "@react-oauth/google";

const Login = () => {
  const navigate = useNavigate();
  const { setUser, user } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      toast.error("Email and password are required.");
      return;
    }

    try {
      setLoading(true);

      const response = await api.post("/auth/login", {
        email,
        password,
      });

      const loggedInUser = response.data.data;

      setUser(loggedInUser);

      toast.success("Login successful");

      if (loggedInUser.roles?.includes("admin")) {
        navigate("/admin");
        return;
      }

      if (loggedInUser.roles?.includes("organizer")) {
        navigate("/organizer");
        return;
      }

      navigate("/");
    } catch (error) {
      const message =
        error.response?.data?.message || "Unable to login. Please try again.";

      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async (credentialResponse) => {
    setLoading(true);
    try {
      const response = await api.post("/auth/google-auth", {
        credential: credentialResponse.credential,
      });

      const loggedInUser = response.data.data;

      setUser(loggedInUser);

      toast.success("Login successful");

      if (loggedInUser.roles?.includes("admin")) {
        navigate("/admin");
        return;
      }

      if (loggedInUser.roles?.includes("organizer")) {
        navigate("/organizer");
        return;
      }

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
          <div className="pointer-events-none absolute -left-32 -top-32 h-[420px] w-[420px] rounded-full bg-[#635BFF] opacity-70 blur-[120px]" />

          <div className="pointer-events-none absolute -bottom-40 right-0 h-[450px] w-[450px] rounded-full bg-[#8B84FF] opacity-30 blur-[130px]" />

          <Link
            to="/"
            className="relative z-10 text-xl font-bold tracking-[-0.04em]"
          >
            eventflow
          </Link>

          <div className="relative z-10 max-w-xl">
            <p className="mb-5 text-xs font-semibold uppercase tracking-[0.2em] text-[#A9A4FF]">
              Your next experience
            </p>

            <h1 className="text-6xl font-semibold leading-[0.95] tracking-[-0.055em]">
              Great events
              <br />
              start here.
            </h1>

            <p className="mt-7 max-w-md text-base leading-7 text-zinc-400">
              Discover events, reserve your seats and manage your bookings from
              one place.
            </p>
          </div>

          <p className="relative z-10 text-xs text-zinc-500">EventFlow</p>
        </section>

        <section className="flex min-h-screen items-center justify-center px-5 py-10 sm:px-8 lg:px-14">
          <div className="w-full max-w-md">
            <Link
              to="/"
              className="mb-14 inline-block text-xl font-bold tracking-[-0.04em] text-[#0C0D10] lg:hidden"
            >
              eventflow
            </Link>

            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#635BFF]">
                Welcome back
              </p>

              <h2 className="mt-4 text-4xl font-semibold tracking-[-0.045em] text-[#0C0D10] sm:text-5xl">
                Sign in.
              </h2>

              <p className="mt-4 text-sm leading-6 text-zinc-500">
                Enter your details to continue to EventFlow.
              </p>
            </div>

            <div className="mt-10 space-y-5">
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
                    className="h-full w-full bg-transparent text-sm outline-none placeholder:text-zinc-400"
                  />
                </div>
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between">
                  <label
                    htmlFor="password"
                    className="text-sm font-medium text-[#0C0D10]"
                  >
                    Password
                  </label>

                  <Link to={"/forgot-password"}>
                  <button
                    type="button"
                    className="cursor-pointer text-xs font-semibold text-[#635BFF] hover:text-[#554DE8]"
                  >
                    Forgot password?
                  </button>
                  </Link>
                </div>

                <div className="flex h-14 items-center gap-3 rounded-2xl border border-black/10 bg-white px-4 transition focus-within:border-[#635BFF] focus-within:ring-4 focus-within:ring-[#635BFF]/10">
                  <LockKeyhole size={18} className="shrink-0 text-zinc-400" />

                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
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

              <button
                type="button"
                onClick={handleLogin}
                disabled={loading}
                className="group flex h-14 w-full items-center justify-center gap-2 rounded-full bg-[#0C0D10] text-sm font-semibold text-white transition hover:bg-[#635BFF] disabled:cursor-not-allowed disabled:opacity-60 hover:cursor-pointer"
              >
                {loading ? (
                  <>
                    <div className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                    Signing in...
                  </>
                ) : (
                  <>
                    Sign in
                    <ArrowRight
                      size={17}
                      className="transition group-hover:translate-x-1"
                    />
                  </>
                )}
              </button>
              <div className="my-6 flex items-center gap-4">
                <div className="h-px flex-1 bg-black/10" />
                <span className="text-xs text-zinc-400">OR</span>
                <div className="h-px flex-1 bg-black/10" />
              </div>

              <div className="flex justify-center">
                <GoogleLogin
                  onSuccess={(credentialResponse) =>
                    handleGoogleLogin(credentialResponse)
                  }
                  onError={() => toast.error("Google login failed")}
                  theme="outline"
                  size="large"
                  text="continue_with"
                  shape="pill"
                />
              </div>
            </div>

            <p className="mt-8 text-center text-sm text-zinc-500">
              New to EventFlow?{" "}
              <Link
                to="/register"
                className="font-semibold text-[#0C0D10] transition hover:text-[#635BFF]"
              >
                Create an account
              </Link>
            </p>
          </div>
        </section>
      </div>
    </main>
  );
};

export default Login;
