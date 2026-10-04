import { Link } from "react-router-dom";
import { useTheme } from "../../context/ThemeContext";

export default function EventCard({ event }) {
  const { darkMode } = useTheme();

  const getStatusBadge = (status) => {
    switch (status?.toLowerCase()) {
      case "ongoing":
      case "live":
        return {
          bg: "bg-emerald-500/10 border-emerald-500/30 text-emerald-400",
          dot: "bg-emerald-400 animate-pulse",
          text: "Live Now",
        };
      case "upcoming":
        return {
          bg: "bg-cyan-500/10 border-cyan-500/30 text-cyan-400",
          dot: "bg-cyan-400",
          text: "Upcoming",
        };
      case "completed":
        return {
          bg: "bg-slate-500/10 border-slate-500/30 text-slate-400",
          dot: "bg-slate-400",
          text: "Concluded",
        };
      default:
        return {
          bg: "bg-blue-500/10 border-blue-500/30 text-blue-400",
          dot: "bg-blue-400",
          text: status || "Scheduled",
        };
    }
  };

  const statusInfo = getStatusBadge(event.status);

  return (
    <article
      className={`group relative rounded-2xl p-6 transition-all duration-200 border flex flex-col justify-between hover:-translate-y-0.5 ${
        darkMode
          ? "bg-[#091427]/85 border-slate-800/80 hover:border-cyan-500/40 hover:shadow-lg hover:shadow-cyan-500/5"
          : "bg-white border-slate-200/90 hover:border-blue-400 hover:shadow-md"
      }`}
    >
      <div>
        {/* Top Header: Sport Category Tag & Status Badge */}
        <div className="flex items-center justify-between gap-3 mb-3.5">
          <div className="flex items-center gap-2">
            <span className="text-xl" role="img" aria-label={event.sport || "Sport"}>
              {event.sportIcon || "🏅"}
            </span>
            <span
              className={`text-xs font-bold uppercase tracking-wider ${
                darkMode ? "text-cyan-400" : "text-blue-600"
              }`}
            >
              {event.sport || "Inter-College"}
            </span>
          </div>

          <div
            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${statusInfo.bg}`}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${statusInfo.dot}`} />
            <span>{statusInfo.text}</span>
          </div>
        </div>

        {/* Heading Level H3 (Semantic Hierarchy: H1 Hero -> H2 Section -> H3 Cards) */}
        <h3
          className={`text-lg sm:text-xl font-bold mb-2 font-['Outfit'] transition-colors ${
            darkMode
              ? "text-white group-hover:text-cyan-300"
              : "text-slate-900 group-hover:text-blue-600"
          }`}
        >
          {event.title}
        </h3>

        {/* Description */}
        <p
          className={`text-sm leading-relaxed mb-5 line-clamp-2 ${
            darkMode ? "text-slate-400" : "text-slate-600"
          }`}
        >
          {event.description}
        </p>
      </div>

      <div>
        {/* Event Logistics (Date, Time, Venue) */}
        <div
          className={`pt-4 border-t space-y-2 text-xs font-medium ${
            darkMode ? "border-slate-800 text-slate-300" : "border-slate-100 text-slate-600"
          }`}
        >
          <div className="flex items-center gap-2">
            <svg
              className="w-4 h-4 text-cyan-500 shrink-0"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
              />
            </svg>
            <span>{event.date} • {event.time}</span>
          </div>

          <div className="flex items-center gap-2">
            <svg
              className="w-4 h-4 text-cyan-500 shrink-0"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
              />
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
              />
            </svg>
            <span className="truncate">{event.venue}</span>
          </div>

          {event.organizer && (
            <div className="flex items-center gap-2">
              <svg
                className="w-4 h-4 text-cyan-500 shrink-0"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                />
              </svg>
              <span className="truncate">Organized by {event.organizer}</span>
            </div>
          )}
        </div>

        {/* Action Link using React Router Link without hash fragments */}
        <div className="mt-5 pt-3 flex items-center justify-between">
          <span
            className={`text-xs font-bold uppercase tracking-wider ${
              darkMode ? "text-cyan-400" : "text-blue-600"
            }`}
          >
            {event.eventType || "Tournament"}
          </span>

          <Link
            to="/events"
            aria-label={`View details for ${event.title}`}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-cyan-500 group-hover:text-cyan-400 transition-colors"
          >
            <span>View Details</span>
            <svg
              className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="2.5"
              aria-hidden="true"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
            </svg>
          </Link>
        </div>
      </div>
    </article>
  );
}
