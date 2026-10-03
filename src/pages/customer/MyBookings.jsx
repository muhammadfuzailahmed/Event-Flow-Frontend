import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowRight,
  CalendarDays,
  Check,
  Clock3,
  MapPin,
  Ticket,
  X,
} from "lucide-react";
import toast from "react-hot-toast";
import { api } from "../../api/axios";

const MyBookings = () => {
  const navigate = useNavigate();

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchBookings = async () => {
    try {
      setLoading(true);

      const response = await api.get("/booking/get-my-bookings");

      setBookings(response.data.data || []);
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Unable to load your bookings.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const formatMoney = (amount) => {
    return new Intl.NumberFormat("en-PK").format(amount || 0);
  };

  const formatDate = (date) => {
    if (!date) return "Date unavailable";

    return new Intl.DateTimeFormat("en-PK", {
      weekday: "short",
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(new Date(date));
  };

  const formatTime = (date) => {
    if (!date) return "";

    return new Intl.DateTimeFormat("en-PK", {
      hour: "numeric",
      minute: "2-digit",
    }).format(new Date(date));
  };

  const confirmedBookings = useMemo(() => {
    return bookings.filter(
      (booking) =>
        booking.status === "confirmed" && booking.paymentStatus === "paid",
    );
  }, [bookings]);

  const otherBookings = useMemo(() => {
    return bookings.filter(
      (booking) =>
        !(booking.status === "confirmed" && booking.paymentStatus === "paid"),
    );
  }, [bookings]);

  const getStatusDetails = (booking) => {
    if (booking.status === "confirmed" && booking.paymentStatus === "paid") {
      return {
        label: "Confirmed",
        icon: Check,
        className: "bg-[#C7F36B]/40 text-[#405600]",
      };
    }

    if (booking.status === "pending" && booking.paymentStatus === "pending") {
      return {
        label: "Pending",
        icon: Clock3,
        className: "bg-[#EEECFF] text-[#5148E5]",
      };
    }

    if (booking.status === "cancelled" || booking.paymentStatus === "failed") {
      return {
        label: "Cancelled",
        icon: X,
        className: "bg-black/[0.06] text-black/50",
      };
    }

    return {
      label: booking.status || "Unknown",
      icon: Clock3,
      className: "bg-black/[0.06] text-black/50",
    };
  };

  const BookingRow = ({ booking }) => {
    const event = booking.eventDetails;
    const venue = booking.venueDetails;

    const statusDetails = getStatusDetails(booking);
    const StatusIcon = statusDetails.icon;

    return (
      <article className="border-t border-black/[0.08] py-7 first:border-t-0 sm:py-8">
        <div className="flex flex-col gap-7 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-3">
              <div
                className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.12em] ${statusDetails.className}`}
              >
                <StatusIcon size={12} strokeWidth={2.5} />
                {statusDetails.label}
              </div>

              <span className="text-xs font-medium text-black/30">
                Booking #{booking._id?.slice(-8).toUpperCase()}
              </span>
            </div>

            <h2 className="mt-5 text-2xl font-semibold tracking-[-0.04em] sm:text-3xl">
              {event?.title || "Event"}
            </h2>

            <div className="mt-5 space-y-3">
              <div className="flex items-start gap-3 text-sm">
                <CalendarDays
                  size={17}
                  className="mt-0.5 shrink-0 text-black/30"
                />

                <div>
                  <span className="font-medium text-black/65">
                    {formatDate(event?.eventStartingDate)}
                  </span>

                  {event?.eventStartingDate && (
                    <span className="text-black/40">
                      {" "}
                      · {formatTime(event.eventStartingDate)}
                    </span>
                  )}
                </div>
              </div>

              <div className="flex items-start gap-3 text-sm">
                <MapPin size={17} className="mt-0.5 shrink-0 text-black/30" />

                <div>
                  <p className="font-medium text-black/65">
                    {venue?.name || "Venue"}
                  </p>

                  {(venue?.address || venue?.city) && (
                    <p className="mt-1 text-black/40">
                      {[venue?.address, venue?.city].filter(Boolean).join(", ")}
                    </p>
                  )}
                </div>
              </div>
            </div>

            <div className="mt-6">
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-black/30">
                {booking.seats?.length || 0}{" "}
                {booking.seats?.length === 1 ? "seat" : "seats"}
              </p>

              <div className="mt-3 flex flex-wrap gap-2">
                {booking.seats?.map((bookingSeat, index) => {
                  const seat = bookingSeat.eventSeatId;

                  return (
                    <div
                      key={seat?._id || index}
                      className="flex items-center gap-2 rounded-full bg-white px-3.5 py-2 text-xs font-semibold shadow-[0_1px_0_rgba(0,0,0,0.05)]"
                    >
                      <Ticket size={13} className="text-[#635BFF]" />

                      <span>
                        {seat?.sectionName || "Section"} · Row{" "}
                        {seat?.rowLabel || "—"} · Seat {seat?.seatNumber || "—"}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="flex shrink-0 items-end justify-between gap-5 border-t border-black/[0.07] pt-5 sm:min-w-[180px] sm:flex-col sm:border-0 sm:pt-0">
            <div className="sm:text-right">
              <p className="text-[11px] font-bold uppercase tracking-[0.15em] text-black/30">
                Total
              </p>

              <p className="mt-1 text-xl font-semibold tracking-[-0.03em]">
                PKR {formatMoney(booking.totalAmount)}
              </p>
            </div>

            {booking.status === "pending" &&
            booking.paymentStatus === "pending" ? (
              <button
                onClick={() => navigate(`/bookings/${booking._id}/summary`)}
                className="flex cursor-pointer items-center gap-2 text-sm font-semibold text-[#635BFF] transition hover:opacity-65"
              >
                View booking
                <ArrowRight size={16} />
              </button>
            ) : (
              event?._id && (
                <button
                  onClick={() => navigate(`/events/${event._id}`)}
                  className="flex cursor-pointer items-center gap-2 text-sm font-semibold text-[#635BFF] transition hover:opacity-65"
                >
                  Event details
                  <ArrowRight size={16} />
                </button>
              )
            )}
          </div>
        </div>
      </article>
    );
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-[#F7F7F5] text-[#0C0D10]">
        <div className="mx-auto flex min-h-[75vh] max-w-6xl items-center justify-center px-5">
          <div className="flex items-center gap-3 text-sm font-medium text-black/45">
            <div className="h-2 w-2 animate-pulse rounded-full bg-[#635BFF]" />
            Loading your bookings
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#F7F7F5] text-[#0C0D10]">
      <div className="mx-auto max-w-6xl px-5 pb-24 pt-12 sm:px-8 sm:pt-16">
        <section className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#635BFF]">
            Your tickets
          </p>

          <h1 className="mt-4 text-5xl font-semibold tracking-[-0.06em] sm:text-6xl">
            My bookings.
          </h1>

          <p className="mt-5 max-w-lg text-sm leading-6 text-black/50">
            Your upcoming events, tickets and booking history in one place.
          </p>
        </section>

        {bookings.length === 0 ? (
          <section className="mt-20 max-w-xl">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#EEECFF]">
              <Ticket size={23} className="text-[#635BFF]" />
            </div>

            <h2 className="mt-6 text-2xl font-semibold tracking-[-0.04em]">
              No bookings yet.
            </h2>

            <p className="mt-3 max-w-md text-sm leading-6 text-black/50">
              Once you reserve seats for an event, your booking will appear
              here.
            </p>

            <button
              onClick={() => navigate("/")}
              className="mt-7 flex cursor-pointer items-center gap-2 rounded-full bg-[#0C0D10] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-black/80"
            >
              Discover events
              <ArrowRight size={17} />
            </button>
          </section>
        ) : (
          <div className="mt-16">
            {confirmedBookings.length > 0 && (
              <section>
                <div className="flex items-center justify-between border-b border-black/[0.08] pb-4">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.18em] text-black/35">
                      Confirmed
                    </p>

                    <p className="mt-1 text-sm text-black/40">
                      Your secured event bookings
                    </p>
                  </div>

                  <div className="flex h-8 min-w-8 items-center justify-center rounded-full bg-black/[0.05] px-2.5 text-xs font-bold">
                    {confirmedBookings.length}
                  </div>
                </div>

                <div>
                  {confirmedBookings.map((booking) => (
                    <BookingRow key={booking._id} booking={booking} />
                  ))}
                </div>
              </section>
            )}

            {otherBookings.length > 0 && (
              <section className={confirmedBookings.length > 0 ? "mt-16" : ""}>
                <div className="flex items-center justify-between border-b border-black/[0.08] pb-4">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.18em] text-black/35">
                      Other bookings
                    </p>

                    <p className="mt-1 text-sm text-black/40">
                      Pending and previous reservations
                    </p>
                  </div>

                  <div className="flex h-8 min-w-8 items-center justify-center rounded-full bg-black/[0.05] px-2.5 text-xs font-bold">
                    {otherBookings.length}
                  </div>
                </div>

                <div>
                  {otherBookings.map((booking) => (
                    <BookingRow key={booking._id} booking={booking} />
                  ))}
                </div>
              </section>
            )}
          </div>
        )}
      </div>
    </main>
  );
};

export default MyBookings;
