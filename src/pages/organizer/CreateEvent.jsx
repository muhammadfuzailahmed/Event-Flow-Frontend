import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  CalendarDays,
  Check,
  Clock3,
  MapPin,
  Ticket,
} from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import { api } from "../../api/axios.js";

const initialForm = {
  title: "",
  description: "",
  categoryId: "",
  venueId: "",
  eventStartingDate: "",
  eventEndingDate: "",
  bookingOpeningDate: "",
  bookingClosingDate: "",
};

const CreateEvent = () => {
  const navigate = useNavigate();
  const { eventId } = useParams();

  const isEditing = Boolean(eventId);

  const [form, setForm] = useState(initialForm);
  const [categories, setCategories] = useState([]);
  const [venues, setVenues] = useState([]);
  const [pricing, setPricing] = useState([]);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const toDateTimeLocal = (date) => {
    if (!date) return "";

    const value = new Date(date);

    const offset = value.getTimezoneOffset();

    const localDate = new Date(value.getTime() - offset * 60 * 1000);

    return localDate.toISOString().slice(0, 16);
  };

  const approvedVenues = useMemo(
    () => venues.filter((venue) => venue.status?.toLowerCase() === "approved"),
    [venues],
  );

  const selectedVenue = useMemo(
    () => venues.find((venue) => venue._id === form.venueId),
    [venues, form.venueId],
  );

  const selectableVenues = useMemo(() => {
    if (!isEditing) return approvedVenues;

    if (
      selectedVenue &&
      !approvedVenues.some((venue) => venue._id === selectedVenue._id)
    ) {
      return [selectedVenue, ...approvedVenues];
    }

    return approvedVenues;
  }, [approvedVenues, selectedVenue, isEditing]);

  const fetchCreateEventData = async () => {
    try {
      setLoading(true);

      const categoriesRessponse = await api.get(
        "/categories/get-all-categories",
      );
      const venuesResponse = await api.get("/venue/get-my-venues");

      if (isEditing) {
        const eventResponse = await api.get(`/event/get-event/${eventId}`);
        const event = eventResponse.data.data;
        console.log(event);
        setForm({
          title: event.title,
          description: event.description,
          categoryId: event.categoryId._id,
          venueId: event.venueId._id,

          eventStartingDate: toDateTimeLocal(event.eventStartingDate),

          eventEndingDate: toDateTimeLocal(event.eventEndingDate),

          bookingOpeningDate: toDateTimeLocal(event.bookingOpeningDate),

          bookingClosingDate: toDateTimeLocal(event.bookingClosingDate),
        });

        setPricing(event.pricing || []);
      }

      console.log(venuesResponse.data.data);

      setCategories(categoriesRessponse.data.data);
      setVenues(venuesResponse.data.data);
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to load event creation data",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCreateEventData();
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleVenueChange = (event) => {
    const venueId = event.target.value;

    setForm((previous) => ({
      ...previous,
      venueId,
    }));

    const venue = approvedVenues.find((item) => item._id === venueId);

    if (!venue) {
      setPricing([]);
      return;
    }

    const generatedPricing =
      venue.seatLayout?.sections?.map((section) => ({
        sectionName: section.name,
        price: "",
      })) || [];

    setPricing(generatedPricing);
  };

  const handlePriceChange = (sectionName, value) => {
    setPricing((previous) =>
      previous.map((item) =>
        item.sectionName === sectionName ? { ...item, price: value } : item,
      ),
    );
  };

  const validateForm = () => {
    if (!form.title.trim()) {
      toast.error("Event title is required");
      return false;
    }

    if (!form.description.trim()) {
      toast.error("Event description is required");
      return false;
    }

    if (!form.categoryId) {
      toast.error("Select a category");
      return false;
    }

    if (!form.venueId) {
      toast.error("Select a venue");
      return false;
    }

    if (
      !form.eventStartingDate ||
      !form.eventEndingDate ||
      !form.bookingOpeningDate ||
      !form.bookingClosingDate
    ) {
      toast.error("Complete all event and booking dates");
      return false;
    }

    if (
      pricing.length === 0 ||
      pricing.some((item) => item.price === "" || Number(item.price) < 0)
    ) {
      toast.error("Enter a valid price for every venue section");
      return false;
    }

    return true;
  };

  const handleCreateEvent = async () => {
    if (!validateForm()) return;

    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      categoryId: form.categoryId,
      venueId: form.venueId,
      eventStartingDate: form.eventStartingDate,
      eventEndingDate: form.eventEndingDate,
      bookingOpeningDate: form.bookingOpeningDate,
      bookingClosingDate: form.bookingClosingDate,

      pricing: pricing.map((item) => ({
        sectionName: item.sectionName,
        price: Number(item.price),
      })),
    };

    try {
      setSubmitting(true);

      if (isEditing) {
        await api.patch(`/event/update-event/${eventId}`, {
          title: payload.title,
          description: payload.description,
          categoryId: payload.categoryId,
          venueId: payload.venueId,
          eventStartingDate: payload.eventStartingDate,
          eventEndingDate: payload.eventEndingDate,
          bookingOpeningDate: payload.bookingOpeningDate,
          bookingClosingDate: payload.bookingClosingDate,
          pricing: payload.pricing,
        });

        toast.success("Event updated successfully!");
        navigate("/organizer/events");
      } else {
        await api.post("/event/create-event", {
          title: payload.title,
          description: payload.description,
          categoryId: payload.categoryId,
          venueId: payload.venueId,
          eventStartingDate: payload.eventStartingDate,
          eventEndingDate: payload.eventEndingDate,
          bookingOpeningDate: payload.bookingOpeningDate,
          bookingClosingDate: payload.bookingClosingDate,
          pricing: payload.pricing,
        });

        toast.success("Event created successfully!");
        navigate("/organizer/events/create");
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to create event");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-black/10 border-t-black" />
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-[1200px] px-5 py-8 lg:px-8 lg:py-12">
      <button
        onClick={() => navigate("/organizer/events")}
        className="flex cursor-pointer items-center gap-2 text-sm font-semibold text-black/45 transition hover:text-black"
      >
        <ArrowLeft size={17} />
        Events
      </button>

      <div className="mt-8">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#635BFF]">
          {isEditing ? "Edit Event" : "New Event"}
        </p>

        <h1 className="mt-3 text-4xl font-bold tracking-[-0.05em] sm:text-5xl">
          {isEditing ? "Edit event" : "Create an event"}
        </h1>

        <p className="mt-3 max-w-xl text-sm leading-6 text-black/45">
          Set up the event, choose an approved venue and configure ticket
          pricing.
        </p>
      </div>

      <div className="mt-10 space-y-5">
        <Section
          number="01"
          title="Event details"
          description="Basic information customers will see."
        >
          <div className="grid gap-5">
            <Field label="Event title">
              <input
                name="title"
                value={form.title}
                onChange={handleChange}
                placeholder="Karachi Music Night"
                className={inputClass}
              />
            </Field>

            <Field label="Description">
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                rows={5}
                placeholder="Tell customers about the event..."
                className={`${inputClass} resize-none`}
              />
            </Field>

            <Field label="Category">
              <select
                name="categoryId"
                value={form.categoryId}
                onChange={handleChange}
                className={inputClass}
              >
                <option value="">Select a category</option>

                {categories.map((category) => (
                  <option key={category._id} value={category._id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </Field>
          </div>
        </Section>

        <Section
          number="02"
          title="Venue"
          description="Choose one of your approved venues."
        >
          {approvedVenues.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-black/10 p-8 text-center">
              <MapPin size={22} className="mx-auto text-black/25" />

              <p className="mt-3 text-sm font-semibold">No approved venues</p>

              <p className="mt-1 text-xs text-black/40">
                A venue must be approved by an admin before it can be used for
                an event.
              </p>
            </div>
          ) : (
            <Field label="Approved venue">
              <select
                value={form.venueId}
                onChange={handleVenueChange}
                className={inputClass}
              >
                <option value="">Select a venue</option>

                {selectableVenues.map((venue) => (
                  <option key={venue._id} value={venue._id}>
                    {venue.name} — {venue.city}
                  </option>
                ))}
              </select>
            </Field>
          )}

          {selectedVenue && (
            <div className="mt-5 flex flex-wrap gap-3">
              <VenueDetail label="City" value={selectedVenue.city} />

              <VenueDetail
                label="Capacity"
                value={`${selectedVenue.totalCapacity} seats`}
              />

              <VenueDetail
                label="Sections"
                value={selectedVenue.seatLayout?.sections?.length || 0}
              />
            </div>
          )}
        </Section>

        <Section
          number="03"
          title="Section pricing"
          description="Set a ticket price for every section in the selected venue."
        >
          {!selectedVenue ? (
            <div className="rounded-2xl bg-black/[0.03] p-6 text-center">
              <Ticket size={21} className="mx-auto text-black/25" />

              <p className="mt-3 text-sm text-black/40">
                Select a venue to configure pricing.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {pricing.map((item) => (
                <div
                  key={item.sectionName}
                  className="flex flex-col gap-4 rounded-2xl border border-black/[0.07] bg-[#F7F7F5] p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <p className="font-semibold">{item.sectionName}</p>

                    <p className="mt-1 text-xs text-black/35">
                      Ticket price per seat
                    </p>
                  </div>

                  <div className="flex items-center rounded-xl border border-black/[0.08] bg-white px-3 focus-within:border-[#635BFF]">
                    <span className="text-xs font-bold text-black/35">PKR</span>

                    <input
                      type="number"
                      min="0"
                      value={item.price}
                      onChange={(event) =>
                        handlePriceChange(item.sectionName, event.target.value)
                      }
                      placeholder="0"
                      className="w-full bg-transparent px-3 py-3 text-sm font-semibold outline-none sm:w-[130px]"
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </Section>

        <Section
          number="04"
          title="Event schedule"
          description="Set when the event begins and ends."
        >
          <div className="grid gap-5 md:grid-cols-2">
            <Field label="Event starts" icon={<CalendarDays size={15} />}>
              <input
                type="datetime-local"
                name="eventStartingDate"
                value={form.eventStartingDate}
                onChange={handleChange}
                className={inputClass}
              />
            </Field>

            <Field label="Event ends" icon={<CalendarDays size={15} />}>
              <input
                type="datetime-local"
                name="eventEndingDate"
                value={form.eventEndingDate}
                onChange={handleChange}
                className={inputClass}
              />
            </Field>
          </div>
        </Section>

        <Section
          number="05"
          title="Booking window"
          description="Choose when customers can start and stop booking."
        >
          <div className="grid gap-5 md:grid-cols-2">
            <Field label="Booking opens" icon={<Clock3 size={15} />}>
              <input
                type="datetime-local"
                name="bookingOpeningDate"
                value={form.bookingOpeningDate}
                onChange={handleChange}
                className={inputClass}
              />
            </Field>

            <Field label="Booking closes" icon={<Clock3 size={15} />}>
              <input
                type="datetime-local"
                name="bookingClosingDate"
                value={form.bookingClosingDate}
                onChange={handleChange}
                className={inputClass}
              />
            </Field>
          </div>
        </Section>
      </div>

      <div className="mt-8 flex flex-col-reverse gap-3 border-t border-black/[0.07] pt-6 sm:flex-row sm:justify-end">
        <button
          onClick={() => navigate("/organizer/events")}
          disabled={submitting}
          className="cursor-pointer rounded-full px-6 py-3 text-sm font-semibold text-black/50 transition hover:bg-black/[0.04]"
        >
          Cancel
        </button>

        <button
          onClick={handleCreateEvent}
          disabled={submitting}
          className="flex cursor-pointer items-center justify-center gap-2 rounded-full bg-[#0C0D10] px-6 py-3 text-sm font-semibold text-white transition hover:bg-black/80 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Check size={16} />

          {submitting
            ? isEditing
              ? "Saving..."
              : "Creating..."
            : isEditing
              ? "Save Changes"
              : "Create Draft Event"}
        </button>
      </div>
    </div>
  );
};

const Section = ({ number, title, description, children }) => (
  <section className="rounded-[28px] border border-black/[0.07] bg-white p-5 sm:p-7">
    <div className="flex gap-4">
      <span className="pt-1 text-[10px] font-bold tracking-[0.12em] text-[#635BFF]">
        {number}
      </span>

      <div>
        <h2 className="text-xl font-bold tracking-[-0.035em]">{title}</h2>

        <p className="mt-1 text-sm leading-6 text-black/40">{description}</p>
      </div>
    </div>

    <div className="mt-6">{children}</div>
  </section>
);

const Field = ({ label, icon, children }) => (
  <label className="block">
    <span className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-black/55">
      {icon}
      {label}
    </span>

    {children}
  </label>
);

const VenueDetail = ({ label, value }) => (
  <div className="rounded-full bg-[#EEECFF] px-4 py-2">
    <span className="text-[10px] font-bold uppercase tracking-[0.08em] text-[#635BFF]">
      {label}
    </span>

    <span className="ml-2 text-xs font-semibold">{value}</span>
  </div>
);

const inputClass =
  "w-full rounded-xl border border-black/[0.08] bg-[#F7F7F5] px-4 py-3.5 text-sm outline-none transition placeholder:text-black/25 focus:border-[#635BFF] focus:bg-white";

export default CreateEvent;
