import { useEffect, useState } from "react";
import { CalendarDays, Plus, Search } from "lucide-react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { api } from "../../api/axios.js";

const Events = () => {
  const navigate = useNavigate();

  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");
  const [publishingId, setPublishingId] = useState(null);
  const [cancellingId, setCancellingId] = useState(null);

  const fetchEvents = async () => {
    try {
      setLoading(true);

      const response = await api.get("/event/get-my-events");
      const fetchedEvents = response.data.data;
      setEvents(fetchedEvents);
      console.log(fetchedEvents);
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to fetch events");
    } finally {
      setLoading(false);
    }
  };

  const handlePublish = async (eventId) => {
    try {
      setPublishingId(eventId);

      await api.patch(`/event/publish-event/${eventId}`);

      toast.success("Event published successfully");

      await fetchEvents();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to publish event");
    } finally {
      setPublishingId(null);
    }
  };

  const handleCancel = async (eventId) => {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this event? This action cannot be undone.",
    );

    if (!confirmed) return;

    try {
      setCancellingId(eventId);

      await api.patch(`/event/cancel-event/${eventId}`);

      toast.success("Event cancelled successfully");

      await fetchEvents();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to cancel event");
    } finally {
      setCancellingId(null);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  const filteredEvents = events.filter((event) => {
    const matchesStatus =
      activeFilter === "all" || event.status?.toLowerCase() === activeFilter;

    const matchesSearch = event.title
      ?.toLowerCase()
      .includes(search.toLowerCase().trim());

    return matchesStatus && matchesSearch;
  });

  return (
    <div className="mx-auto w-full max-w-[1500px] px-5 py-8 lg:px-8 lg:py-12">
      <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#635BFF]">
            Organizer
          </p>

          <h1 className="mt-3 text-4xl font-bold tracking-[-0.05em] sm:text-5xl">
            Events
          </h1>

          <p className="mt-3 text-sm text-black/45">
            Create, publish and manage your events.
          </p>
        </div>

        <button
          onClick={() => navigate("/organizer/events/create")}
          className="flex cursor-pointer items-center justify-center gap-2 rounded-full bg-[#0C0D10] px-5 py-3 text-sm font-semibold text-white transition hover:bg-black/80"
        >
          <Plus size={17} />
          Create Event
        </button>
      </div>

      <div className="mt-10 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2">
          {["all", "draft", "published", "cancelled", "suspended"].map(
            (filter) => (
              <button
                key={filter}
                onClick={() => setActiveFilter(filter)}
                className={`cursor-pointer rounded-full px-4 py-2 text-xs font-semibold capitalize transition ${
                  activeFilter === filter
                    ? "bg-[#0C0D10] text-white"
                    : "bg-white text-black/45 hover:text-black"
                }`}
              >
                {filter}
              </button>
            ),
          )}
        </div>

        <div className="flex items-center rounded-full border border-black/[0.07] bg-white px-4">
          <Search size={16} className="text-black/30" />

          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search events"
            className="w-full bg-transparent px-3 py-3 text-sm outline-none lg:w-[240px]"
          />
        </div>
      </div>

      {loading ? (
        <div className="flex min-h-[350px] items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-black/10 border-t-black" />
        </div>
      ) : events.length === 0 ? (
        <div className="mt-8 flex min-h-[380px] flex-col items-center justify-center rounded-[28px] border border-dashed border-black/10 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-black/[0.04]">
            <CalendarDays size={22} className="text-black/30" />
          </div>

          <h2 className="mt-5 text-xl font-bold">No events yet</h2>

          <p className="mt-2 max-w-sm text-sm leading-6 text-black/40">
            Create your first event using one of your approved venues.
          </p>

          <button
            onClick={() => navigate("/organizer/events/create")}
            className="mt-6 cursor-pointer rounded-full bg-[#0C0D10] px-5 py-3 text-sm font-semibold text-white"
          >
            Create Event
          </button>
        </div>
      ) : (
        <div className="mt-8">
          {filteredEvents.length === 0 ? (
            <div className="flex min-h-[300px] flex-col items-center justify-center rounded-[28px] border border-dashed border-black/10 text-center">
              <CalendarDays size={24} className="text-black/25" />

              <h2 className="mt-4 text-lg font-bold">No matching events</h2>

              <p className="mt-2 text-sm text-black/40">
                Try changing your search or status filter.
              </p>
            </div>
          ) : (
            <div className="grid gap-4 lg:grid-cols-2">
              {filteredEvents.map((event) => (
                <EventCard
                  key={event._id}
                  event={event}
                  navigate={navigate}
                  onPublish={handlePublish}
                  publishing={publishingId === event._id}
                  onCancel={handleCancel}
                  cancelling={cancellingId === event._id}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

const EventCard = ({
  event,
  navigate,
  onPublish,
  publishing,
  onCancel,
  cancelling,
}) => {
  const status = event.status?.toLowerCase();

  const startingPrice =
    event.pricing?.length > 0
      ? Math.min(...event.pricing.map((item) => item.price))
      : null;

  const formatDate = (date) => {
    if (!date) return "Not set";

    return new Date(date).toLocaleDateString("en-PK", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const formatTime = (date) => {
    if (!date) return "";

    return new Date(date).toLocaleTimeString("en-PK", {
      hour: "numeric",
      minute: "2-digit",
    });
  };

  const statusStyles = {
    draft: "bg-black/[0.06] text-black/55",
    published: "bg-emerald-50 text-emerald-700",
    cancelled: "bg-red-50 text-red-600",
    suspended: "bg-amber-50 text-amber-700",
  };

  return (
    <div className="rounded-[26px] border border-black/[0.07] bg-white p-5 transition hover:border-black/[0.14] sm:p-6">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <span
            className={`inline-flex rounded-full px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.1em] ${
              statusStyles[status] || "bg-black/[0.05] text-black/50"
            }`}
          >
            {status}
          </span>

          <h2 className="mt-4 text-xl font-bold tracking-[-0.035em] sm:text-2xl">
            {event.title}
          </h2>
        </div>

        {startingPrice !== null && (
          <div className="shrink-0 text-right">
            <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-black/30">
              From
            </p>

            <p className="mt-1 font-bold">
              PKR {startingPrice.toLocaleString()}
            </p>
          </div>
        )}
      </div>

      <p className="mt-3 line-clamp-2 text-sm leading-6 text-black/45">
        {event.description || "No description provided."}
      </p>

      <div className="mt-6 rounded-2xl bg-[#F7F7F5] p-4">
        <div className="flex items-center gap-3">
          <CalendarDays size={17} className="shrink-0 text-[#635BFF]" />

          <div>
            <p className="text-sm font-semibold">
              {formatDate(event.eventStartingDate)}
            </p>

            <p className="mt-0.5 text-xs text-black/40">
              {formatTime(event.eventStartingDate)}
              {event.eventEndingDate &&
                ` – ${formatTime(event.eventEndingDate)}`}
            </p>
          </div>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-2">
        {status === "draft" && (
          <>
            <button
              onClick={() => navigate(`/organizer/events/${event._id}/edit`)}
              className="cursor-pointer rounded-full border border-black/[0.08] px-4 py-2.5 text-xs font-semibold transition hover:bg-black/[0.04]"
            >
              Edit
            </button>

            <button
              onClick={() => onPublish(event._id)}
              disabled={publishing}
              className="cursor-pointer rounded-full bg-[#0C0D10] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-black/80"
            >
              {publishing ? "Publishing..." : "Publish"}
            </button>
          </>
        )}

        {status === "published" && (
          <>
            <button
              onClick={() => navigate(`/organizer/events/${event._id}/seats`)}
              className="cursor-pointer rounded-full bg-[#0C0D10] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-black/80"
            >
              Manage Seats
            </button>

            <button
              onClick={() => onCancel(event._id)}
              disabled={cancelling}
              className="cursor-pointer rounded-full px-4 py-2.5 text-xs font-semibold text-red-600 transition hover:bg-red-50"
            >
              {cancelling ? "Cancelling..." : "Cancel"}
            </button>
          </>
        )}

        {(status === "cancelled" || status === "suspended") && (
          <span className="text-xs font-medium text-black/35">
            No management actions available
          </span>
        )}
      </div>
    </div>
  );
};

export default Events;
