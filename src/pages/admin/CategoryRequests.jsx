import { useEffect, useMemo, useState } from "react";
import {
  Check,
  Clock3,
  FolderPlus,
  Search,
  X,
  XCircle,
} from "lucide-react";
import toast from "react-hot-toast";
import { api } from "../../api/axios";

const CategoryRequests = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const [selectedRequest, setSelectedRequest] =
    useState(null);

  const [reviewing, setReviewing] = useState(null);
  const [showReject, setShowReject] = useState(false);
  const [rejectionReason, setRejectionReason] =
    useState("");

  const fetchRequests = async () => {
    try {
      setLoading(true);

      const response = await api.get(
        "/admin/get-all-category-requests"
      );

      setRequests(response.data.data || []);
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Unable to fetch category requests."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const filteredRequests = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return requests;

    return requests.filter((request) => {
      return (
        request.name?.toLowerCase().includes(query) ||
        request.description
          ?.toLowerCase()
          .includes(query) ||
        request.slug?.toLowerCase().includes(query)
      );
    });
  }, [requests, search]);

  const handleApprove = async (request) => {
    try {
      setReviewing(request._id);

      await api.patch(
        `/admin/review-category-request/${request._id}`,
        {
          status: "active",
        }
      );

      setRequests((current) =>
        current.filter((item) => item._id !== request._id)
      );

      setSelectedRequest(null);

      toast.success(`${request.name} approved.`);
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Unable to approve category request."
      );
    } finally {
      setReviewing(null);
    }
  };

  const handleReject = async () => {
    if (!selectedRequest) return;

    if (!rejectionReason.trim()) {
      toast.error("Rejection reason is required.");
      return;
    }

    try {
      setReviewing(selectedRequest._id);

      await api.patch(
        `/admin/review-category-request/${selectedRequest._id}`,
        {
          status: "rejected",
          rejectionReason: rejectionReason.trim(),
        }
      );

      setRequests((current) =>
        current.filter(
          (item) => item._id !== selectedRequest._id
        )
      );

      toast.success(
        `${selectedRequest.name} rejected.`
      );

      setRejectionReason("");
      setShowReject(false);
      setSelectedRequest(null);
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Unable to reject category request."
      );
    } finally {
      setReviewing(null);
    }
  };

  const formatDate = (date) => {
    if (!date) return "—";

    return new Intl.DateTimeFormat("en-PK", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(new Date(date));
  };

  return (
    <div className="min-h-[calc(100vh-72px)]">
      <div className="mx-auto max-w-[1500px] px-5 py-10 sm:px-8 lg:px-10 lg:py-12">
        <header>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#635BFF]">
            Review queue
          </p>

          <h1 className="mt-3 text-4xl font-semibold tracking-[-0.055em] sm:text-5xl">
            Category requests.
          </h1>

          <p className="mt-4 max-w-xl text-sm leading-6 text-black/45">
            Review new event categories requested by
            organizers.
          </p>
        </header>

        <section className="mt-12 flex flex-col gap-5 rounded-3xl bg-[#EEECFF] px-6 py-6 sm:flex-row sm:items-center sm:justify-between sm:px-7">
          <div className="flex items-center gap-4">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#635BFF] text-white">
              <Clock3 size={18} />
            </div>

            <div>
              <p className="text-2xl font-semibold tracking-[-0.04em]">
                {requests.length}
              </p>

              <p className="text-xs text-black/40">
                Pending category{" "}
                {requests.length === 1
                  ? "request"
                  : "requests"}
              </p>
            </div>
          </div>

          <p className="max-w-sm text-xs leading-5 text-black/40">
            Approved categories become available for event
            creation.
          </p>
        </section>

        <section className="mt-10">
          <div className="flex items-center justify-between gap-5 border-b border-black/[0.08] pb-5">
            <p className="text-sm font-semibold">
              Pending requests
            </p>

            <div className="relative w-full max-w-[280px]">
              <Search
                size={15}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-black/30"
              />

              <input
                value={search}
                onChange={(e) =>
                  setSearch(e.target.value)
                }
                placeholder="Search requests"
                className="h-11 w-full rounded-full border border-black/[0.08] bg-white pl-10 pr-4 text-sm outline-none transition placeholder:text-black/25 focus:border-[#635BFF]/40"
              />
            </div>
          </div>

          {loading ? (
            <div className="flex min-h-[320px] items-center justify-center text-sm text-black/35">
              Loading category requests...
            </div>
          ) : filteredRequests.length === 0 ? (
            <EmptyState searching={Boolean(search)} />
          ) : (
            <div>
              <div className="hidden grid-cols-[1.1fr_1.7fr_130px_100px] gap-6 border-b border-black/[0.06] px-3 py-4 text-[10px] font-bold uppercase tracking-[0.12em] text-black/30 md:grid">
                <span>Category</span>
                <span>Description</span>
                <span>Requested</span>
                <span />
              </div>

              {filteredRequests.map((request) => (
                <button
                  key={request._id}
                  onClick={() =>
                    setSelectedRequest(request)
                  }
                  className="group grid w-full cursor-pointer gap-4 border-b border-black/[0.07] px-3 py-6 text-left transition hover:bg-black/[0.015] md:grid-cols-[1.1fr_1.7fr_130px_100px] md:items-center md:gap-6"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#EEECFF] text-[#635BFF]">
                      <FolderPlus size={15} />
                    </div>

                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold">
                        {request.name}
                      </p>

                      <p className="mt-1 truncate text-xs text-black/30">
                        {request.slug}
                      </p>
                    </div>
                  </div>

                  <p className="line-clamp-2 text-sm leading-6 text-black/45">
                    {request.description ||
                      "No description provided."}
                  </p>

                  <p className="text-xs text-black/35">
                    {formatDate(request.createdAt)}
                  </p>

                  <div className="md:text-right">
                    <span className="text-xs font-semibold text-[#635BFF] transition group-hover:opacity-60">
                      Review
                    </span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </section>
      </div>

      {selectedRequest && (
        <RequestDrawer
          request={selectedRequest}
          reviewing={
            reviewing === selectedRequest._id
          }
          showReject={showReject}
          rejectionReason={rejectionReason}
          setRejectionReason={setRejectionReason}
          formatDate={formatDate}
          onApprove={() =>
            handleApprove(selectedRequest)
          }
          onReject={() => setShowReject(true)}
          onConfirmReject={handleReject}
          onCancelReject={() => {
            setShowReject(false);
            setRejectionReason("");
          }}
          onClose={() => {
            if (reviewing) return;

            setSelectedRequest(null);
            setShowReject(false);
            setRejectionReason("");
          }}
        />
      )}
    </div>
  );
};

const RequestDrawer = ({
  request,
  reviewing,
  showReject,
  rejectionReason,
  setRejectionReason,
  formatDate,
  onApprove,
  onReject,
  onConfirmReject,
  onCancelReject,
  onClose,
}) => {
  return (
    <div className="fixed inset-0 z-[100]">
      <button
        onClick={onClose}
        className="absolute inset-0 cursor-default bg-black/25"
        aria-label="Close"
      />

      <aside className="absolute right-0 top-0 h-full w-full max-w-[540px] overflow-y-auto bg-[#F7F7F5] shadow-2xl">
        <div className="flex items-center justify-between border-b border-black/[0.07] px-6 py-5 sm:px-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.15em] text-[#635BFF]">
              Category request
            </p>

            <h2 className="mt-1 text-xl font-semibold tracking-[-0.03em]">
              Review request
            </h2>
          </div>

          <button
            onClick={onClose}
            disabled={reviewing}
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full transition hover:bg-black/[0.05] disabled:cursor-not-allowed"
          >
            <X size={18} />
          </button>
        </div>

        <div className="px-6 py-8 sm:px-8">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#EEECFF] text-[#635BFF]">
            <FolderPlus size={19} />
          </div>

          <h3 className="mt-5 text-2xl font-semibold tracking-[-0.04em]">
            {request.name}
          </h3>

          <p className="mt-2 text-xs text-black/35">
            {request.slug}
          </p>

          <div className="mt-8 space-y-6">
            <Detail
              label="Status"
              value="Pending review"
            />

            <Detail
              label="Requested"
              value={formatDate(request.createdAt)}
            />

            <Detail
              label="Description"
              value={
                request.description ||
                "No description provided."
              }
            />
          </div>

          {!showReject ? (
            <div className="mt-10 grid grid-cols-2 gap-3 border-t border-black/[0.07] pt-6">
              <button
                onClick={onReject}
                disabled={reviewing}
                className="flex h-12 cursor-pointer items-center justify-center gap-2 rounded-full border border-black/[0.09] text-sm font-semibold transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <XCircle size={16} />
                Reject
              </button>

              <button
                onClick={onApprove}
                disabled={reviewing}
                className="flex h-12 cursor-pointer items-center justify-center gap-2 rounded-full bg-[#635BFF] text-sm font-semibold text-white transition hover:opacity-85 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Check size={16} />

                {reviewing
                  ? "Approving..."
                  : "Approve"}
              </button>
            </div>
          ) : (
            <div className="mt-10 border-t border-black/[0.07] pt-6">
              <p className="text-sm font-semibold">
                Reject category request
              </p>

              <p className="mt-2 text-xs leading-5 text-black/40">
                Explain why this category cannot be
                approved. The organizer will receive this
                reason.
              </p>

              <textarea
                value={rejectionReason}
                onChange={(e) =>
                  setRejectionReason(e.target.value)
                }
                placeholder="Reason for rejection..."
                rows={5}
                className="mt-5 w-full resize-none rounded-2xl border border-black/[0.09] bg-white px-4 py-3 text-sm leading-6 outline-none transition placeholder:text-black/25 focus:border-red-300"
              />

              <div className="mt-4 grid grid-cols-2 gap-3">
                <button
                  onClick={onCancelReject}
                  disabled={reviewing}
                  className="h-11 cursor-pointer rounded-full border border-black/[0.09] text-sm font-semibold transition hover:bg-black/[0.03] disabled:cursor-not-allowed"
                >
                  Cancel
                </button>

                <button
                  onClick={onConfirmReject}
                  disabled={
                    reviewing ||
                    !rejectionReason.trim()
                  }
                  className="h-11 cursor-pointer rounded-full bg-red-600 text-sm font-semibold text-white transition hover:opacity-85 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {reviewing
                    ? "Rejecting..."
                    : "Confirm rejection"}
                </button>
              </div>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
};

const Detail = ({ label, value }) => {
  return (
    <div>
      <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-black/30">
        {label}
      </p>

      <p className="mt-2 text-sm leading-6 text-black/65">
        {value}
      </p>
    </div>
  );
};

const EmptyState = ({ searching }) => {
  return (
    <div className="flex min-h-[320px] flex-col items-center justify-center text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-black/[0.04] text-black/25">
        <FolderPlus size={19} />
      </div>

      <p className="mt-4 text-sm font-semibold">
        {searching
          ? "No matching requests"
          : "No pending category requests"}
      </p>

      <p className="mt-1 text-xs text-black/35">
        {searching
          ? "Try a different search."
          : "New organizer requests will appear here."}
      </p>
    </div>
  );
};

export default CategoryRequests;