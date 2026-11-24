import { Link } from "react-router-dom";
import HeroVisual from "./HeroVisual";
import { LoginIcon } from "./svgs";

export default function HeroSection() {
  return (
    <section className="relative min-h-[85vh] flex items-center justify-center pt-24 sm:pt-28 pb-14 overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(212,175,55,0.15),transparent_70%)] dark:bg-[radial-gradient(ellipse_at_center,rgba(212,175,55,0.1),transparent_70%)]"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
          <div className="lg:col-span-7 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold tracking-wide uppercase mb-5 border select-none cursor-default border-[#D8C9A9] bg-[#F5ECD5] text-[#80520E] dark:border-[#685126] dark:bg-[#282115] dark:text-[#E6C66B]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#A47724] dark:bg-[#E6C66B]" />
              <span>Guru Nanak Dev Engineering College</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-[1.1] mb-5 font-['Outfit'] text-[#201C16] dark:text-[#F5F1E8]">
              Where College Sports{" "}
              <span className="bg-linear-to-r from-[#80520E] via-[#A47724] to-[#92601A] dark:from-[#C99A39] dark:via-[#F5D984] dark:to-[#D4AF37] bg-clip-text text-transparent">
                Come Together.
              </span>
            </h1>

            <p className="text-base sm:text-lg max-w-2xl mx-auto lg:mx-0 mb-7 leading-relaxed text-[#625C50] dark:text-[#BDB6A9]">
              The official sports ecosystem of Guru Nanak Dev Engineering
              College. Track athletic events, student participation records,
              varsity teams, and university championship achievements in one
              digital arena.
            </p>

            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-y-2 gap-x-3 text-xs font-semibold uppercase tracking-wider mb-8 text-[#756A55] dark:text-[#A49B8B]">
              <span>Events</span>
              <span className="text-[#D8C9A9] dark:text-[#685126]">•</span>
              <span>Teams</span>
              <span className="text-[#D8C9A9] dark:text-[#685126]">•</span>
              <span>Participation</span>
              <span className="text-[#D8C9A9] dark:text-[#685126]">•</span>
              <span>Achievements</span>
              <span className="text-[#D8C9A9] dark:text-[#685126]">•</span>
              <span>Records</span>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5">
              <Link
                to="/login"
                className="w-full sm:w-auto inline-flex h-12 items-center justify-center gap-2 px-7 py-3 rounded-full font-bold text-sm text-[#211A0D] bg-linear-to-r from-[#F0D27D] via-[#D4AF37] to-[#C49A3A] shadow-sm hover:shadow-md hover:scale-[1.02] active:scale-[0.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#80520E] dark:focus-visible:outline-[#F5D984] cursor-pointer"
              >
                <span>Portal Login</span>
                <LoginIcon className="size-4 text-[#211A0D]" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 flex justify-center">
            <HeroVisual />
          </div>
        </div>
      </div>
    </section>
  );
}
