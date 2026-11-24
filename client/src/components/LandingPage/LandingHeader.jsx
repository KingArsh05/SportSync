import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { useTheme } from "../../context/ThemeContext";
import { SunIcon, MoonIcon, ArrowRightIcon, MenuIcon, CloseIcon } from "./svgs";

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
      className={`fixed top-0 left-0 right-0 z-50 ${scrolled ? "bg-[#FAF9F6]/95 dark:bg-[#0E0D0B]/90 backdrop-blur-md border-b border-[#E7E0D4] dark:border-[#353025] py-2.5 shadow-sm dark:shadow-black/50" : "bg-transparent py-4 sm:py-5"}`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          <Link
            to="/"
            aria-label="SportSync Home"
            className="flex items-center gap-3 group focus:outline-none focus-visible:ring-2 focus-visible:ring-[#80520E] dark:focus-visible:ring-[#F5D984] rounded-lg"
          >
            <div className="relative w-10 h-10 shrink-0 flex items-center justify-center">
              <img
                src="/SportSyncLogo.png"
                alt="SportSync Logo"
                width={40}
                height={40}
                loading="eager"
                fetchPriority="high"
                className="w-10 h-10 object-contain"
              />
            </div>
            <span className="font-black text-2xl sm:text-3xl tracking-wide font-['Outfit'] select-none text-[#201C16] dark:text-[#F5F1E8]">
              Sport
              <span className="text-[#80520E] dark:text-[#E6C66B]">Sync</span>
            </span>
          </Link>

          <nav
            aria-label="Main Navigation"
            className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#E7E0D4] dark:border-[#353025] bg-[#F3F0E9] dark:bg-[#1B1915]"
          >
            {navLinks.map((link) => {
              const isActive = location.pathname === link.path;
              return (
                <Link
                  key={link.name}
                  to={link.path}
                  className={`px-4 py-2 rounded-full text-sm font-semibold ${isActive ? "bg-linear-to-r from-[#F0D27D] via-[#D4AF37] to-[#C49A3A] text-[#211A0D] shadow-sm font-bold" : "text-[#625C50] hover:text-[#80520E] dark:text-[#BDB6A9] dark:hover:text-[#E6C66B] hover:bg-[#F5ECD5]/50 dark:hover:bg-[#282115]/50"}`}
                >
                  {link.name}
                </Link>
              );
            })}
          </nav>

          <div className="hidden md:flex items-center gap-4">
            <button
              type="button"
              onClick={() => setDarkMode(!darkMode)}
              className="relative flex h-11 w-18 sm:w-24 items-center rounded-full border border-[#D8C9A9] dark:border-[#685126] bg-[#F5ECD5] dark:bg-[#282115] cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#80520E] dark:focus-visible:outline-[#F5D984]"
              aria-label="Toggle dark/light mode"
            >
              <div
                className={`relative z-10 flex h-8 w-8 sm:h-9 sm:w-9 transform items-center justify-center rounded-full border ${darkMode ? "translate-x-9 sm:translate-x-13 bg-[#1B1915] border-[#685126] shadow-md text-[#E6C66B]" : "translate-x-1 bg-white border-[#D8C9A9] shadow-sm text-[#80520E]"}`}
              >
                {darkMode ? (
                  <MoonIcon className="size-4" />
                ) : (
                  <SunIcon className="size-4" />
                )}
              </div>
            </button>

            <Link
              to="/login"
              className="inline-flex h-11 items-center justify-center gap-2 px-6 py-2.5 rounded-full font-bold text-sm text-[#211A0D] shadow-sm hover:shadow-md hover:scale-[1.02] active:scale-[0.98] bg-linear-to-r from-[#F0D27D] via-[#D4AF37] to-[#C49A3A] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#80520E] dark:focus-visible:outline-[#F5D984] cursor-pointer"
            >
              <span>Login</span>
              <ArrowRightIcon className="size-4" />
            </Link>
          </div>

          <div className="flex md:hidden items-center gap-2.5">
            <button
              type="button"
              onClick={() => setDarkMode(!darkMode)}
              className="relative flex h-9 w-16 items-center rounded-full border border-[#D8C9A9] dark:border-[#685126] bg-[#F5ECD5] dark:bg-[#282115] cursor-pointer"
              aria-label="Toggle dark/light mode"
            >
              <div
                className={`relative z-10 flex h-7 w-7 transform items-center justify-center rounded-full border ${darkMode ? "translate-x-8 bg-[#1B1915] border-[#685126] shadow-sm text-[#E6C66B]" : "translate-x-1 bg-white border-[#D8C9A9] shadow-sm text-[#80520E]"}`}
              >
                {darkMode ? (
                  <MoonIcon className="size-3.5" />
                ) : (
                  <SunIcon className="size-3.5 text-[#80520E]" />
                )}
              </div>
            </button>

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle mobile menu"
              aria-expanded={mobileMenuOpen}
              className="p-2 rounded-xl border border-[#E7E0D4] dark:border-[#353025] bg-white dark:bg-[#1B1915] text-[#201C16] dark:text-[#F5F1E8]"
            >
              {mobileMenuOpen ? (
                <CloseIcon className="size-5" />
              ) : (
                <MenuIcon className="size-5" />
              )}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden mt-3 rounded-2xl p-4 border border-[#E7E0D4] dark:border-[#353025] bg-white dark:bg-[#1B1915] shadow-xl">
            <nav aria-label="Mobile Navigation" className="flex flex-col gap-2">
              {navLinks.map((link) => (
                <Link
                  key={link.name}
                  to={link.path}
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-4 py-3 rounded-xl font-semibold text-sm text-[#625C50] dark:text-[#BDB6A9] hover:bg-[#F5ECD5] hover:text-[#80520E] dark:hover:bg-[#282115] dark:hover:text-[#E6C66B]"
                >
                  {link.name}
                </Link>
              ))}
              <div className="pt-2 mt-1 border-t border-[#E7E0D4] dark:border-[#353025]">
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full flex h-11 items-center justify-center gap-2 px-6 py-2.5 rounded-xl font-bold text-sm text-[#211A0D] bg-linear-to-r from-[#F0D27D] via-[#D4AF37] to-[#C49A3A] shadow-md"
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
