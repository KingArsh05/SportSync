import { useState } from "react";
import { Link } from "react-router-dom";
import { useTheme } from "../../context/ThemeContext";
import EventCard from "./EventCard";

export default function EventHighlights({
  events = [],
  loading = false,
  error = null,
}) {
  const { darkMode } = useTheme();
  const [activeFilter, setActiveFilter] = useState("all");

  const categories = [
    { id: "all", label: "All Events" },
    { id: "upcoming", label: "Upcoming" },
    { id: "ongoing", label: "Live / In Progress" },
    { id: "completed", label: "Recent Results" },
  ];

  const filteredEvents = events.filter((e) => {
    if (activeFilter === "all") return true;
    return e.status?.toLowerCase() === activeFilter;
  });

  const featuredEvent = events.find((e) => e.isFeatured) || events[0];

  return (
    <section id="events" aria-label="GNDEC Sports Events" className="py-16 sm:py-20 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header with Semantic H2 */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-6">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-cyan-500 mb-2">
              <span aria-hidden="true">●</span>
              <span>Latest from the Arena</span>
            </div>
            <h2
              className={`text-3xl sm:text-4xl font-black font-['Outfit'] tracking-tight ${
                darkMode ? "text-white" : "text-slate-900"
              }`}
            >
              What's Happening in GNDEC Sports
            </h2>
            <p
              className={`mt-2 text-sm sm:text-base max-w-xl ${
                darkMode ? "text-slate-400" : "text-slate-600"
              }`}
            >
              Browse live matches, upcoming inter-college championships, and
              departmental sports leagues announced by faculty coaches and sports directors.
            </p>
          </div>

          {/* Filter Buttons */}
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter events by status">
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveFilter(cat.id)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all duration-150 cursor-pointer ${
                  activeFilter === cat.id
                    ? "bg-cyan-500 text-slate-950 shadow-sm scale-[1.02]"
                    : darkMode
                    ? "bg-slate-800/80 text-slate-300 hover:bg-slate-700/80 border border-slate-700/60"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200 border border-slate-200"
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* Loading State Skeleton (Prevents CLS) */}
        {loading && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className={`rounded-2xl p-6 border animate-pulse h-64 ${
                  darkMode ? "bg-slate-900/60 border-slate-800" : "bg-slate-100 border-slate-200"
                }`}
              />
            ))}
          </div>
        )}

        {/* Error State Fallback UI */}
        {!loading && error && (
          <div
            className={`text-center py-10 px-4 rounded-2xl border mb-6 ${
              darkMode ? "bg-[#0A162B] border-red-500/20 text-slate-300" : "bg-red-50 border-red-200 text-slate-700"
            }`}
          >
            <p className="font-semibold text-sm">Unable to load live schedule from server right now.</p>
            <p className="text-xs text-slate-500 mt-1">Displaying current collegiate schedule fixtures below.</p>
          </div>
        )}

        {/* Featured Banner with Semantic H3 */}
        {!loading && featuredEvent && activeFilter === "all" && (
          <div
            className={`relative rounded-3xl p-6 sm:p-10 mb-8 overflow-hidden border transition-all duration-200 ${
              darkMode
                ? "bg-linear-to-r from-[#0B172E] via-[#0E2042] to-[#0A162C] border-cyan-500/30 shadow-xl shadow-cyan-500/5"
                : "bg-linear-to-r from-blue-50 via-cyan-50/50 to-indigo-50 border-blue-200 shadow-md"
            }`}
          >
            <div className="relative z-10 max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-cyan-500/20 text-cyan-400 border border-cyan-500/40 mb-4">
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                Featured Championship
              </div>

              <h3
                className={`text-2xl sm:text-3xl font-black font-['Outfit'] mb-3 ${
                  darkMode ? "text-white" : "text-slate-900"
                }`}
              >
                {featuredEvent.title}
              </h3>

              <p
                className={`text-sm sm:text-base mb-5 leading-relaxed ${
                  darkMode ? "text-slate-300" : "text-slate-700"
                }`}
              >
                {featuredEvent.description}
              </p>

              <div className="flex flex-wrap items-center gap-4 text-xs font-semibold mb-6">
                <span className={darkMode ? "text-slate-300" : "text-slate-700"}>
                  📅 {featuredEvent.date}
                </span>
                <span className={darkMode ? "text-slate-300" : "text-slate-700"}>
                  📍 {featuredEvent.venue}
                </span>
                <span className={darkMode ? "text-slate-300" : "text-slate-700"}>
                  🏆 {featuredEvent.sport}
                </span>
              </div>

              <Link
                to="/events"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs text-white bg-linear-to-r from-cyan-500 to-blue-600 shadow-md hover:scale-[1.02] active:scale-[0.98] transition-transform cursor-pointer"
              >
                <span>View Full Fixture Schedule</span>
                <span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>
        )}

        {/* Event Cards Grid */}
        {!loading && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredEvents.map((evt) => (
              <EventCard key={evt.id} event={evt} />
            ))}
          </div>
        )}

        {/* View All Events Navigation Footer */}
        <div className="mt-12 text-center">
          <Link
            to="/events"
            className={`inline-flex h-12 items-center justify-center gap-2 px-7 py-3 rounded-full font-bold text-sm border transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] ${
              darkMode
                ? "bg-[#09152C] text-cyan-300 border-cyan-500/30 hover:border-cyan-400 hover:bg-[#0C1E3F] shadow-sm"
                : "bg-white text-blue-700 border-blue-200 hover:bg-blue-50 shadow-sm"
            }`}
          >
            <span>Browse All GNDEC College Sports Events</span>
            <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
