import { Link } from "react-router-dom";
import { ArrowRightIcon, AwardIcon } from "./svgs";

const ACHIEVEMENTS = [
  {
    year: "2026",
    title: "All-University Football Championship",
    category: "Inter-College Gold",
    description:
      "GNDEC Varsity Men's Football squad clinched the state inter-college university trophy with an unbeaten tournament run.",
    badge: "Champions",
    stat: "1st of 32 Teams",
  },
  {
    year: "2025",
    title: "Inter-Collegiate Athletics Meet",
    category: "Track Record",
    description:
      "College sprinter established a university 100m sprint record of 10.42 seconds, qualifying for the national collegiate trials.",
    badge: "College Record",
    stat: "10.42s Sprint",
  },
  {
    year: "2025",
    title: "State Inter-Collegiate Badminton Shield",
    category: "Doubles Trophy",
    description:
      "GNDEC Women's Doubles secured the runner-up silver shield in the state university sports championship finals.",
    badge: "Silver Medal",
    stat: "Runners Up",
  },
];

export default function AchievementsSection() {
  return (
    <section
      id="achievements"
      aria-label="GNDEC Sports Achievements"
      className="py-16 sm:py-20 relative"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-6">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#80520E] dark:text-[#E6C66B] mb-2">
              <span aria-hidden="true">●</span>
              <span>Sporting Excellence</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-black font-['Outfit'] tracking-tight text-[#201C16] dark:text-[#F5F1E8]">
              Recent Honors & Records
            </h2>
            <p className="mt-2 text-sm sm:text-base max-w-xl text-[#625C50] dark:text-[#BDB6A9]">
              Honoring collegiate champions, individual athletic milestones, and
              Guru Nanak Dev Engineering College's proud sporting tradition.
            </p>
          </div>

          <Link
            to="/achievements"
            aria-label="View GNDEC Sports Hall of Fame"
            className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#80520E] hover:text-[#C49A3A] dark:text-[#E6C66B] dark:hover:text-[#F5D984]"
          >
            <span>View Sports Hall of Fame</span>
            <ArrowRightIcon className="size-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
          {ACHIEVEMENTS.map((item, idx) => (
            <article
              key={idx}
              className="rounded-3xl p-7 border border-[#D8C9A9] dark:border-[#685126] bg-white dark:bg-[#1B1915] shadow-sm hover:border-[#B48730] dark:hover:border-[#B48730] hover:shadow-md flex flex-col justify-between hover:-translate-y-0.5"
            >
              <div>
                <div className="flex items-center justify-between mb-3.5">
                  <span className="text-xs font-bold font-mono tracking-widest text-[#80520E] dark:text-[#E6C66B]">
                    {item.year}
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-[#F5ECD5] text-[#80520E] border border-[#D8C9A9] dark:bg-[#282115] dark:text-[#E6C66B] dark:border-[#685126]">
                    <AwardIcon className="size-3.5" />
                    <span>{item.badge}</span>
                  </span>
                </div>

                <div className="text-xs font-semibold uppercase tracking-wider mb-2 text-[#756A55] dark:text-[#A49B8B]">
                  {item.category}
                </div>

                <h3 className="text-xl font-bold font-['Outfit'] mb-3 text-[#201C16] dark:text-[#F5F1E8]">
                  {item.title}
                </h3>

                <p className="text-sm leading-relaxed mb-6 text-[#625C50] dark:text-[#BDB6A9]">
                  {item.description}
                </p>
              </div>

              <div className="pt-4 border-t border-[#E7E0D4] dark:border-[#353025] flex items-center justify-between font-mono font-bold text-sm text-[#80520E] dark:text-[#E6C66B]">
                <span>Result</span>
                <span>{item.stat}</span>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
