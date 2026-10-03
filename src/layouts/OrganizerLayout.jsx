import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  CalendarDays,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  MessageSquarePlus,
  Settings,
  TicketCheck,
  UserRound,
  X,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { logoutUser } from "../services/auth.service";
import toast from "react-hot-toast";

const OrganizerLayout = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const navigation = [
    {
      label: "Overview",
      path: "/organizer",
      icon: LayoutDashboard,
      end: true,
    },
    {
      label: "Events",
      path: "/organizer/events",
      icon: CalendarDays,
    },
    {
      label: "Venues",
      path: "/organizer/venues",
      icon: MapPin,
    },
    {
      label: "Seats",
      path: "/organizer/seats",
      icon: TicketCheck,
    },
    {
      label: "Category Requests",
      path: "/organizer/category-requests",
      icon: MessageSquarePlus,
    },
  ];

  const handleLogout = async () => {
    try {
      await logoutUser();
      navigate("/login");
    } catch (error) {
      toast.error(error.response?.data?.message || "Unable to logout.");
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F7F5] text-[#0C0D10]">
      <header className="fixed left-0 right-0 top-0 z-40 border-b border-black/[0.07] bg-[#F7F7F5]/95 backdrop-blur">
        <div className="mx-auto flex h-[72px] max-w-[1600px] items-center justify-between px-5 lg:px-8">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setMobileOpen(true)}
              className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full transition hover:bg-black/[0.05] lg:hidden"
            >
              <Menu size={20} />
            </button>

            <button
              onClick={() => navigate("/organizer")}
              className="cursor-pointer text-xl font-bold tracking-[-0.055em]"
            >
              eventflow
            </button>

            <div className="hidden h-5 w-px bg-black/10 sm:block" />

            <span className="hidden text-xs font-bold uppercase tracking-[0.16em] text-black/35 sm:block">
              Organizer
            </span>
          </div>

          <nav className="hidden items-center gap-1 lg:flex">
            {navigation.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.end}
                className={({ isActive }) =>
                  `rounded-full px-4 py-2.5 text-xs font-semibold transition ${
                    isActive
                      ? "bg-[#0C0D10] text-white"
                      : "text-black/45 hover:bg-black/[0.04] hover:text-black"
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="relative">
            <button
              onClick={() => setProfileOpen((current) => !current)}
              className="flex cursor-pointer items-center gap-3"
            >
              <div className="hidden text-right xl:block">
                <p className="max-w-[150px] truncate text-sm font-semibold">
                  {user?.name || "Organizer"}
                </p>

                <p className="mt-0.5 text-[10px] font-medium uppercase tracking-[0.12em] text-black/30">
                  Organizer
                </p>
              </div>

              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#635BFF] text-white transition hover:opacity-85">
                <UserRound size={18} />
              </div>
            </button>

            {profileOpen && (
              <>
                <button
                  onClick={() => setProfileOpen(false)}
                  className="fixed inset-0 z-40 cursor-default"
                  aria-label="Close profile menu"
                />

                <div className="absolute right-0 top-[52px] z-50 w-[240px] overflow-hidden rounded-2xl border border-black/[0.08] bg-white p-2 shadow-xl">
                  <div className="border-b border-black/[0.07] px-3 py-3">
                    <p className="truncate text-sm font-semibold">
                      {user?.name || "Organizer"}
                    </p>

                    <p className="mt-1 truncate text-xs text-black/35">
                      {user?.email}
                    </p>
                  </div>

                  <button
                    onClick={() => {
                      setProfileOpen(false);
                      navigate("/settings");
                    }}
                    className="mt-2 flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-black/60 transition hover:bg-black/[0.04] hover:text-black"
                  >
                    <Settings size={16} />
                    Settings
                  </button>

                  <button
                    onClick={handleLogout}
                    className="flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50"
                  >
                    <LogOut size={16} />
                    Logout
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </header>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            onClick={() => setMobileOpen(false)}
            className="absolute inset-0 bg-black/25"
            aria-label="Close navigation"
          />

          <aside className="absolute bottom-0 left-0 top-0 flex w-[300px] flex-col bg-[#F7F7F5] p-5 shadow-2xl">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xl font-bold tracking-[-0.055em]">
                  eventflow
                </p>

                <p className="mt-1 text-[10px] font-bold uppercase tracking-[0.16em] text-[#635BFF]">
                  Organizer
                </p>
              </div>

              <button
                onClick={() => setMobileOpen(false)}
                className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full transition hover:bg-black/[0.05]"
              >
                <X size={19} />
              </button>
            </div>

            <nav className="mt-10 space-y-2">
              {navigation.map((item) => {
                const Icon = item.icon;

                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    end={item.end}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-3 rounded-2xl px-4 py-3.5 text-sm font-semibold transition ${
                        isActive
                          ? "bg-[#0C0D10] text-white"
                          : "text-black/55 hover:bg-black/[0.05]"
                      }`
                    }
                  >
                    <Icon size={18} />
                    {item.label}
                  </NavLink>
                );
              })}
            </nav>

            <div className="mt-auto border-t border-black/[0.08] pt-5">
              <div className="px-3">
                <p className="truncate text-sm font-semibold">
                  {user?.name || "Organizer"}
                </p>

                <p className="mt-1 truncate text-xs text-black/35">
                  {user?.email}
                </p>
              </div>

              <button
                onClick={() => {
                  setMobileOpen(false);
                  navigate("/settings");
                }}
                className="mt-4 flex w-full cursor-pointer items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold text-black/55 transition hover:bg-black/[0.05]"
              >
                <Settings size={18} />
                Settings
              </button>

              <button
                onClick={handleLogout}
                className="flex w-full cursor-pointer items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50"
              >
                <LogOut size={18} />
                Logout
              </button>
            </div>
          </aside>
        </div>
      )}

      <main className="min-h-screen pt-[72px]">
        <Outlet />
      </main>
    </div>
  );
};

export default OrganizerLayout;
