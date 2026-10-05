import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { useTheme } from "../../context/ThemeContext";

function SunIcon({ className }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <circle
        cx="12"
        cy="12"
        r="4"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <path
        d="M12 2.5V4.5M12 19.5V21.5M4.5 12H2.5M21.5 12H19.5M5.29 5.29L6.7 6.7M17.3 17.3L18.71 18.71M18.71 5.29L17.3 6.7M6.7 17.3L5.29 18.71"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function MoonIcon({ className }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        d="M20.5 15.2A8.5 8.5 0 0 1 8.8 3.5
           A8.8 8.8 0 1 0 20.5 15.2Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function LandingHeader() {
  const { darkMode, setDarkMode } = useTheme();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => {
      const isScrolled = window.scrollY > 20;
      setScrolled((prev) => (prev !== isScrolled ? isScrolled : prev));
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navLinks = [
    { name: "Events", path: "/events" },
    { name: "Sports", path: "/sports" },
    { name: "Ecosystem", path: "/features" },
    { name: "Achievements", path: "/achievements" },
  ];

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? darkMode
            ? "bg-[#060D1A]/90 backdrop-blur-md border-b border-cyan-500/15 py-2.5 shadow-lg shadow-black/50"
            : "bg-white/95 backdrop-blur-md border-b border-slate-200/90 py-2.5 shadow-sm"
          : "bg-transparent py-4 sm:py-5"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          {/* 1. Official Arenova Brand Logo with subtle gradient */}
          <Link
            to="/"
            aria-label="Arenova Sports Home"
            className="flex items-center gap-3 group focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 rounded-lg"
          >
            <div className="relative w-10 h-10 shrink-0 flex items-center justify-center transition-transform duration-200 group-hover:scale-105">
              <img
                src="/dark_mode_logo.png"
                alt="Arenova Sports Logo"
                width={40}
                height={40}
                loading="eager"
                fetchPriority="high"
                className="w-10 h-10 object-contain"
              />
            </div>
            <span
              className={`font-black text-2xl sm:text-3xl tracking-wide font-['Outfit'] select-none bg-linear-to-r ${
                darkMode
                  ? "from-white via-cyan-100 to-cyan-400"
                  : "from-slate-950 via-slate-800 to-cyan-600"
              } bg-clip-text text-transparent`}
            >
              ARENOVA
            </span>
          </Link>

          {/* 2. Desktop Navigation Center Island: Perfectly matched theme contrast */}
          <nav
            aria-label="Main Navigation"
            className={`hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-full border transition-colors ${
              darkMode
                ? "bg-[#09152B]/85 border-cyan-500/20 shadow-inner"
                : "bg-slate-100/95 border-slate-200 shadow-inner"
            }`}
          >
            {navLinks.map((link) => {
              const isActive = location.pathname === link.path;
              return (
                <Link
                  key={link.name}
                  to={link.path}
                  className={`px-4 py-2 rounded-full text-sm font-semibold transition-all duration-200 ${
                    isActive
                      ? darkMode
                        ? "bg-linear-to-r from-cyan-500 to-blue-600 text-white shadow-md shadow-cyan-500/30 font-bold"
                        : "bg-linear-to-r from-cyan-500 to-blue-600 text-white shadow-md shadow-blue-500/20 font-bold"
                      : darkMode
                      ? "text-slate-300 hover:text-cyan-400 hover:bg-slate-800/70"
                      : "text-slate-700 hover:text-blue-600 hover:bg-white/80"
                  }`}
                >
                  {link.name}
                </Link>
              );
            })}
          </nav>

          {/* 3. Theme Toggle Switch & Login CTA */}
          <div className="hidden md:flex items-center gap-4">
            {/* Custom Theme Toggle Switch */}
            <button
              type="button"
              onClick={() => setDarkMode(!darkMode)}
              className={`relative flex h-11 w-18 sm:w-24 items-center rounded-full border cursor-pointer transition-colors duration-300 ${
                darkMode
                  ? "border-cyan-500/40 bg-[#091427] shadow-[0_0_20px_rgba(0,194,255,0.25)]"
                  : "border-cyan-400/50 bg-cyan-50/70 shadow-[0_0_20px_rgba(0,194,255,0.18)]"
              }`}
              aria-label="Toggle dark/light mode"
            >
              <div
                className={`absolute inset-0 rounded-full ${
                  darkMode
                    ? "bg-linear-to-r from-cyan-500/15 to-blue-600/15"
                    : "bg-linear-to-r from-cyan-500/10 to-blue-500/10"
                }`}
              />
              <div
                className={`relative z-10 flex h-8 w-8 sm:h-9 sm:w-9 transform items-center justify-center rounded-full border transition-transform duration-300 ${
                  darkMode
                    ? "translate-x-9 sm:translate-x-13 bg-[#0E1E38] border-cyan-400/40 shadow-lg"
                    : "translate-x-1 bg-white border-cyan-200 shadow-md"
                }`}
              >
                {darkMode ? (
                  <MoonIcon className="h-4 w-4 text-cyan-400" />
                ) : (
                  <SunIcon className="h-4 w-4 text-blue-600" />
                )}
              </div>
            </button>

            {/* Standardized Button: h-11, px-6 py-2.5, font-bold */}
            <Link
              to="/login"
              className="inline-flex h-11 items-center justify-center gap-2 px-6 py-2.5 rounded-full font-bold text-sm text-white transition-all duration-200 shadow-md hover:shadow-cyan-500/25 hover:scale-[1.02] active:scale-[0.98] bg-linear-to-r from-cyan-500 via-blue-600 to-indigo-600 cursor-pointer"
            >
              <span>Login</span>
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
          </div>

          {/* Mobile Menu & Theme Toggle */}
          <div className="flex md:hidden items-center gap-2.5">
            <button
              type="button"
              onClick={() => setDarkMode(!darkMode)}
              className={`relative flex h-9 w-16 items-center rounded-full border cursor-pointer transition-colors duration-300 ${
                darkMode
                  ? "border-cyan-500/40 bg-[#091427] shadow-[0_0_15px_rgba(0,194,255,0.25)]"
                  : "border-cyan-400/50 bg-cyan-50/70 shadow-[0_0_15px_rgba(0,194,255,0.18)]"
              }`}
              aria-label="Toggle dark/light mode"
            >
              <div
                className={`relative z-10 flex h-7 w-7 transform items-center justify-center rounded-full border transition-transform duration-300 ${
                  darkMode
                    ? "translate-x-8 bg-[#0E1E38] border-cyan-400/40 shadow-lg"
                    : "translate-x-1 bg-white border-cyan-200 shadow-md"
                }`}
              >
                {darkMode ? (
                  <MoonIcon className="h-3.5 w-3.5 text-cyan-400" />
                ) : (
                  <SunIcon className="h-3.5 w-3.5 text-blue-600" />
                )}
              </div>
            </button>

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle mobile menu"
              aria-expanded={mobileMenuOpen}
              className={`p-2 rounded-xl border transition-colors ${
                darkMode
                  ? "text-slate-200 bg-slate-800/80 border-slate-700"
                  : "text-slate-800 bg-slate-100 border-slate-200"
              }`}
            >
              {mobileMenuOpen ? (
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              ) : (
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              )}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div
            className={`md:hidden mt-3 rounded-2xl p-4 transition-all duration-200 border ${
              darkMode
                ? "bg-[#0B1528] border-cyan-500/20 shadow-2xl shadow-black"
                : "bg-white border-slate-200 shadow-xl"
            }`}
          >
            <nav aria-label="Mobile Navigation" className="flex flex-col gap-2">
              {navLinks.map((link) => (
                <Link
                  key={link.name}
                  to={link.path}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`px-4 py-3 rounded-xl font-semibold text-sm ${
                    darkMode
                      ? "text-slate-200 hover:bg-cyan-500/15 hover:text-cyan-400"
                      : "text-slate-700 hover:bg-slate-100 hover:text-blue-600"
                  }`}
                >
                  {link.name}
                </Link>
              ))}
              <div className="pt-2 mt-1 border-t border-slate-700/40">
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full flex h-11 items-center justify-center gap-2 px-6 py-2.5 rounded-xl font-bold text-sm text-white bg-linear-to-r from-cyan-500 to-blue-600 shadow-md"
                >
                  Portal Login
                </Link>
              </div>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}
