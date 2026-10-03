import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  Building2,
  Check,
  CheckCircle2,
  ChevronRight,
  Clock3,
  MapPin,
  Search,
  ShieldAlert,
  Users,
  X,
  XCircle,
} from "lucide-react";
import toast from "react-hot-toast";
import {api} from "../../api/axios.js";

const AdminVenues = () => {
  const [activeTab, setActiveTab] = useState("pending");

  const [pendingVenues, setPendingVenues] = useState([]);
  const [approvedVenues, setApprovedVenues] = useState([]);

  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const [selectedVenue, setSelectedVenue] = useState(null);
  const [reviewOpen, setReviewOpen] = useState(false);

  const [rejecting, setRejecting] = useState(false);
  const [rejectionReason, setRejectionReason] = useState("");

  const [processing, setProcessing] = useState(false);

  const fetchVenues = async () => {
    try {
      setLoading(true);
      const allPendindReviews = await api.get("/admin/get-all-pending-venues")
      const allApprovedReviews = await api.get("/admin/get-approved-venues")

        setPendingVenues(allPendindReviews.data.data)
        setApprovedVenues(allApprovedReviews.data.data)

    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Failed to fetch venues"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVenues();
  }, []);

  const currentVenues =
    activeTab === "pending"
      ? pendingVenues
      : approvedVenues;

  const filteredVenues = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return currentVenues;

    return currentVenues.filter((venue) => {
      return (
        venue.name?.toLowerCase().includes(query) ||
        venue.city?.toLowerCase().includes(query) ||
        venue.address?.toLowerCase().includes(query) ||
        venue.organizerId?.name
          ?.toLowerCase()
          .includes(query) ||
        venue.organizerId?.email
          ?.toLowerCase()
          .includes(query)
      );
    });
  }, [currentVenues, search]);

  const openVenue = (venue) => {
    setSelectedVenue(venue);
    setRejecting(false);
    setRejectionReason("");
    setReviewOpen(true);
  };

  const closeVenue = () => {
    if (processing) return;

    setReviewOpen(false);
    setSelectedVenue(null);
    setRejecting(false);
    setRejectionReason("");
  };

  const handleApprove = async () => {
    if (!selectedVenue) return;

    try {
      setProcessing(true);

      await api.patch(`/admin/review-venue-request/${selectedVenue._id}`,{
        status: "approved"
      })
      toast.success("Venue approved");
      await fetchVenues();
      closeVenue();
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Failed to approve venue"
      );
    } finally {
      setProcessing(false);
    }
  };

  const handleReject = async () => {
    if (!selectedVenue) return;

    if (!rejectionReason.trim()) {
      toast.error("Rejection reason is required");
      return;
    }

    try {
      setProcessing(true);

      await api.patch(`/admin/review-venue-request/${selectedVenue._id}`,{
        status: "rejected",
        rejectionReason
      })
      toast.success("Venue rejected");
      await fetchVenues();
      closeVenue();
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Failed to reject venue"
      );
    } finally {
      setProcessing(false);
    }
  };

  const handleSuspend = async () => {
    if (!selectedVenue) return;

    try {
      setProcessing(true);   
        await api.patch(`/admin/suspend-venue/${selectedVenue._id}`)
      toast.success("Venue suspended");
      await fetchVenues();
      closeVenue();
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Failed to suspend venue"
      );
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-[1500px] px-5 py-8 lg:px-8 lg:py-12">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#635BFF]">
          Administration
        </p>

        <h1 className="mt-3 text-4xl font-bold tracking-[-0.05em] sm:text-5xl">
          Venues
        </h1>

        <p className="mt-3 max-w-xl text-sm leading-6 text-black/45">
          Review organizer venue submissions and manage
          approved venues.
        </p>
      </div>

      <div className="mt-10 flex w-fit rounded-full border border-black/[0.07] bg-white p-1">
        <button
          onClick={() => {
            setActiveTab("pending");
            setSearch("");
          }}
          className={`flex cursor-pointer items-center gap-2 rounded-full px-4 py-2.5 text-xs font-semibold transition ${
            activeTab === "pending"
              ? "bg-[#0C0D10] text-white"
              : "text-black/45 hover:text-black"
          }`}
        >
          <Clock3 size={14} />
          Pending requests
          <span
            className={`rounded-full px-2 py-0.5 text-[10px] ${
              activeTab === "pending"
                ? "bg-white/15"
                : "bg-black/[0.05]"
            }`}
          >
            {pendingVenues.length}
          </span>
        </button>

        <button
          onClick={() => {
            setActiveTab("approved");
            setSearch("");
          }}
          className={`flex cursor-pointer items-center gap-2 rounded-full px-4 py-2.5 text-xs font-semibold transition ${
            activeTab === "approved"
              ? "bg-[#0C0D10] text-white"
              : "text-black/45 hover:text-black"
          }`}
        >
          <CheckCircle2 size={14} />
          Approved
          <span
            className={`rounded-full px-2 py-0.5 text-[10px] ${
              activeTab === "approved"
                ? "bg-white/15"
                : "bg-black/[0.05]"
            }`}
          >
            {approvedVenues.length}
          </span>
        </button>
      </div>

      <div className="mt-7 flex items-center rounded-2xl border border-black/[0.07] bg-white px-4">
        <Search
          size={18}
          className="shrink-0 text-black/25"
        />

        <input
          value={search}
          onChange={(event) =>
            setSearch(event.target.value)
          }
          placeholder="Search by venue, city or organizer"
          className="w-full bg-transparent px-3 py-4 text-sm outline-none placeholder:text-black/25"
        />

        {search && (
          <button
            onClick={() => setSearch("")}
            className="cursor-pointer text-black/30 hover:text-black"
          >
            <X size={17} />
          </button>
        )}
      </div>

      <div className="mt-6">
        {loading ? (
          <div className="flex min-h-[320px] items-center justify-center">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-black/10 border-t-black" />
          </div>
        ) : filteredVenues.length === 0 ? (
          <div className="flex min-h-[350px] flex-col items-center justify-center rounded-[28px] border border-dashed border-black/10 px-6 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-black/[0.04]">
              <Building2
                size={22}
                className="text-black/30"
              />
            </div>

            <h2 className="mt-5 text-xl font-bold tracking-[-0.03em]">
              {search
                ? "No venues found"
                : activeTab === "pending"
                  ? "No pending requests"
                  : "No approved venues"}
            </h2>

            <p className="mt-2 max-w-sm text-sm leading-6 text-black/40">
              {search
                ? "Try a different search."
                : activeTab === "pending"
                  ? "New organizer venue submissions will appear here."
                  : "Approved venues will appear here."}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredVenues.map((venue) => (
              <VenueRow
                key={venue._id}
                venue={venue}
                pending={activeTab === "pending"}
                onOpen={() => openVenue(venue)}
              />
            ))}
          </div>
        )}
      </div>

      {reviewOpen && selectedVenue && (
        <div className="fixed inset-0 z-[80]">
          <button
            onClick={closeVenue}
            className="absolute inset-0 cursor-default bg-black/30"
            aria-label="Close venue details"
          />

          <aside className="absolute bottom-0 right-0 top-0 flex w-full flex-col bg-[#F7F7F5] shadow-2xl sm:max-w-[620px]">
            <div className="flex h-[72px] shrink-0 items-center justify-between border-b border-black/[0.07] px-5 sm:px-7">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#635BFF]">
                  {activeTab === "pending"
                    ? "Venue review"
                    : "Venue details"}
                </p>

                <h2 className="mt-1 text-lg font-bold tracking-[-0.03em]">
                  {selectedVenue.name}
                </h2>
              </div>

              <button
                onClick={closeVenue}
                className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-black/[0.05] transition hover:bg-black/10"
              >
                <X size={18} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-7 sm:px-7">
              <div className="rounded-[24px] bg-[#0C0D10] p-6 text-white">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs font-medium text-white/40">
                      Venue
                    </p>

                    <h3 className="mt-2 text-2xl font-bold tracking-[-0.04em]">
                      {selectedVenue.name}
                    </h3>
                  </div>

                  <Building2
                    size={25}
                    className="text-white/25"
                  />
                </div>

                <div className="mt-6 flex items-start gap-2 text-sm text-white/55">
                  <MapPin
                    size={16}
                    className="mt-0.5 shrink-0"
                  />

                  <span>
                    {selectedVenue.address},{" "}
                    {selectedVenue.city}
                  </span>
                </div>
              </div>

              <section className="mt-7">
                <SectionTitle>
                  Venue information
                </SectionTitle>

                <div className="mt-4 grid grid-cols-2 gap-3">
                  <InfoBox
                    label="Capacity"
                    value={`${selectedVenue.totalCapacity || 0} seats`}
                  />

                  <InfoBox
                    label="Sections"
                    value={
                      selectedVenue.seatLayout?.sections
                        ?.length || 0
                    }
                  />
                </div>

                {selectedVenue.description && (
                  <div className="mt-3 rounded-2xl border border-black/[0.07] bg-white p-4">
                    <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-black/30">
                      Description
                    </p>

                    <p className="mt-2 text-sm leading-6 text-black/60">
                      {selectedVenue.description}
                    </p>
                  </div>
                )}
              </section>

              <section className="mt-8">
                <SectionTitle>
                  Organizer
                </SectionTitle>

                <div className="mt-4 rounded-2xl border border-black/[0.07] bg-white p-4">
                  <p className="text-sm font-semibold">
                    {selectedVenue.organizerId?.name ||
                      "Organizer"}
                  </p>

                  <p className="mt-1 text-xs text-black/40">
                    {selectedVenue.organizerId?.email ||
                      "Email unavailable"}
                  </p>
                </div>
              </section>

              <section className="mt-8">
                <div className="flex items-center justify-between">
                  <SectionTitle>
                    Seat layout
                  </SectionTitle>

                  <span className="text-xs font-semibold text-black/35">
                    {selectedVenue.totalCapacity || 0} total
                  </span>
                </div>

                <div className="mt-4 space-y-3">
                  {selectedVenue.seatLayout?.sections?.map(
                    (section, sectionIndex) => (
                      <div
                        key={`${section.name}-${sectionIndex}`}
                        className="rounded-2xl border border-black/[0.07] bg-white p-4"
                      >
                        <div className="flex items-center justify-between">
                          <p className="font-semibold">
                            {section.name}
                          </p>

                          <span className="text-xs text-black/35">
                            {section.rows?.reduce(
                              (total, row) =>
                                total +
                                (row.seats?.length || 0),
                              0
                            )}{" "}
                            seats
                          </span>
                        </div>

                        <div className="mt-4 space-y-2">
                          {section.rows?.map(
                            (row, rowIndex) => (
                              <div
                                key={`${row.label}-${rowIndex}`}
                                className="flex items-center justify-between rounded-xl bg-black/[0.03] px-3 py-2.5"
                              >
                                <span className="text-xs font-semibold">
                                  Row {row.label}
                                </span>

                                <span className="text-xs text-black/40">
                                  {row.seats?.length || 0}{" "}
                                  seats
                                </span>
                              </div>
                            )
                          )}
                        </div>
                      </div>
                    )
                  )}
                </div>
              </section>

              {activeTab === "pending" && rejecting && (
                <section className="mt-8">
                  <div className="rounded-[20px] border border-red-100 bg-red-50 p-4">
                    <div className="flex items-start gap-3">
                      <AlertTriangle
                        size={18}
                        className="mt-0.5 shrink-0 text-red-600"
                      />

                      <div className="flex-1">
                        <p className="text-sm font-semibold text-red-700">
                          Reject venue
                        </p>

                        <p className="mt-1 text-xs leading-5 text-red-600/70">
                          Explain why this venue cannot be
                          approved. The organizer will see
                          this reason.
                        </p>
                      </div>
                    </div>

                    <textarea
                      value={rejectionReason}
                      onChange={(event) =>
                        setRejectionReason(
                          event.target.value
                        )
                      }
                      rows={4}
                      placeholder="Enter rejection reason..."
                      className="mt-4 w-full resize-none rounded-xl border border-red-100 bg-white px-4 py-3 text-sm outline-none placeholder:text-black/25 focus:border-red-300"
                    />
                  </div>
                </section>
              )}
            </div>

            <div className="shrink-0 border-t border-black/[0.07] bg-white px-5 py-4 sm:px-7">
              {activeTab === "pending" ? (
                rejecting ? (
                  <div className="flex gap-2">
                    <button
                      onClick={() => {
                        setRejecting(false);
                        setRejectionReason("");
                      }}
                      disabled={processing}
                      className="flex-1 cursor-pointer rounded-full px-5 py-3 text-sm font-semibold text-black/50 transition hover:bg-black/[0.05]"
                    >
                      Back
                    </button>

                    <button
                      onClick={handleReject}
                      disabled={processing}
                      className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-full bg-red-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <XCircle size={16} />
                      {processing
                        ? "Rejecting..."
                        : "Confirm rejection"}
                    </button>
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <button
                      onClick={() =>
                        setRejecting(true)
                      }
                      disabled={processing}
                      className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-full border border-red-100 px-5 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50"
                    >
                      <XCircle size={16} />
                      Reject
                    </button>

                    <button
                      onClick={handleApprove}
                      disabled={processing}
                      className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-full bg-[#0C0D10] px-5 py-3 text-sm font-semibold text-white transition hover:bg-black/80 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <Check size={16} />
                      {processing
                        ? "Approving..."
                        : "Approve venue"}
                    </button>
                  </div>
                )
              ) : (
                <button
                  onClick={handleSuspend}
                  disabled={processing}
                  className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-red-50 px-5 py-3.5 text-sm font-semibold text-red-600 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <ShieldAlert size={16} />
                  {processing
                    ? "Suspending..."
                    : "Suspend venue"}
                </button>
              )}
            </div>
          </aside>
        </div>
      )}
    </div>
  );
};

const VenueRow = ({
  venue,
  pending,
  onOpen,
}) => {
  return (
    <button
      onClick={onOpen}
      className="group w-full cursor-pointer rounded-[24px] border border-black/[0.07] bg-white p-5 text-left transition hover:border-black/[0.16] sm:p-6"
    >
      <div className="flex items-center justify-between gap-5">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="truncate text-lg font-bold tracking-[-0.03em] sm:text-xl">
              {venue.name}
            </h2>

            <span
              className={`rounded-full px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.1em] ${
                pending
                  ? "bg-amber-50 text-amber-700"
                  : "bg-emerald-50 text-emerald-700"
              }`}
            >
              {pending ? "Pending" : "Approved"}
            </span>
          </div>

          <div className="mt-3 flex items-center gap-2 text-sm text-black/40">
            <MapPin size={14} />

            <span className="truncate">
              {venue.city}
              {venue.address
                ? ` · ${venue.address}`
                : ""}
            </span>
          </div>

          <div className="mt-4 flex flex-wrap gap-4 text-xs font-medium text-black/40">
            <div className="flex items-center gap-1.5">
              <Users size={14} />
              {venue.totalCapacity || 0} seats
            </div>

            <div className="flex items-center gap-1.5">
              <Building2 size={14} />
              {venue.seatLayout?.sections?.length ||
                0}{" "}
              sections
            </div>

            {venue.organizerId?.name && (
              <span>
                Organizer:{" "}
                <strong className="font-semibold text-black/60">
                  {venue.organizerId.name}
                </strong>
              </span>
            )}
          </div>
        </div>

        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-black/[0.04] transition group-hover:bg-[#0C0D10] group-hover:text-white">
          <ChevronRight size={17} />
        </div>
      </div>
    </button>
  );
};

const SectionTitle = ({ children }) => (
  <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-black/35">
    {children}
  </p>
);

const InfoBox = ({ label, value }) => (
  <div className="rounded-2xl border border-black/[0.07] bg-white p-4">
    <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-black/30">
      {label}
    </p>

    <p className="mt-2 text-lg font-bold tracking-[-0.03em]">
      {value}
    </p>
  </div>
);

export default AdminVenues;