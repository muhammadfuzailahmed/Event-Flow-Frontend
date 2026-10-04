import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  Tags,
  MessageSquarePlus,
  LogOut,
  Menu,
  X,
  UserRound,
  MapPin,
  CalendarDays,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { logoutUser } from "../services/auth.service.js";
import toast from "react-hot-toast";

const AdminLayout = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const navigation = [
    {
      label: "Dashboard",
      path: "/admin",
      icon: LayoutDashboard,
      end: true,
    },
    {
      label: "Organizer Requests",
      path: "/admin/organizer-requests",
      icon: Users,
    },
    {
      label: "Categories",
      path: "/admin/categories",
      icon: Tags,
    },
    {
      label: "Category Requests",
      path: "/admin/category-requests",
      icon: MessageSquarePlus,
    },
    {
      label: "Venues",
      path: "/admin/venues",
      icon: MapPin,
    },
    {
      label: "Events",
      path: "/admin/events",
      icon: CalendarDays,
    },
  ];

  const handleLogout = async () => {
    try {
      await logoutUser();
      navigate("/login");
    } catch (error) {
      toast.error(error.response?.data?.message || "Unable to Logout.");
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F7F5] text-[#0C0D10]">
      <header className="fixed left-0 right-0 top-0 z-40 border-b border-black/[0.07] bg-[#F7F7F5]/95 backdrop-blur">
        <div className="flex h-[72px] items-center justify-between px-5 lg:px-7">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setMobileOpen(true)}
              className="flex h-10 w-10 items-center justify-center rounded-full transition hover:bg-black/[0.05] lg:hidden"
            >
              <Menu size={20} />
            </button>

            <button
              onClick={() => navigate("/admin")}
              className="text-xl font-bold tracking-[-0.055em]"
            >
              eventflow
            </button>

            <div className="hidden h-5 w-px bg-black/10 sm:block" />

            <span className="hidden text-xs font-bold uppercase tracking-[0.16em] text-black/35 sm:block">
              Admin
            </span>
          </div>

          <div className="relative">
            <button
              onClick={() => setProfileOpen((current) => !current)}
              className="flex cursor-pointer items-center gap-3 rounded-full transition"
            >
              <div className="hidden text-right sm:block">
                <p className="max-w-[180px] truncate text-sm font-semibold">
                  {user?.name || "Administrator"}
                </p>

                <p className="mt-0.5 text-[11px] font-medium uppercase tracking-[0.12em] text-black/30">
                  Administrator
                </p>
              </div>

              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#0C0D10] text-white transition hover:opacity-80">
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

                <div className="absolute right-0 top-[52px] z-50 w-[230px] overflow-hidden rounded-2xl border border-black/[0.08] bg-white p-2 shadow-xl">
                  <div className="border-b border-black/[0.07] px-3 py-3">
                    <p className="truncate text-sm font-semibold">
                      {user?.name || "Administrator"}
                    </p>

                    <p className="mt-1 truncate text-xs text-black/35">
                      {user?.email}
                    </p>
                  </div>

                  <button
                    onClick={handleLogout}
                    className="mt-2 flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50"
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

      <aside className="fixed bottom-0 left-0 top-[72px] z-30 hidden w-[88px] border-r border-black/[0.07] bg-[#F7F7F5] lg:flex lg:flex-col lg:items-center">
        <nav className="flex flex-1 flex-col items-center gap-3 py-6">
          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.end}
                title={item.label}
                className={({ isActive }) =>
                  `group relative flex h-12 w-12 items-center justify-center rounded-2xl transition ${
                    isActive
                      ? "bg-[#0C0D10] text-white"
                      : "text-black/40 hover:bg-black/[0.05] hover:text-black"
                  }`
                }
              >
                <Icon size={19} />

                <span className="pointer-events-none absolute left-[62px] z-50 whitespace-nowrap rounded-lg bg-[#0C0D10] px-3 py-2 text-xs font-medium text-white opacity-0 shadow-lg transition group-hover:opacity-100">
                  {item.label}
                </span>
              </NavLink>
            );
          })}
        </nav>

        <button
          onClick={handleLogout}
          title="Logout"
          className="group relative mb-6 flex h-12 w-12 items-center justify-center rounded-2xl text-black/35 transition hover:bg-red-50 hover:text-red-600"
        >
          <LogOut size={19} />

          <span className="pointer-events-none absolute left-[62px] whitespace-nowrap rounded-lg bg-[#0C0D10] px-3 py-2 text-xs font-medium text-white opacity-0 shadow-lg transition group-hover:opacity-100">
            Logout
          </span>
        </button>
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            onClick={() => setMobileOpen(false)}
            className="absolute inset-0 bg-black/25"
            aria-label="Close navigation"
          />

          <aside className="absolute bottom-0 left-0 top-0 w-[290px] bg-[#F7F7F5] p-5 shadow-2xl">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xl font-bold tracking-[-0.055em]">
                  eventflow
                </p>

                <p className="mt-1 text-[10px] font-bold uppercase tracking-[0.16em] text-black/30">
                  Admin
                </p>
              </div>

              <button
                onClick={() => setMobileOpen(false)}
                className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-black/[0.05]"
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

            <div className="absolute bottom-5 left-5 right-5">
              <div className="mb-3 border-t border-black/[0.08] pt-4">
                <p className="truncate text-sm font-semibold">
                  {user?.name || "Administrator"}
                </p>

                <p className="mt-1 truncate text-xs text-black/35">
                  {user?.email}
                </p>
              </div>

              <button
                onClick={handleLogout}
                className="flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50"
              >
                <LogOut size={18} />
                Logout
              </button>
            </div>
          </aside>
        </div>
      )}

      <main className="min-h-screen pt-[72px] lg:pl-[88px]">
        <Outlet />
      </main>
    </div>
  );
};

export default AdminLayout;
