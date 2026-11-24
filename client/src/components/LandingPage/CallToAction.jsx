import { Link } from "react-router-dom";
import { LoginIcon } from "./svgs";

export default function CallToAction() {
  return (
    <section
      aria-label="Join GNDEC Sports Arena"
      className="py-16 sm:py-20 relative"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative rounded-3xl p-8 sm:p-12 lg:p-14 overflow-hidden border border-[#D8C9A9] dark:border-[#685126] bg-gradient-to-br from-[#FAF9F6] to-[#F5ECD5] dark:from-[#1B1915] dark:to-[#282115] shadow-sm">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 rounded-full blur-[80px] bg-[#D4AF37]/20 dark:bg-[#D4AF37]/10"
          />

          <div className="relative z-10 max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-xs font-semibold uppercase tracking-wider border border-[#D8C9A9] bg-[#F5ECD5] text-[#80520E] dark:border-[#685126] dark:bg-[#282115] dark:text-[#E6C66B] mb-5">
              <span>Ready for the College Season</span>
            </div>

            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black font-['Outfit'] tracking-tight mb-5 text-[#201C16] dark:text-[#F5F1E8]">
              Ready to Step Into the Arena?
            </h2>

            <p className="text-base sm:text-lg mb-7 leading-relaxed max-w-2xl mx-auto text-[#625C50] dark:text-[#BDB6A9]">
              Whether you are a GNDEC student athlete competing for glory, a
              team captain leading drills, or a sports coordinator managing
              tournaments — the platform keeps the entire college connected.
            </p>

            <div className="flex items-center justify-center">
              <Link
                to="/login"
                className="w-full sm:w-auto inline-flex h-12 items-center justify-center gap-2 px-7 py-3 rounded-full font-bold text-sm text-[#211A0D] bg-linear-to-r from-[#F0D27D] via-[#D4AF37] to-[#C49A3A] shadow-sm hover:shadow-md hover:scale-[1.02] active:scale-[0.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#80520E] dark:focus-visible:outline-[#F5D984] cursor-pointer"
              >
                <span>Sign In to Portal</span>
                <LoginIcon className="size-4 text-[#211A0D]" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
