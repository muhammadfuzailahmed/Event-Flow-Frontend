import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Armchair,
  Ban,
  Check,
  Loader2,
  Lock,
  RefreshCw,
  TicketCheck,
  X,
} from "lucide-react";
import toast from "react-hot-toast";
import {api} from "../../api/axios.js";
import { socket } from "../../socket/socket.js";

const SeatManagement = () => {
  const { eventId } = useParams();
  const navigate = useNavigate();

  const [seats, setSeats] = useState([]);
  const [selectedSeatIds, setSelectedSeatIds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  const [showBlockModal, setShowBlockModal] = useState(false);
  const [blockedReason, setBlockedReason] = useState("");

  const fetchSeats = async (showLoader = true) => {
  try {
    if (showLoader) {
      setLoading(true);
    }

    const response = await api.get(
      `/eventSeats/get-seats/${eventId}/seats`
    );

    setSeats(response.data.data);

    setSelectedSeatIds((current) =>
      current.filter((id) => {
        const updatedSeat = response.data.data.find(
          (seat) => seat._id === id
        );

        return (
          updatedSeat &&
          (updatedSeat.status === "available" ||
            updatedSeat.status === "blocked")
        );
      })
    );
  } catch (error) {
    toast.error(
      error.response?.data?.message ||
        "Failed to fetch event seats"
    );
  } finally {
    if (showLoader) {
      setLoading(false);
    }
  }
};

  useEffect(() => {
    fetchSeats();
  }, [eventId]);

  useEffect(() => {
  socket.connect();

  socket.emit("join-event", eventId);

  const handleSeatHeld = () => {
    fetchSeats(false);
  };

  const handleSeatReleased = () => {
    fetchSeats(false);
  };

  const handleSeatBooked = () => {
    fetchSeats(false);
  };

  socket.on("seat-held", handleSeatHeld);
  socket.on("seat-released", handleSeatReleased);
  socket.on("seat-booked", handleSeatBooked);

  return () => {
    socket.emit("leave-event", eventId);

    socket.off("seat-held", handleSeatHeld);
    socket.off("seat-released", handleSeatReleased);
    socket.off("seat-booked", handleSeatBooked);
  };
}, [eventId]);

  const groupedSeats = useMemo(() => {
    return seats.reduce((sections, seat) => {
      if (!sections[seat.sectionName]) {
        sections[seat.sectionName] = {};
      }

      if (!sections[seat.sectionName][seat.rowLabel]) {
        sections[seat.sectionName][seat.rowLabel] = [];
      }

      sections[seat.sectionName][seat.rowLabel].push(seat);

      return sections;
    }, {});
  }, [seats]);

  const selectedSeats = useMemo(
    () =>
      seats.filter((seat) =>
        selectedSeatIds.includes(seat._id)
      ),
    [seats, selectedSeatIds]
  );

  const selectionType = useMemo(() => {
    if (!selectedSeats.length) return null;

    if (selectedSeats.every((seat) => seat.status === "available")) {
      return "available";
    }

    if (selectedSeats.every((seat) => seat.status === "blocked")) {
      return "blocked";
    }

    return null;
  }, [selectedSeats]);

  const stats = useMemo(() => {
    return seats.reduce(
      (result, seat) => {
        result.total += 1;

        if (seat.status === "available") result.available += 1;
        if (seat.status === "blocked") result.blocked += 1;
        if (seat.status === "booked") result.booked += 1;

        if (
          seat.status === "held" ||
          seat.status === "held-by-me"
        ) {
          result.held += 1;
        }

        return result;
      },
      {
        total: 0,
        available: 0,
        blocked: 0,
        booked: 0,
        held: 0,
      }
    );
  }, [seats]);

  const handleSeatClick = (seat) => {
    if (
      seat.status === "booked" ||
      seat.status === "held" ||
      seat.status === "held-by-me"
    ) {
      return;
    }

    const alreadySelected = selectedSeatIds.includes(seat._id);

    if (alreadySelected) {
      setSelectedSeatIds((current) =>
        current.filter((id) => id !== seat._id)
      );
      return;
    }

    if (
      selectionType &&
      selectionType !== seat.status
    ) {
      toast.error(
        "Available and blocked seats cannot be selected together"
      );
      return;
    }

    setSelectedSeatIds((current) => [
      ...current,
      seat._id,
    ]);
  };

  const handleBlockSeats = async () => {
    if (!selectedSeatIds.length) return;

    if (!blockedReason.trim()) {
      toast.error("Enter a reason for blocking these seats");
      return;
    }

    try {
      setActionLoading(true);

      await api.patch(
        `/eventSeats/block-seats/${eventId}/seats`,
        {
          seatIds: selectedSeatIds,
          blockedReason: blockedReason.trim(),
        }
      );

      toast.success(
        `${selectedSeatIds.length} seat${
          selectedSeatIds.length > 1 ? "s" : ""
        } blocked`
      );

      setShowBlockModal(false);
      setBlockedReason("");
      setSelectedSeatIds([]);

      await fetchSeats();
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Failed to block seats"
      );
    } finally {
      setActionLoading(false);
    }
  };

  const handleUnblockSeats = async () => {
    if (!selectedSeatIds.length) return;

    try {
      setActionLoading(true);

      await api.patch(
        `/eventSeats/unblock-seats/${eventId}/seats`,
        {
          seatIds: selectedSeatIds,
        }
      );

      toast.success(
        `${selectedSeatIds.length} seat${
          selectedSeatIds.length > 1 ? "s" : ""
        } unblocked`
      );

      setSelectedSeatIds([]);

      await fetchSeats();
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Failed to unblock seats"
      );
    } finally {
      setActionLoading(false);
    }
  };

  const getSeatClasses = (seat) => {
    const selected = selectedSeatIds.includes(seat._id);

    if (selected) {
      return "border-[#635BFF] bg-[#635BFF] text-white ring-4 ring-[#635BFF]/10";
    }

    switch (seat.status) {
      case "available":
        return "border-black/10 bg-white text-[#0C0D10] hover:border-[#635BFF] hover:bg-[#EEECFF]";

      case "blocked":
        return "border-red-200 bg-red-50 text-red-600 hover:border-red-400";

      case "booked":
        return "cursor-not-allowed border-black/5 bg-[#0C0D10] text-white opacity-80";

      case "held":
      case "held-by-me":
        return "cursor-not-allowed border-amber-200 bg-amber-50 text-amber-700";

      default:
        return "border-black/10 bg-white";
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center">
        <div className="flex items-center gap-3 text-sm font-medium text-black/50">
          <Loader2 className="h-5 w-5 animate-spin" />
          Loading seat map...
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F7F7F5]">
      <div className="mx-auto max-w-[1500px] px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
        <div className="mb-8 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <button
              onClick={() => navigate("/organizer/events")}
              className="mb-5 flex cursor-pointer items-center gap-2 text-sm font-medium text-black/50 transition hover:text-black"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to events
            </button>

            <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-[#635BFF]">
              Seat Management
            </p>

            <h1 className="text-3xl font-semibold tracking-[-0.04em] text-[#0C0D10] sm:text-4xl">
              Manage event seats
            </h1>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-black/50">
              Block seats that should not be available for booking or
              restore previously blocked seats.
            </p>
          </div>

          <button
            onClick={fetchSeats}
            className="flex w-fit cursor-pointer items-center gap-2 rounded-full border border-black/10 bg-white px-4 py-2.5 text-sm font-semibold text-[#0C0D10] transition hover:border-black/20"
          >
            <RefreshCw className="h-4 w-4" />
            Refresh
          </button>
        </div>

        <div className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
          <StatCard
            label="Total seats"
            value={stats.total}
            icon={Armchair}
          />
          <StatCard
            label="Available"
            value={stats.available}
            icon={Check}
          />
          <StatCard
            label="Booked"
            value={stats.booked}
            icon={TicketCheck}
          />
          <StatCard
            label="Blocked"
            value={stats.blocked}
            icon={Ban}
          />
          <StatCard
            label="Held"
            value={stats.held}
            icon={Lock}
          />
        </div>

        <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_300px]">
          <div className="min-w-0 rounded-[28px] border border-black/[0.06] bg-white p-4 sm:p-6 lg:p-8">
            <div className="mb-8 flex flex-wrap gap-x-5 gap-y-3">
              <Legend label="Available" type="available" />
              <Legend label="Selected" type="selected" />
              <Legend label="Booked" type="booked" />
              <Legend label="Blocked" type="blocked" />
              <Legend label="Customer hold" type="held" />
            </div>

            {Object.keys(groupedSeats).length === 0 ? (
              <div className="flex min-h-[350px] flex-col items-center justify-center text-center">
                <Armchair className="mb-4 h-8 w-8 text-black/20" />
                <h2 className="font-semibold text-[#0C0D10]">
                  No seats found
                </h2>
                <p className="mt-1 text-sm text-black/40">
                  No generated seats were found for this event.
                </p>
              </div>
            ) : (
              <div className="space-y-12">
                {Object.entries(groupedSeats).map(
                  ([sectionName, rows]) => (
                    <div key={sectionName}>
                      <div className="mb-6 flex items-center gap-4">
                        <h2 className="text-lg font-semibold text-[#0C0D10]">
                          {sectionName}
                        </h2>

                        <div className="h-px flex-1 bg-black/[0.07]" />
                      </div>

                      <div className="space-y-5">
                        {Object.entries(rows).map(
                          ([rowLabel, rowSeats]) => (
                            <div
                              key={`${sectionName}-${rowLabel}`}
                              className="flex items-start gap-3 sm:gap-5"
                            >
                              <div className="flex h-10 w-8 shrink-0 items-center justify-center text-xs font-bold text-black/35">
                                {rowLabel}
                              </div>

                              <div className="flex min-w-0 flex-wrap gap-2">
                                {rowSeats.map((seat) => (
                                  <button
                                    key={seat._id}
                                    type="button"
                                    disabled={
                                      seat.status === "booked" ||
                                      seat.status === "held" ||
                                      seat.status === "held-by-me"
                                    }
                                    onClick={() =>
                                      handleSeatClick(seat)
                                    }
                                    title={
                                      seat.status === "blocked"
                                        ? seat.blockedReason ||
                                          "Blocked"
                                        : `${sectionName} • Row ${rowLabel} • Seat ${seat.seatNumber}`
                                    }
                                    className={`flex h-10 min-w-10 cursor-pointer items-center justify-center rounded-xl border px-2 text-xs font-bold transition ${getSeatClasses(
                                      seat
                                    )}`}
                                  >
                                    {seat.seatNumber}
                                  </button>
                                ))}
                              </div>
                            </div>
                          )
                        )}
                      </div>
                    </div>
                  )
                )}
              </div>
            )}
          </div>

          <aside className="xl:sticky xl:top-[96px] xl:self-start">
            <div className="rounded-[28px] bg-[#0C0D10] p-5 text-white sm:p-6">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-white/40">
                Selection
              </p>

              <div className="mt-3 flex items-end justify-between">
                <div>
                  <p className="text-4xl font-semibold tracking-[-0.05em]">
                    {selectedSeatIds.length}
                  </p>
                  <p className="mt-1 text-sm text-white/50">
                    selected seats
                  </p>
                </div>

                {selectedSeatIds.length > 0 && (
                  <button
                    onClick={() => setSelectedSeatIds([])}
                    className="cursor-pointer text-xs font-semibold text-white/50 transition hover:text-white"
                  >
                    Clear
                  </button>
                )}
              </div>

              {selectedSeats.length > 0 && (
                <div className="mt-5 max-h-48 space-y-2 overflow-y-auto border-t border-white/10 pt-5">
                  {selectedSeats.map((seat) => (
                    <div
                      key={seat._id}
                      className="flex items-center justify-between gap-3 text-xs"
                    >
                      <span className="truncate text-white/55">
                        {seat.sectionName} · Row{" "}
                        {seat.rowLabel}
                      </span>

                      <span className="font-semibold">
                        {seat.seatNumber}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              <div className="mt-6">
                {selectionType === "available" && (
                  <button
                    onClick={() => setShowBlockModal(true)}
                    disabled={actionLoading}
                    className="w-full cursor-pointer rounded-full bg-white px-4 py-3 text-sm font-semibold text-[#0C0D10] transition hover:bg-white/90 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Block selected seats
                  </button>
                )}

                {selectionType === "blocked" && (
                  <button
                    onClick={handleUnblockSeats}
                    disabled={actionLoading}
                    className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-white px-4 py-3 text-sm font-semibold text-[#0C0D10] transition hover:bg-white/90 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {actionLoading && (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    )}
                    {actionLoading
                      ? "Unblocking..."
                      : "Unblock selected seats"}
                  </button>
                )}

                {!selectionType && (
                  <div className="rounded-2xl bg-white/[0.06] p-4 text-xs leading-5 text-white/45">
                    Select available seats to block them, or
                    select blocked seats to restore them.
                  </div>
                )}
              </div>
            </div>
          </aside>
        </div>
      </div>

      {showBlockModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-[28px] bg-white p-6 shadow-2xl sm:p-7">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-red-500">
                  Block seats
                </p>

                <h2 className="mt-2 text-2xl font-semibold tracking-[-0.03em] text-[#0C0D10]">
                  Block {selectedSeatIds.length}{" "}
                  {selectedSeatIds.length === 1
                    ? "seat"
                    : "seats"}?
                </h2>
              </div>

              <button
                onClick={() => {
                  if (!actionLoading) {
                    setShowBlockModal(false);
                    setBlockedReason("");
                  }
                }}
                className="cursor-pointer rounded-full p-2 text-black/40 transition hover:bg-black/5 hover:text-black"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <p className="mt-3 text-sm leading-6 text-black/50">
              Customers will no longer be able to reserve these
              seats until you unblock them.
            </p>

            <div className="mt-6">
              <label className="mb-2 block text-sm font-semibold text-[#0C0D10]">
                Reason
              </label>

              <textarea
                value={blockedReason}
                onChange={(e) =>
                  setBlockedReason(e.target.value)
                }
                placeholder="e.g. Reserved for production equipment"
                rows={4}
                className="w-full resize-none rounded-2xl border border-black/10 bg-[#F7F7F5] px-4 py-3 text-sm text-[#0C0D10] outline-none transition placeholder:text-black/30 focus:border-[#635BFF]"
              />
            </div>

            <div className="mt-6 flex gap-3">
              <button
                onClick={() => {
                  setShowBlockModal(false);
                  setBlockedReason("");
                }}
                disabled={actionLoading}
                className="flex-1 cursor-pointer rounded-full border border-black/10 px-4 py-3 text-sm font-semibold text-[#0C0D10] transition hover:bg-black/[0.03]"
              >
                Keep seats
              </button>

              <button
                onClick={handleBlockSeats}
                disabled={
                  actionLoading || !blockedReason.trim()
                }
                className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-full bg-[#0C0D10] px-4 py-3 text-sm font-semibold text-white transition hover:bg-black/80 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {actionLoading && (
                  <Loader2 className="h-4 w-4 animate-spin" />
                )}
                {actionLoading ? "Blocking..." : "Block seats"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const StatCard = ({ label, value, icon: Icon }) => {
  return (
    <div className="rounded-2xl border border-black/[0.06] bg-white p-4">
      <div className="mb-4 flex h-8 w-8 items-center justify-center rounded-xl bg-[#F7F7F5]">
        <Icon className="h-4 w-4 text-black/45" />
      </div>

      <p className="text-2xl font-semibold tracking-[-0.04em] text-[#0C0D10]">
        {value}
      </p>

      <p className="mt-1 text-xs font-medium text-black/40">
        {label}
      </p>
    </div>
  );
};

const Legend = ({ label, type }) => {
  const styles = {
    available: "border-black/10 bg-white",
    selected: "border-[#635BFF] bg-[#635BFF]",
    booked: "border-[#0C0D10] bg-[#0C0D10]",
    blocked: "border-red-200 bg-red-50",
    held: "border-amber-200 bg-amber-50",
  };

  return (
    <div className="flex items-center gap-2 text-xs font-medium text-black/45">
      <span
        className={`h-3.5 w-3.5 rounded-[5px] border ${styles[type]}`}
      />
      {label}
    </div>
  );
};

export default SeatManagement;