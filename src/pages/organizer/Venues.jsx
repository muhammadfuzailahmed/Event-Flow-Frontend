import { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  Building2,
  CheckCircle2,
  ChevronDown,
  CircleDashed,
  MapPin,
  Pencil,
  Plus,
  Search,
  Trash2,
  Users,
  X,
  XCircle,
} from "lucide-react";
import toast from "react-hot-toast";
import { api } from "../../api/axios.js";

const emptyVenueForm = {
  name: "",
  city: "",
  address: "",
  description: "",
  sections: [
    {
      name: "",
      rows: [
        {
          label: "A",
          seatCount: 10,
        },
      ],
    },
  ],
};

const statusStyles = {
  approved: {
    label: "Approved",
    classes: "bg-emerald-50 text-emerald-700",
    icon: CheckCircle2,
  },
  pending: {
    label: "Pending",
    classes: "bg-amber-50 text-amber-700",
    icon: CircleDashed,
  },
  rejected: {
    label: "Rejected",
    classes: "bg-red-50 text-red-600",
    icon: XCircle,
  },
  suspended: {
    label: "Suspended",
    classes: "bg-black/[0.06] text-black/55",
    icon: AlertCircle,
  },
};

const Venues = () => {
  const [venues, setVenues] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingVenue, setEditingVenue] = useState(null);
  const [form, setForm] = useState(emptyVenueForm);
  const [submitting, setSubmitting] = useState(false);

  const fetchVenues = async () => {
    try {
      setLoading(true);

      const response = await api.get("/venue/get-my-venues");
      const fetchedVenues = response.data.data;
      setVenues(fetchedVenues);
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to fetch venues");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVenues();
  }, []);

  const filteredVenues = useMemo(() => {
    return venues.filter((venue) => {
      const matchesStatus =
        statusFilter === "all" || venue.status?.toLowerCase() === statusFilter;

      const query = search.trim().toLowerCase();

      const matchesSearch =
        !query ||
        venue.name?.toLowerCase().includes(query) ||
        venue.city?.toLowerCase().includes(query) ||
        venue.address?.toLowerCase().includes(query);

      return matchesStatus && matchesSearch;
    });
  }, [venues, statusFilter, search]);

  const statusCounts = useMemo(() => {
    return venues.reduce(
      (counts, venue) => {
        counts.all += 1;

        const status = venue.status?.toLowerCase();

        if (counts[status] !== undefined) {
          counts[status] += 1;
        }

        return counts;
      },
      {
        all: 0,
        approved: 0,
        pending: 0,
        rejected: 0,
        suspended: 0,
      },
    );
  }, [venues]);

  const totalCapacity = useMemo(() => {
    return form.sections.reduce((venueTotal, section) => {
      return (
        venueTotal +
        section.rows.reduce((sectionTotal, row) => {
          return sectionTotal + (Number(row.seatCount) || 0);
        }, 0)
      );
    }, 0);
  }, [form.sections]);

  const openCreateDrawer = () => {
    setEditingVenue(null);
    setForm({
      ...emptyVenueForm,
      sections: [
        {
          name: "",
          rows: [{ label: "A", seatCount: 10 }],
        },
      ],
    });
    setDrawerOpen(true);
  };

  const openEditDrawer = (venue) => {
    if (venue.status?.toLowerCase() === "suspended") {
      toast.error("Suspended venues cannot be edited");
      return;
    }

    setEditingVenue(venue);

    setForm({
      name: venue.name || "",
      city: venue.city || "",
      address: venue.address || "",
      description: venue.description || "",
      sections:
        venue.seatLayout?.sections?.map((section) => ({
          name: section.name,
          rows: section.rows.map((row) => ({
            label: row.label,
            seatCount: row.seats?.length || 1,
          })),
        })) || [],
    });

    setDrawerOpen(true);
  };

  const closeDrawer = () => {
    if (submitting) return;

    setDrawerOpen(false);
    setEditingVenue(null);
  };

  const updateBasicField = (field, value) => {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  };

  const addSection = () => {
    setForm((current) => ({
      ...current,
      sections: [
        ...current.sections,
        {
          name: "",
          rows: [
            {
              label: "A",
              seatCount: 10,
            },
          ],
        },
      ],
    }));
  };

  const removeSection = (sectionIndex) => {
    if (form.sections.length === 1) {
      toast.error("A venue must have at least one section");
      return;
    }

    setForm((current) => ({
      ...current,
      sections: current.sections.filter((_, index) => index !== sectionIndex),
    }));
  };

  const updateSectionName = (sectionIndex, value) => {
    setForm((current) => ({
      ...current,
      sections: current.sections.map((section, index) =>
        index === sectionIndex ? { ...section, name: value } : section,
      ),
    }));
  };

  const addRow = (sectionIndex) => {
    setForm((current) => ({
      ...current,
      sections: current.sections.map((section, index) => {
        if (index !== sectionIndex) return section;

        const nextLetter = String.fromCharCode(65 + section.rows.length);

        return {
          ...section,
          rows: [
            ...section.rows,
            {
              label: nextLetter,
              seatCount: 10,
            },
          ],
        };
      }),
    }));
  };

  const removeRow = (sectionIndex, rowIndex) => {
    const section = form.sections[sectionIndex];

    if (section.rows.length === 1) {
      toast.error("A section must have at least one row");
      return;
    }

    setForm((current) => ({
      ...current,
      sections: current.sections.map((section, index) =>
        index === sectionIndex
          ? {
              ...section,
              rows: section.rows.filter((_, index) => index !== rowIndex),
            }
          : section,
      ),
    }));
  };

  const updateRow = (sectionIndex, rowIndex, field, value) => {
    setForm((current) => ({
      ...current,
      sections: current.sections.map((section, currentSectionIndex) => {
        if (currentSectionIndex !== sectionIndex) {
          return section;
        }

        return {
          ...section,
          rows: section.rows.map((row, currentRowIndex) =>
            currentRowIndex === rowIndex ? { ...row, [field]: value } : row,
          ),
        };
      }),
    }));
  };

  const generateSeats = (seatCount) => {
    const count = Number(seatCount);

    if (!Number.isInteger(count) || count < 1) {
      return [];
    }

    return Array.from({ length: count }, (_, index) => String(index + 1));
  };

  const buildVenuePayload = () => {
    return {
      name: form.name.trim(),
      city: form.city.trim(),
      address: form.address.trim(),
      description: form.description.trim(),

      seatLayout: {
        sections: form.sections.map((section) => ({
          name: section.name.trim(),

          rows: section.rows.map((row) => ({
            label: row.label.trim(),
            seats: generateSeats(row.seatCount),
          })),
        })),
      },
    };
  };

  const validateForm = () => {
    if (!form.name.trim()) {
      toast.error("Venue name is required");
      return false;
    }

    if (!form.city.trim()) {
      toast.error("City is required");
      return false;
    }

    if (!form.address.trim()) {
      toast.error("Address is required");
      return false;
    }

    if (form.sections.length === 0) {
      toast.error("Add at least one section");
      return false;
    }

    const sectionNames = form.sections.map((section) =>
      section.name.trim().toLowerCase(),
    );

    if (sectionNames.some((name) => !name)) {
      toast.error("Every section needs a name");
      return false;
    }

    if (new Set(sectionNames).size !== sectionNames.length) {
      toast.error("Section names must be unique");
      return false;
    }

    for (const section of form.sections) {
      if (!section.rows.length) {
        toast.error(`${section.name || "Each section"} needs at least one row`);
        return false;
      }

      const rowLabels = section.rows.map((row) =>
        row.label.trim().toLowerCase(),
      );

      if (rowLabels.some((label) => !label)) {
        toast.error("Every row needs a label");
        return false;
      }

      if (new Set(rowLabels).size !== rowLabels.length) {
        toast.error(`Row labels in ${section.name} must be unique`);
        return false;
      }

      for (const row of section.rows) {
        const seatCount = Number(row.seatCount);

        if (!Number.isInteger(seatCount) || seatCount < 1) {
          toast.error("Every row must contain at least one seat");
          return false;
        }
      }
    }

    return true;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    const payload = buildVenuePayload();

    try {
      setSubmitting(true);

      if (editingVenue) {
        await api.patch(`/venue/update-venue/${editingVenue._id}`, {
          name: payload.name,
          city: payload.city,
          address: payload.address,
          description: payload.description,
          seatLayout: payload.seatLayout,
        });
        toast.success("Venue details updated!");
      } else {
        await api.post("/venue/create-venue", {
          name: payload.name,
          city: payload.city,
          address: payload.address,
          description: payload.description,
          seatLayout: payload.seatLayout,
        });
        toast.success("Venue Created!");
      }

      await fetchVenues();

      setDrawerOpen(false);
      setEditingVenue(null);
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          `Failed to ${editingVenue ? "update" : "create"} venue`,
      );
    } finally {
      setSubmitting(false);
    }
  };

  const filters = [
    { value: "all", label: "All" },
    { value: "approved", label: "Approved" },
    { value: "pending", label: "Pending" },
    { value: "rejected", label: "Rejected" },
    { value: "suspended", label: "Suspended" },
  ];

  return (
    <div className="mx-auto w-full max-w-[1500px] px-5 py-8 lg:px-8 lg:py-12">
      <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#635BFF]">
            Organizer workspace
          </p>

          <h1 className="mt-3 text-4xl font-bold tracking-[-0.05em] sm:text-5xl">
            Venues
          </h1>

          <p className="mt-3 max-w-xl text-sm leading-6 text-black/45">
            Create and manage the places where your events take place.
          </p>
        </div>

        <button
          onClick={openCreateDrawer}
          className="flex w-fit cursor-pointer items-center gap-2 rounded-full bg-[#0C0D10] px-5 py-3 text-sm font-semibold text-white transition hover:bg-black/80"
        >
          <Plus size={17} />
          Create venue
        </button>
      </div>

      <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
        {filters.map((filter) => {
          const active = statusFilter === filter.value;

          return (
            <button
              key={filter.value}
              onClick={() => setStatusFilter(filter.value)}
              className={`cursor-pointer rounded-2xl border p-4 text-left transition ${
                active
                  ? "border-[#0C0D10] bg-[#0C0D10] text-white"
                  : "border-black/[0.07] bg-white hover:border-black/20"
              }`}
            >
              <p
                className={`text-[10px] font-bold uppercase tracking-[0.14em] ${
                  active ? "text-white/45" : "text-black/30"
                }`}
              >
                {filter.label}
              </p>

              <p className="mt-2 text-2xl font-bold tracking-[-0.04em]">
                {statusCounts[filter.value]}
              </p>
            </button>
          );
        })}
      </div>

      <div className="mt-8 flex items-center rounded-2xl border border-black/[0.07] bg-white px-4">
        <Search size={18} className="shrink-0 text-black/25" />

        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search venues by name, city or address"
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
          <div className="flex min-h-[360px] flex-col items-center justify-center rounded-[28px] border border-dashed border-black/10 px-6 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-black/[0.04]">
              <Building2 size={22} className="text-black/35" />
            </div>

            <h2 className="mt-5 text-xl font-bold tracking-[-0.03em]">
              {venues.length === 0 ? "No venues yet" : "No venues found"}
            </h2>

            <p className="mt-2 max-w-sm text-sm leading-6 text-black/40">
              {venues.length === 0
                ? "Create your first venue and submit it for approval before creating an event."
                : "Try changing your search or status filter."}
            </p>

            {venues.length === 0 && (
              <button
                onClick={openCreateDrawer}
                className="mt-6 flex cursor-pointer items-center gap-2 rounded-full bg-[#0C0D10] px-5 py-3 text-sm font-semibold text-white"
              >
                <Plus size={16} />
                Create venue
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {filteredVenues.map((venue) => {
              const status = venue.status?.toLowerCase() || "pending";

              const config = statusStyles[status] || statusStyles.pending;

              const StatusIcon = config.icon;

              return (
                <article
                  key={venue._id}
                  className="group rounded-[24px] border border-black/[0.07] bg-white p-5 transition hover:border-black/[0.14] sm:p-6"
                >
                  <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-3">
                        <h2 className="truncate text-xl font-bold tracking-[-0.035em]">
                          {venue.name}
                        </h2>

                        <div
                          className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.1em] ${config.classes}`}
                        >
                          <StatusIcon size={12} />
                          {config.label}
                        </div>
                      </div>

                      <div className="mt-3 flex items-center gap-2 text-sm text-black/40">
                        <MapPin size={15} className="shrink-0" />

                        <span className="truncate">
                          {venue.city}
                          {venue.address ? ` · ${venue.address}` : ""}
                        </span>
                      </div>

                      {status === "rejected" && venue.rejectionReason && (
                        <div className="mt-4 max-w-2xl rounded-xl bg-red-50 px-4 py-3">
                          <p className="text-xs font-semibold text-red-700">
                            Rejection reason
                          </p>

                          <p className="mt-1 text-xs leading-5 text-red-600/80">
                            {venue.rejectionReason}
                          </p>
                        </div>
                      )}
                    </div>

                    <div className="flex shrink-0 flex-wrap items-center gap-3">
                      <div className="flex items-center gap-2 rounded-full bg-black/[0.035] px-4 py-2.5 text-xs font-semibold">
                        <Users size={15} className="text-black/35" />
                        {venue.totalCapacity || 0} seats
                      </div>

                      <div className="rounded-full bg-black/[0.035] px-4 py-2.5 text-xs font-semibold">
                        {venue.seatLayout?.sections?.length || 0} sections
                      </div>

                      {status !== "suspended" && (
                        <button
                          onClick={() => openEditDrawer(venue)}
                          className="flex cursor-pointer items-center gap-2 rounded-full border border-black/[0.08] px-4 py-2.5 text-xs font-semibold transition hover:bg-black hover:text-white"
                        >
                          <Pencil size={14} />
                          Edit
                        </button>
                      )}

                      <button
                        onClick={() => openEditDrawer(venue)}
                        disabled={status === "suspended"}
                        className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-[#0C0D10] text-white transition hover:bg-black/75 disabled:cursor-not-allowed disabled:opacity-25"
                      >
                        <ArrowRight size={16} />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {drawerOpen && (
        <div className="fixed inset-0 z-[70]">
          <button
            onClick={closeDrawer}
            className="absolute inset-0 cursor-default bg-black/30"
            aria-label="Close venue editor"
          />

          <div className="absolute bottom-0 right-0 top-0 flex w-full flex-col bg-[#F7F7F5] shadow-2xl sm:max-w-[680px]">
            <div className="flex h-[72px] shrink-0 items-center justify-between border-b border-black/[0.07] px-5 sm:px-7">
              <div>
                <h2 className="text-lg font-bold tracking-[-0.03em]">
                  {editingVenue ? "Edit venue" : "Create venue"}
                </h2>

                <p className="mt-0.5 text-xs text-black/35">
                  {editingVenue
                    ? "Changes may require another approval."
                    : "Build your venue and seating structure."}
                </p>
              </div>

              <button
                onClick={closeDrawer}
                className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-black/[0.05] transition hover:bg-black/10"
              >
                <X size={18} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-7 sm:px-7">
              <section>
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#635BFF]">
                  Venue details
                </p>

                <div className="mt-4 space-y-4">
                  <Field
                    label="Venue name"
                    value={form.name}
                    placeholder="e.g. National Arena"
                    onChange={(value) => updateBasicField("name", value)}
                  />

                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field
                      label="City"
                      value={form.city}
                      placeholder="e.g. Karachi"
                      onChange={(value) => updateBasicField("city", value)}
                    />

                    <Field
                      label="Address"
                      value={form.address}
                      placeholder="Venue address"
                      onChange={(value) => updateBasicField("address", value)}
                    />
                  </div>

                  <label className="block">
                    <span className="mb-2 block text-xs font-semibold text-black/55">
                      Description
                    </span>

                    <textarea
                      value={form.description}
                      onChange={(event) =>
                        updateBasicField("description", event.target.value)
                      }
                      rows={4}
                      placeholder="Briefly describe this venue"
                      className="w-full resize-none rounded-2xl border border-black/[0.08] bg-white px-4 py-3.5 text-sm outline-none transition placeholder:text-black/25 focus:border-black/30"
                    />
                  </label>
                </div>
              </section>

              <section className="mt-10">
                <div className="flex items-end justify-between gap-4">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#635BFF]">
                      Seat layout
                    </p>

                    <h3 className="mt-2 text-xl font-bold tracking-[-0.035em]">
                      Sections & rows
                    </h3>
                  </div>

                  <div className="text-right">
                    <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-black/30">
                      Capacity
                    </p>

                    <p className="mt-1 text-xl font-bold">{totalCapacity}</p>
                  </div>
                </div>

                <div className="mt-5 space-y-4">
                  {form.sections.map((section, sectionIndex) => (
                    <div
                      key={sectionIndex}
                      className="rounded-[24px] border border-black/[0.07] bg-white p-4 sm:p-5"
                    >
                      <div className="flex items-end gap-3">
                        <label className="block flex-1">
                          <span className="mb-2 block text-xs font-semibold text-black/50">
                            Section name
                          </span>

                          <input
                            value={section.name}
                            onChange={(event) =>
                              updateSectionName(
                                sectionIndex,
                                event.target.value,
                              )
                            }
                            placeholder="e.g. VIP"
                            className="w-full rounded-xl border border-black/[0.08] bg-[#F7F7F5] px-4 py-3 text-sm font-semibold outline-none focus:border-black/25"
                          />
                        </label>

                        <button
                          onClick={() => removeSection(sectionIndex)}
                          className="flex h-[46px] w-[46px] shrink-0 cursor-pointer items-center justify-center rounded-xl text-black/25 transition hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>

                      <div className="mt-5 space-y-2">
                        {section.rows.map((row, rowIndex) => (
                          <div
                            key={rowIndex}
                            className="grid grid-cols-[80px_1fr_42px] items-end gap-2 rounded-xl bg-black/[0.025] p-3 sm:grid-cols-[100px_1fr_42px]"
                          >
                            <label>
                              <span className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.1em] text-black/30">
                                Row
                              </span>

                              <input
                                value={row.label}
                                onChange={(event) =>
                                  updateRow(
                                    sectionIndex,
                                    rowIndex,
                                    "label",
                                    event.target.value,
                                  )
                                }
                                className="w-full rounded-lg border border-black/[0.07] bg-white px-3 py-2.5 text-sm font-semibold outline-none focus:border-black/25"
                              />
                            </label>

                            <label>
                              <span className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.1em] text-black/30">
                                Number of seats
                              </span>

                              <input
                                type="number"
                                min="1"
                                value={row.seatCount}
                                onChange={(event) =>
                                  updateRow(
                                    sectionIndex,
                                    rowIndex,
                                    "seatCount",
                                    event.target.value,
                                  )
                                }
                                className="w-full rounded-lg border border-black/[0.07] bg-white px-3 py-2.5 text-sm font-semibold outline-none focus:border-black/25"
                              />
                            </label>

                            <button
                              onClick={() => removeRow(sectionIndex, rowIndex)}
                              className="flex h-[42px] w-[42px] cursor-pointer items-center justify-center rounded-lg text-black/25 transition hover:bg-red-50 hover:text-red-600"
                            >
                              <X size={15} />
                            </button>
                          </div>
                        ))}
                      </div>

                      <button
                        onClick={() => addRow(sectionIndex)}
                        className="mt-3 flex cursor-pointer items-center gap-2 rounded-full px-3 py-2 text-xs font-semibold text-[#635BFF] transition hover:bg-[#EEECFF]"
                      >
                        <Plus size={14} />
                        Add row
                      </button>
                    </div>
                  ))}
                </div>

                <button
                  onClick={addSection}
                  className="mt-4 flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl border border-dashed border-black/15 py-4 text-sm font-semibold text-black/50 transition hover:border-black/30 hover:bg-white hover:text-black"
                >
                  <Plus size={16} />
                  Add section
                </button>
              </section>
            </div>

            <div className="shrink-0 border-t border-black/[0.07] bg-white px-5 py-4 sm:px-7">
              <div className="flex items-center justify-between gap-4">
                <div className="hidden sm:block">
                  <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-black/30">
                    Total capacity
                  </p>

                  <p className="mt-1 text-sm font-bold">
                    {totalCapacity} seats
                  </p>
                </div>

                <div className="flex w-full gap-2 sm:w-auto">
                  <button
                    onClick={closeDrawer}
                    disabled={submitting}
                    className="flex-1 cursor-pointer rounded-full px-5 py-3 text-sm font-semibold text-black/50 transition hover:bg-black/[0.05] disabled:opacity-50 sm:flex-none"
                  >
                    Cancel
                  </button>

                  <button
                    onClick={handleSubmit}
                    disabled={submitting}
                    className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-full bg-[#0C0D10] px-6 py-3 text-sm font-semibold text-white transition hover:bg-black/80 disabled:cursor-not-allowed disabled:opacity-50 sm:flex-none"
                  >
                    {submitting
                      ? "Saving..."
                      : editingVenue
                        ? "Save changes"
                        : "Submit venue"}

                    {!submitting && <ArrowRight size={15} />}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const Field = ({ label, value, onChange, placeholder }) => {
  return (
    <label className="block">
      <span className="mb-2 block text-xs font-semibold text-black/55">
        {label}
      </span>

      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="w-full rounded-2xl border border-black/[0.08] bg-white px-4 py-3.5 text-sm outline-none transition placeholder:text-black/25 focus:border-black/30"
      />
    </label>
  );
};

export default Venues;
