import { useEffect, useMemo, useState } from "react";
import {
  CheckCircle2,
  Clock3,
  FolderPlus,
  Loader2,
  Plus,
  Search,
  X,
  XCircle,
} from "lucide-react";
import toast from "react-hot-toast";
import {api} from "../../api/axios.js";

const CategoryRequests = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [showRequestModal, setShowRequestModal] = useState(false);

  const [form, setForm] = useState({
    name: "",
    description: "",
  });

  const fetchRequests = async () => {
    try {
      setLoading(true);

      const response = await api.get(
        "/categories/my-category-requests"
      );

      setRequests(response.data.data || []);
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Failed to fetch category requests"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const filteredRequests = useMemo(() => {
    return requests.filter((request) => {
      const matchesSearch =
        request.name
          ?.toLowerCase()
          .includes(search.toLowerCase()) ||
        request.description
          ?.toLowerCase()
          .includes(search.toLowerCase());

      const matchesStatus =
        statusFilter === "all" ||
        request.status?.toLowerCase() === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [requests, search, statusFilter]);

  const stats = useMemo(() => {
    return requests.reduce(
      (result, request) => {
        result.total += 1;

        const status = request.status?.toLowerCase();

        if (status === "pending") result.pending += 1;
        if (status === "active") result.approved += 1;
        if (status === "rejected") result.rejected += 1;

        return result;
      },
      {
        total: 0,
        pending: 0,
        approved: 0,
        rejected: 0,
      }
    );
  }, [requests]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const closeModal = () => {
    if (submitting) return;

    setShowRequestModal(false);

    setForm({
      name: "",
      description: "",
    });
  };

  const handleSubmit = async () => {
    if (!form.name.trim()) {
      toast.error("Category name is required");
      return;
    }

    if (!form.description.trim()) {
      toast.error("Category description is required");
      return;
    }

    try {
      setSubmitting(true);

      await api.post("/categories/request-category", {
        name: form.name.trim(),
        description: form.description.trim(),
      });

      toast.success("Category request submitted successfully");

      closeModal();

      await fetchRequests();
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Failed to submit category request"
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center">
        <div className="flex items-center gap-3 text-sm font-medium text-black/50">
          <Loader2 className="h-5 w-5 animate-spin" />
          Loading category requests...
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F7F7F5]">
      <div className="mx-auto max-w-[1500px] px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
        <div className="mb-8 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-[#635BFF]">
              Categories
            </p>

            <h1 className="text-3xl font-semibold tracking-[-0.04em] text-[#0C0D10] sm:text-4xl">
              Category requests
            </h1>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-black/50">
              Request a new event category and track its approval
              status.
            </p>
          </div>

          <button
            onClick={() => setShowRequestModal(true)}
            className="flex w-fit cursor-pointer items-center gap-2 rounded-full bg-[#0C0D10] px-5 py-3 text-sm font-semibold text-white transition hover:bg-black/80"
          >
            <Plus className="h-4 w-4" />
            Request category
          </button>
        </div>

        <div className="mb-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
          <StatCard
            label="Total requests"
            value={stats.total}
            icon={FolderPlus}
          />

          <StatCard
            label="Pending"
            value={stats.pending}
            icon={Clock3}
          />

          <StatCard
            label="Approved"
            value={stats.approved}
            icon={CheckCircle2}
          />

          <StatCard
            label="Rejected"
            value={stats.rejected}
            icon={XCircle}
          />
        </div>

        <div className="mb-5 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="relative w-full md:max-w-sm">
            <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-black/30" />

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search requests..."
              className="w-full rounded-full border border-black/[0.07] bg-white py-3 pl-11 pr-4 text-sm text-[#0C0D10] outline-none transition placeholder:text-black/30 focus:border-[#635BFF]"
            />
          </div>

          <div className="flex gap-2 overflow-x-auto">
            {["all", "pending", "active", "rejected"].map(
              (status) => (
                <button
                  key={status}
                  onClick={() => setStatusFilter(status)}
                  className={`cursor-pointer whitespace-nowrap rounded-full px-4 py-2.5 text-xs font-semibold capitalize transition ${
                    statusFilter === status
                      ? "bg-[#0C0D10] text-white"
                      : "border border-black/[0.07] bg-white text-black/50 hover:text-black"
                  }`}
                >
                  {status === "active" ? "Approved" : status}
                </button>
              )
            )}
          </div>
        </div>

        {filteredRequests.length === 0 ? (
          <div className="flex min-h-[360px] flex-col items-center justify-center rounded-[28px] border border-black/[0.06] bg-white px-6 text-center">
            <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EEECFF]">
              <FolderPlus className="h-6 w-6 text-[#635BFF]" />
            </div>

            <h2 className="text-lg font-semibold text-[#0C0D10]">
              {requests.length === 0
                ? "No category requests yet"
                : "No matching requests"}
            </h2>

            <p className="mt-2 max-w-sm text-sm leading-6 text-black/45">
              {requests.length === 0
                ? "If the category you need does not exist, submit a request for admin review."
                : "Try changing your search or status filter."}
            </p>

            {requests.length === 0 && (
              <button
                onClick={() => setShowRequestModal(true)}
                className="mt-6 cursor-pointer rounded-full bg-[#0C0D10] px-5 py-3 text-sm font-semibold text-white"
              >
                Request a category
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-hidden rounded-[28px] border border-black/[0.06] bg-white">
            <div className="hidden grid-cols-[1.2fr_2fr_0.8fr_0.8fr] gap-5 border-b border-black/[0.06] px-6 py-4 text-xs font-semibold uppercase tracking-[0.12em] text-black/30 md:grid">
              <span>Category</span>
              <span>Description</span>
              <span>Status</span>
              <span>Requested</span>
            </div>

            <div className="divide-y divide-black/[0.06]">
              {filteredRequests.map((request) => (
                <RequestRow
                  key={request._id}
                  request={request}
                />
              ))}
            </div>
          </div>
        )}
      </div>

      {showRequestModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-[28px] bg-white p-6 shadow-2xl sm:p-8">
            <div className="flex items-start justify-between gap-5">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#635BFF]">
                  New request
                </p>

                <h2 className="mt-2 text-2xl font-semibold tracking-[-0.03em] text-[#0C0D10]">
                  Request a category
                </h2>
              </div>

              <button
                onClick={closeModal}
                disabled={submitting}
                className="cursor-pointer rounded-full p-2 text-black/40 transition hover:bg-black/5 hover:text-black"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <p className="mt-3 text-sm leading-6 text-black/50">
              Submit a category that is not currently available.
              An administrator will review your request.
            </p>

            <div className="mt-7 space-y-5">
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#0C0D10]">
                  Category name
                </label>

                <input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="e.g. Esports"
                  maxLength={80}
                  className="w-full rounded-2xl border border-black/10 bg-[#F7F7F5] px-4 py-3 text-sm text-[#0C0D10] outline-none transition placeholder:text-black/30 focus:border-[#635BFF]"
                />
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between">
                  <label className="text-sm font-semibold text-[#0C0D10]">
                    Description
                  </label>

                  <span className="text-xs text-black/30">
                    {form.description.length}/500
                  </span>
                </div>

                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  placeholder="Explain what types of events belong in this category."
                  rows={5}
                  maxLength={500}
                  className="w-full resize-none rounded-2xl border border-black/10 bg-[#F7F7F5] px-4 py-3 text-sm leading-6 text-[#0C0D10] outline-none transition placeholder:text-black/30 focus:border-[#635BFF]"
                />
              </div>
            </div>

            <div className="mt-7 flex gap-3">
              <button
                onClick={closeModal}
                disabled={submitting}
                className="flex-1 cursor-pointer rounded-full border border-black/10 px-4 py-3 text-sm font-semibold text-[#0C0D10] transition hover:bg-black/[0.03] disabled:cursor-not-allowed disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                onClick={handleSubmit}
                disabled={
                  submitting ||
                  !form.name.trim() ||
                  !form.description.trim()
                }
                className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-full bg-[#0C0D10] px-4 py-3 text-sm font-semibold text-white transition hover:bg-black/80 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {submitting && (
                  <Loader2 className="h-4 w-4 animate-spin" />
                )}

                {submitting
                  ? "Submitting..."
                  : "Submit request"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const RequestRow = ({ request }) => {
  const status = request.status?.toLowerCase();

  const requestedDate = request.createdAt
    ? new Date(request.createdAt).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : "—";

  return (
    <div className="grid gap-4 px-5 py-5 md:grid-cols-[1.2fr_2fr_0.8fr_0.8fr] md:items-center md:gap-5 md:px-6">
      <div>
        <p className="font-semibold text-[#0C0D10]">
          {request.name}
        </p>

        {request.slug && (
          <p className="mt-1 text-xs text-black/35">
            {request.slug}
          </p>
        )}
      </div>

      <p className="line-clamp-2 text-sm leading-6 text-black/50">
        {request.description || "No description provided."}
      </p>

      <div>
        <StatusBadge status={status} />
      </div>

      <p className="text-sm text-black/40">
        {requestedDate}
      </p>

      {status === "rejected" && request.rejectionReason && (
        <div className="rounded-xl bg-red-50 p-3 text-xs leading-5 text-red-700 md:col-span-4">
          <span className="font-semibold">Reason: </span>
          {request.rejectionReason}
        </div>
      )}
    </div>
  );
};

const StatusBadge = ({ status }) => {
  const config = {
    pending: {
      label: "Pending",
      icon: Clock3,
      className: "bg-amber-50 text-amber-700",
    },
    active: {
      label: "Approved",
      icon: CheckCircle2,
      className: "bg-emerald-50 text-emerald-700",
    },
    rejected: {
      label: "Rejected",
      icon: XCircle,
      className: "bg-red-50 text-red-700",
    },
  };

  const current = config[status] || {
    label: status || "Unknown",
    icon: Clock3,
    className: "bg-black/5 text-black/50",
  };

  const Icon = current.icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${current.className}`}
    >
      <Icon className="h-3.5 w-3.5" />
      {current.label}
    </span>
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

export default CategoryRequests;