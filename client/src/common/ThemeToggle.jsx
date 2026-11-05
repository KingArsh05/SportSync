import { useTheme } from "../context/ThemeContext";
import { SunIcon, MoonIcon } from "../icons/common/ThemeToggleIcons";

/**
 * Animated Theme Switch Capsule
 * A bespoke, tactile light/dark toggle switch designed for the ARENOVA editorial palette.
 * Supports keyboard accessibility, smooth thumb transitions, and zero layout shift.
 */
export default function ThemeToggle({ className = "" }) {
  const { darkMode, toggleTheme } = useTheme();

  return (
    <button
      type="button"
      role="switch"
      aria-checked={darkMode}
      aria-label={darkMode ? "Switch to light mode" : "Switch to dark mode"}
      onClick={toggleTheme}
      className={`relative inline-flex h-9 w-16 shrink-0 cursor-pointer items-center rounded-full p-1 border transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C18A49] active:scale-95 ${
        darkMode
          ? "bg-[#1E1B18] border-[#C18A49]/30 shadow-inner"
          : "bg-[#ECE4D8] border-[#D8CCBD] shadow-inner"
      } ${className}`}
    >
      {/* Background Micro Icons */}
      <span className="sr-only">Toggle theme</span>
      <div className="absolute inset-x-2 flex items-center justify-between pointer-events-none text-[10px]">
        <span
          className={`transition-opacity duration-200 ${
            darkMode ? "opacity-30 text-[#8E8271]" : "opacity-80 text-[#C18A49]"
          }`}
        >
          <SunIcon className="w-3.5 h-3.5" />
        </span>
        <span
          className={`transition-opacity duration-200 ${
            darkMode ? "opacity-90 text-[#E9C99B]" : "opacity-30 text-[#8E8271]"
          }`}
        >
          <MoonIcon className="w-3.5 h-3.5" />
        </span>
      </div>

      {/* Floating Animated Thumb with Active Icon */}
      <span
        className={`pointer-events-none relative inline-flex h-7 w-7 transform items-center justify-center rounded-full shadow-md transition-transform duration-300 ease-out ${
          darkMode
            ? "translate-x-7 bg-linear-to-b from-[#292522] to-[#171717] text-[#E9C99B] border border-[#C18A49]/40"
            : "translate-x-0 bg-white text-[#C18A49] border border-[#ECE4D8]"
        }`}
      >
        {darkMode ? (
          <MoonIcon className="w-3.5 h-3.5" />
        ) : (
          <SunIcon className="w-3.5 h-3.5" />
        )}
      </span>
    </button>
  );
}

