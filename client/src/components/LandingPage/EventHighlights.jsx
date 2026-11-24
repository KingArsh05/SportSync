import { useState } from "react";
import EventCard from "./EventCard";
import { CalendarIcon, LocationIcon, TrophyIcon } from "./svgs";

const EVENTS = [
  {
    id: "gndec-evt-1",
    title: "GNDEC Annual Athletic Meet 2026",
    sport: "Athletics & Track",
    sportKey: "athletics",
    date: "March 28, 2026",
    time: "08:30 AM",
    venue: "GNDEC Main Sports Stadium",
    eventType: "State Invitational",
    status: "Upcoming",
    isFeatured: true,
    organizer: "GNDEC Physical Education Dept",
    description:
      "Guru Nanak Dev Engineering College's flagship track & field championship uniting collegiate athletes in sprints, 4x100m relays, long jump, javelin, and shot put.",
  },
  {
    id: "gndec-evt-2",
    title: "Inter-Department Football Tournament",
    sport: "Football",
    sportKey: "football",
    date: "March 22, 2026",
    time: "04:00 PM",
    venue: "GNDEC Football Ground",
    eventType: "Knockout Cup",
    status: "Upcoming",
    isFeatured: false,
    organizer: "GNDEC Sports Council",
    description:
      "Computer Science & Engineering vs Mechanical Engineering squads face off in the semi-finals for the college championship cup.",
  },
  {
    id: "gndec-evt-3",
    title: "Collegiate Basketball League Match",
    sport: "Basketball",
    sportKey: "basketball",
    date: "March 18, 2026",
    time: "05:30 PM",
    venue: "Indoor Sports Complex - Court 1",
    eventType: "Intra-College League",
    status: "Ongoing",
    isFeatured: false,
    organizer: "GNDEC Basketball Club",
    description:
      "Civil Engineering vs Electrical Engineering in a high-intensity quarter-final fixture. Live attendance open at courtside.",
  },
  {
    id: "gndec-evt-4",
    title: "All-College Badminton Open Trophy",
    sport: "Badminton",
    sportKey: "badminton",
    date: "April 05, 2026",
    time: "10:00 AM",
    venue: "GNDEC Gymnasium Hall",
    eventType: "Tournament",
    status: "Upcoming",
    isFeatured: false,
    organizer: "Racquet Sports Board",
    description:
      "Men's & Women's singles and doubles knockout open. Trophies, college merit certificates, and university team trial points.",
  },
  {
    id: "gndec-evt-5",
    title: "IKGPTU Inter-College Cricket Championship",
    sport: "Cricket",
    sportKey: "cricket",
    date: "April 12, 2026",
    time: "09:00 AM",
    venue: "GNDEC Cricket Pavilion",
    eventType: "University Tournament",
    status: "Upcoming",
    isFeatured: false,
    organizer: "Varsity Cricket Board",
    description:
      "16 premier engineering college cricket teams battle in the 12th edition of the state university cricket cup.",
  },
  {
    id: "gndec-evt-6",
    title: "State Inter-Collegiate Volleyball Cup",
    sport: "Volleyball",
    sportKey: "volleyball",
    date: "March 10, 2026",
    time: "03:00 PM",
    venue: "East Sports Arena",
    eventType: "State Tournament",
    status: "Completed",
    isFeatured: false,
    organizer: "GNDEC Sports Board",
    description:
      "GNDEC varsity volleyball team secured the championship in straight sets (3-0), lifting the state engineering trophy.",
  },
];

const CATEGORIES = [
  { id: "all", label: "All Events" },
  { id: "upcoming", label: "Upcoming" },
  { id: "ongoing", label: "Live / In Progress" },
  { id: "completed", label: "Recent Results" },
];

export default function EventHighlights() {
  const [activeFilter, setActiveFilter] = useState("all");

  const filteredEvents =
    activeFilter === "all"
      ? EVENTS
      : EVENTS.filter((e) => e.status?.toLowerCase() === activeFilter);

  const featuredEvent = EVENTS.find((e) => e.isFeatured) || EVENTS[0];

  return (
    <section
      id="events"
      aria-label="GNDEC Sports Events"
      className="py-16 sm:py-20 relative"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-6">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#80520E] dark:text-[#E6C66B] mb-2">
              <span aria-hidden="true">●</span>
              <span>Latest from the Arena</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-black font-['Outfit'] tracking-tight text-[#201C16] dark:text-[#F5F1E8]">
              What's Happening in GNDEC Sports
            </h2>
            <p className="mt-2 text-sm sm:text-base max-w-xl text-[#625C50] dark:text-[#BDB6A9]">
              Browse live matches, upcoming inter-college championships, and
              departmental sports leagues announced by faculty coaches and
              sports directors.
            </p>
          </div>

          <div
            className="flex flex-wrap gap-2"
            role="group"
            aria-label="Filter events by status"
          >
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveFilter(cat.id)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${activeFilter === cat.id ? "bg-linear-to-r from-[#F0D27D] via-[#D4AF37] to-[#C49A3A] text-[#211A0D] shadow-sm scale-[1.02]" : "border border-[#E7E0D4] bg-white text-[#625C50] hover:bg-[#F5ECD5] hover:text-[#80520E] dark:border-[#353025] dark:bg-[#1B1915] dark:text-[#BDB6A9] dark:hover:bg-[#282115] dark:hover:text-[#E6C66B]"}`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {featuredEvent && activeFilter === "all" && (
          <div className="relative rounded-3xl p-6 sm:p-10 mb-8 overflow-hidden border border-[#D8C9A9] dark:border-[#685126] bg-gradient-to-br from-white to-[#F5ECD5] dark:from-[#1B1915] dark:to-[#282115] shadow-sm">
            <div className="relative z-10 max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-semibold uppercase tracking-wider border border-[#D8C9A9] bg-[#F5ECD5] text-[#80520E] dark:border-[#685126] dark:bg-[#282115] dark:text-[#E6C66B] mb-4">
                <span className="w-1.5 h-1.5 rounded-full bg-[#A47724] dark:bg-[#E6C66B]" />
                Featured Championship
              </div>

              <h3 className="text-2xl sm:text-3xl font-black font-['Outfit'] mb-3 text-[#201C16] dark:text-[#F5F1E8]">
                {featuredEvent.title}
              </h3>

              <p className="text-sm sm:text-base mb-5 leading-relaxed text-[#625C50] dark:text-[#BDB6A9]">
                {featuredEvent.description}
              </p>

              <div className="flex flex-wrap items-center gap-5 text-xs font-semibold text-[#625C50] dark:text-[#BDB6A9]">
                <div className="flex items-center gap-1.5">
                  <CalendarIcon className="size-4 text-[#80520E] dark:text-[#E6C66B]" />
                  <span>{featuredEvent.date}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <LocationIcon className="size-4 text-[#80520E] dark:text-[#E6C66B]" />
                  <span>{featuredEvent.venue}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <TrophyIcon className="size-4 text-[#80520E] dark:text-[#E6C66B]" />
                  <span>{featuredEvent.sport}</span>
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredEvents.map((evt) => (
            <EventCard key={evt.id} event={evt} />
          ))}
        </div>
      </div>
    </section>
  );
}
