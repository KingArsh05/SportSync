import { useTheme } from "../../context/ThemeContext";

export default function PlatformFeatures() {
  const { darkMode } = useTheme();

  const features = [
    {
      step: "01",
      title: "Event & League Management",
      description:
        "Comprehensive scheduling tools for GNDEC athletic meets, inter-university cups, knockout brackets, and timetable fixtures.",
      icon: "📅",
    },
    {
      step: "02",
      title: "Student Participation Records",
      description:
        "Structured records capturing student athletic attendance, trials, varsity squad selections, and tournament participation history.",
      icon: "🏃‍♂️",
    },
    {
      step: "03",
      title: "Team & Roster Organization",
      description:
        "Dedicated rosters for college varsity teams and department sports clubs, managed directly by faculty coaches and student captains.",
      icon: "👥",
    },
    {
      step: "04",
      title: "Live Scores & Results",
      description:
        "Real-time collegiate match updates, point tallies, leaderboards, and championship results accessible campus-wide.",
      icon: "⚡",
    },
    {
      step: "05",
      title: "Digital Certificates & Honors",
      description:
        "Verified digital merit awards and participation certificates for college athletes, preserving sports achievements digitally.",
      icon: "🎖️",
    },
    {
      step: "06",
      title: "Historical Records & Archives",
      description:
        "Preserve Guru Nanak Dev Engineering College's athletic heritage with structured records of trophies, medals, and university records.",
      icon: "🏛️",
    },
  ];

  return (
    <section id="features" aria-label="GNDEC Sports Platform Ecosystem" className="py-16 sm:py-20 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header with Semantic H2 */}
        <div className="text-center max-w-3xl mx-auto mb-14">
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-cyan-500 mb-2">
            <span aria-hidden="true">●</span>
            <span>Digital Sports Platform</span>
          </div>
          <h2
            className={`text-3xl sm:text-4xl lg:text-5xl font-black font-['Outfit'] tracking-tight ${
              darkMode ? "text-white" : "text-slate-900"
            }`}
          >
            Everything. One Arena.
          </h2>
          <p
            className={`mt-3 text-base sm:text-lg ${
              darkMode ? "text-slate-400" : "text-slate-600"
            }`}
          >
            Events → Participation → Competition → Achievement → Record.
            GNDEC Sports unifies college athletics into an accessible digital hub.
          </p>
        </div>

        {/* Feature Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {features.map((feat) => (
            <article
              key={feat.step}
              className={`relative rounded-3xl p-7 transition-all duration-200 border group hover:-translate-y-0.5 ${
                darkMode
                  ? "bg-[#091427]/80 border-slate-800/90 hover:border-cyan-500/40 hover:shadow-lg"
                  : "bg-white border-slate-200/90 hover:border-blue-400 hover:shadow-md"
              }`}
            >
              {/* Step indicator & Icon */}
              <div className="flex items-center justify-between mb-5">
                <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl bg-cyan-500/10 border border-cyan-500/20">
                  <span role="img" aria-label={feat.title}>{feat.icon}</span>
                </div>
                <span
                  className={`text-xs font-bold font-mono tracking-widest ${
                    darkMode ? "text-slate-500" : "text-slate-400"
                  }`}
                >
                  {feat.step}
                </span>
              </div>

              {/* Semantic H3 */}
              <h3
                className={`text-xl font-bold font-['Outfit'] mb-2.5 transition-colors ${
                  darkMode
                    ? "text-white group-hover:text-cyan-300"
                    : "text-slate-900 group-hover:text-blue-600"
                }`}
              >
                {feat.title}
              </h3>

              {/* Description */}
              <p
                className={`text-sm leading-relaxed ${
                  darkMode ? "text-slate-400" : "text-slate-600"
                }`}
              >
                {feat.description}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
