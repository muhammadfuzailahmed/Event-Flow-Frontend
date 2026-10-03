import { useEffect, useState } from "react";
import {
  ArrowRight,
  Building2,
  Check,
  Clock3,
  Globe2,
  Link,
  Phone,
  User,
  Users,
} from "lucide-react";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import { api } from "../../api/axios";
import { useAuth } from "../../context/AuthContext";

const BecomeOrganizer = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    organizationName: "",
    description: "",
    organizerType: "individual",
    website: "",
    socialLink: "",
  });

  const [application, setApplication] = useState(null);
  const [checkingApplication, setCheckingApplication] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setFormData((current) => ({
      ...current,
      name: user?.name || "",
    }));
  }, [user]);

  useEffect(() => {
    fetchApplication();
  }, []);

  const fetchApplication = async () => {
    try {
      setCheckingApplication(true);

      const response = await api.get(
        "/organizer/fetch-organizer-application"
      );

      setApplication(response.data.data || null);
    } catch (error) {
      if (error.response?.status !== 404) {
        toast.error(
          error.response?.data?.message ||
            "Unable to check organizer application."
        );
      }
    } finally {
      setCheckingApplication(false);
    }
  };

  const updateField = (field, value) => {
    setFormData((current) => ({
      ...current,
      [field]: value,
    }));
  };

  const handleOrganizerType = (type) => {
    setFormData((current) => ({
      ...current,
      organizerType: type,
      organizationName:
        type === "individual" ? "" : current.organizationName,
    }));
  };

  const handleSubmit = async () => {
    if (!formData.name.trim()) {
      toast.error("Enter your name.");
      return;
    }

    if (!formData.phone.trim()) {
      toast.error("Enter your phone number.");
      return;
    }

    if (
      formData.organizerType === "organization" &&
      !formData.organizationName.trim()
    ) {
      toast.error("Enter your organization name.");
      return;
    }

    if (!formData.description.trim()) {
      toast.error("Tell us about your event work.");
      return;
    }

    try {
      setSubmitting(true);

      const response = await api.post(
        "/organizer/organizer-application",
        {
          name: formData.name.trim(),
          phone: formData.phone.trim(),
          organizationName:
            formData.organizerType === "organization"
              ? formData.organizationName.trim()
              : "",
          description: formData.description.trim(),
          organizerType: formData.organizerType,
          website: formData.website.trim(),
          socialLink: formData.socialLink.trim(),
        }
      );

      setApplication(response.data.data);

      toast.success("Organizer application submitted.");
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Unable to submit organizer application."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (checkingApplication) {
    return (
      <main className="min-h-screen bg-[#F7F7F5] text-[#0C0D10]">
        <div className="mx-auto flex min-h-[75vh] max-w-6xl items-center justify-center px-5">
          <div className="flex items-center gap-3 text-sm font-medium text-black/45">
            <div className="h-2 w-2 animate-pulse rounded-full bg-[#635BFF]" />
            Checking application
          </div>
        </div>
      </main>
    );
  }

  if (application) {
    return (
      <ApplicationStatus
        application={application}
        navigate={navigate}
      />
    );
  }

  return (
    <main className="min-h-screen bg-[#F7F7F5] text-[#0C0D10]">
      <div className="mx-auto max-w-6xl px-5 pb-28 pt-12 sm:px-8 sm:pt-16">
        <section className="max-w-3xl">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#635BFF]">
            Organizer program
          </p>

          <h1 className="mt-4 text-5xl font-semibold tracking-[-0.06em] sm:text-6xl lg:text-7xl">
            Host events on EventFlow.
          </h1>

          <p className="mt-6 max-w-2xl text-base leading-7 text-black/50">
            Tell us about yourself and the events you plan to organize.
            Your application will be reviewed before organizer access is
            enabled on your account.
          </p>
        </section>

        <section className="mt-16 max-w-3xl">
          <FormSection
            number="01"
            title="Organizer type"
            description="Tell us how you organize events."
          >
            <div className="grid gap-3 sm:grid-cols-2">
              <TypeButton
                active={formData.organizerType === "individual"}
                icon={User}
                title="Individual"
                description="I organize events independently."
                onClick={() => handleOrganizerType("individual")}
              />

              <TypeButton
                active={formData.organizerType === "organization"}
                icon={Building2}
                title="Organization"
                description="I represent a company or organization."
                onClick={() => handleOrganizerType("organization")}
              />
            </div>
          </FormSection>

          <FormSection
            number="02"
            title="Your details"
            description="Basic information about the person applying."
          >
            <div className="grid gap-8 sm:grid-cols-2">
              <Field
                label="Full name"
                icon={User}
                value={formData.name}
                onChange={(value) => updateField("name", value)}
                placeholder="Your full name"
              />

              <Field
                label="Phone"
                icon={Phone}
                value={formData.phone}
                onChange={(value) => updateField("phone", value)}
                placeholder="+92 300 0000000"
              />
            </div>

            {formData.organizerType === "organization" && (
              <div className="mt-8">
                <Field
                  label="Organization name"
                  icon={Building2}
                  value={formData.organizationName}
                  onChange={(value) =>
                    updateField("organizationName", value)
                  }
                  placeholder="Organization or company name"
                />
              </div>
            )}
          </FormSection>

          <FormSection
            number="03"
            title="Online presence"
            description="Optional links that can help us understand your work."
          >
            <div className="grid gap-8 sm:grid-cols-2">
              <Field
                label="Website"
                icon={Globe2}
                value={formData.website}
                onChange={(value) => updateField("website", value)}
                placeholder="https://example.com"
              />

              <Field
                label="Social media"
                icon={Link}
                value={formData.socialLink}
                onChange={(value) => updateField("socialLink", value)}
                placeholder="Profile or page URL"
              />
            </div>
          </FormSection>

          <FormSection
            number="04"
            title="About your events"
            description="Give the EventFlow team some context about what you plan to organize."
          >
            <label
              htmlFor="organizer-description"
              className="text-xs font-bold uppercase tracking-[0.14em] text-black/40"
            >
              Description
            </label>

            <textarea
              id="organizer-description"
              value={formData.description}
              onChange={(e) =>
                updateField("description", e.target.value)
              }
              rows={6}
              placeholder="Tell us about your event experience, the types of events you plan to host, and your audience..."
              className="mt-3 w-full resize-none rounded-2xl border border-black/[0.1] bg-white px-5 py-4 text-sm leading-6 outline-none transition placeholder:text-black/25 focus:border-[#635BFF]"
            />

            <p className="mt-2 text-xs text-black/30">
              Provide enough information for the admin team to review
              your application.
            </p>
          </FormSection>

          <div className="mt-12 flex flex-col gap-5 border-t border-black/[0.08] pt-8 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <Clock3
                size={17}
                className="mt-0.5 shrink-0 text-black/30"
              />

              <p className="max-w-md text-xs leading-5 text-black/40">
                Submitting this form sends your application for review.
                Organizer access is not granted automatically.
              </p>
            </div>

            <button
              onClick={handleSubmit}
              disabled={submitting}
              className="flex shrink-0 cursor-pointer items-center justify-center gap-3 rounded-full bg-[#635BFF] px-7 py-4 text-sm font-semibold text-white transition hover:bg-[#554DE8] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting ? "Submitting..." : "Submit application"}

              {!submitting && <ArrowRight size={17} />}
            </button>
          </div>
        </section>
      </div>
    </main>
  );
};

const FormSection = ({
  number,
  title,
  description,
  children,
}) => {
  return (
    <div className="border-t border-black/[0.08] py-10 sm:py-12">
      <div className="grid gap-7 sm:grid-cols-[150px_1fr]">
        <div>
          <p className="text-xs font-bold tracking-[0.15em] text-[#635BFF]">
            {number}
          </p>

          <h2 className="mt-2 font-semibold tracking-[-0.02em]">
            {title}
          </h2>

          <p className="mt-2 text-xs leading-5 text-black/40">
            {description}
          </p>
        </div>

        <div>{children}</div>
      </div>
    </div>
  );
};

const TypeButton = ({
  active,
  icon: Icon,
  title,
  description,
  onClick,
}) => {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`cursor-pointer rounded-2xl border p-5 text-left transition ${
        active
          ? "border-[#635BFF] bg-[#EEECFF]"
          : "border-black/[0.08] bg-white hover:border-black/20"
      }`}
    >
      <div className="flex items-start justify-between gap-4">
        <div
          className={`flex h-10 w-10 items-center justify-center rounded-full ${
            active
              ? "bg-[#635BFF] text-white"
              : "bg-black/[0.05] text-black/45"
          }`}
        >
          <Icon size={18} />
        </div>

        <div
          className={`flex h-5 w-5 items-center justify-center rounded-full border ${
            active
              ? "border-[#635BFF] bg-[#635BFF] text-white"
              : "border-black/15"
          }`}
        >
          {active && <Check size={12} strokeWidth={3} />}
        </div>
      </div>

      <p className="mt-5 text-sm font-semibold">{title}</p>

      <p className="mt-1.5 text-xs leading-5 text-black/40">
        {description}
      </p>
    </button>
  );
};

const Field = ({
  label,
  icon: Icon,
  value,
  onChange,
  placeholder,
}) => {
  return (
    <div>
      <label className="text-xs font-bold uppercase tracking-[0.14em] text-black/40">
        {label}
      </label>

      <div className="mt-3 flex items-center gap-3 border-b border-black/15 pb-3 transition focus-within:border-[#635BFF]">
        <Icon size={17} className="shrink-0 text-black/30" />

        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="w-full bg-transparent text-sm outline-none placeholder:text-black/25"
        />
      </div>
    </div>
  );
};

const ApplicationStatus = ({ application, navigate }) => {
  const status = application?.status?.toLowerCase();

  const statusContent = {
    pending: {
      label: "Under review",
      title: "Application received.",
      description:
        "Your organizer application has been submitted and is waiting for review. We'll let you know when a decision has been made.",
      icon: Clock3,
      iconClass: "bg-[#EEECFF] text-[#635BFF]",
    },

    approved: {
      label: "Approved",
      title: "You're an organizer.",
      description:
        "Your organizer application has been approved. You can now access EventFlow's organizer tools.",
      icon: Check,
      iconClass: "bg-[#C7F36B] text-[#263400]",
    },

    rejected: {
      label: "Application reviewed",
      title: "Application not approved.",
      description:
        application?.rejectionReason ||
        "Your organizer application was not approved. Review the decision before submitting another application.",
      icon: Users,
      iconClass: "bg-black/[0.06] text-black/50",
    },
  };

  const content =
    statusContent[status] || statusContent.pending;

  const StatusIcon = content.icon;

  return (
    <main className="min-h-screen bg-[#F7F7F5] text-[#0C0D10]">
      <div className="mx-auto flex min-h-[80vh] max-w-2xl flex-col justify-center px-5 py-16 sm:px-8">
        <div
          className={`flex h-16 w-16 items-center justify-center rounded-full ${content.iconClass}`}
        >
          <StatusIcon size={26} />
        </div>

        <p className="mt-8 text-xs font-bold uppercase tracking-[0.2em] text-[#635BFF]">
          {content.label}
        </p>

        <h1 className="mt-3 text-4xl font-semibold tracking-[-0.055em] sm:text-5xl">
          {content.title}
        </h1>

        <p className="mt-5 max-w-xl text-sm leading-6 text-black/50">
          {content.description}
        </p>

        {status === "approved" && (
          <button
            onClick={() => navigate("/organizer")}
            className="mt-9 flex w-fit cursor-pointer items-center gap-3 rounded-full bg-[#0C0D10] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-black/80"
          >
            Open organizer dashboard
            <ArrowRight size={17} />
          </button>
        )}

        {status !== "approved" && (
          <button
            onClick={() => navigate("/")}
            className="mt-9 w-fit cursor-pointer rounded-full bg-[#0C0D10] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-black/80"
          >
            Back to EventFlow
          </button>
        )}
      </div>
    </main>
  );
};

export default BecomeOrganizer;