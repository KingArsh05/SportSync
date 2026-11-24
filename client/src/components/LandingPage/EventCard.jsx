import { Link } from "react-router-dom";
import {
  AthleticsIcon,
  FootballIcon,
  BasketballIcon,
  BadmintonIcon,
  CricketIcon,
  VolleyballIcon,
  CalendarIcon,
  ClockIcon,
  LocationIcon,
  UserIcon,
  ChevronRightIcon,
  TrophyIcon,
} from "./svgs";

const SPORT_ICON_MAP = {
  athletics: AthleticsIcon,
  football: FootballIcon,
  basketball: BasketballIcon,
  badminton: BadmintonIcon,
  cricket: CricketIcon,
  volleyball: VolleyballIcon,
};

export default function EventCard({ event }) {
  const getStatusBadge = (status) => {
    switch (status?.toLowerCase()) {
      case "ongoing":
      case "live":
        return {
          bg: "bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400",
          dot: "bg-emerald-500 animate-pulse",
          text: "Live Now",
        };
      case "upcoming":
        return {
          bg: "bg-amber-50 dark:bg-amber-950/50 border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300",
          dot: "bg-amber-500",
          text: "Upcoming",
        };
      case "completed":
        return {
          bg: "bg-stone-100 dark:bg-stone-800 border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-300",
          dot: "bg-stone-400",
          text: "Concluded",
        };
      default:
        return {
          bg: "bg-[#F5ECD5] dark:bg-[#282115] border-[#D8C9A9] dark:border-[#685126] text-[#80520E] dark:text-[#E6C66B]",
          dot: "bg-[#80520E] dark:bg-[#E6C66B]",
          text: status || "Scheduled",
        };
    }
  };

  const statusInfo = getStatusBadge(event.status);
  const SportIcon =
    (event.sportKey && SPORT_ICON_MAP[event.sportKey]) || TrophyIcon;

  return (
    <article className="group relative rounded-2xl p-6 border border-[#E7E0D4] dark:border-[#353025] bg-white dark:bg-[#1B1915] shadow-sm hover:border-[#B48730] dark:hover:border-[#B48730] hover:shadow-md flex flex-col justify-between hover:-translate-y-0.5">
      <div>
        <div className="flex items-center justify-between gap-3 mb-3.5">
          <div className="flex items-center gap-2">
            <div className="flex size-7 items-center justify-center rounded-lg bg-[#F5ECD5] dark:bg-[#282115] text-[#80520E] dark:text-[#E6C66B] shrink-0">
              <SportIcon className="size-4.5" />
            </div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#80520E] dark:text-[#E6C66B]">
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

        <h3 className="text-lg sm:text-xl font-bold mb-2 font-['Outfit'] text-[#201C16] dark:text-[#F5F1E8] group-hover:text-[#80520E] dark:group-hover:text-[#E6C66B]">
          {event.title}
        </h3>

        <p className="text-sm leading-relaxed mb-5 line-clamp-2 text-[#625C50] dark:text-[#BDB6A9]">
          {event.description}
        </p>
      </div>

      <div>
        <div className="pt-4 border-t border-[#E7E0D4] dark:border-[#353025] space-y-2 text-xs font-medium text-[#625C50] dark:text-[#BDB6A9]">
          <div className="flex items-center gap-2">
            <CalendarIcon className="size-4 text-[#80520E] dark:text-[#E6C66B] shrink-0" />
            <span>{event.date}</span>
            <span className="text-[#D8C9A9] dark:text-[#685126]">•</span>
            <ClockIcon className="size-3.5 text-[#80520E] dark:text-[#E6C66B] shrink-0" />
            <span>{event.time}</span>
          </div>

          <div className="flex items-center gap-2">
            <LocationIcon className="size-4 text-[#80520E] dark:text-[#E6C66B] shrink-0" />
            <span className="truncate">{event.venue}</span>
          </div>

          {event.organizer && (
            <div className="flex items-center gap-2">
              <UserIcon className="size-4 text-[#80520E] dark:text-[#E6C66B] shrink-0" />
              <span className="truncate">Organized by {event.organizer}</span>
            </div>
          )}
        </div>

        <div className="mt-5 pt-3 flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-[#80520E] dark:text-[#E6C66B]">
            {event.eventType || "Tournament"}
          </span>

          <Link
            to="/events"
            aria-label={`View details for ${event.title}`}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#80520E] hover:text-[#C49A3A] dark:text-[#E6C66B] dark:hover:text-[#F5D984]"
          >
            <span>View Details</span>
            <ChevronRightIcon className="size-3.5 group-hover:translate-x-1" />
          </Link>
        </div>
      </div>
    </article>
  );
}
