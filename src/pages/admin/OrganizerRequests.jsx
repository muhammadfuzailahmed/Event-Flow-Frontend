import { useEffect, useMemo, useState } from "react";
import {
  ArrowUpRight,
  Building2,
  Check,
  Clock3,
  ExternalLink,
  Globe2,
  Link as LinkIcon,
  Phone,
  Search,
  User,
  X,
} from "lucide-react";
import toast from "react-hot-toast";
import { api } from "../../api/axios";

const OrganizerRequests = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  const [activeFilter, setActiveFilter] = useState("pending");
  const [search, setSearch] = useState("");

  const [selectedApplication, setSelectedApplication] =
    useState(null);

  const [reviewing, setReviewing] = useState(false);
  const [rejecting, setRejecting] = useState(false);
  const [rejectionReason, setRejectionReason] = useState("");

  const fetchApplications = async () => {
    try {
      setLoading(true);

      const response = await api.get(
        "/admin/get-all-applications"
      );

      setApplications(response.data.data || []);
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Unable to load organizer applications."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, []);

  const counts = useMemo(() => {
    return {
      all: applications.length,
      pending: applications.filter(
        (application) => application.status === "pending"
      ).length,
      approved: applications.filter(
        (application) => application.status === "approved"
      ).length,
      rejected: applications.filter(
        (application) => application.status === "rejected"
      ).length,
      suspended: applications.filter(
        (application) => application.status === "suspended"
      ).length,
    };
  }, [applications]);

  const filteredApplications = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return applications.filter((application) => {
      const matchesStatus =
        activeFilter === "all" ||
        application.status === activeFilter;

      const searchableText = [
        application.name,
        application.organizationName,
        application.phone,
        application.organizerType,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      const matchesSearch =
        !normalizedSearch ||
        searchableText.includes(normalizedSearch);

      return matchesStatus && matchesSearch;
    });
  }, [applications, activeFilter, search]);

  const handleApprove = async (application) => {
    try {
      setReviewing(true);

      const response = await api.patch(
        `/admin/review-application/${application._id}`,
        {
          status: "approved",
        }
      );

      const updatedApplication = response.data.data;

      setApplications((current) =>
        current.map((item) =>
          item._id === updatedApplication._id
            ? updatedApplication
            : item
        )
      );

      setSelectedApplication(updatedApplication);
      setRejecting(false);
      setRejectionReason("");

      toast.success("Organizer application approved.");
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Unable to approve application."
      );
    } finally {
      setReviewing(false);
    }
  };

  const handleReject = async (application) => {
    if (!rejectionReason.trim()) {
      toast.error("Enter a reason for rejection.");
      return;
    }

    try {
      setReviewing(true);

      const response = await api.patch(
        `/admin/review-application/${application._id}`,
        {
          status: "rejected",
          rejectionReason: rejectionReason.trim(),
        }
      );

      const updatedApplication = response.data.data;

      setApplications((current) =>
        current.map((item) =>
          item._id === updatedApplication._id
            ? updatedApplication
            : item
        )
      );

      setSelectedApplication(updatedApplication);
      setRejecting(false);
      setRejectionReason("");

      toast.success("Organizer application rejected.");
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Unable to reject application."
      );
    } finally {
      setReviewing(false);
    }
  };

  const openApplication = (application) => {
    setSelectedApplication(application);
    setRejecting(false);
    setRejectionReason("");
  };

  const closeApplication = () => {
    if (reviewing) return;

    setSelectedApplication(null);
    setRejecting(false);
    setRejectionReason("");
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
        <header className="flex flex-col gap-7 xl:flex-row xl:items-end xl:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#635BFF]">
              Organizer access
            </p>

            <h1 className="mt-3 text-4xl font-semibold tracking-[-0.055em] sm:text-5xl">
              Organizer requests.
            </h1>

            <p className="mt-4 max-w-2xl text-sm leading-6 text-black/45">
              Review applications from customers requesting access to
              EventFlow organizer tools.
            </p>
          </div>

          <div className="relative w-full xl:w-[320px]">
            <Search
              size={17}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-black/30"
            />

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search applications"
              className="w-full rounded-full border border-black/[0.08] bg-white py-3.5 pl-11 pr-4 text-sm outline-none transition placeholder:text-black/30 focus:border-[#635BFF]"
            />
          </div>
        </header>

        <div className="mt-10 flex gap-2 overflow-x-auto pb-2">
          <FilterButton
            label="Pending"
            count={counts.pending}
            active={activeFilter === "pending"}
            onClick={() => setActiveFilter("pending")}
          />

          <FilterButton
            label="All"
            count={counts.all}
            active={activeFilter === "all"}
            onClick={() => setActiveFilter("all")}
          />

          <FilterButton
            label="Approved"
            count={counts.approved}
            active={activeFilter === "approved"}
            onClick={() => setActiveFilter("approved")}
          />

          <FilterButton
            label="Rejected"
            count={counts.rejected}
            active={activeFilter === "rejected"}
            onClick={() => setActiveFilter("rejected")}
          />

          {counts.suspended > 0 && (
            <FilterButton
              label="Suspended"
              count={counts.suspended}
              active={activeFilter === "suspended"}
              onClick={() => setActiveFilter("suspended")}
            />
          )}
        </div>

        <section className="mt-8">
          {loading ? (
            <LoadingState />
          ) : filteredApplications.length === 0 ? (
            <EmptyState
              activeFilter={activeFilter}
              hasSearch={Boolean(search.trim())}
            />
          ) : (
            <div>
              <div className="hidden grid-cols-[minmax(220px,1.4fr)_minmax(170px,1fr)_140px_130px_70px] gap-6 border-b border-black/[0.08] px-3 pb-4 text-[10px] font-bold uppercase tracking-[0.15em] text-black/30 lg:grid">
                <span>Applicant</span>
                <span>Organizer</span>
                <span>Submitted</span>
                <span>Status</span>
                <span />
              </div>

              <div>
                {filteredApplications.map((application) => (
                  <ApplicationRow
                    key={application._id}
                    application={application}
                    onClick={() => openApplication(application)}
                    formatDate={formatDate}
                  />
                ))}
              </div>
            </div>
          )}
        </section>
      </div>

      {selectedApplication && (
        <ApplicationDrawer
          application={selectedApplication}
          reviewing={reviewing}
          rejecting={rejecting}
          rejectionReason={rejectionReason}
          setRejecting={setRejecting}
          setRejectionReason={setRejectionReason}
          onApprove={handleApprove}
          onReject={handleReject}
          onClose={closeApplication}
          formatDate={formatDate}
        />
      )}
    </div>
  );
};

const FilterButton = ({
  label,
  count,
  active,
  onClick,
}) => {
  return (
    <button
      onClick={onClick}
      className={`flex shrink-0 cursor-pointer items-center gap-2 rounded-full px-4 py-2.5 text-xs font-semibold transition ${
        active
          ? "bg-[#0C0D10] text-white"
          : "bg-white text-black/45 hover:text-black"
      }`}
    >
      {label}

      <span
        className={`flex min-w-5 items-center justify-center rounded-full px-1.5 py-0.5 text-[10px] ${
          active
            ? "bg-white/15 text-white"
            : "bg-black/[0.05] text-black/40"
        }`}
      >
        {count}
      </span>
    </button>
  );
};

const ApplicationRow = ({
  application,
  onClick,
  formatDate,
}) => {
  return (
    <button
      onClick={onClick}
      className="group grid w-full cursor-pointer gap-5 border-b border-black/[0.07] px-3 py-6 text-left transition hover:bg-white/60 lg:grid-cols-[minmax(220px,1.4fr)_minmax(170px,1fr)_140px_130px_70px] lg:items-center lg:gap-6"
    >
      <div className="min-w-0">
        <p className="truncate text-sm font-semibold">
          {application.name}
        </p>

        <p className="mt-1 truncate text-xs text-black/35">
          {application.phone || "No phone provided"}
        </p>
      </div>

      <div className="min-w-0">
        <div className="flex items-center gap-2">
          {application.organizerType === "organization" ? (
            <Building2
              size={14}
              className="shrink-0 text-black/30"
            />
          ) : (
            <User
              size={14}
              className="shrink-0 text-black/30"
            />
          )}

          <p className="truncate text-sm text-black/60">
            {application.organizerType === "organization"
              ? application.organizationName || "Organization"
              : "Individual"}
          </p>
        </div>
      </div>

      <p className="text-xs text-black/40">
        {formatDate(application.createdAt)}
      </p>

      <StatusBadge status={application.status} />

      <div className="flex justify-end">
        <div className="flex h-9 w-9 items-center justify-center rounded-full text-black/30 transition group-hover:bg-[#0C0D10] group-hover:text-white">
          <ArrowUpRight size={16} />
        </div>
      </div>
    </button>
  );
};

const ApplicationDrawer = ({
  application,
  reviewing,
  rejecting,
  rejectionReason,
  setRejecting,
  setRejectionReason,
  onApprove,
  onReject,
  onClose,
  formatDate,
}) => {
  const pending = application.status === "pending";

  return (
    <div className="fixed inset-0 z-[100]">
      <button
        onClick={onClose}
        className="absolute inset-0 bg-black/25"
        aria-label="Close application"
      />

      <aside className="absolute bottom-0 right-0 top-0 w-full overflow-y-auto bg-[#F7F7F5] shadow-2xl sm:max-w-[620px]">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-black/[0.07] bg-[#F7F7F5]/95 px-6 py-5 backdrop-blur sm:px-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-black/30">
              Application
            </p>

            <p className="mt-1 text-sm font-semibold">
              #{application._id?.slice(-8).toUpperCase()}
            </p>
          </div>

          <button
            onClick={onClose}
            disabled={reviewing}
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full transition hover:bg-black/[0.06] disabled:cursor-not-allowed"
          >
            <X size={19} />
          </button>
        </div>

        <div className="px-6 pb-36 pt-8 sm:px-8">
          <div className="flex items-start justify-between gap-5">
            <div>
              <StatusBadge status={application.status} />

              <h2 className="mt-5 text-3xl font-semibold tracking-[-0.045em]">
                {application.name}
              </h2>

              <p className="mt-2 text-sm text-black/40">
                Submitted {formatDate(application.createdAt)}
              </p>
            </div>

            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#EEECFF] text-[#635BFF]">
              {application.organizerType === "organization" ? (
                <Building2 size={22} />
              ) : (
                <User size={22} />
              )}
            </div>
          </div>

          <Section title="Applicant">
            <Detail
              icon={User}
              label="Name"
              value={application.name}
            />

            <Detail
              icon={Phone}
              label="Phone"
              value={application.phone || "Not provided"}
            />
          </Section>

          <Section title="Organizer">
            <Detail
              icon={
                application.organizerType === "organization"
                  ? Building2
                  : User
              }
              label="Type"
              value={
                application.organizerType === "organization"
                  ? "Organization"
                  : "Individual"
              }
            />

            {application.organizerType === "organization" && (
              <Detail
                icon={Building2}
                label="Organization"
                value={
                  application.organizationName ||
                  "Not provided"
                }
              />
            )}
          </Section>

          {(application.website || application.socialLink) && (
            <Section title="Online presence">
              {application.website && (
                <ExternalDetail
                  icon={Globe2}
                  label="Website"
                  value={application.website}
                />
              )}

              {application.socialLink && (
                <ExternalDetail
                  icon={LinkIcon}
                  label="Social media"
                  value={application.socialLink}
                />
              )}
            </Section>
          )}

          <Section title="About">
            <p className="whitespace-pre-wrap text-sm leading-7 text-black/60">
              {application.description ||
                "No description provided."}
            </p>
          </Section>

          {application.status === "rejected" &&
            application.rejectionReason && (
              <Section title="Rejection reason">
                <div className="rounded-2xl bg-red-50 px-5 py-4">
                  <p className="text-sm leading-6 text-red-700">
                    {application.rejectionReason}
                  </p>
                </div>
              </Section>
            )}

          {application.reviewedAt && (
            <Section title="Review">
              <div className="flex items-center gap-3 text-sm text-black/50">
                <Clock3 size={16} />
                Reviewed {formatDate(application.reviewedAt)}
              </div>
            </Section>
          )}

          {pending && rejecting && (
            <section className="mt-10 border-t border-black/[0.08] pt-8">
              <p className="text-sm font-semibold">
                Reject application
              </p>

              <p className="mt-2 text-xs leading-5 text-black/40">
                Give the applicant a clear reason for the
                decision. This will be included in their
                notification.
              </p>

              <textarea
                value={rejectionReason}
                onChange={(e) =>
                  setRejectionReason(e.target.value)
                }
                rows={5}
                placeholder="Reason for rejection..."
                className="mt-5 w-full resize-none rounded-2xl border border-black/[0.1] bg-white px-4 py-4 text-sm leading-6 outline-none transition placeholder:text-black/25 focus:border-red-400"
              />

              <div className="mt-4 flex gap-3">
                <button
                  onClick={() => {
                    setRejecting(false);
                    setRejectionReason("");
                  }}
                  disabled={reviewing}
                  className="cursor-pointer rounded-full px-5 py-3 text-sm font-semibold text-black/45 transition hover:bg-black/[0.05]"
                >
                  Cancel
                </button>

                <button
                  onClick={() => onReject(application)}
                  disabled={
                    reviewing || !rejectionReason.trim()
                  }
                  className="cursor-pointer rounded-full bg-red-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {reviewing
                    ? "Rejecting..."
                    : "Confirm rejection"}
                </button>
              </div>
            </section>
          )}
        </div>

        {pending && !rejecting && (
          <div className="fixed bottom-0 right-0 z-20 flex w-full gap-3 border-t border-black/[0.08] bg-[#F7F7F5]/95 px-6 py-5 backdrop-blur sm:max-w-[620px] sm:px-8">
            <button
              onClick={() => setRejecting(true)}
              disabled={reviewing}
              className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-full border border-black/[0.12] px-5 py-3.5 text-sm font-semibold transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-40"
            >
              <X size={16} />
              Reject
            </button>

            <button
              onClick={() => onApprove(application)}
              disabled={reviewing}
              className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-full bg-[#0C0D10] px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-black/80 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Check size={16} />

              {reviewing ? "Approving..." : "Approve"}
            </button>
          </div>
        )}
      </aside>
    </div>
  );
};

const Section = ({ title, children }) => {
  return (
    <section className="mt-10 border-t border-black/[0.08] pt-7">
      <p className="mb-5 text-[10px] font-bold uppercase tracking-[0.17em] text-black/30">
        {title}
      </p>

      <div className="space-y-5">{children}</div>
    </section>
  );
};

const Detail = ({ icon: Icon, label, value }) => {
  return (
    <div className="flex items-start gap-4">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-black/[0.04] text-black/35">
        <Icon size={15} />
      </div>

      <div className="min-w-0">
        <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-black/30">
          {label}
        </p>

        <p className="mt-1 break-words text-sm font-medium text-black/65">
          {value}
        </p>
      </div>
    </div>
  );
};

const ExternalDetail = ({
  icon: Icon,
  label,
  value,
}) => {
  const href = value?.startsWith("http")
    ? value
    : `https://${value}`;

  return (
    <div className="flex items-start gap-4">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-black/[0.04] text-black/35">
        <Icon size={15} />
      </div>

      <div className="min-w-0">
        <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-black/30">
          {label}
        </p>

        <a
          href={href}
          target="_blank"
          rel="noreferrer"
          className="mt-1 flex items-center gap-1.5 break-all text-sm font-medium text-[#635BFF] hover:underline"
        >
          {value}
          <ExternalLink size={12} className="shrink-0" />
        </a>
      </div>
    </div>
  );
};

const StatusBadge = ({ status }) => {
  const styles = {
    pending: "bg-[#EEECFF] text-[#5148E5]",
    approved: "bg-[#C7F36B]/40 text-[#405600]",
    rejected: "bg-red-50 text-red-600",
    suspended: "bg-amber-50 text-amber-700",
  };

  const labels = {
    pending: "Pending",
    approved: "Approved",
    rejected: "Rejected",
    suspended: "Suspended",
  };

  return (
    <span
      className={`w-fit rounded-full px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.1em] ${
        styles[status] || "bg-black/[0.05] text-black/45"
      }`}
    >
      {labels[status] || status}
    </span>
  );
};

const LoadingState = () => {
  return (
    <div className="flex min-h-[350px] items-center justify-center">
      <div className="flex items-center gap-3 text-sm font-medium text-black/40">
        <div className="h-2 w-2 animate-pulse rounded-full bg-[#635BFF]" />
        Loading applications
      </div>
    </div>
  );
};

const EmptyState = ({ activeFilter, hasSearch }) => {
  return (
    <div className="flex min-h-[380px] flex-col items-center justify-center border-t border-black/[0.08] text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#EEECFF]">
        <User size={21} className="text-[#635BFF]" />
      </div>

      <h2 className="mt-5 text-xl font-semibold tracking-[-0.03em]">
        {hasSearch
          ? "No matching applications."
          : `No ${activeFilter === "all" ? "" : activeFilter} applications.`}
      </h2>

      <p className="mt-2 max-w-sm text-sm leading-6 text-black/40">
        {hasSearch
          ? "Try another name, organization, or phone number."
          : activeFilter === "pending"
            ? "New organizer applications will appear here when customers submit them."
            : "There are no applications in this category yet."}
      </p>
    </div>
  );
};

export default OrganizerRequests;