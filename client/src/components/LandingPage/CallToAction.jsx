import { Link } from "react-router-dom";
import { useTheme } from "../../context/ThemeContext";

export default function CallToAction() {
  const { darkMode } = useTheme();

  return (
    <section aria-label="Join GNDEC Sports Arena" className="py-16 sm:py-20 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div
          className={`relative rounded-3xl p-8 sm:p-12 lg:p-14 overflow-hidden border transition-all duration-200 ${
            darkMode
              ? "bg-linear-to-br from-[#0A162C] via-[#0E2248] to-[#071123] border-cyan-500/30 shadow-xl shadow-cyan-500/5"
              : "bg-linear-to-br from-blue-600 via-indigo-600 to-cyan-600 border-blue-400 text-white shadow-xl shadow-blue-500/20"
          }`}
        >
          {/* Ambient Lighting */}
          <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 rounded-full blur-[80px] bg-cyan-400/20 pointer-events-none" />

          <div className="relative z-10 max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-cyan-400/20 text-cyan-300 border border-cyan-400/30 mb-5">
              <span>Ready for the College Season</span>
            </div>

            {/* Semantic H2 */}
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black font-['Outfit'] tracking-tight mb-5 text-white">
              Ready to Step Into the Arena?
            </h2>

            <p
              className={`text-base sm:text-lg mb-7 leading-relaxed max-w-2xl mx-auto ${
                darkMode ? "text-slate-300" : "text-blue-100"
              }`}
            >
              Whether you are a GNDEC student athlete competing for glory, a team captain leading drills,
              or a sports coordinator managing tournaments — the platform keeps the entire college connected.
            </p>

            {/* Consistent Action Buttons: h-12, px-7 py-3 rounded-full */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5">
              <Link
                to="/events"
                className={`w-full sm:w-auto inline-flex h-12 items-center justify-center gap-2 px-7 py-3 rounded-full font-bold text-sm transition-all duration-200 shadow-md cursor-pointer hover:scale-[1.02] active:scale-[0.98] ${
                  darkMode
                    ? "bg-cyan-500 text-slate-950 hover:bg-cyan-400 shadow-cyan-500/20"
                    : "bg-white text-blue-900 hover:bg-slate-100"
                }`}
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
                  <path strokeLinecap="round" strokeLinejoin="round" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                </svg>
              </Link>

              <Link
                to="/login"
                className={`w-full sm:w-auto inline-flex h-12 items-center justify-center gap-2 px-7 py-3 rounded-full font-bold text-sm transition-all duration-200 border cursor-pointer hover:scale-[1.02] active:scale-[0.98] ${
                  darkMode
                    ? "bg-[#081223]/80 text-white border-cyan-500/30 hover:bg-[#0B1A35]"
                    : "bg-blue-700/60 text-white border-white/30 hover:bg-blue-700/80"
                }`}
              >
                <span>Sign In to Portal</span>
                <svg
                  className="w-4 h-4"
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
        </div>
      </div>
    </section>
  );
}
