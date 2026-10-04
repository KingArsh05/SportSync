import { Link } from "react-router-dom";
import { useTheme } from "../../context/ThemeContext";

export default function AchievementsSection() {
  const { darkMode } = useTheme();

  const achievements = [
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

  return (
    <section id="achievements" aria-label="GNDEC Sports Achievements" className="py-16 sm:py-20 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header with Semantic H2 */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-6">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-cyan-500 mb-2">
              <span aria-hidden="true">●</span>
              <span>Sporting Excellence</span>
            </div>
            <h2
              className={`text-3xl sm:text-4xl font-black font-['Outfit'] tracking-tight ${
                darkMode ? "text-white" : "text-slate-900"
              }`}
            >
              Recent Honors & Records
            </h2>
            <p
              className={`mt-2 text-sm sm:text-base max-w-xl ${
                darkMode ? "text-slate-400" : "text-slate-600"
              }`}
            >
              Honoring collegiate champions, individual athletic milestones, and Guru Nanak Dev Engineering College's proud sporting tradition.
            </p>
          </div>

          <Link
            to="/achievements"
            aria-label="View GNDEC Sports Hall of Fame"
            className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-cyan-500 hover:text-cyan-400 transition-colors"
          >
            <span>View Sports Hall of Fame</span>
            <span aria-hidden="true">→</span>
          </Link>
        </div>

        {/* Editorial Achievement Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
          {achievements.map((item, idx) => (
            <article
              key={idx}
              className={`rounded-3xl p-7 border flex flex-col justify-between transition-all duration-200 hover:-translate-y-0.5 ${
                darkMode
                  ? "bg-[#09152B]/80 border-slate-800/80 hover:border-cyan-500/40 hover:shadow-lg"
                  : "bg-white border-slate-200 hover:border-blue-300 hover:shadow-md"
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-3.5">
                  <span
                    className={`text-xs font-bold font-mono tracking-widest ${
                      darkMode ? "text-cyan-400" : "text-blue-600"
                    }`}
                  >
                    {item.year}
                  </span>
                  <span className="text-[11px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-400 border border-amber-500/30">
                    {item.badge}
                  </span>
                </div>

                <div
                  className={`text-xs font-semibold uppercase tracking-wider mb-2 ${
                    darkMode ? "text-slate-400" : "text-slate-500"
                  }`}
                >
                  {item.category}
                </div>

                {/* Semantic H3 */}
                <h3
                  className={`text-xl font-bold font-['Outfit'] mb-3 ${
                    darkMode ? "text-white" : "text-slate-900"
                  }`}
                >
                  {item.title}
                </h3>

                <p
                  className={`text-sm leading-relaxed mb-6 ${
                    darkMode ? "text-slate-400" : "text-slate-600"
                  }`}
                >
                  {item.description}
                </p>
              </div>

              <div
                className={`pt-4 border-t flex items-center justify-between font-mono font-bold text-sm ${
                  darkMode ? "border-slate-800 text-cyan-300" : "border-slate-100 text-blue-600"
                }`}
              >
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
