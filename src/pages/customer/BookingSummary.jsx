import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Clock3,
  MapPin,
  ShieldCheck,
  Ticket,
} from "lucide-react";
import toast from "react-hot-toast";
import { api } from "../../api/axios";

const BookingSummary = () => {
  const { eventId } = useParams();
  const navigate = useNavigate();

  const [event, setEvent] = useState(null);
  const [seats, setSeats] = useState([]);
  const [timeLeft, setTimeLeft] = useState(null);
  const [loading, setLoading] = useState(true);
  const [paymentLoading, setPaymentLoading] = useState(false);

  const fetchSummaryDetails = async () => {
    setLoading(true);

    try {
      const [eventResponse, seatsResponse] = await Promise.all([
        api.get(`/event/get-event/${eventId}`),
        api.get(`/eventSeats/get-seats/${eventId}/seats`),
      ]);

      const fetchedEvent = eventResponse.data.data;
      const fetchedSeats = seatsResponse.data.data;

      const myHeldSeats = fetchedSeats.filter(
        (seat) => seat.status === "held-by-me",
      );

      setEvent(fetchedEvent);
      setSeats(myHeldSeats);

      if (myHeldSeats.length > 0) {
        setTimeLeft(myHeldSeats[0].holdExpiresIn);
      } else {
        setTimeLeft(0);
      }
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Unable to load booking summary.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSummaryDetails();
  }, [eventId]);

  useEffect(() => {
    if (timeLeft === null || timeLeft <= 0) {
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft((current) => {
        if (current === null || current <= 1) {
          return 0;
        }

        return current - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft !== null]);

  const formatCountdown = (seconds) => {
    if (seconds === null) return "--:--";

    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;

    return `${minutes}:${remainingSeconds.toString().padStart(2, "0")}`;
  };

  const formatMoney = (amount) =>
    new Intl.NumberFormat("en-PK").format(amount || 0);

  const formatDate = (date) => {
    if (!date) return "";

    return new Intl.DateTimeFormat("en-PK", {
      weekday: "long",
      day: "numeric",
      month: "long",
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

  const totalAmount = useMemo(() => {
    return seats.reduce((total, seat) => total + (seat.price || 0), 0);
  }, [seats]);

  const venue = event?.venueId;

  const holdExpired = timeLeft === 0 || seats.length === 0;

  const handlePayment = async () => {
    if (holdExpired || timeLeft === null) {
      toast.error("Your seat hold has expired.");
      return;
    }

    try {
      setPaymentLoading(true);

      const bookingResponse = await api.post(
        `/booking/create-booking/${eventId}`,
        {
          seatIds: seats.map((seat) => seat._id),
        },
      );

      const booking = bookingResponse.data.data;

      const paymentResponse = await api.get(
        `/booking/make-payment/${booking._id}`,
      );

      window.location.href = paymentResponse.data.checkoutUrl;
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Unable to start payment.",
      );
    } finally {
      setPaymentLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F7F7F5] text-[#0C0D10]">
        <div className="mx-auto flex min-h-screen max-w-6xl items-center justify-center px-6">
          <div className="flex items-center gap-3 text-sm font-medium text-black/50">
            <div className="h-2 w-2 animate-pulse rounded-full bg-[#635BFF]" />
            Loading booking
          </div>
        </div>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="min-h-screen bg-[#F7F7F5] px-6 py-20 text-[#0C0D10]">
        <div className="mx-auto max-w-xl text-center">
          <div className="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-full bg-black/5">
            <Ticket size={24} />
          </div>

          <h1 className="text-3xl font-semibold tracking-[-0.04em]">
            Booking unavailable
          </h1>

          <p className="mt-3 text-sm leading-6 text-black/50">
            We couldn't load this booking.
          </p>

          <button
            onClick={() => navigate("/")}
            className="mt-8 rounded-full bg-[#0C0D10] px-6 py-3 text-sm font-semibold text-white transition hover:bg-black/80"
          >
            Discover events
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F7F7F5] text-[#0C0D10]">
      <header className="border-b border-black/[0.06]">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5 sm:px-8">
          <button
            onClick={() => navigate(`/events/${eventId}/seats`)}
            className="flex items-center gap-2 text-sm font-medium text-black/55 transition hover:text-black"
          >
            <ArrowLeft size={17} />
            Back
          </button>

          <div className="text-lg font-bold tracking-[-0.04em]">
            eventflow
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 pb-32 pt-10 sm:px-8 sm:pt-14 lg:pb-20">
        <div className="mx-auto max-w-2xl">
          <div className="mb-10">
            <div className="mb-4 flex items-center gap-3">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#0C0D10] text-xs font-bold text-white">
                1
              </span>

              <span className="text-xs font-semibold uppercase tracking-[0.18em] text-black/40">
                Review
              </span>

              <div className="h-px flex-1 bg-black/10" />

              <span className="text-xs font-semibold uppercase tracking-[0.18em] text-black/25">
                2 Safepay
              </span>

              <div className="h-px w-8 bg-black/10" />

              <span className="text-xs font-semibold uppercase tracking-[0.18em] text-black/25">
                3 Confirmed
              </span>
            </div>

            <h1 className="max-w-lg text-4xl font-semibold tracking-[-0.055em] sm:text-5xl">
              Review your booking.
            </h1>

            <p className="mt-4 max-w-lg text-sm leading-6 text-black/50">
              Check your event and seats before continuing to secure payment.
            </p>

            <div
              className={`mt-6 flex w-fit items-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold ${
                holdExpired
                  ? "bg-red-50 text-red-600"
                  : "bg-[#EEECFF] text-[#5148E5]"
              }`}
            >
              <Clock3 size={16} />

              {holdExpired
                ? "Seat hold expired"
                : timeLeft === null
                  ? "Checking seat hold..."
                  : `Seats held for ${formatCountdown(timeLeft)}`}
            </div>
          </div>

          <section className="border-y border-black/10 py-8">
            <div className="mb-7">
              <span className="mb-3 inline-block rounded-full bg-[#EEECFF] px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.15em] text-[#5148E5]">
                {event?.categoryId?.name || "Event"}
              </span>

              <h2 className="text-3xl font-semibold tracking-[-0.045em]">
                {event?.title || "Event"}
              </h2>
            </div>

            <div className="grid gap-4 text-sm sm:grid-cols-2">
              <div className="flex items-start gap-3">
                <CalendarDays
                  size={18}
                  className="mt-0.5 text-black/35"
                />

                <div>
                  <p className="font-medium">
                    {formatDate(event?.eventStartingDate)}
                  </p>

                  <p className="mt-1 text-black/45">
                    {formatTime(event?.eventStartingDate)}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MapPin
                  size={18}
                  className="mt-0.5 text-black/35"
                />

                <div>
                  <p className="font-medium">
                    {venue?.name || "Venue"}
                  </p>

                  <p className="mt-1 text-black/45">
                    {[venue?.address, venue?.city]
                      .filter(Boolean)
                      .join(", ")}
                  </p>
                </div>
              </div>
            </div>
          </section>

          <section className="py-9">
            <div className="mb-5 flex items-end justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-black/35">
                  Your seats
                </p>

                <h3 className="mt-2 text-xl font-semibold tracking-[-0.03em]">
                  {seats.length} {seats.length === 1 ? "seat" : "seats"} selected
                </h3>
              </div>

              <button
                onClick={() => navigate(`/events/${eventId}/seats`)}
                className="text-sm font-semibold text-[#635BFF] transition hover:opacity-70"
              >
                Change seats
              </button>
            </div>

            <div className="divide-y divide-black/[0.07] border-y border-black/[0.07]">
              {seats.map((seat) => (
                <div
                  key={seat._id}
                  className="flex items-center justify-between gap-5 py-5"
                >
                  <div className="flex items-center gap-4">
                    <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#EEECFF]">
                      <Ticket
                        size={18}
                        className="text-[#635BFF]"
                      />
                    </div>

                    <div>
                      <p className="font-semibold">
                        {seat.sectionName || "Section"}
                      </p>

                      <p className="mt-1 text-sm text-black/45">
                        Row {seat.rowLabel || "—"} · Seat{" "}
                        {seat.seatNumber || "—"}
                      </p>
                    </div>
                  </div>

                  <p className="shrink-0 font-semibold">
                    PKR {formatMoney(seat.price)}
                  </p>
                </div>
              ))}
            </div>
          </section>

          <section className="border-t border-black/10 pt-7">
            <div className="flex items-center justify-between text-sm text-black/45">
              <span>Subtotal</span>
              <span>PKR {formatMoney(totalAmount)}</span>
            </div>

            <div className="mt-5 flex items-end justify-between">
              <span className="text-lg font-semibold">Total</span>

              <div className="text-right">
                <span className="mr-2 text-xs font-semibold text-black/35">
                  PKR
                </span>

                <span className="text-4xl font-semibold tracking-[-0.05em]">
                  {formatMoney(totalAmount)}
                </span>
              </div>
            </div>
          </section>

          {holdExpired ? (
            <div className="mt-8 rounded-3xl bg-[#0C0D10] p-6 text-white sm:p-7">
              <div className="flex items-start gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/10">
                  <Clock3 size={18} />
                </div>

                <div className="flex-1">
                  <h3 className="font-semibold">
                    Your seat hold has expired.
                  </h3>

                  <p className="mt-2 text-sm leading-6 text-white/55">
                    Return to the seat map to check current availability and
                    select your seats again.
                  </p>

                  <button
                    onClick={() =>
                      navigate(`/events/${eventId}/seats`)
                    }
                    className="mt-5 flex cursor-pointer items-center gap-2 text-sm font-semibold"
                  >
                    Return to seat map
                    <ArrowRight size={16} />
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="mt-9">
              <button
                onClick={handlePayment}
                disabled={paymentLoading || timeLeft === null}
                className="flex w-full cursor-pointer items-center justify-between rounded-full bg-[#635BFF] px-6 py-4 text-sm font-semibold text-white transition hover:bg-[#554DE8] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <span>
                  {paymentLoading
                    ? "Preparing secure checkout..."
                    : "Pay securely"}
                </span>

                {!paymentLoading && <ArrowRight size={18} />}
              </button>

              <div className="mt-4 flex items-center justify-center gap-2 text-xs font-medium text-black/40">
                <ShieldCheck size={14} />
                Secure payment via Safepay
              </div>
            </div>
          )}
        </div>
      </main>

      {!holdExpired && seats.length > 0 && (
        <div className="fixed inset-x-0 bottom-0 border-t border-black/[0.07] bg-[#F7F7F5]/95 px-5 py-4 backdrop-blur-lg sm:hidden">
          <div className="mx-auto flex max-w-md items-center gap-4">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#635BFF]">
                <Clock3 size={13} />
                {formatCountdown(timeLeft)}
              </div>

              <p className="mt-1 truncate text-sm font-semibold">
                PKR {formatMoney(totalAmount)}
              </p>
            </div>

            <button
              onClick={handlePayment}
              disabled={paymentLoading || timeLeft === null}
              className="flex items-center gap-2 rounded-full bg-[#635BFF] px-5 py-3 text-sm font-semibold text-white disabled:opacity-50"
            >
              {paymentLoading ? "Preparing..." : "Pay"}
              {!paymentLoading && <ArrowRight size={16} />}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default BookingSummary;