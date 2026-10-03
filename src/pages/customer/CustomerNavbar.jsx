import { Link, NavLink, useNavigate } from "react-router-dom";
import { LogOut, Settings, User, BriefcaseBusiness } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { logoutUser } from "../../services/auth.service";
import toast from "react-hot-toast";
import { useState } from "react";

const CustomerNavbar = () => {
  const { user, loading, setUser } = useAuth();
  const [profileOpen, setProfileOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogoutBtn = async () => {
    try {
      await logoutUser();
      setUser(null);
      navigate("/");
      toast.success("Logout successfull");
    } catch (error) {
      toast.error("Error occured");
    }
  };

  return (
    <header className="fixed left-0 right-0 top-0 z-50 px-4 pt-4 md:px-8">
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between rounded-full border border-black/5 bg-white/90 px-5 shadow-sm backdrop-blur-xl md:px-7">
        <Link
          to="/"
          className="text-xl font-bold tracking-[-0.04em] text-[#0C0D10]"
        >
          eventflow
        </Link>

        <div className="hidden items-center gap-8 md:flex">
          <NavLink
            to="/"
            className={({ isActive }) =>
              `text-sm transition ${
                isActive
                  ? "font-semibold text-[#0C0D10]"
                  : "text-zinc-500 hover:text-[#0C0D10]"
              }`
            }
          >
            Discover
          </NavLink>

          <NavLink
            to="/my-bookings"
            className={({ isActive }) =>
              `text-sm transition ${
                isActive
                  ? "font-semibold text-[#0C0D10]"
                  : "text-zinc-500 hover:text-[#0C0D10]"
              }`
            }
          >
            Bookings
          </NavLink>
        </div>

        <div className="flex items-center gap-4">
          {loading ? (
            <div className="h-10 w-28 animate-pulse rounded-full bg-black/10" />
          ) : user ? (
            <>
              <div className="relative">
                <button
                  onClick={() => setProfileOpen((prev) => !prev)}
                  className="flex h-12 w-12 cursor-pointer items-center justify-center rounded-full bg-[#0C0D10] text-white"
                >
                  <User size={21} />
                </button>

                {profileOpen && (
                  <div className="absolute right-0 top-[60px] z-50 w-64 rounded-2xl border border-black/[0.08] bg-white p-2 shadow-[0_18px_50px_rgba(0,0,0,0.12)]">
                    <div className="px-3 py-3">
                      <p className="truncate text-sm font-semibold text-[#0C0D10]">
                        {user?.name}
                      </p>

                      <p className="mt-1 truncate text-xs text-black/40">
                        {user?.email}
                      </p>
                    </div>

                    <div className="my-1 h-px bg-black/[0.06]" />

                    <button
                      onClick={() => {
                        navigate("/become-organizer");
                        setProfileOpen(false);
                      }}
                      className="flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium transition hover:bg-black/[0.04]"
                    >
                      <BriefcaseBusiness size={17} />
                      Become an Organizer
                    </button>

                    <button
                      onClick={() => {
                        navigate("/settings");
                        setProfileOpen(false);
                      }}
                      className="flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium transition hover:bg-black/[0.04]"
                    >
                      <Settings size={17} />
                      Settings
                    </button>

                    <div className="my-1 h-px bg-black/[0.06]" />

                    <button
                      onClick={handleLogoutBtn}
                      className="flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-red-600 transition hover:bg-red-50"
                    >
                      <LogOut size={17} />
                      Logout
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <Link
              to="/login"
              className="rounded-full bg-[#0C0D10] px-5 py-2.5 text-sm font-semibold text-white transition hover:scale-105"
            >
              Sign in
            </Link>
          )}
        </div>
      </nav>
    </header>
  );
};

export default CustomerNavbar;
