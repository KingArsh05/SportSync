import { Link } from "react-router-dom";
import {
  FootballIcon,
  AthleticsIcon,
  BasketballIcon,
  BadmintonIcon,
  CricketIcon,
  VolleyballIcon,
  TableTennisIcon,
  ChessIcon,
  ArrowRightIcon,
} from "./svgs";

const SPORTS_CATEGORIES = [
  {
    id: "football",
    name: "Football",
    icon: FootballIcon,
    tagline: "Varsity squads & departmental leagues at GNDEC grounds.",
    teamsCount: 8,
    upcomingCount: 2,
  },
  {
    id: "athletics",
    name: "Track & Athletics",
    icon: AthleticsIcon,
    tagline: "Sprints, middle-distance, relays, jumps & throws.",
    teamsCount: 12,
    upcomingCount: 4,
  },
  {
    id: "basketball",
    name: "Basketball",
    icon: BasketballIcon,
    tagline: "Indoor hardwood courts with regular collegiate leagues.",
    teamsCount: 6,
    upcomingCount: 1,
  },
  {
    id: "badminton",
    name: "Badminton",
    icon: BadmintonIcon,
    tagline: "Singles and doubles championships in GNDEC indoor halls.",
    teamsCount: 10,
    upcomingCount: 2,
  },
  {
    id: "cricket",
    name: "Cricket",
    icon: CricketIcon,
    tagline: "Inter-college championships, leather-ball tournaments.",
    teamsCount: 8,
    upcomingCount: 1,
  },
  {
    id: "volleyball",
    name: "Volleyball",
    icon: VolleyballIcon,
    tagline: "Intramural cups and state university athletic qualifiers.",
    teamsCount: 6,
    upcomingCount: 1,
  },
  {
    id: "table-tennis",
    name: "Table Tennis",
    icon: TableTennisIcon,
    tagline: "Precision indoor rallies and collegiate opens.",
    teamsCount: 8,
    upcomingCount: 0,
  },
  {
    id: "chess",
    name: "Chess & Mind Sports",
    icon: ChessIcon,
    tagline: "Classical, rapid and blitz inter-department championships.",
    teamsCount: 4,
    upcomingCount: 1,
  },
];

export default function SportsCategories() {
  return (
    <section
      id="sports"
      aria-label="GNDEC Sports Disciplines"
      className="py-16 sm:py-20 relative"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#80520E] dark:text-[#E6C66B] mb-2">
            <span aria-hidden="true">●</span>
            <span>Varsity & Departmental Teams</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-black font-['Outfit'] tracking-tight text-[#201C16] dark:text-[#F5F1E8]">
            GNDEC Sports Disciplines
          </h2>
          <p className="mt-2 text-sm sm:text-base text-[#625C50] dark:text-[#BDB6A9]">
            From field athletics to indoor collegiate tournaments, Guru Nanak
            Dev Engineering College empowers student athletes to compete at
            university and national levels.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
          {SPORTS_CATEGORIES.map((sport) => {
            const Icon = sport.icon;
            return (
              <Link
                key={sport.id}
                to="/sports"
                aria-label={`Explore ${sport.name} teams and fixtures at GNDEC`}
                className="group relative rounded-2xl p-5 sm:p-6 border border-[#E7E0D4] dark:border-[#353025] bg-white dark:bg-[#1B1915] shadow-xs hover:border-[#B48730] dark:hover:border-[#B48730] hover:bg-[#F5ECD5]/20 dark:hover:bg-[#282115]/30 flex flex-col justify-between hover:-translate-y-0.5"
              >
                <div>
                  <div className="flex items-center justify-between mb-3.5">
                    <div className="flex size-12 items-center justify-center rounded-xl bg-[#F5ECD5] dark:bg-[#282115] text-[#80520E] dark:text-[#E6C66B]">
                      <Icon className="size-7 shrink-0" />
                    </div>
                    {sport.upcomingCount > 0 && (
                      <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full border border-[#D8C9A9] bg-[#F5ECD5] text-[#80520E] dark:border-[#685126] dark:bg-[#282115] dark:text-[#E6C66B]">
                        {sport.upcomingCount} Active
                      </span>
                    )}
                  </div>

                  <h3 className="font-bold text-base sm:text-lg font-['Outfit'] mb-1 text-[#201C16] dark:text-[#F5F1E8] group-hover:text-[#80520E] dark:group-hover:text-[#E6C66B]">
                    {sport.name}
                  </h3>

                  <p className="text-xs leading-relaxed line-clamp-2 text-[#625C50] dark:text-[#BDB6A9]">
                    {sport.tagline}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-[#E7E0D4] dark:border-[#353025] flex items-center justify-between text-[11px] font-semibold text-[#756A55] dark:text-[#A49B8B]">
                  <span>{sport.teamsCount} Teams</span>
                  <span className="inline-flex items-center gap-1 text-[#80520E] dark:text-[#E6C66B] group-hover:translate-x-1">
                    <span>Explore</span>
                    <ArrowRightIcon className="size-3" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
