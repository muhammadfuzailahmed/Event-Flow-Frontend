import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Armchair,
  Clock3,
  Minus,
  Plus,
  Ticket,
  X,
} from "lucide-react";
import toast from "react-hot-toast";
import { api } from "../../api/axios.js";
import socket from "../../socket/socket.js";
import { useAuth } from "../../context/AuthContext.jsx";

const SeatSelection = () => {
  const { eventId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [seats, setSeats] = useState([]);
  const [selectedSeatIds, setSelectedSeatIds] = useState([]);
  const [activeSection, setActiveSection] = useState("");
  const [loading, setLoading] = useState(true);
  const [timeLeft, setTimeLeft] = useState(null);

  const formatCountdown = (seconds) => {
    if (seconds === null) return "5:00";

    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;

    return `${minutes}:${remainingSeconds.toString().padStart(2, "0")}`;
  };

  const fetchSeats = async () => {
    try {
      setLoading(true);

      const response = await api.get(`/eventSeats/get-seats/${eventId}/seats`);

      const fetchedSeats = response.data.data;

      setSeats(fetchedSeats);

      setActiveSection((current) => {
        if (current) return current;
        return fetchedSeats?.[0]?.sectionName || "";
      });

      const myHeldSeats = fetchedSeats.filter(
        (seat) => seat.status === "held-by-me",
      );

      setSelectedSeatIds(myHeldSeats.map((seat) => seat._id));

      if (myHeldSeats.length > 0) {
        setTimeLeft(myHeldSeats[0].holdExpiresIn);
      } else {
        setTimeLeft(null);
      }
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Unable to load seats for this event.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSeats();
  }, [eventId]);

  useEffect(() => {
    socket.emit("join-event", eventId);

    return () => {
      socket.emit("leave-event", eventId);
    };
  }, [eventId]);

  useEffect(() => {
    const handleSeatHeld = ({ seatIds, heldBy }) => {
      const isMine = heldBy === user?._id;

      setSeats((currentSeats) =>
        currentSeats.map((seat) => {
          if (!seatIds.includes(seat._id)) {
            return seat;
          }

          return {
            ...seat,
            status: isMine ? "held-by-me" : "held",
          };
        }),
      );

      if (!isMine) {
        setSelectedSeatIds((current) =>
          current.filter((id) => !seatIds.includes(id)),
        );
      }
    };

    const handleSeatReleased = ({ seatIds }) => {
      setSeats((currentSeats) =>
        currentSeats.map((seat) =>
          seatIds.includes(seat._id) && !seat.isBooked && !seat.isBlocked
            ? {
                ...seat,
                status: "available",
              }
            : seat,
        ),
      );
    };

    const handleSeatBooked = ({ seatIds }) => {
      setSeats((currentSeats) =>
        currentSeats.map((seat) =>
          seatIds.includes(seat._id)
            ? {
                ...seat,
                status: "booked",
                isBooked: true,
              }
            : seat,
        ),
      );

      setSelectedSeatIds((current) =>
        current.filter((id) => !seatIds.includes(id)),
      );
    };

    socket.on("seat-held", handleSeatHeld);
    socket.on("seat-released", handleSeatReleased);
    socket.on("seat-booked", handleSeatBooked);

    return () => {
      socket.off("seat-held", handleSeatHeld);
      socket.off("seat-released", handleSeatReleased);
      socket.off("seat-booked", handleSeatBooked);
    };
  }, [user?._id]);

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

  useEffect(() => {
    if (timeLeft !== 0) {
      return;
    }

    fetchSeats();
  }, [timeLeft]);

  const sections = useMemo(() => {
    return [...new Set(seats.map((seat) => seat.sectionName))];
  }, [seats]);

  const activeSectionSeats = useMemo(() => {
    return seats.filter((seat) => seat.sectionName === activeSection);
  }, [seats, activeSection]);

  const rows = useMemo(() => {
    const groupedRows = {};

    activeSectionSeats.forEach((seat) => {
      if (!groupedRows[seat.rowLabel]) {
        groupedRows[seat.rowLabel] = [];
      }

      groupedRows[seat.rowLabel].push(seat);
    });

    Object.values(groupedRows).forEach((rowSeats) => {
      rowSeats.sort((a, b) =>
        String(a.seatNumber).localeCompare(String(b.seatNumber), undefined, {
          numeric: true,
        }),
      );
    });

    return groupedRows;
  }, [activeSectionSeats]);

  const selectedSeats = useMemo(() => {
    return seats.filter((seat) => selectedSeatIds.includes(seat._id));
  }, [seats, selectedSeatIds]);

  const totalPrice = useMemo(() => {
    return selectedSeats.reduce((total, seat) => total + seat.price, 0);
  }, [selectedSeats]);

  const handleSeatClick = (seat) => {
    if (
      seat.status === "held" ||
      seat.status === "booked" ||
      seat.status === "blocked"
    ) {
      return;
    }

    if (seat.status === "held-by-me") {
      // TODO:
      // Call your release-seat API here.
      // Do NOT immediately change the backend state only on frontend.
      return;
    }

    setSelectedSeatIds((current) => {
      if (current.includes(seat._id)) {
        return current.filter((id) => id !== seat._id);
      }

      return [...current, seat._id];
    });
  };

  const removeSelectedSeat = async (seatId) => {
    const seat = seats.find((item) => item._id === seatId);

    if (seat?.status === "held-by-me") {
      setLoading(true);

      try {
        await api.post(
          `/eventSeats/release-seat/event/${eventId}/seats/release`,
          {
            seatIds: [seatId],
          },
        );

        setSeats((currentSeats) =>
          currentSeats.map((seat) =>
            seat._id === seatId
              ? {
                  ...seat,
                  status: "available",
                }
              : seat,
          ),
        );

        setSelectedSeatIds((current) => current.filter((id) => id !== seatId));
        toast.success("Seat released");
      } catch (error) {
        toast.error(
          error.response?.data?.message || "Unable to release selected seat.",
        );
      } finally {
        setLoading(false);
      }

      return;
    }

    setSelectedSeatIds((current) => current.filter((id) => id !== seatId));
  };

  const handleContinue = async () => {
    if (selectedSeatIds.length === 0) {
      toast.error("Select at least one seat.");
      return;
    }
    setLoading(true)

    try {
      const response = await api.post(
        `/eventSeats/hold-seat/event/${eventId}/seats/hold`,
        {
          seatIds: selectedSeatIds,
        },
      );

      const heldSeatIds = response.data.data.seatIds;

      setSeats((currentSeats) =>
        currentSeats.map((seat) =>
          heldSeatIds.includes(seat._id)
            ? {
                ...seat,
                status: "held-by-me",
              }
            : seat,
        ),
      );

      const bookingResponse = await api.post(`/booking/create-booking/${eventId}`, {
        seatIds: selectedSeatIds
      })

      const booking = bookingResponse.data.data;

      console.log(booking);
      navigate(`/bookings/${booking._id}/summary`);

      await fetchSeats();
      toast.success("Seats reserved for 5 minutes.");
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Unable to reserve selected seats.",
      );
    }finally {
      setLoading(false)
    }

    await fetchSeats();
  };

  if (loading) {
    return <SeatSelectionSkeleton />;
  }

  if (seats.length === 0) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F7F7F5] px-5">
        <div className="max-w-md text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-black/[0.05]">
            <Armchair size={25} className="text-zinc-500" />
          </div>

          <h1 className="mt-6 text-3xl font-semibold tracking-[-0.04em] text-[#0C0D10]">
            No seats available.
          </h1>

          <p className="mt-3 text-sm leading-6 text-zinc-500">
            Seating has not been configured for this event yet.
          </p>

          <button
            onClick={() => navigate(`/events/${eventId}`)}
            className="mt-7 rounded-full bg-[#0C0D10] px-6 py-3 text-sm font-semibold text-white"
          >
            Back to event
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#F7F7F5] pb-32 pt-28 text-[#0C0D10] lg:pb-16">
      <div className="mx-auto max-w-[1500px] px-4 sm:px-7 lg:px-10">
        <div className="flex flex-col gap-5 border-b border-black/[0.07] pb-7 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <button
              onClick={() => navigate(`/events/${eventId}`)}
              className="group flex items-center gap-2 text-sm font-medium text-zinc-500 transition hover:text-[#0C0D10]"
            >
              <ArrowLeft
                size={16}
                className="transition group-hover:-translate-x-1"
              />
              Event details
            </button>

            <h1 className="mt-5 text-4xl font-semibold tracking-[-0.05em] sm:text-5xl">
              Choose your seats.
            </h1>

            <p className="mt-3 text-sm text-zinc-500">
              Pick from the available seats below.
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-full bg-white px-4 py-2.5 text-sm shadow-sm ring-1 ring-black/[0.05]">
            <Clock3 size={15} className="text-[#635BFF]" />

            <span className="text-zinc-500">Seats are held for</span>

            <span className="font-semibold">
              {timeLeft !== null ? formatCountdown(timeLeft) : "5 minutes"}
            </span>
          </div>
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px] xl:grid-cols-[minmax(0,1fr)_380px]">
          <section className="min-w-0">
            {sections.length > 1 && (
              <div className="mb-8 flex gap-2 overflow-x-auto pb-2">
                {sections.map((section) => {
                  const sectionSeats = seats.filter(
                    (seat) => seat.sectionName === section,
                  );

                  const availableCount = sectionSeats.filter(
                    (seat) => seat.status === "available",
                  ).length;

                  return (
                    <button
                      key={section}
                      onClick={() => setActiveSection(section)}
                      className={`shrink-0 rounded-full px-5 py-3 text-sm font-semibold transition ${
                        activeSection === section
                          ? "bg-[#0C0D10] text-white"
                          : "bg-white text-zinc-600 ring-1 ring-black/[0.06] hover:bg-black/[0.03]"
                      }`}
                    >
                      {section}

                      <span
                        className={`ml-2 text-xs ${
                          activeSection === section
                            ? "text-zinc-400"
                            : "text-zinc-400"
                        }`}
                      >
                        {availableCount}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            <div className="overflow-hidden rounded-[30px] border border-black/[0.06] bg-white">
              <div className="border-b border-black/[0.06] px-5 py-5 sm:px-7">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#635BFF]">
                      Section
                    </p>

                    <h2 className="mt-1 text-xl font-semibold tracking-[-0.03em]">
                      {activeSection}
                    </h2>
                  </div>

                  <SeatLegend />
                </div>
              </div>

              <div className="overflow-x-auto px-4 pb-12 pt-10 sm:px-8">
                <div className="mx-auto min-w-[620px] max-w-[950px]">
                  <div className="mx-auto mb-14 max-w-[600px]">
                    <div className="h-2 rounded-t-[100%] bg-[#0C0D10]" />

                    <div className="mx-auto h-12 w-[92%] bg-gradient-to-b from-[#635BFF]/10 to-transparent" />

                    <p className="-mt-5 text-center text-[10px] font-semibold uppercase tracking-[0.35em] text-zinc-400">
                      Stage
                    </p>
                  </div>

                  <div className="space-y-4">
                    {Object.entries(rows).map(([rowLabel, rowSeats]) => (
                      <div key={rowLabel} className="flex items-center gap-4">
                        <span className="w-7 shrink-0 text-center text-xs font-semibold text-zinc-400">
                          {rowLabel}
                        </span>

                        <div className="flex flex-1 justify-center gap-2">
                          {rowSeats.map((seat) => (
                            <Seat
                              key={seat._id}
                              seat={seat}
                              selected={selectedSeatIds.includes(seat._id)}
                              onClick={() => handleSeatClick(seat)}
                            />
                          ))}
                        </div>

                        <span className="w-7 shrink-0 text-center text-xs font-semibold text-zinc-400">
                          {rowLabel}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </section>

          <aside className="hidden lg:block">
            <div className="sticky top-28 overflow-hidden rounded-[28px] bg-[#0C0D10] text-white">
              <div className="border-b border-white/10 p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-zinc-500">
                      Your selection
                    </p>

                    <h2 className="mt-2 text-xl font-semibold tracking-[-0.03em]">
                      {selectedSeats.length
                        ? `${selectedSeats.length} ${
                            selectedSeats.length === 1 ? "seat" : "seats"
                          }`
                        : "No seats yet"}
                    </h2>
                  </div>

                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-white/10">
                    <Ticket size={19} className="text-[#C7F36B]" />
                  </div>
                </div>
              </div>

              <div className="max-h-[330px] overflow-y-auto p-6">
                {selectedSeats.length === 0 ? (
                  <div className="py-8 text-center">
                    <Armchair size={26} className="mx-auto text-zinc-600" />

                    <p className="mt-4 text-sm text-zinc-400">
                      Select a seat from the map.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {selectedSeats.map((seat) => (
                      <SelectedSeat
                        key={seat._id}
                        seat={seat}
                        onRemove={() => removeSelectedSeat(seat._id)}
                      />
                    ))}
                  </div>
                )}
              </div>

              <div className="border-t border-white/10 p-6">
                <div className="flex items-end justify-between">
                  <div>
                    <p className="text-xs text-zinc-500">Total</p>

                    <p className="mt-1 text-2xl font-semibold tracking-[-0.04em]">
                      PKR {totalPrice.toLocaleString()}
                    </p>
                  </div>

                  <p className="text-xs text-zinc-500">
                    {selectedSeats.length}{" "}
                    {selectedSeats.length === 1 ? "ticket" : "tickets"}
                  </p>
                </div>

                <button
                  onClick={handleContinue}
                  disabled={selectedSeats.length === 0}
                  className="group mt-6 flex h-14 w-full items-center justify-center gap-2 rounded-full bg-[#C7F36B] text-sm font-semibold text-[#0C0D10] transition hover:scale-[1.01] disabled:cursor-not-allowed disabled:bg-white/10 disabled:text-zinc-600 disabled:hover:scale-100 hover:cursor-pointer"
                >
                  Continue
                  <ArrowRight
                    size={17}
                    className="transition group-hover:translate-x-1"
                  />
                </button>
              </div>
            </div>
          </aside>
        </div>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-black/[0.07] bg-[#F7F7F5]/95 px-4 py-3 backdrop-blur-xl lg:hidden">
        <div className="mx-auto flex max-w-2xl items-center gap-4">
          <div className="min-w-0 flex-1">
            <p className="text-xs text-zinc-500">
              {selectedSeats.length
                ? `${selectedSeats.length} selected`
                : "Select your seats"}
            </p>

            <p className="mt-0.5 truncate font-semibold">
              PKR {totalPrice.toLocaleString()}
            </p>
          </div>

          <button
            onClick={handleContinue}
            disabled={selectedSeats.length === 0}
            className="flex h-12 items-center gap-2 rounded-full bg-[#0C0D10] px-6 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:bg-zinc-300"
          >
            Continue
            <ArrowRight size={16} />
          </button>
        </div>
      </div>
    </main>
  );
};

const Seat = ({ seat, selected, onClick }) => {
  const unavailable =
    seat.status === "held" ||
    seat.status === "booked" ||
    seat.status === "blocked";

  const heldByMe = seat.status === "held-by-me";

  let styles =
    "bg-[#F0F0ED] text-zinc-600 hover:bg-[#EEECFF] hover:text-[#635BFF]";

  if (selected) {
    styles = "bg-[#635BFF] text-white shadow-[0_5px_14px_rgba(99,91,255,0.28)]";
  }

  if (heldByMe) {
    styles = "bg-[#635BFF] text-white ring-2 ring-[#635BFF]/20 ring-offset-2";
  }

  if (seat.status === "held") {
    styles = "cursor-not-allowed bg-amber-50 text-amber-300";
  }

  if (seat.status === "booked") {
    styles = "cursor-not-allowed bg-zinc-200 text-zinc-400";
  }

  if (seat.status === "blocked") {
    styles = "cursor-not-allowed bg-[#0C0D10] text-zinc-600";
  }

  return (
    <button
      onClick={onClick}
      disabled={unavailable}
      title={`${seat.sectionName} · Row ${seat.rowLabel} · Seat ${seat.seatNumber} · PKR ${seat.price.toLocaleString()}`}
      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-t-lg rounded-b-[5px] text-[10px] font-semibold transition duration-150 ${styles}`}
    >
      {seat.seatNumber}
    </button>
  );
};

const SelectedSeat = ({ seat, onRemove }) => {
  return (
    <div className="flex items-center gap-3 rounded-2xl bg-white/[0.07] p-3">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10">
        <Armchair size={17} className="text-[#C7F36B]" />
      </div>

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold">
          {seat.sectionName} · {seat.rowLabel}
          {seat.seatNumber}
        </p>

        <p className="mt-0.5 text-xs text-zinc-500">
          PKR {seat.price.toLocaleString()}
        </p>
      </div>

      <button
        onClick={onRemove}
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-zinc-500 transition hover:bg-white/10 hover:text-white"
      >
        <X size={14} />
      </button>
    </div>
  );
};

const SeatLegend = () => {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[11px] text-zinc-500">
      <LegendItem className="bg-[#F0F0ED]" label="Available" />

      <LegendItem className="bg-[#635BFF]" label="Selected" />

      <LegendItem className="bg-amber-50" label="Held" />

      <LegendItem className="bg-zinc-200" label="Booked" />

      <LegendItem className="bg-[#0C0D10]" label="Blocked" />
    </div>
  );
};

const LegendItem = ({ className, label }) => {
  return (
    <div className="flex items-center gap-1.5">
      <span className={`h-3 w-3 rounded-[4px] ${className}`} />

      <span>{label}</span>
    </div>
  );
};

const SeatSelectionSkeleton = () => {
  return (
    <main className="min-h-screen bg-[#F7F7F5] px-5 pb-20 pt-28 sm:px-8 lg:px-10">
      <div className="mx-auto max-w-[1500px] animate-pulse">
        <div className="h-4 w-28 rounded bg-black/10" />

        <div className="mt-6 h-12 w-80 max-w-full rounded-xl bg-black/10" />

        <div className="mt-3 h-4 w-52 rounded bg-black/[0.07]" />

        <div className="mt-10 grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
          <div className="h-[600px] rounded-[30px] bg-black/[0.06]" />

          <div className="hidden h-[450px] rounded-[28px] bg-black/10 lg:block" />
        </div>
      </div>
    </main>
  );
};

export default SeatSelection;
