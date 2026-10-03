import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Clock3,
  MapPin,
  Ticket,
} from "lucide-react";
import toast from "react-hot-toast";
import { api } from "../../api/axios";

const EventDetails = () => {
  const { eventId } = useParams();
  const navigate = useNavigate();

  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchEvent = async () => {
    try {
      const response = await api.get(`/event/get-event/${eventId}`);
      setEvent(response.data.data);
    } catch (error) {
      toast.error("error occured");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvent();
  }, [eventId]);

  const handleSelectSeats = () => {
    navigate(`/events/${eventId}/seats`);
  };

  const formatDate = (date) => {
    if (!date) return "";

    return new Date(date).toLocaleDateString("en-PK", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  const formatShortDate = (date) => {
    if (!date) return { day: "", month: "" };

    const value = new Date(date);

    return {
      day: value.toLocaleDateString("en-PK", {
        day: "2-digit",
      }),
      month: value
        .toLocaleDateString("en-PK", {
          month: "short",
        })
        .toUpperCase(),
    };
  };

  const formatTime = (date) => {
    if (!date) return "";

    return new Date(date).toLocaleTimeString("en-PK", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  };

  const getLowestPrice = () => {
    if (!event?.pricing?.length) return null;

    return Math.min(...event.pricing.map((item) => item.price));
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-[#F7F7F5] px-5 pb-20 pt-32 sm:px-8 lg:px-12">
        <div className="mx-auto max-w-7xl animate-pulse">
          <div className="h-4 w-28 rounded-full bg-black/10" />

          <div className="mt-8 h-16 max-w-3xl rounded-2xl bg-black/10" />

          <div className="mt-4 h-6 w-52 rounded-full bg-black/10" />

          <div className="mt-14 h-[320px] rounded-[32px] bg-black/[0.07]" />

          <div className="mt-12 grid gap-8 lg:grid-cols-[1fr_340px]">
            <div className="space-y-3">
              <div className="h-7 w-48 rounded-lg bg-black/10" />
              <div className="h-4 w-full rounded bg-black/[0.07]" />
              <div className="h-4 w-4/5 rounded bg-black/[0.07]" />
            </div>

            <div className="h-56 rounded-[28px] bg-black/[0.07]" />
          </div>
        </div>
      </main>
    );
  }

  if (!event) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F7F7F5] px-5">
        <div className="max-w-md text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-black/[0.05]">
            <Ticket size={25} className="text-zinc-500" />
          </div>

          <h1 className="mt-6 text-3xl font-semibold tracking-[-0.04em] text-[#0C0D10]">
            Event not found.
          </h1>

          <p className="mt-3 text-sm leading-6 text-zinc-500">
            This event may no longer be available or the link may be invalid.
          </p>

          <button
            onClick={() => navigate("/")}
            className="mt-7 rounded-full bg-[#0C0D10] px-6 py-3 text-sm font-semibold text-white"
          >
            Back to discover
          </button>
        </div>
      </main>
    );
  }

  const shortDate = formatShortDate(event.eventStartingDate);
  const lowestPrice = getLowestPrice();

  return (
    <main className="min-h-screen bg-[#F7F7F5] pb-28 pt-28 text-[#0C0D10]">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        <button
          onClick={() => navigate(-1)}
          className="group flex items-center gap-2 text-sm font-medium text-zinc-500 transition hover:text-[#0C0D10]"
        >
          <ArrowLeft
            size={16}
            className="transition group-hover:-translate-x-1"
          />
          Back to events
        </button>

        <section className="mt-9">
          <div className="flex flex-wrap items-center gap-3">
            {event.categoryId?.name && (
              <span className="rounded-full bg-[#EEECFF] px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#635BFF]">
                {event.categoryId.name}
              </span>
            )}

            <span className="flex items-center gap-1.5 text-sm text-zinc-500">
              <MapPin size={15} />
              {event.venueId?.city}
            </span>
          </div>

          <h1 className="mt-6 max-w-5xl text-5xl font-semibold leading-[0.95] tracking-[-0.055em] sm:text-6xl lg:text-7xl">
            {event.title}
          </h1>

          <p className="mt-7 flex items-center gap-2 text-sm font-medium text-zinc-500 sm:text-base">
            <MapPin size={17} className="text-[#635BFF]" />

            {event.venueId?.name}

            {event.venueId?.city && ` · ${event.venueId.city}`}
          </p>
        </section>

        <section className="relative mt-12 overflow-hidden rounded-[32px] bg-[#181A20] px-6 py-8 text-white sm:px-9 sm:py-10 lg:px-12 lg:py-12">
          <div className="pointer-events-none absolute -right-32 -top-32 h-[380px] w-[380px] rounded-full bg-[#635BFF] opacity-50 blur-[120px]" />

          <div className="pointer-events-none absolute -bottom-44 left-1/3 h-[350px] w-[350px] rounded-full bg-[#C7F36B] opacity-10 blur-[120px]" />

          <div className="relative grid gap-10 lg:grid-cols-[1fr_auto] lg:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-zinc-400">
                Event date
              </p>

              <div className="mt-5 flex items-center gap-5">
                <div className="flex h-20 w-20 shrink-0 flex-col items-center justify-center rounded-2xl bg-white text-[#0C0D10]">
                  <span className="text-xs font-bold tracking-[0.15em] text-[#635BFF]">
                    {shortDate.month}
                  </span>

                  <span className="mt-1 text-3xl font-semibold leading-none tracking-[-0.04em]">
                    {shortDate.day}
                  </span>
                </div>

                <div>
                  <p className="text-lg font-semibold sm:text-xl">
                    {formatDate(event.eventStartingDate)}
                  </p>

                  <p className="mt-2 flex items-center gap-2 text-sm text-zinc-400">
                    <Clock3 size={15} />
                    {formatTime(event.eventStartingDate)}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-5 sm:flex-row sm:items-end lg:flex-col lg:items-end">
              {lowestPrice !== null && (
                <div className="sm:text-right">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-zinc-500">
                    Tickets from
                  </p>

                  <p className="mt-1 text-3xl font-semibold tracking-[-0.04em]">
                    PKR {lowestPrice.toLocaleString()}
                  </p>
                </div>
              )}

              <button
                onClick={handleSelectSeats}
                className="group flex h-14 items-center justify-center gap-3 rounded-full bg-[#C7F36B] px-7 text-sm font-semibold text-[#0C0D10] transition hover:scale-[1.02] hover:cursor-pointer"
              >
                Select seats
                <ArrowRight
                  size={17}
                  className="transition group-hover:translate-x-1"
                />
              </button>
            </div>
          </div>
        </section>

        <section className="mt-14 grid gap-12 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-20">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#635BFF]">
              About
            </p>

            <h2 className="mt-3 text-3xl font-semibold tracking-[-0.04em]">
              About this event
            </h2>

            <p className="mt-6 max-w-3xl whitespace-pre-line text-[15px] leading-7 text-zinc-600">
              {event.description}
            </p>
          </div>

          <aside className="h-fit rounded-[28px] border border-black/[0.06] bg-white p-6 sm:p-7">
            <h3 className="text-lg font-semibold tracking-[-0.02em]">
              Event details
            </h3>

            <div className="mt-6 space-y-6">
              <DetailItem
                icon={<CalendarDays size={18} />}
                label="Date"
                value={formatDate(event.eventStartingDate)}
              />

              <DetailItem
                icon={<Clock3 size={18} />}
                label="Time"
                value={`${formatTime(event.eventStartingDate)} – ${formatTime(
                  event.eventEndingDate,
                )}`}
              />

              <DetailItem
                icon={<MapPin size={18} />}
                label="Venue"
                value={event.venueId?.name}
                secondary={event.venue?.address}
              />

              <DetailItem
                icon={<Ticket size={18} />}
                label="Booking closes"
                value={formatDate(event.bookingClosingDate)}
              />
            </div>
          </aside>
        </section>

        {event.pricing?.length > 0 && (
          <section className="mt-20 border-t border-black/[0.08] pt-12">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#635BFF]">
                  Tickets
                </p>

                <h2 className="mt-3 text-3xl font-semibold tracking-[-0.04em]">
                  Choose your experience.
                </h2>
              </div>

              <p className="max-w-sm text-sm leading-6 text-zinc-500">
                You'll choose your exact seat on the next step.
              </p>
            </div>

            <div className="mt-8 overflow-hidden rounded-[28px] border border-black/[0.07] bg-white">
              {event.pricing.map((ticket, index) => (
                <div
                  key={`${ticket.sectionName}-${index}`}
                  className={`flex items-center justify-between gap-6 px-6 py-6 sm:px-8 ${
                    index !== event.pricing.length - 1
                      ? "border-b border-black/[0.07]"
                      : ""
                  }`}
                >
                  <div>
                    <p className="font-semibold text-[#0C0D10]">
                      {ticket.sectionName}
                    </p>

                    <p className="mt-1 text-sm text-zinc-500">
                      Assigned seating
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="text-xs uppercase tracking-[0.12em] text-zinc-400">
                      Per seat
                    </p>

                    <p className="mt-1 text-lg font-semibold">
                      PKR {ticket.price.toLocaleString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-black/[0.06] bg-[#F7F7F5]/95 px-5 py-4 backdrop-blur-md lg:hidden">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-5">
          <div>
            <p className="text-xs text-zinc-500">From</p>

            <p className="font-semibold">
              {lowestPrice !== null
                ? `PKR ${lowestPrice.toLocaleString()}`
                : "View tickets"}
            </p>
          </div>

          <button
            onClick={handleSelectSeats}
            className="flex h-12 items-center gap-2 rounded-full bg-[#0C0D10] px-6 text-sm font-semibold text-white hover:cursor-pointer"
          >
            Select seats
            <ArrowRight size={16} />
          </button>
        </div>
      </div>
    </main>
  );
};

const DetailItem = ({ icon, label, value, secondary }) => {
  return (
    <div className="flex gap-4">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F7F7F5] text-[#635BFF]">
        {icon}
      </div>

      <div>
        <p className="text-xs font-medium uppercase tracking-[0.1em] text-zinc-400">
          {label}
        </p>

        <p className="mt-1 text-sm font-semibold text-[#0C0D10]">
          {value || "Not available"}
        </p>

        {secondary && (
          <p className="mt-1 max-w-[220px] text-xs leading-5 text-zinc-500">
            {secondary}
          </p>
        )}
      </div>
    </div>
  );
};

export default EventDetails;
