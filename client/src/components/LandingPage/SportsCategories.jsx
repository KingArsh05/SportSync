import { Link } from "react-router-dom";
import { useTheme } from "../../context/ThemeContext";

export default function SportsCategories({ sports = [] }) {
  const { darkMode } = useTheme();

  return (
    <section id="sports" aria-label="GNDEC Sports Disciplines" className="py-16 sm:py-20 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header with Semantic H2 */}
        <div className="text-center max-w-2xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-cyan-500 mb-2">
            <span aria-hidden="true">●</span>
            <span>Varsity & Departmental Teams</span>
          </div>
          <h2
            className={`text-3xl sm:text-4xl font-black font-['Outfit'] tracking-tight ${
              darkMode ? "text-white" : "text-slate-900"
            }`}
          >
            GNDEC Sports Disciplines
          </h2>
          <p
            className={`mt-2 text-sm sm:text-base ${
              darkMode ? "text-slate-400" : "text-slate-600"
            }`}
          >
            From field athletics to indoor collegiate tournaments, Guru Nanak Dev Engineering College
            empowers student athletes to compete at university and national levels.
          </p>
        </div>

        {/* Sports Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
          {sports.map((sport) => (
            <Link
              key={sport.id}
              to="/sports"
              aria-label={`Explore ${sport.name} teams and fixtures at GNDEC`}
              className={`group relative rounded-2xl p-5 sm:p-6 transition-all duration-200 border flex flex-col justify-between hover:-translate-y-0.5 ${
                darkMode
                  ? "bg-[#091427]/80 border-slate-800/80 hover:border-cyan-500/40 hover:bg-[#0C1B35]"
                  : "bg-white border-slate-200 hover:border-blue-300 hover:bg-slate-50 shadow-xs"
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-3.5">
                  <span className="text-3xl sm:text-4xl" role="img" aria-label={sport.name}>
                    {sport.icon}
                  </span>
                  {sport.upcomingCount > 0 && (
                    <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-cyan-500/15 text-cyan-400 border border-cyan-500/30">
                      {sport.upcomingCount} Active
                    </span>
                  )}
                </div>

                {/* Semantic H3 */}
                <h3
                  className={`font-bold text-base sm:text-lg font-['Outfit'] mb-1 transition-colors ${
                    darkMode ? "text-white group-hover:text-cyan-300" : "text-slate-900 group-hover:text-blue-600"
                  }`}
                >
                  {sport.name}
                </h3>

                <p
                  className={`text-xs leading-relaxed line-clamp-2 ${
                    darkMode ? "text-slate-400" : "text-slate-500"
                  }`}
                >
                  {sport.tagline}
                </p>
              </div>

              <div
                className={`mt-4 pt-3 border-t flex items-center justify-between text-[11px] font-semibold ${
                  darkMode ? "border-slate-800 text-slate-400" : "border-slate-100 text-slate-500"
                }`}
              >
                <span>{sport.teamsCount} Teams</span>
                <span className="text-cyan-500 group-hover:translate-x-1 transition-transform">
                  Explore →
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
