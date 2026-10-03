import { useEffect, useMemo, useState } from "react";
import {
  Check,
  CircleOff,
  FolderOpen,
  Plus,
  Search,
  X,
} from "lucide-react";
import toast from "react-hot-toast";
import { api } from "../../api/axios";

const Categories = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

  const [showCreate, setShowCreate] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [creating, setCreating] = useState(false);

  const fetchCategories = async () => {
    try {
      setLoading(true);

      const response = await api.get(
        "/admin/get-all-categories"
      );

      setCategories(response.data.data || []);
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Unable to fetch categories."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const filteredCategories = useMemo(() => {
    return categories.filter((category) => {
      const query = search.trim().toLowerCase();

      const matchesSearch =
        !query ||
        category.name?.toLowerCase().includes(query) ||
        category.description?.toLowerCase().includes(query) ||
        category.slug?.toLowerCase().includes(query);

      const matchesFilter =
        filter === "all" || category.status === filter;

      return matchesSearch && matchesFilter;
    });
  }, [categories, search, filter]);

  const counts = useMemo(() => {
    return {
      all: categories.length,
      active: categories.filter(
        (category) => category.status === "active"
      ).length,
      disabled: categories.filter(
        (category) => category.status === "disabled"
      ).length,
    };
  }, [categories]);

  const handleCreate = async () => {
    if (!name.trim()) {
      toast.error("Category name is required.");
      return;
    }

    try {
      setCreating(true);

      const response = await api.post(
        "/admin/create-category",
        {
          name: name.trim(),
          description: description.trim(),
        }
      );

      setCategories((current) => [
        response.data.data,
        ...current,
      ]);

      setName("");
      setDescription("");
      setShowCreate(false);

      toast.success("Category created.");
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Unable to create category."
      );
    } finally {
      setCreating(false);
    }
  };

  const handleDisable = async (category) => {
    try {
      setActionLoading(category._id);

      const response = await api.patch(
        `/admin/disable-category/${category._id}`
      );

      setCategories((current) =>
        current.map((item) =>
          item._id === category._id
            ? response.data.data
            : item
        )
      );

      toast.success(`${category.name} disabled.`);
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Unable to disable category."
      );
    } finally {
      setActionLoading(null);
    }
  };

  const handleEnable = async (category) => {
    try {
      setActionLoading(category._id);

      const response = await api.patch(
        `/admin/enable-category/${category._id}`
      );

      setCategories((current) =>
        current.map((item) =>
          item._id === category._id
            ? response.data.data
            : item
        )
      );

      toast.success(`${category.name} enabled.`);
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Unable to enable category."
      );
    } finally {
      setActionLoading(null);
    }
  };

  return (
    <div className="min-h-[calc(100vh-72px)]">
      <div className="mx-auto max-w-[1500px] px-5 py-10 sm:px-8 lg:px-10 lg:py-12">
        <header className="flex flex-col gap-7 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#635BFF]">
              Platform
            </p>

            <h1 className="mt-3 text-4xl font-semibold tracking-[-0.055em] sm:text-5xl">
              Categories.
            </h1>

            <p className="mt-4 max-w-xl text-sm leading-6 text-black/45">
              Manage the categories organizers can use when
              creating events.
            </p>
          </div>

          <button
            onClick={() => setShowCreate(true)}
            className="flex h-11 cursor-pointer items-center justify-center gap-2 rounded-full bg-[#0C0D10] px-5 text-sm font-semibold text-white transition hover:opacity-80"
          >
            <Plus size={16} />
            New category
          </button>
        </header>

        <section className="mt-12 grid gap-px overflow-hidden rounded-3xl border border-black/[0.07] bg-black/[0.07] sm:grid-cols-3">
          <Stat label="All categories" value={counts.all} />

          <Stat
            label="Active"
            value={counts.active}
            active
          />

          <Stat
            label="Disabled"
            value={counts.disabled}
          />
        </section>

        <section className="mt-10">
          <div className="flex flex-col gap-4 border-b border-black/[0.08] pb-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex gap-1 overflow-x-auto">
              <FilterButton
                active={filter === "all"}
                onClick={() => setFilter("all")}
              >
                All
              </FilterButton>

              <FilterButton
                active={filter === "active"}
                onClick={() => setFilter("active")}
              >
                Active
              </FilterButton>

              <FilterButton
                active={filter === "disabled"}
                onClick={() => setFilter("disabled")}
              >
                Disabled
              </FilterButton>
            </div>

            <div className="relative w-full lg:w-[280px]">
              <Search
                size={15}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-black/30"
              />

              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search categories"
                className="h-11 w-full rounded-full border border-black/[0.08] bg-white pl-10 pr-4 text-sm outline-none transition placeholder:text-black/25 focus:border-[#635BFF]/40"
              />
            </div>
          </div>

          {loading ? (
            <div className="flex min-h-[320px] items-center justify-center text-sm text-black/35">
              Loading categories...
            </div>
          ) : filteredCategories.length === 0 ? (
            <EmptyState
              searching={Boolean(search) || filter !== "all"}
            />
          ) : (
            <div>
              <div className="hidden grid-cols-[1.1fr_1.5fr_140px_130px] gap-6 border-b border-black/[0.06] px-3 py-4 text-[10px] font-bold uppercase tracking-[0.12em] text-black/30 md:grid">
                <span>Category</span>
                <span>Description</span>
                <span>Status</span>
                <span className="text-right">Action</span>
              </div>

              {filteredCategories.map((category) => {
                const isActive =
                  category.status === "active";

                const isLoading =
                  actionLoading === category._id;

                return (
                  <div
                    key={category._id}
                    className="grid gap-5 border-b border-black/[0.07] px-3 py-6 md:grid-cols-[1.1fr_1.5fr_140px_130px] md:items-center md:gap-6"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#EEECFF] text-[#635BFF]">
                          <FolderOpen size={15} />
                        </div>

                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold">
                            {category.name}
                          </p>

                          <p className="mt-1 truncate text-xs text-black/30">
                            {category.slug}
                          </p>
                        </div>
                      </div>
                    </div>

                    <p className="text-sm leading-6 text-black/45 md:line-clamp-2">
                      {category.description ||
                        "No description provided."}
                    </p>

                    <div>
                      <StatusBadge
                        status={category.status}
                      />
                    </div>

                    <div className="md:text-right">
                      {isActive ? (
                        <button
                          disabled={isLoading}
                          onClick={() =>
                            handleDisable(category)
                          }
                          className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-black/45 transition hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          <CircleOff size={14} />

                          {isLoading
                            ? "Disabling..."
                            : "Disable"}
                        </button>
                      ) : (
                        <button
                          disabled={isLoading}
                          onClick={() =>
                            handleEnable(category)
                          }
                          className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#5148E5] transition hover:opacity-60 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          <Check size={14} />

                          {isLoading
                            ? "Enabling..."
                            : "Enable"}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {showCreate && (
        <CreateCategoryDrawer
          name={name}
          setName={setName}
          description={description}
          setDescription={setDescription}
          creating={creating}
          onCreate={handleCreate}
          onClose={() => {
            if (creating) return;

            setShowCreate(false);
            setName("");
            setDescription("");
          }}
        />
      )}
    </div>
  );
};

const Stat = ({ label, value, active = false }) => {
  return (
    <div className="bg-[#F7F7F5] px-6 py-7">
      <div className="flex items-center justify-between">
        <p className="text-xs font-medium text-black/35">
          {label}
        </p>

        {active && (
          <span className="h-2 w-2 rounded-full bg-[#C7F36B]" />
        )}
      </div>

      <p className="mt-5 text-3xl font-semibold tracking-[-0.05em]">
        {value}
      </p>
    </div>
  );
};

const FilterButton = ({
  active,
  onClick,
  children,
}) => {
  return (
    <button
      onClick={onClick}
      className={`cursor-pointer whitespace-nowrap rounded-full px-4 py-2 text-xs font-semibold transition ${
        active
          ? "bg-[#0C0D10] text-white"
          : "text-black/40 hover:bg-black/[0.04] hover:text-black"
      }`}
    >
      {children}
    </button>
  );
};

const StatusBadge = ({ status }) => {
  const active = status === "active";

  return (
    <span
      className={`inline-flex rounded-full px-3 py-1.5 text-[9px] font-bold uppercase tracking-[0.08em] ${
        active
          ? "bg-[#C7F36B]/40 text-[#405600]"
          : "bg-black/[0.05] text-black/40"
      }`}
    >
      {status}
    </span>
  );
};

const EmptyState = ({ searching }) => {
  return (
    <div className="flex min-h-[320px] flex-col items-center justify-center text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-black/[0.04] text-black/25">
        <FolderOpen size={19} />
      </div>

      <p className="mt-4 text-sm font-semibold">
        {searching
          ? "No matching categories"
          : "No categories yet"}
      </p>

      <p className="mt-1 text-xs text-black/35">
        {searching
          ? "Try changing your search or filter."
          : "Create your first event category."}
      </p>
    </div>
  );
};

const CreateCategoryDrawer = ({
  name,
  setName,
  description,
  setDescription,
  creating,
  onCreate,
  onClose,
}) => {
  return (
    <div className="fixed inset-0 z-[100]">
      <button
        onClick={onClose}
        className="absolute inset-0 cursor-default bg-black/25"
        aria-label="Close"
      />

      <aside className="absolute right-0 top-0 h-full w-full max-w-[500px] overflow-y-auto bg-[#F7F7F5] shadow-2xl">
        <div className="flex items-center justify-between border-b border-black/[0.07] px-6 py-5 sm:px-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.15em] text-[#635BFF]">
              New category
            </p>

            <h2 className="mt-1 text-xl font-semibold tracking-[-0.03em]">
              Create category
            </h2>
          </div>

          <button
            onClick={onClose}
            disabled={creating}
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full transition hover:bg-black/[0.05] disabled:cursor-not-allowed"
          >
            <X size={18} />
          </button>
        </div>

        <div className="px-6 py-8 sm:px-8">
          <div>
            <label className="text-xs font-semibold">
              Category name
            </label>

            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Music"
              maxLength={80}
              className="mt-2 h-12 w-full rounded-2xl border border-black/[0.09] bg-white px-4 text-sm outline-none transition placeholder:text-black/25 focus:border-[#635BFF]/50"
            />

            <p className="mt-2 text-xs leading-5 text-black/35">
              The slug will be generated automatically by
              EventFlow.
            </p>
          </div>

          <div className="mt-7">
            <label className="text-xs font-semibold">
              Description
            </label>

            <textarea
              value={description}
              onChange={(e) =>
                setDescription(e.target.value)
              }
              placeholder="What kinds of events belong in this category?"
              rows={6}
              className="mt-2 w-full resize-none rounded-2xl border border-black/[0.09] bg-white px-4 py-3 text-sm leading-6 outline-none transition placeholder:text-black/25 focus:border-[#635BFF]/50"
            />
          </div>

          <div className="mt-9 border-t border-black/[0.07] pt-6">
            <button
              onClick={onCreate}
              disabled={creating || !name.trim()}
              className="flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#635BFF] text-sm font-semibold text-white transition hover:opacity-85 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Plus size={16} />

              {creating
                ? "Creating..."
                : "Create category"}
            </button>
          </div>
        </div>
      </aside>
    </div>
  );
};

export default Categories;