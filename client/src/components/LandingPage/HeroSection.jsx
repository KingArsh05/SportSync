import { Link } from "react-router-dom";
import { useTheme } from "../../context/ThemeContext";
import HeroVisual from "./HeroVisual";

export default function HeroSection({ onExploreClick }) {
  const { darkMode } = useTheme();

  return (
    <section className="relative min-h-[85vh] flex items-center justify-center pt-24 sm:pt-28 pb-14 overflow-hidden">
      {/* Dynamic Background Glow - GPU accelerated with low overhead */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {darkMode ? (
          <>
            <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-137.5 h-87.5 rounded-full blur-[100px] bg-cyan-600/10" />
            <div className="absolute top-1/3 -left-20 w-72 h-72 rounded-full blur-[90px] bg-blue-700/15" />
          </>
        ) : (
          <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-137.5 h-87.5 rounded-full blur-[90px] bg-cyan-200/30" />
        )}
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
          {/* Left Column: Copy & CTAs */}
          <div className="lg:col-span-7 text-center lg:text-left">
            {/* Eyebrow / Institutional Tag */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold tracking-wide uppercase mb-5 border select-none cursor-default bg-cyan-500/10 border-cyan-500/30 text-cyan-500">
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
              <span>Guru Nanak Dev Engineering College</span>
            </div>

            {/* Main Single H1 for the entire page (Strict SEO Hierarchy) */}
            <h1
              className={`text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-[1.1] mb-5 font-['Outfit'] ${
                darkMode ? "text-white" : "text-slate-950"
              }`}
            >
              Where College Sports{" "}
              <span className="bg-linear-to-r from-cyan-400 via-blue-500 to-indigo-500 bg-clip-text text-transparent">
                Come Together.
              </span>
            </h1>

            {/* Supporting Copy mentioning GNDEC naturally */}
            <p
              className={`text-base sm:text-lg max-w-2xl mx-auto lg:mx-0 mb-7 leading-relaxed ${
                darkMode ? "text-slate-300" : "text-slate-600"
              }`}
            >
              The official sports ecosystem of Guru Nanak Dev Engineering College.
              Track athletic events, student participation records, varsity teams,
              and university championship achievements in one digital arena.
            </p>

            {/* Athletic Value Pillars */}
            <div
              className={`flex flex-wrap items-center justify-center lg:justify-start gap-y-2 gap-x-3 text-xs font-semibold uppercase tracking-wider mb-8 ${
                darkMode ? "text-slate-400" : "text-slate-500"
              }`}
            >
              <span>Events</span>
              <span>•</span>
              <span>Teams</span>
              <span>•</span>
              <span>Participation</span>
              <span>•</span>
              <span>Achievements</span>
              <span>•</span>
              <span>Records</span>
            </div>

            {/* Primary & Secondary Action Buttons with Standardized Height (h-12) and Padding (px-7 py-3) */}
            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5">
              <button
                type="button"
                onClick={onExploreClick}
                className="w-full sm:w-auto inline-flex h-12 items-center justify-center gap-2.5 px-7 py-3 rounded-full font-bold text-sm text-white transition-all duration-200 shadow-lg shadow-cyan-500/25 hover:shadow-cyan-500/40 hover:scale-[1.02] active:scale-[0.98] bg-linear-to-r from-cyan-500 via-blue-600 to-indigo-600 cursor-pointer"
              >
                <span>Explore Events</span>
                <svg
                  className="w-4 h-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  aria-hidden="true"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 14l-7 7m0 0l-7-7m7 7V3" />
                </svg>
              </button>

              <Link
                to="/login"
                className={`w-full sm:w-auto inline-flex h-12 items-center justify-center gap-2 px-7 py-3 rounded-full font-bold text-sm transition-all duration-200 border cursor-pointer hover:scale-[1.02] active:scale-[0.98] ${
                  darkMode
                    ? "bg-[#091427]/90 text-white border-cyan-500/30 hover:bg-[#0E1E3A] hover:border-cyan-400 shadow-sm"
                    : "bg-white text-slate-900 border-slate-300 hover:bg-slate-50 hover:border-slate-400 shadow-sm"
                }`}
              >
                <span>Portal Login</span>
                <svg
                  className="w-4 h-4 text-cyan-500"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth="2"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1"
                  />
                </svg>
              </Link>
            </div>
          </div>

          {/* Right Column: Hero Visual with animated 3D perspective & orbital geometry */}
          <div className="lg:col-span-5 flex justify-center">
            <HeroVisual />
          </div>
        </div>
      </div>
    </section>
  );
}
