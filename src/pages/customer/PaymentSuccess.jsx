import { useNavigate, useSearchParams } from "react-router-dom";
import {
  ArrowRight,
  CalendarDays,
  Check,
  LoaderCircle,
  ShieldCheck,
  Ticket,
} from "lucide-react";
import { api } from "../../api/axios";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";

const PaymentSuccess = () => {
  const navigate = useNavigate();
  const [verifying, setVerifying] = useState(true);
  const [searchParams] = useSearchParams();

  const bookingId = searchParams.get("bookingId");

  const fetchBookingDetails = async () => {
    try {
      const response = await api.get(`booking/get-booking/${bookingId}`);
      const booking = response.data.data;
      if (booking.status === "confirmed" && booking.paymentStatus === "paid") {
        setVerifying(false);
        return;
      }
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Booking details not found.",
      );
    }
  };

  useEffect(() => {
    fetchBookingDetails();
  }, []);

  if (verifying) {
    return (
      <div className="min-h-screen bg-[#F7F7F5] text-[#0C0D10]">
        <div className="mx-auto flex min-h-screen max-w-xl flex-col items-center justify-center px-6 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#EEECFF]">
            <LoaderCircle size={28} className="animate-spin text-[#635BFF]" />
          </div>

          <h1 className="mt-7 text-4xl font-semibold tracking-[-0.055em] sm:text-5xl">
            Confirming payment.
          </h1>

          <p className="mt-4 max-w-md text-sm leading-6 text-black/50">
            Your payment was submitted. We're waiting for secure confirmation
            from Safepay.
          </p>

          <div className="mt-8 flex items-center gap-2 text-xs font-medium text-black/35">
            <ShieldCheck size={14} />
            Please don't close this page
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F7F7F5] text-[#0C0D10]">
      <header className="border-b border-black/[0.06]">
        <div className="mx-auto flex max-w-6xl items-center justify-center px-5 py-5">
          <div className="text-lg font-bold tracking-[-0.04em]">eventflow</div>
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-5 py-16 sm:px-8 sm:py-24">
        <div className="flex flex-col items-center text-center">
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-[#C7F36B]">
            <Check size={34} strokeWidth={2.5} />
          </div>

          <p className="mt-8 text-xs font-bold uppercase tracking-[0.2em] text-black/35">
            Booking confirmed
          </p>

          <h1 className="mt-3 text-4xl font-semibold tracking-[-0.055em] sm:text-6xl">
            You're going.
          </h1>

          <p className="mt-5 max-w-md text-sm leading-6 text-black/50">
            Your payment has been confirmed and your seats are officially
            booked.
          </p>
        </div>

        <div className="mt-14 border-y border-black/10 py-7">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#EEECFF]">
              <Ticket size={20} className="text-[#635BFF]" />
            </div>

            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold uppercase tracking-[0.15em] text-black/35">
                What's next
              </p>

              <p className="mt-1 font-semibold">Your booking is ready</p>
            </div>
          </div>

          <div className="mt-7 flex items-start gap-3 border-t border-black/[0.07] pt-6">
            <CalendarDays size={18} className="mt-0.5 shrink-0 text-black/35" />

            <p className="text-sm leading-6 text-black/50">
              You can view your event details, seats and booking information
              anytime from My Bookings.
            </p>
          </div>
        </div>

        <div className="mt-8 space-y-3">
          <button
            onClick={() => navigate("/my-bookings")}
            className="flex w-full cursor-pointer items-center justify-between rounded-full bg-[#635BFF] px-6 py-4 text-sm font-semibold text-white transition hover:bg-[#554DE8]"
          >
            View my bookings
            <ArrowRight size={18} />
          </button>

          <button
            onClick={() => navigate("/")}
            className="w-full cursor-pointer rounded-full px-6 py-4 text-sm font-semibold text-black/50 transition hover:text-black"
          >
            Discover more events
          </button>
        </div>

        <div className="mt-8 flex items-center justify-center gap-2 text-xs font-medium text-black/35">
          <ShieldCheck size={14} />
          Payment securely processed via Safepay
        </div>
      </main>
    </div>
  );
};

export default PaymentSuccess;
