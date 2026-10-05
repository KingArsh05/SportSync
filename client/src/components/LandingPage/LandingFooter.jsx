import { Link } from "react-router-dom";
import { useTheme } from "../../context/ThemeContext";

export default function LandingFooter() {
  const { darkMode } = useTheme();

  return (
    <footer
      aria-label="Footer"
      className={`border-t transition-colors duration-300 ${
        darkMode
          ? "bg-[#040A17] border-slate-800 text-slate-400"
          : "bg-slate-50 border-slate-200 text-slate-600"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
          {/* Column 1: Institutional Brand & Identity */}
          <div className="lg:col-span-2">
            <div className="flex items-center gap-3 mb-3">
              <img
                src="/dark_mode_logo.png"
                alt="Guru Nanak Dev Engineering College Official Sports Logo"
                width={36}
                height={36}
                loading="lazy"
                decoding="async"
                className="w-9 h-9 object-contain"
              />
              <div className="flex flex-col">
                <span
                  className={`font-black text-xl tracking-wider font-['Outfit'] ${
                    darkMode ? "text-white" : "text-slate-900"
                  }`}
                >
                  ARENOVA
                </span>
                <span className="text-[10px] uppercase tracking-wider font-semibold text-cyan-500">
                  College Sports • GNDEC
                </span>
              </div>
            </div>
            <p className="text-xs sm:text-sm leading-relaxed max-w-sm mb-5 text-slate-400">
              The official digital sports management ecosystem of Guru Nanak Dev
              Engineering College (GNDEC). Empowering student athletes, coaches,
              and physical education faculty with digital fixtures, rosters, and championship records.
            </p>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-cyan-500">
                System:
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                All Services Active
              </span>
            </div>
          </div>

          {/* Column 2: Navigation Links (React Router) */}
          <nav aria-label="Footer Quick Links">
            <h4
              className={`text-xs font-bold uppercase tracking-widest font-mono mb-4 ${
                darkMode ? "text-slate-200" : "text-slate-900"
              }`}
            >
              Navigation
            </h4>
            <ul className="space-y-2.5 text-xs sm:text-sm">
              <li>
                <Link to="/" className="hover:text-cyan-400 transition-colors">
                  Home Arena
                </Link>
              </li>
              <li>
                <Link to="/events" className="hover:text-cyan-400 transition-colors">
                  Athletic Events
                </Link>
              </li>
              <li>
                <Link to="/sports" className="hover:text-cyan-400 transition-colors">
                  Sports Disciplines
                </Link>
              </li>
              <li>
                <Link to="/features" className="hover:text-cyan-400 transition-colors">
                  Platform Features
                </Link>
              </li>
              <li>
                <Link to="/achievements" className="hover:text-cyan-400 transition-colors">
                  Honors & Records
                </Link>
              </li>
            </ul>
          </nav>

          {/* Column 3: Sports Categories */}
          <nav aria-label="College Sports Disciplines">
            <h4
              className={`text-xs font-bold uppercase tracking-widest font-mono mb-4 ${
                darkMode ? "text-slate-200" : "text-slate-900"
              }`}
            >
              Sports
            </h4>
            <ul className="space-y-2.5 text-xs sm:text-sm">
              <li>
                <Link to="/sports" className="hover:text-cyan-400 transition-colors">
                  Varsity Football
                </Link>
              </li>
              <li>
                <Link to="/sports" className="hover:text-cyan-400 transition-colors">
                  Track & Field
                </Link>
              </li>
              <li>
                <Link to="/sports" className="hover:text-cyan-400 transition-colors">
                  Collegiate Basketball
                </Link>
              </li>
              <li>
                <Link to="/sports" className="hover:text-cyan-400 transition-colors">
                  Badminton League
                </Link>
              </li>
              <li>
                <Link to="/sports" className="hover:text-cyan-400 transition-colors">
                  Cricket Championship
                </Link>
              </li>
            </ul>
          </nav>

          {/* Column 4: Access & Administration */}
          <div>
            <h4
              className={`text-xs font-bold uppercase tracking-widest font-mono mb-4 ${
                darkMode ? "text-slate-200" : "text-slate-900"
              }`}
            >
              Access
            </h4>
            <ul className="space-y-2.5 text-xs sm:text-sm">
              <li>
                <Link
                  to="/login"
                  className="text-cyan-500 font-semibold hover:text-cyan-400 transition-colors inline-flex items-center gap-1"
                >
                  <span>Student & Faculty Login</span>
                  <span aria-hidden="true">→</span>
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-cyan-400 transition-colors">
                  Sports Coordinator Portal
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-cyan-400 transition-colors">
                  Admin Management
                </Link>
              </li>
              <li>
                <span className="text-[11px] text-slate-500 block pt-1">
                  Department of Physical Education, GNDEC
                </span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 pt-6 border-t border-slate-700/30 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
          <p>
            © {new Date().getFullYear()} Guru Nanak Dev Engineering College (GNDEC). All sports rights reserved.
          </p>
          <div className="flex items-center gap-5">
            <Link to="/" className="hover:text-cyan-400 transition-colors">
              Sports Guidelines
            </Link>
            <Link to="/" className="hover:text-cyan-400 transition-colors">
              Athletic Code of Conduct
            </Link>
            <Link to="/" className="hover:text-cyan-400 transition-colors">
              Privacy Policy
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
