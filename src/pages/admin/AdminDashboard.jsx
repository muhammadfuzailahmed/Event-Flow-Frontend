import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Ticket,
  UserRoundCheck,
  Users,
} from "lucide-react";
import toast from "react-hot-toast";
import { api } from "../../api/axios";

const AdminDashboard = () => {
  const navigate = useNavigate();

  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchDashboard = async () => {
    try {
      setLoading(true);

      const response = await api.get("/admin/dashboard");

      setDashboard(response.data.data);
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Unable to load admin dashboard."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const formatDate = (date) => {
    if (!date) return "—";

    return new Intl.DateTimeFormat("en-PK", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(new Date(date));
  };

  if (loading) {
    return (
      <div className="flex min-h-[calc(100vh-72px)] items-center justify-center">
        <div className="flex items-center gap-3 text-sm font-medium text-black/40">
          <div className="h-2 w-2 animate-pulse rounded-full bg-[#635BFF]" />
          Loading dashboard
        </div>
      </div>
    );
  }

  if (!dashboard) {
    return null;
  }

  const stats = dashboard.stats || {};
  const recentApplications =
    dashboard.recentOrganizerApplications || [];
  const recentEvents = dashboard.recentEvents || [];

  return (
    <div className="min-h-[calc(100vh-72px)]">
      <div className="mx-auto max-w-[1500px] px-5 py-10 sm:px-8 lg:px-10 lg:py-12">
        <header>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#635BFF]">
            Overview
          </p>

          <h1 className="mt-3 text-4xl font-semibold tracking-[-0.055em] sm:text-5xl">
            Admin dashboard.
          </h1>

          <p className="mt-4 max-w-xl text-sm leading-6 text-black/45">
            Platform activity, organizer requests and recent events.
          </p>
        </header>

        <section className="mt-12 grid gap-px overflow-hidden rounded-3xl border border-black/[0.07] bg-black/[0.07] sm:grid-cols-2 xl:grid-cols-5">
          <Stat
            icon={Users}
            label="Total users"
            value={stats.totalUsers}
          />

          <Stat
            icon={UserRoundCheck}
            label="Organizers"
            value={stats.totalOrganizers}
          />

          <Stat
            icon={CalendarDays}
            label="Total events"
            value={stats.totalEvents}
          />

          <Stat
            icon={CheckCircle2}
            label="Published"
            value={stats.publishedEvents}
          />

          <Stat
            icon={Clock3}
            label="Pending requests"
            value={stats.pendingOrganizerApplications}
            attention={stats.pendingOrganizerApplications > 0}
          />
        </section>

        {stats.pendingOrganizerApplications > 0 && (
          <section className="mt-8 flex flex-col gap-5 rounded-3xl bg-[#EEECFF] px-6 py-6 sm:flex-row sm:items-center sm:justify-between sm:px-7">
            <div className="flex items-start gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#635BFF] text-white">
                <Clock3 size={18} />
              </div>

              <div>
                <p className="font-semibold">
                  Organizer applications need review
                </p>

                <p className="mt-1 text-sm text-black/45">
                  {stats.pendingOrganizerApplications}{" "}
                  {stats.pendingOrganizerApplications === 1
                    ? "application is"
                    : "applications are"}{" "}
                  waiting for an admin decision.
                </p>
              </div>
            </div>

            <button
              onClick={() =>
                navigate("/admin/organizer-requests")
              }
              className="flex shrink-0 cursor-pointer items-center gap-2 text-sm font-semibold text-[#5148E5] transition hover:opacity-65"
            >
              Review requests
              <ArrowRight size={16} />
            </button>
          </section>
        )}

        <div className="mt-14 grid gap-14 xl:grid-cols-2 xl:gap-16">
          <section>
            <SectionHeader
              title="Organizer requests"
              action="View all"
              onClick={() =>
                navigate("/admin/organizer-requests")
              }
            />

            {recentApplications.length === 0 ? (
              <EmptyBlock
                icon={UserRoundCheck}
                text="No organizer applications yet."
              />
            ) : (
              <div className="mt-2">
                {recentApplications.map((application) => (
                  <button
                    key={application._id}
                    onClick={() =>
                      navigate("/admin/organizer-requests")
                    }
                    className="group flex w-full cursor-pointer items-center justify-between gap-5 border-b border-black/[0.07] py-5 text-left"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="truncate text-sm font-semibold">
                          {application.name}
                        </p>

                        <StatusBadge
                          status={application.status}
                        />
                      </div>

                      <p className="mt-1.5 truncate text-xs text-black/35">
                        {application.organizerType ===
                        "organization"
                          ? application.organizationName ||
                            "Organization"
                          : "Individual organizer"}
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-4">
                      <span className="hidden text-xs text-black/30 sm:block">
                        {formatDate(application.createdAt)}
                      </span>

                      <ArrowRight
                        size={15}
                        className="text-black/25 transition group-hover:translate-x-1 group-hover:text-black"
                      />
                    </div>
                  </button>
                ))}
              </div>
            )}
          </section>

          <section>
            <SectionHeader title="Recent events" />

            {recentEvents.length === 0 ? (
              <EmptyBlock
                icon={Ticket}
                text="No events have been created yet."
              />
            ) : (
              <div className="mt-2">
                {recentEvents.map((event) => (
                  <div
                    key={event._id}
                    className="flex items-center justify-between gap-5 border-b border-black/[0.07] py-5"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="truncate text-sm font-semibold">
                          {event.title}
                        </p>

                        <EventStatus status={event.status} />
                      </div>

                      <div className="mt-1.5 flex items-center gap-2 text-xs text-black/35">
                        <CalendarDays size={13} />

                        <span>
                          {event.eventStartingDate
                            ? formatDate(
                                event.eventStartingDate
                              )
                            : "Date not set"}
                        </span>
                      </div>
                    </div>

                    <span className="hidden shrink-0 text-xs text-black/25 sm:block">
                      Created {formatDate(event.createdAt)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};

const Stat = ({
  icon: Icon,
  label,
  value,
  attention = false,
}) => {
  return (
    <div className="bg-[#F7F7F5] px-6 py-7">
      <div className="flex items-center justify-between">
        <div
          className={`flex h-9 w-9 items-center justify-center rounded-full ${
            attention
              ? "bg-[#EEECFF] text-[#635BFF]"
              : "bg-black/[0.04] text-black/40"
          }`}
        >
          <Icon size={16} />
        </div>

        {attention && (
          <span className="h-2 w-2 rounded-full bg-[#635BFF]" />
        )}
      </div>

      <p className="mt-7 text-3xl font-semibold tracking-[-0.05em]">
        {value ?? 0}
      </p>

      <p className="mt-1 text-xs font-medium text-black/35">
        {label}
      </p>
    </div>
  );
};

const SectionHeader = ({
  title,
  action,
  onClick,
}) => {
  return (
    <div className="flex items-center justify-between border-b border-black/[0.08] pb-4">
      <h2 className="text-lg font-semibold tracking-[-0.03em]">
        {title}
      </h2>

      {action && (
        <button
          onClick={onClick}
          className="flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-[#635BFF] transition hover:opacity-65"
        >
          {action}
          <ArrowRight size={13} />
        </button>
      )}
    </div>
  );
};

const StatusBadge = ({ status }) => {
  const styles = {
    pending: "bg-[#EEECFF] text-[#5148E5]",
    approved: "bg-[#C7F36B]/40 text-[#405600]",
    rejected: "bg-red-50 text-red-600",
    suspended: "bg-amber-50 text-amber-700",
  };

  return (
    <span
      className={`rounded-full px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.08em] ${
        styles[status] || "bg-black/[0.05] text-black/40"
      }`}
    >
      {status}
    </span>
  );
};

const EventStatus = ({ status }) => {
  const styles = {
    published: "bg-[#C7F36B]/40 text-[#405600]",
    draft: "bg-black/[0.05] text-black/45",
    cancelled: "bg-red-50 text-red-600",
    suspended: "bg-amber-50 text-amber-700",
  };

  return (
    <span
      className={`rounded-full px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.08em] ${
        styles[status] || "bg-black/[0.05] text-black/45"
      }`}
    >
      {status}
    </span>
  );
};

const EmptyBlock = ({ icon: Icon, text }) => {
  return (
    <div className="flex min-h-[220px] flex-col items-center justify-center text-center">
      <div className="flex h-11 w-11 items-center justify-center rounded-full bg-black/[0.04] text-black/30">
        <Icon size={18} />
      </div>

      <p className="mt-4 text-sm text-black/35">
        {text}
      </p>
    </div>
  );
};

export default AdminDashboard;