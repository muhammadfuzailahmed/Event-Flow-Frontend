import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, CalendarDays, MapPin, Search } from "lucide-react";
import { api } from "../../api/axios";

const formatEventDate = (date) => {
  if (!date) return "";

  return new Date(date)
    .toLocaleDateString("en-US", {
      day: "2-digit",
      month: "short",
    })
    .toUpperCase();
};

const formatEventTime = (date) => {
  if (!date) return "";

  return new Date(date).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
};

const getStartingPrice = (pricing = []) => {
  if (!pricing.length) return null;

  return Math.min(...pricing?.map((item) => item.price));
};

const formatPrice = (pricing) => {
  const price = getStartingPrice(pricing);

  if (price === null) {
    return "Price unavailable";
  }

  return `PKR ${price.toLocaleString()}`;
};

const Discover = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("For you");

  const fetchEvents = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/event/get-published-events");
      setEvents(response.data.data);
    } catch (error) {
      console.error("Failed to fetch events:", error);

      setError("Unable to load events right now.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  const categories = useMemo(() => {
    const uniqueCategories = [
      ...new Set(events?.map((event) => event.category?.name).filter(Boolean)),
    ];

    return ["For you", ...uniqueCategories];
  }, [events]);

  const filteredEvents = useMemo(() => {
    const searchValue = search.trim().toLowerCase();

    return events?.filter((event) => {
      const matchesSearch =
        !searchValue ||
        event.title?.toLowerCase().includes(searchValue) ||
        event.description?.toLowerCase().includes(searchValue) ||
        event.venue?.name?.toLowerCase().includes(searchValue) ||
        event.venue?.city?.toLowerCase().includes(searchValue) ||
        event.category?.name?.toLowerCase().includes(searchValue);

      const matchesCategory =
        selectedCategory === "For you" ||
        event.category?.name === selectedCategory;

      return matchesSearch && matchesCategory;
    });
  }, [events, search, selectedCategory]);

  const featuredEvent = filteredEvents?.[0];

  const secondaryEvents = filteredEvents?.slice(1);

  return (
    <div className="mx-auto max-w-7xl px-4 pb-20 pt-32 sm:px-6 md:px-8 md:pt-36">
      <section>
        <p className="mb-4 text-xs font-semibold uppercase tracking-[0.2em] text-[#635BFF] md:mb-5">
          Discover events
        </p>

        <h1 className="max-w-4xl text-[2.8rem] font-semibold leading-[0.95] tracking-[-0.055em] sm:text-5xl md:text-7xl">
          Find something worth
          <br className="hidden sm:block" /> leaving home for.
        </h1>

        <p className="mt-6 max-w-xl text-sm leading-6 text-zinc-500 sm:text-base sm:leading-7 md:mt-7">
          Discover events, choose your exact seats and book without wondering
          whether someone else got there first.
        </p>

        <div className="mt-8 flex max-w-2xl items-center gap-2 rounded-[24px] border border-black/5 bg-white p-2 shadow-sm sm:rounded-full md:mt-10">
          <div className="flex min-w-0 flex-1 items-center gap-3 px-3 sm:px-4">
            <Search size={18} className="shrink-0 text-zinc-400" />

            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search events, venues or categories"
              className="w-full min-w-0 bg-transparent py-2 text-sm outline-none placeholder:text-zinc-400"
            />
          </div>

          <button
            type="button"
            className="shrink-0 rounded-full bg-[#635BFF] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#554DE8] sm:px-7"
          >
            <span className="hidden sm:inline">Search</span>

            <Search size={17} className="sm:hidden" />
          </button>
        </div>

        {!loading && categories.length > 1 && (
          <div className="mt-6 flex gap-2 overflow-x-auto pb-2 md:mt-7 md:flex-wrap md:overflow-visible md:pb-0">
            {categories?.map((category) => (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`shrink-0 rounded-full px-5 py-2.5 text-sm transition ${
                  selectedCategory === category
                    ? "bg-[#EEECFF] font-semibold text-[#635BFF]"
                    : "bg-[#EEEEEB] text-zinc-600 hover:bg-[#E5E5E1]"
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        )}
      </section>

      <section className="mt-12 md:mt-16">
        <div className="mb-6 flex items-end justify-between">
          <div>
            <p className="text-sm font-semibold">Featured</p>

            <p className="mt-1 text-sm text-zinc-500">
              Events worth checking out.
            </p>
          </div>

          {filteredEvents?.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setSelectedCategory("For you");
              }}
              className="hidden items-center gap-2 text-sm font-semibold md:flex"
            >
              View all
              <ArrowRight size={16} />
            </button>
          )}
        </div>

        {loading && (
          <div className="grid gap-4 lg:grid-cols-[1.6fr_1fr]">
            <div className="min-h-[360px] animate-pulse rounded-[32px] bg-zinc-200 md:min-h-[390px]" />

            <div className="flex flex-col gap-4">
              <div className="min-h-[180px] animate-pulse rounded-[28px] bg-zinc-200" />

              <div className="min-h-[180px] animate-pulse rounded-[28px] bg-zinc-200" />
            </div>
          </div>
        )}

        {!loading && error && (
          <div className="rounded-[28px] border border-red-100 bg-red-50 px-6 py-14 text-center">
            <p className="font-semibold text-red-700">Something went wrong</p>

            <p className="mt-2 text-sm text-red-500">{error}</p>
          </div>
        )}

        {!loading && !error && filteredEvents?.length === 0 && (
          <div className="rounded-[28px] border border-black/5 bg-white px-6 py-16 text-center">
            <p className="text-lg font-semibold">No events found</p>

            <p className="mt-2 text-sm text-zinc-500">
              Try another search or category.
            </p>

            {(search || selectedCategory !== "For you") && (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setSelectedCategory("For you");
                }}
                className="mt-6 rounded-full bg-[#0C0D10] px-6 py-3 text-sm font-semibold text-white transition hover:bg-zinc-800"
              >
                Clear filters
              </button>
            )}
          </div>
        )}

        {!loading && !error && featuredEvent && (
          <div className="grid gap-4 lg:grid-cols-[1.6fr_1fr]">
            <Link
              to={`/events/${featuredEvent._id}`}
              className="group relative min-h-[360px] overflow-hidden rounded-[28px] bg-[#181A20] p-6 text-white sm:p-8 md:min-h-[390px] md:rounded-[32px] md:p-10"
            >
              <div className="pointer-events-none absolute -right-20 -top-28 h-80 w-80 rounded-full bg-[#635BFF] opacity-70 blur-[80px]" />

              <div className="pointer-events-none absolute bottom-0 right-10 h-56 w-56 rounded-full bg-[#8B84FF] opacity-30 blur-[100px]" />

              <div className="relative flex h-full min-h-[312px] flex-col justify-between md:min-h-[310px]">
                <div className="flex items-start justify-between gap-4">
                  <span className="rounded-full bg-white/10 px-4 py-2 text-xs font-semibold backdrop-blur">
                    {formatEventDate(featuredEvent.eventStartingDate)}
                  </span>

                  {featuredEvent.category?.name && (
                    <span className="max-w-[160px] truncate rounded-full bg-[#C7F36B] px-4 py-2 text-xs font-semibold text-[#18200C]">
                      {featuredEvent.category.name}
                    </span>
                  )}
                </div>

                {/* Bottom */}

                <div className="mt-20 md:mt-32">
                  <h2 className="max-w-xl text-3xl font-semibold tracking-[-0.04em] sm:text-4xl md:text-5xl">
                    {featuredEvent.title}
                  </h2>

                  <div className="mt-5 flex flex-col gap-3 text-sm text-zinc-300 sm:flex-row sm:flex-wrap sm:gap-5 md:mt-6">
                    <span className="flex items-center gap-2">
                      <CalendarDays size={16} className="shrink-0" />

                      {formatEventTime(featuredEvent.eventStartingDate)}
                    </span>

                    <span className="flex items-center gap-2">
                      <MapPin size={16} className="shrink-0" />

                      <span>
                        {featuredEvent.venue?.name}

                        {featuredEvent.venue?.city &&
                          `, ${featuredEvent.venue.city}`}
                      </span>
                    </span>
                  </div>

                  <div className="mt-7 flex items-end justify-between gap-4 md:mt-8">
                    <div>
                      <p className="text-xs text-zinc-400">Starting from</p>

                      <p className="mt-1 text-lg font-semibold sm:text-xl">
                        {formatPrice(featuredEvent.pricing)}
                      </p>
                    </div>

                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white text-black transition duration-300 group-hover:translate-x-1">
                      <ArrowRight size={19} />
                    </div>
                  </div>
                </div>
              </div>
            </Link>

            <div className="flex flex-col gap-4">
              {secondaryEvents?.map((event, index) => (
                <Link
                  key={event._id}
                  to={`/events/${event._id}`}
                  className="group flex min-h-[187px] flex-col justify-between rounded-[26px] border border-black/5 bg-white p-5 transition duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-black/5 sm:p-6 md:rounded-[28px]"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div
                      className={`rounded-2xl px-4 py-3 text-xs font-semibold ${
                        index % 2 === 0
                          ? "bg-[#EEECFF] text-[#635BFF]"
                          : "bg-[#FFF4E5] text-[#A85D00]"
                      }`}
                    >
                      {formatEventDate(event.eventStartingDate)}
                    </div>
 
                    <ArrowRight
                      size={18}
                      className="shrink-0 text-zinc-400 transition duration-300 group-hover:translate-x-1 group-hover:text-black"
                    />
                  </div>

                  <div className="mt-8">
                    {event.category?.name && (
                      <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-zinc-400">
                        {event.category.name}
                      </p>
                    )}

                    <h3 className="text-xl font-semibold tracking-[-0.025em]">
                      {event.title}
                    </h3>

                    <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                      <div>
                        <p className="text-sm text-zinc-500">
                          {event.venue?.name}

                          {event.venue?.city && `, ${event.venue.city}`}
                        </p>

                        <p className="mt-1 text-xs text-zinc-400">
                          {formatEventTime(event.eventStartingDate)}
                        </p>
                      </div>

                      <p className="shrink-0 text-sm font-semibold">
                        {formatPrice(event.pricing)}
                        {getStartingPrice(event.pricing) !== null && "+"}
                      </p>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
};

export default Discover;
