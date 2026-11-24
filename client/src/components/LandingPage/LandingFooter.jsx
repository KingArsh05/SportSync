import { Link } from "react-router-dom";
import { ArrowRightIcon } from "./svgs";

export default function LandingFooter() {
  return (
    <footer
      aria-label="Footer"
      className="border-t border-[#E7E0D4] dark:border-[#353025] bg-[#F3F0E9] dark:bg-[#15130F] text-[#625C50] dark:text-[#BDB6A9]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
          <div className="lg:col-span-2">
            <div className="flex items-center gap-3 mb-3">
              <img
                src="/SportSyncLogo.png"
                alt="SportSync Official Sports Logo"
                width={36}
                height={36}
                loading="lazy"
                decoding="async"
                className="w-9 h-9 object-contain"
              />
              <div className="flex flex-col">
                <span className="font-black text-xl tracking-wider font-['Outfit'] text-[#201C16] dark:text-[#F5F1E8]">
                  Sport
                  <span className="text-[#80520E] dark:text-[#E6C66B]">
                    Sync
                  </span>
                </span>
                <span className="text-[10px] uppercase tracking-wider font-semibold text-[#80520E] dark:text-[#E6C66B]">
                  College Sports • GNDEC
                </span>
              </div>
            </div>
            <p className="text-xs sm:text-sm leading-relaxed max-w-sm mb-5 text-[#625C50] dark:text-[#BDB6A9]">
              The official digital sports management ecosystem of Guru Nanak Dev
              Engineering College (GNDEC). Empowering student athletes, coaches,
              and physical education faculty with digital fixtures, rosters, and
              championship records.
            </p>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#80520E] dark:text-[#E6C66B]">
                System:
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                All Services Active
              </span>
            </div>
          </div>

          <nav aria-label="Footer Quick Links">
            <h4 className="text-xs font-bold uppercase tracking-widest font-mono mb-4 text-[#201C16] dark:text-[#F5F1E8]">
              Navigation
            </h4>
            <ul className="space-y-2.5 text-xs sm:text-sm">
              <li>
                <Link
                  to="/"
                  className="text-[#756A55] dark:text-[#A49B8B] hover:text-[#80520E] dark:hover:text-[#E6C66B]"
                >
                  Home Arena
                </Link>
              </li>
              <li>
                <Link
                  to="/events"
                  className="text-[#756A55] dark:text-[#A49B8B] hover:text-[#80520E] dark:hover:text-[#E6C66B]"
                >
                  Athletic Events
                </Link>
              </li>
              <li>
                <Link
                  to="/sports"
                  className="text-[#756A55] dark:text-[#A49B8B] hover:text-[#80520E] dark:hover:text-[#E6C66B]"
                >
                  Sports Disciplines
                </Link>
              </li>
              <li>
                <Link
                  to="/features"
                  className="text-[#756A55] dark:text-[#A49B8B] hover:text-[#80520E] dark:hover:text-[#E6C66B]"
                >
                  Platform Features
                </Link>
              </li>
              <li>
                <Link
                  to="/achievements"
                  className="text-[#756A55] dark:text-[#A49B8B] hover:text-[#80520E] dark:hover:text-[#E6C66B]"
                >
                  Honors & Records
                </Link>
              </li>
            </ul>
          </nav>

          <nav aria-label="College Sports Disciplines">
            <h4 className="text-xs font-bold uppercase tracking-widest font-mono mb-4 text-[#201C16] dark:text-[#F5F1E8]">
              Sports
            </h4>
            <ul className="space-y-2.5 text-xs sm:text-sm">
              <li>
                <Link
                  to="/sports"
                  className="text-[#756A55] dark:text-[#A49B8B] hover:text-[#80520E] dark:hover:text-[#E6C66B]"
                >
                  Varsity Football
                </Link>
              </li>
              <li>
                <Link
                  to="/sports"
                  className="text-[#756A55] dark:text-[#A49B8B] hover:text-[#80520E] dark:hover:text-[#E6C66B]"
                >
                  Track & Field
                </Link>
              </li>
              <li>
                <Link
                  to="/sports"
                  className="text-[#756A55] dark:text-[#A49B8B] hover:text-[#80520E] dark:hover:text-[#E6C66B]"
                >
                  Collegiate Basketball
                </Link>
              </li>
              <li>
                <Link
                  to="/sports"
                  className="text-[#756A55] dark:text-[#A49B8B] hover:text-[#80520E] dark:hover:text-[#E6C66B]"
                >
                  Badminton League
                </Link>
              </li>
              <li>
                <Link
                  to="/sports"
                  className="text-[#756A55] dark:text-[#A49B8B] hover:text-[#80520E] dark:hover:text-[#E6C66B]"
                >
                  Cricket Championship
                </Link>
              </li>
            </ul>
          </nav>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-widest font-mono mb-4 text-[#201C16] dark:text-[#F5F1E8]">
              Access
            </h4>
            <ul className="space-y-2.5 text-xs sm:text-sm">
              <li>
                <Link
                  to="/login"
                  className="text-[#80520E] dark:text-[#E6C66B] font-semibold hover:underline inline-flex items-center gap-1"
                >
                  <span>Student & Faculty Login</span>
                  <ArrowRightIcon className="size-3.5" />
                </Link>
              </li>
              <li>
                <Link
                  to="/login"
                  className="text-[#756A55] dark:text-[#A49B8B] hover:text-[#80520E] dark:hover:text-[#E6C66B]"
                >
                  Sports Coordinator Portal
                </Link>
              </li>
              <li>
                <Link
                  to="/login"
                  className="text-[#756A55] dark:text-[#A49B8B] hover:text-[#80520E] dark:hover:text-[#E6C66B]"
                >
                  Admin Management
                </Link>
              </li>
              <li>
                <span className="text-[11px] text-[#756A55] dark:text-[#A49B8B] block pt-1">
                  Department of Physical Education, GNDEC
                </span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-[#E7E0D4] dark:border-[#353025] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#756A55] dark:text-[#A49B8B]">
          <p>
            © {new Date().getFullYear()} Guru Nanak Dev Engineering College
            (GNDEC). All sports rights reserved.
          </p>
          <div className="flex items-center gap-5">
            <Link
              to="/"
              className="hover:text-[#80520E] dark:hover:text-[#E6C66B]"
            >
              Sports Guidelines
            </Link>
            <Link
              to="/"
              className="hover:text-[#80520E] dark:hover:text-[#E6C66B]"
            >
              Athletic Code of Conduct
            </Link>
            <Link
              to="/"
              className="hover:text-[#80520E] dark:hover:text-[#E6C66B]"
            >
              Privacy Policy
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
