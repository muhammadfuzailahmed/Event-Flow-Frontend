import { useNavigate, useSearchParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  CreditCard,
  ShieldCheck,
  X,
} from "lucide-react";
import { api } from "../../api/axios";

const PaymentCancel = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const bookingId = searchParams.get("bookingId");

  
  const handleTryAgain = async () => {
    const bookingResponse = await api.get(`/booking/get-booking/${bookingId}`)
    const eventId = bookingResponse.data.data?.eventId
    console.log(bookingResponse.data.data)
    console.log(bookingResponse.data.data?.eventId)
    
    if (bookingId) {
      navigate(`/events/${eventId}/booking-summary`);
      return;
    }

    navigate("/my-bookings");
  };

  return (
    <div className="min-h-screen bg-[#F7F7F5] text-[#0C0D10]">
      <header className="border-b border-black/[0.06]">
        <div className="mx-auto flex max-w-6xl items-center justify-center px-5 py-5">
          <div className="text-lg font-bold tracking-[-0.04em]">eventflow</div>
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-5 py-16 sm:px-8 sm:py-24">
        <div className="flex flex-col items-center text-center">
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-black/[0.06]">
            <X size={32} strokeWidth={2} />
          </div>

          <p className="mt-8 text-xs font-bold uppercase tracking-[0.2em] text-black/35">
            Payment cancelled
          </p>

          <h1 className="mt-3 text-4xl font-semibold tracking-[-0.055em] sm:text-6xl">
            No payment made.
          </h1>

          <p className="mt-5 max-w-md text-sm leading-6 text-black/50">
            You left the checkout before completing payment. You haven't been
            charged.
          </p>
        </div>

        <div className="mt-14 border-y border-black/10 py-7">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#EEECFF]">
              <CreditCard size={20} className="text-[#635BFF]" />
            </div>

            <div>
              <p className="font-semibold">Want to complete your booking?</p>

              <p className="mt-2 text-sm leading-6 text-black/50">
                Return to your booking and try payment again. Your seats will
                only remain reserved while the seat hold is still active.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-8 space-y-3">
          <button
            onClick={handleTryAgain}
            className="flex w-full cursor-pointer items-center justify-between rounded-full bg-[#635BFF] px-6 py-4 text-sm font-semibold text-white transition hover:bg-[#554DE8]"
          >
            Try payment again
            <ArrowRight size={18} />
          </button>

          <button
            onClick={() => navigate("/")}
            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-full px-6 py-4 text-sm font-semibold text-black/50 transition hover:text-black"
          >
            <ArrowLeft size={16} />
            Back to events
          </button>
        </div>

        <div className="mt-8 flex items-center justify-center gap-2 text-xs font-medium text-black/35">
          <ShieldCheck size={14} />
          Secure checkout powered by Safepay
        </div>
      </main>
    </div>
  );
};

export default PaymentCancel;
