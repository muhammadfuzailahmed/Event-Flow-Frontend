import { useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  Search,
  Eye,
  Ban,
  RotateCcw,
  X,
  MapPin,
  User,
  Clock3,
  Loader2,
  Ticket,
  CircleDollarSign,
} from "lucide-react";
import toast from "react-hot-toast";
import {api} from "../../api/axios.js";

const AdminEvents = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [selectedEvent, setSelectedEvent] = useState(null);

  const [suspendEventData, setSuspendEventData] = useState(null);
  const [suspensionReason, setSuspensionReason] = useState("");
  const [suspending, setSuspending] = useState(false);

  const [restoringId, setRestoringId] = useState(null);

  const fetchEvents = async () => {
    try {
      setLoading(true);

      const response = await api.get("/admin/get-all-events");

      setEvents(response.data.data || []);
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to fetch events"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  const filteredEvents = useMemo(() => {
    return events.filter((event) => {
      const searchValue = search.toLowerCase();

      const matchesSearch =
        event.title?.toLowerCase().includes(searchValue) ||
        event.organizer?.name?.toLowerCase().includes(searchValue) ||
        event.organizer?.email?.toLowerCase().includes(searchValue) ||
        event.venue?.name?.toLowerCase().includes(searchValue) ||
        event.category?.name?.toLowerCase().includes(searchValue);

      const matchesStatus =
        statusFilter === "all" ||
        event.status?.toLowerCase() === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [events, search, statusFilter]);

  const stats = useMemo(() => {
    return {
      all: events.length,

      published: events.filter(
        (event) => event.status?.toLowerCase() === "published"
      ).length,

      draft: events.filter(
        (event) => event.status?.toLowerCase() === "draft"
      ).length,

      suspended: events.filter(
        (event) => event.status?.toLowerCase() === "suspended"
      ).length,

      cancelled: events.filter(
        (event) => event.status?.toLowerCase() === "cancelled"
      ).length,
    };
  }, [events]);

  const handleSuspend = async () => {
    if (!suspendEventData) return;

    if (!suspensionReason.trim()) {
      toast.error("Suspension reason is required");
      return;
    }

    try {
      setSuspending(true);

      await api.patch(
        `/admin/suspend-event/${suspendEventData._id}`,
        {
          suspensionReason: suspensionReason.trim(),
        }
      );

      toast.success("Event suspended successfully");

      setSuspendEventData(null);
      setSuspensionReason("");

      await fetchEvents();
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to suspend event"
      );
    } finally {
      setSuspending(false);
    }
  };

  const handleRestore = async (event) => {
    const confirmed = window.confirm(
      `Restore "${event.title}"? The event will become publicly available again.`
    );

    if (!confirmed) return;

    try {
      setRestoringId(event._id);

      await api.patch(`/admin/restore-event/${event._id}`);

      toast.success("Event restored successfully");

      await fetchEvents();
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to restore event"
      );
    } finally {
      setRestoringId(null);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center">
        <div className="flex items-center gap-3 text-sm font-medium text-black/50">
          <Loader2 className="h-5 w-5 animate-spin" />
          Loading events...
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F7F7F5]">
      <div className="mx-auto max-w-[1500px] px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
        <div className="mb-8">
          <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-[#635BFF]">
            Administration
          </p>

          <h1 className="text-3xl font-semibold tracking-[-0.04em] text-[#0C0D10] sm:text-4xl">
            Events
          </h1>

          <p className="mt-2 text-sm text-black/50">
            Review and manage events across EventFlow.
          </p>
        </div>

        <div className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-5">
          <StatCard label="All events" value={stats.all} />

          <StatCard
            label="Published"
            value={stats.published}
          />

          <StatCard label="Draft" value={stats.draft} />

          <StatCard
            label="Suspended"
            value={stats.suspended}
          />

          <StatCard
            label="Cancelled"
            value={stats.cancelled}
          />
        </div>

        <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-md">
            <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-black/30" />

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search events, organizers or venues..."
              className="w-full rounded-2xl border border-black/[0.07] bg-white py-3 pl-11 pr-4 text-sm outline-none transition placeholder:text-black/30 focus:border-[#635BFF]/40"
            />
          </div>

          <div className="flex gap-2 overflow-x-auto pb-1">
            {[
              ["all", "All"],
              ["published", "Published"],
              ["draft", "Draft"],
              ["suspended", "Suspended"],
              ["cancelled", "Cancelled"],
            ].map(([value, label]) => (
              <button
                key={value}
                onClick={() => setStatusFilter(value)}
                className={`cursor-pointer whitespace-nowrap rounded-full px-4 py-2.5 text-xs font-semibold transition ${
                  statusFilter === value
                    ? "bg-[#0C0D10] text-white"
                    : "border border-black/[0.07] bg-white text-black/50 hover:text-black"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-hidden rounded-[26px] border border-black/[0.06] bg-white">
          {filteredEvents.length === 0 ? (
            <div className="flex min-h-[350px] flex-col items-center justify-center px-5 text-center">
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EEECFF]">
                <CalendarDays className="h-6 w-6 text-[#635BFF]" />
              </div>

              <h3 className="font-semibold text-[#0C0D10]">
                No events found
              </h3>

              <p className="mt-2 text-sm text-black/40">
                No events match the current filters.
              </p>
            </div>
          ) : (
            <>
              <div className="hidden grid-cols-[minmax(220px,1.4fr)_minmax(160px,1fr)_minmax(150px,1fr)_130px_120px] gap-5 border-b border-black/[0.06] px-6 py-4 text-xs font-semibold uppercase tracking-[0.08em] text-black/35 lg:grid">
                <span>Event</span>
                <span>Organizer</span>
                <span>Venue</span>
                <span>Status</span>
                <span className="text-right">Actions</span>
              </div>

              <div className="divide-y divide-black/[0.06]">
                {filteredEvents.map((event) => (
                  <EventRow
                    key={event._id}
                    event={event}
                    onView={() => setSelectedEvent(event)}
                    onSuspend={() => {
                      setSuspendEventData(event);
                      setSuspensionReason("");
                    }}
                    onRestore={() => handleRestore(event)}
                    restoring={
                      restoringId === event._id
                    }
                  />
                ))}
              </div>
            </>
          )}
        </div>

        <p className="mt-4 text-xs text-black/35">
          Showing {filteredEvents.length} of {events.length} events
        </p>
      </div>

      {selectedEvent && (
        <EventDetailsDrawer
          event={selectedEvent}
          onClose={() => setSelectedEvent(null)}
        />
      )}

      {suspendEventData && (
        <SuspendModal
          event={suspendEventData}
          reason={suspensionReason}
          setReason={setSuspensionReason}
          loading={suspending}
          onClose={() => {
            if (suspending) return;

            setSuspendEventData(null);
            setSuspensionReason("");
          }}
          onConfirm={handleSuspend}
        />
      )}
    </div>
  );
};

const EventRow = ({
  event,
  onView,
  onSuspend,
  onRestore,
  restoring,
}) => {
  const status = event.status?.toLowerCase();

  const startDate = event.eventStartingDate
    ? new Date(event.eventStartingDate)
    : null;

  return (
    <div className="grid gap-4 px-5 py-5 transition hover:bg-black/[0.012] lg:grid-cols-[minmax(220px,1.4fr)_minmax(160px,1fr)_minmax(150px,1fr)_130px_120px] lg:items-center lg:gap-5 lg:px-6">
      <div className="min-w-0">
        <h3 className="truncate font-semibold text-[#0C0D10]">
          {event.title}
        </h3>

        <div className="mt-1.5 flex items-center gap-1.5 text-xs text-black/40">
          <CalendarDays className="h-3.5 w-3.5" />

          {startDate
            ? startDate.toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric",
              })
            : "No date"}
        </div>
      </div>

      <div className="min-w-0">
        <p className="truncate text-sm font-medium text-black/70">
          {event.organizer?.name || "Unknown"}
        </p>

        <p className="mt-1 truncate text-xs text-black/35">
          {event.organizer?.email || "No email"}
        </p>
      </div>

      <div className="min-w-0">
        <p className="truncate text-sm font-medium text-black/65">
          {event.venue?.name || "Unknown venue"}
        </p>

        <p className="mt-1 truncate text-xs text-black/35">
          {event.venue?.city || ""}
        </p>
      </div>

      <div>
        <StatusBadge status={status} />
      </div>

      <div className="flex items-center gap-2 lg:justify-end">
        <button
          onClick={onView}
          title="View event"
          className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-black/[0.07] bg-white text-black/45 transition hover:bg-black/[0.03] hover:text-black"
        >
          <Eye className="h-4 w-4" />
        </button>

        {status === "published" && (
          <button
            onClick={onSuspend}
            title="Suspend event"
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl bg-red-50 text-red-600 transition hover:bg-red-100"
          >
            <Ban className="h-4 w-4" />
          </button>
        )}

        {status === "suspended" && (
          <button
            onClick={onRestore}
            disabled={restoring}
            title="Restore event"
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl bg-[#EEECFF] text-[#635BFF] transition hover:bg-[#e4e1ff] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {restoring ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <RotateCcw className="h-4 w-4" />
            )}
          </button>
        )}
      </div>
    </div>
  );
};

const EventDetailsDrawer = ({ event, onClose }) => {
  const startDate = event.eventStartingDate
    ? new Date(event.eventStartingDate)
    : null;

  const endDate = event.eventEndingDate
    ? new Date(event.eventEndingDate)
    : null;

  const lowestPrice =
    event.pricing?.length > 0
      ? Math.min(
          ...event.pricing.map(
            (item) => Number(item.price) || 0
          )
        )
      : 0;

  return (
    <div className="fixed inset-0 z-[100] flex justify-end bg-black/30">
      <button
        className="absolute inset-0 cursor-default"
        onClick={onClose}
        aria-label="Close"
      />

      <div className="relative z-10 h-full w-full max-w-lg overflow-y-auto bg-[#F7F7F5] shadow-2xl">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-black/[0.06] bg-[#F7F7F5]/95 px-6 py-5 backdrop-blur">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.15em] text-black/35">
              Event details
            </p>

            <h2 className="mt-1 text-xl font-semibold">
              {event.title}
            </h2>
          </div>

          <button
            onClick={onClose}
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-black/[0.05]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-5 p-6">
          <div className="flex items-center justify-between rounded-2xl bg-white p-4">
            <span className="text-sm text-black/45">
              Status
            </span>

            <StatusBadge
              status={event.status?.toLowerCase()}
            />
          </div>

          <DetailSection title="Event">
            <p className="text-sm leading-6 text-black/60">
              {event.description || "No description provided."}
            </p>
          </DetailSection>

          <DetailSection title="Organizer">
            <DetailRow
              icon={User}
              label="Name"
              value={event.organizer?.name || "Unknown"}
            />

            <DetailRow
              label="Email"
              value={event.organizer?.email || "—"}
            />
          </DetailSection>

          <DetailSection title="Venue">
            <DetailRow
              icon={MapPin}
              label="Venue"
              value={event.venue?.name || "Unknown"}
            />

            <DetailRow
              label="Location"
              value={
                [event.venue?.address, event.venue?.city]
                  .filter(Boolean)
                  .join(", ") || "—"
              }
            />
          </DetailSection>

          <DetailSection title="Schedule">
            <DetailRow
              icon={CalendarDays}
              label="Starts"
              value={formatDateTime(startDate)}
            />

            <DetailRow
              icon={Clock3}
              label="Ends"
              value={formatDateTime(endDate)}
            />
          </DetailSection>

          <DetailSection title="Category & pricing">
            <DetailRow
              icon={Ticket}
              label="Category"
              value={event.category?.name || "—"}
            />

            <DetailRow
              icon={CircleDollarSign}
              label="Starting price"
              value={
                event.pricing?.length
                  ? `PKR ${lowestPrice.toLocaleString()}`
                  : "—"
              }
            />

            {event.pricing?.map((price) => (
              <DetailRow
                key={price.sectionName}
                label={price.sectionName}
                value={`PKR ${Number(
                  price.price
                ).toLocaleString()}`}
              />
            ))}
          </DetailSection>
        </div>
      </div>
    </div>
  );
};

const SuspendModal = ({
  event,
  reason,
  setReason,
  loading,
  onClose,
  onConfirm,
}) => {
  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/40 px-4">
      <button
        className="absolute inset-0 cursor-default"
        onClick={onClose}
        aria-label="Close"
      />

      <div className="relative z-10 w-full max-w-md rounded-[28px] bg-white p-6 shadow-2xl">
        <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50">
          <Ban className="h-5 w-5 text-red-600" />
        </div>

        <h2 className="text-xl font-semibold tracking-[-0.03em]">
          Suspend event
        </h2>

        <p className="mt-2 text-sm leading-6 text-black/50">
          You are suspending{" "}
          <span className="font-semibold text-black">
            {event.title}
          </span>
          . The organizer will be notified.
        </p>

        <div className="mt-6">
          <label className="mb-2 block text-xs font-semibold uppercase tracking-[0.1em] text-black/40">
            Suspension reason
          </label>

          <textarea
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            rows={4}
            placeholder="Explain why this event is being suspended..."
            className="w-full resize-none rounded-2xl border border-black/[0.08] px-4 py-3 text-sm outline-none transition placeholder:text-black/30 focus:border-red-300"
          />
        </div>

        <div className="mt-6 flex justify-end gap-2">
          <button
            onClick={onClose}
            disabled={loading}
            className="cursor-pointer rounded-full px-5 py-2.5 text-sm font-semibold text-black/50 transition hover:bg-black/[0.04]"
          >
            Cancel
          </button>

          <button
            onClick={onConfirm}
            disabled={loading}
            className="flex cursor-pointer items-center gap-2 rounded-full bg-red-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading && (
              <Loader2 className="h-4 w-4 animate-spin" />
            )}

            Suspend event
          </button>
        </div>
      </div>
    </div>
  );
};

const StatCard = ({ label, value }) => {
  return (
    <div className="rounded-[22px] border border-black/[0.06] bg-white p-4">
      <p className="text-xs font-medium text-black/40">
        {label}
      </p>

      <p className="mt-3 text-2xl font-semibold tracking-[-0.04em] text-[#0C0D10]">
        {value}
      </p>
    </div>
  );
};

const StatusBadge = ({ status }) => {
  const styles = {
    published: "bg-emerald-50 text-emerald-700",
    draft: "bg-[#EEECFF] text-[#635BFF]",
    suspended: "bg-amber-50 text-amber-700",
    cancelled: "bg-red-50 text-red-600",
  };

  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold capitalize ${
        styles[status] || "bg-black/5 text-black/50"
      }`}
    >
      {status || "Unknown"}
    </span>
  );
};

const DetailSection = ({ title, children }) => {
  return (
    <div className="rounded-[22px] border border-black/[0.06] bg-white p-5">
      <p className="mb-4 text-xs font-semibold uppercase tracking-[0.12em] text-black/35">
        {title}
      </p>

      <div className="space-y-4">{children}</div>
    </div>
  );
};

const DetailRow = ({ icon: Icon, label, value }) => {
  return (
    <div className="flex items-start justify-between gap-5">
      <div className="flex items-center gap-2 text-sm text-black/40">
        {Icon && <Icon className="h-4 w-4" />}
        {label}
      </div>

      <span className="max-w-[65%] text-right text-sm font-medium text-[#0C0D10]">
        {value}
      </span>
    </div>
  );
};

const formatDateTime = (date) => {
  if (!date || Number.isNaN(date.getTime())) return "—";

  return date.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
};

export default AdminEvents;