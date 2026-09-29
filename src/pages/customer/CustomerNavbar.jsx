import { Link, NavLink } from "react-router-dom";
import { UserRound } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

const CustomerNavbar = () => {
  const { user } = useAuth();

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
          <p className="font-semibold">{user?.name}</p>
          <p className="w-0.5 h-6 bg-black"></p>
          <Link
            to="/login"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-[#0C0D10] text-white transition hover:scale-105"
          >
            <UserRound size={17} />
          </Link>
        </div>
      </nav>
    </header>
  );
};

export default CustomerNavbar;
