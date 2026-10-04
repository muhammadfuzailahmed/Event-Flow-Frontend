import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowRight,
  CalendarDays,
  CircleDollarSign,
  Clock3,
  DraftingCompass,
  Loader2,
  MapPin,
  Plus,
  TicketCheck,
  Users,
} from "lucide-react";
import toast from "react-hot-toast";
import {api} from "../../api/axios.js";

const OrganizerDashboard = () => {
  const navigate = useNavigate();

  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchDashboard = async () => {
    try {
      setLoading(true);

      const response = await api.get("/organizer/dashboard");

      setDashboard(response.data.data);
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Failed to load organizer dashboard"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const stats = dashboard?.stats || {
    totalEvents: 0,
    publishedEvents: 0,
    draftEvents: 0,
    cancelledEvents: 0,
    totalVenues: 0,
    totalBookings: 0,
    ticketsSold: 0,
    totalRevenue: 0,
  };

  const recentEvents = dashboard?.recentEvents || [];

  const formattedRevenue = useMemo(() => {
    return new Intl.NumberFormat("en-PK", {
      style: "currency",
      currency: "PKR",
      maximumFractionDigits: 0,
    }).format(stats.totalRevenue || 0);
  }, [stats.totalRevenue]);

  if (loading) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center">
        <div className="flex items-center gap-3 text-sm font-medium text-black/50">
          <Loader2 className="h-5 w-5 animate-spin" />
          Loading dashboard...
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F7F7F5]">
      <div className="mx-auto max-w-[1500px] px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
        <div className="mb-9 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-[#635BFF]">
              Organizer
            </p>

            <h1 className="text-3xl font-semibold tracking-[-0.04em] text-[#0C0D10] sm:text-4xl">
              Overview
            </h1>

            <p className="mt-2 max-w-xl text-sm leading-6 text-black/50">
              Track your events, bookings, ticket sales, and venues
              from one place.
            </p>
          </div>

          <button
            onClick={() => navigate("/organizer/events/create")}
            className="flex w-fit cursor-pointer items-center gap-2 rounded-full bg-[#0C0D10] px-5 py-3 text-sm font-semibold text-white transition hover:bg-black/80"
          >
            <Plus className="h-4 w-4" />
            Create event
          </button>
        </div>

        <section className="mb-8">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <StatCard
              label="Total revenue"
              value={formattedRevenue}
              icon={CircleDollarSign}
              large
            />

            <StatCard
              label="Tickets sold"
              value={stats.ticketsSold}
              icon={TicketCheck}
            />

            <StatCard
              label="Bookings"
              value={stats.totalBookings}
              icon={Users}
            />

            <StatCard
              label="Venues"
              value={stats.totalVenues}
              icon={MapPin}
            />
          </div>
        </section>

        <section className="mb-8 rounded-[28px] border border-black/[0.06] bg-white p-5 sm:p-6">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.15em] text-black/35">
                Event portfolio
              </p>

              <h2 className="mt-1 text-xl font-semibold tracking-[-0.03em] text-[#0C0D10]">
                Your events
              </h2>
            </div>

            <button
              onClick={() => navigate("/organizer/events")}
              className="flex cursor-pointer items-center gap-1.5 text-sm font-semibold text-[#635BFF] transition hover:opacity-70"
            >
              View all
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <EventStat
              label="All events"
              value={stats.totalEvents}
              icon={CalendarDays}
            />

            <EventStat
              label="Published"
              value={stats.publishedEvents}
              icon={TicketCheck}
            />

            <EventStat
              label="Draft"
              value={stats.draftEvents}
              icon={DraftingCompass}
            />

            <EventStat
              label="Cancelled"
              value={stats.cancelledEvents}
              icon={Clock3}
            />
          </div>
        </section>

        <section className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
          <div className="overflow-hidden rounded-[28px] border border-black/[0.06] bg-white">
            <div className="flex items-center justify-between border-b border-black/[0.06] px-5 py-5 sm:px-6">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.15em] text-black/35">
                  Latest activity
                </p>

                <h2 className="mt-1 text-xl font-semibold tracking-[-0.03em] text-[#0C0D10]">
                  Recent events
                </h2>
              </div>

              <button
                onClick={() => navigate("/organizer/events")}
                className="hidden cursor-pointer items-center gap-1.5 text-sm font-semibold text-[#635BFF] transition hover:opacity-70 sm:flex"
              >
                All events
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>

            {recentEvents.length === 0 ? (
              <div className="flex min-h-[330px] flex-col items-center justify-center px-6 text-center">
                <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EEECFF]">
                  <CalendarDays className="h-6 w-6 text-[#635BFF]" />
                </div>

                <h3 className="font-semibold text-[#0C0D10]">
                  No events yet
                </h3>

                <p className="mt-2 max-w-sm text-sm leading-6 text-black/45">
                  Create your first event to start managing bookings
                  and ticket sales.
                </p>

                <button
                  onClick={() =>
                    navigate("/organizer/events/create")
                  }
                  className="mt-5 cursor-pointer rounded-full bg-[#0C0D10] px-5 py-2.5 text-sm font-semibold text-white"
                >
                  Create event
                </button>
              </div>
            ) : (
              <div className="divide-y divide-black/[0.06]">
                {recentEvents.map((event) => (
                  <RecentEvent
                    key={event._id}
                    event={event}
                    navigate={navigate}
                  />
                ))}
              </div>
            )}
          </div>

          <aside className="space-y-4">
            <div className="rounded-[28px] bg-[#0C0D10] p-6 text-white">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-white/40">
                Quick actions
              </p>

              <h2 className="mt-2 text-xl font-semibold tracking-[-0.03em]">
                Manage EventFlow
              </h2>

              <div className="mt-6 space-y-2">
                <QuickAction
                  label="Create an event"
                  onClick={() =>
                    navigate("/organizer/events/create")
                  }
                />

                <QuickAction
                  label="Manage venues"
                  onClick={() =>
                    navigate("/organizer/venues")
                  }
                />

                <QuickAction
                  label="Request category"
                  onClick={() =>
                    navigate("/organizer/category-requests")
                  }
                />
              </div>
            </div>

            <div className="rounded-[28px] border border-black/[0.06] bg-white p-6">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-black/35">
                Snapshot
              </p>

              <div className="mt-5 space-y-4">
                <SnapshotRow
                  label="Average tickets / booking"
                  value={
                    stats.totalBookings > 0
                      ? (
                          stats.ticketsSold /
                          stats.totalBookings
                        ).toFixed(1)
                      : "0"
                  }
                />

                <SnapshotRow
                  label="Revenue / booking"
                  value={
                    stats.totalBookings > 0
                      ? new Intl.NumberFormat("en-PK", {
                          style: "currency",
                          currency: "PKR",
                          maximumFractionDigits: 0,
                        }).format(
                          stats.totalRevenue /
                            stats.totalBookings
                        )
                      : "PKR 0"
                  }
                />

                <SnapshotRow
                  label="Published events"
                  value={`${stats.publishedEvents}/${stats.totalEvents}`}
                />
              </div>
            </div>
          </aside>
        </section>
      </div>
    </div>
  );
};

const StatCard = ({ label, value, icon: Icon, large }) => {
  return (
    <div className="min-w-0 rounded-[24px] border border-black/[0.06] bg-white p-4 sm:p-5">
      <div className="mb-5 flex h-9 w-9 items-center justify-center rounded-xl bg-[#F7F7F5]">
        <Icon className="h-4 w-4 text-black/45" />
      </div>

      <p
        className={`truncate font-semibold tracking-[-0.04em] text-[#0C0D10] ${
          large
            ? "text-xl sm:text-2xl"
            : "text-2xl sm:text-3xl"
        }`}
        title={String(value)}
      >
        {value}
      </p>

      <p className="mt-1 text-xs font-medium text-black/40">
        {label}
      </p>
    </div>
  );
};

const EventStat = ({ label, value, icon: Icon }) => {
  return (
    <div className="rounded-2xl bg-[#F7F7F5] p-4">
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs font-semibold text-black/40">
          {label}
        </p>

        <Icon className="h-4 w-4 text-black/25" />
      </div>

      <p className="mt-5 text-2xl font-semibold tracking-[-0.04em] text-[#0C0D10]">
        {value}
      </p>
    </div>
  );
};

const RecentEvent = ({ event, navigate }) => {
  const status = event.status?.toLowerCase();

  const startDate = event.eventStartingDate
    ? new Date(event.eventStartingDate)
    : null;

  const formattedDate = startDate
    ? startDate.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : "Date not set";

  const formattedTime = startDate
    ? startDate.toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit",
      })
    : "";

  const handleOpen = () => {
    if (status === "draft") {
      navigate(`/organizer/events/${event._id}/edit`);
      return;
    }

    if (status === "published") {
      navigate(`/organizer/events/${event._id}/seats`);
      return;
    }

    navigate("/organizer/events");
  };

  return (
    <button
      onClick={handleOpen}
      className="grid w-full cursor-pointer gap-4 px-5 py-5 text-left transition hover:bg-black/[0.015] sm:grid-cols-[minmax(0,1fr)_auto_auto] sm:items-center sm:px-6"
    >
      <div className="min-w-0">
        <div className="mb-2">
          <StatusBadge status={status} />
        </div>

        <h3 className="truncate font-semibold text-[#0C0D10]">
          {event.title}
        </h3>

        <p className="mt-1 line-clamp-1 text-sm text-black/40">
          {event.description || "No description"}
        </p>
      </div>

      <div className="text-sm sm:text-right">
        <p className="font-medium text-[#0C0D10]">
          {formattedDate}
        </p>

        {formattedTime && (
          <p className="mt-1 text-xs text-black/35">
            {formattedTime}
          </p>
        )}
      </div>

      <ArrowRight className="hidden h-4 w-4 text-black/25 sm:block" />
    </button>
  );
};

const StatusBadge = ({ status }) => {
  const config = {
    published: {
      label: "Published",
      className: "bg-emerald-50 text-emerald-700",
    },
    draft: {
      label: "Draft",
      className: "bg-[#EEECFF] text-[#635BFF]",
    },
    cancelled: {
      label: "Cancelled",
      className: "bg-red-50 text-red-600",
    },
    suspended: {
      label: "Suspended",
      className: "bg-amber-50 text-amber-700",
    },
  };

  const current = config[status] || {
    label: status || "Unknown",
    className: "bg-black/5 text-black/50",
  };

  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold ${current.className}`}
    >
      {current.label}
    </span>
  );
};

const QuickAction = ({ label, onClick }) => {
  return (
    <button
      onClick={onClick}
      className="group flex w-full cursor-pointer items-center justify-between rounded-2xl bg-white/[0.06] px-4 py-3.5 text-left text-sm font-semibold transition hover:bg-white/[0.1]"
    >
      {label}

      <ArrowRight className="h-4 w-4 text-white/30 transition group-hover:translate-x-0.5 group-hover:text-white" />
    </button>
  );
};

const SnapshotRow = ({ label, value }) => {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-black/[0.06] pb-4 last:border-none last:pb-0">
      <span className="text-sm text-black/45">
        {label}
      </span>

      <span className="text-sm font-semibold text-[#0C0D10]">
        {value}
      </span>
    </div>
  );
};

export default OrganizerDashboard;