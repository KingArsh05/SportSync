import { useState } from "react";
import { Link } from "react-router-dom";
import { useTheme } from "../context/ThemeContext";

export default function AuthBrandHeader({
  title,
  subtitle,
  className = "mb-6",
}) {
  const { darkMode } = useTheme();
  const [isFlipped, setIsFlipped] = useState(false);

  const handleCrestClick = (e) => {
    e.preventDefault();
    setIsFlipped((prev) => !prev);
  };

  return (
    <div className={`flex flex-col items-center text-center ${className}`}>
      {/* Centered 3D Flippable Crest: SportSync (Front) <-> GNDEC Seal (Back) */}
      <button
        type="button"
        onClick={handleCrestClick}
        className="mb-3.5 group relative inline-flex items-center justify-center cursor-pointer [perspective:1000px] focus:outline-hidden select-none bg-transparent border-0 p-0"
        aria-label="Toggle SportSync and GNDEC Seal"
        title="Click or hover to flip crest"
      >
        <div
          className="absolute -inset-2.5 rounded-full bg-linear-to-tr from-[#F0D27D]/40 via-[#D4AF37]/30 to-[#C49A3A]/20 opacity-30 blur-md group-hover:opacity-80 group-hover:blur-lg transition-opacity duration-500 pointer-events-none"
          aria-hidden="true"
        />

        <div
          className="absolute -inset-1 rounded-full bg-linear-to-tr from-[#F0D27D]/50 via-[#D4AF37]/40 to-[#C49A3A]/30 opacity-40 group-hover:opacity-90 transition-opacity duration-500 pointer-events-none"
          aria-hidden="true"
        />

        <div
          className={`relative w-15 h-15 rounded-full [transform-style:preserve-3d] transition-transform duration-700 ease-[cubic-bezier(0.34,1.56,0.64,1)] ${
            isFlipped
              ? "[transform:rotateY(180deg)]"
              : "group-hover:[transform:rotateY(180deg)]"
          }`}
        >
          {/* FRONT FACE: SportSync Logo */}
          <div
            className={`absolute inset-0 w-full h-full rounded-full border flex items-center justify-center p-2 [backface-visibility:hidden] ${
              darkMode
                ? "bg-[#1B1915] border-[#353025] shadow-xs"
                : "bg-white border-[#E7E0D4] shadow-xs"
            }`}
          >
            <img
              src="/SportSyncLogo.png"
              alt="SportSync Logo"
              className="w-full h-full object-contain drop-shadow-sm group-hover:scale-105 transition-transform duration-300"
            />
          </div>

          {/* BACK FACE: GNDEC College Seal */}
          <div
            className={`absolute inset-0 w-full h-full rounded-full border flex items-center justify-center p-1.5 [backface-visibility:hidden] [transform:rotateY(180deg)] ${
              darkMode
                ? "bg-[#1B1915] border-[#353025] shadow-xs"
                : "bg-white border-[#E7E0D4] shadow-xs"
            }`}
          >
            <img
              src="/gne_logo.png"
              alt="Guru Nanak Dev Engineering College Seal"
              className="w-full h-full object-contain drop-shadow-sm group-hover:scale-105 transition-transform duration-300"
            />
          </div>
        </div>
      </button>

      {/* Main Brand Title: SportSync */}
      <Link
        to="/"
        className="font-black text-2xl sm:text-[28px] tracking-tight font-['Outfit'] select-none text-[#201C16] dark:text-[#F5F1E8] leading-tight hover:opacity-90 transition-opacity"
      >
        Sport<span className="text-[#80520E] dark:text-[#E6C66B]">Sync</span>
      </Link>

      {/* Institution & Ecosystem Role */}
      <p
        className={`text-xs sm:text-[13px] font-semibold tracking-tight mt-1 mb-5 ${
          darkMode ? "text-[#BDB6A9]" : "text-[#625C50]"
        }`}
      >
        Sports Portal • Guru Nanak Dev Engineering College
      </p>

      {/* Action Headline */}
      {title && (
        <h3
          className={`text-[17px] sm:text-[18px] font-extrabold tracking-tight font-['Outfit'] leading-snug ${
            darkMode ? "text-[#F5F1E8]" : "text-[#201C16]"
          }`}
        >
          {title}
        </h3>
      )}

      {/* Optional Supporting Context */}
      {subtitle && (
        <p
          className={`text-xs mt-1 max-w-[320px] leading-relaxed ${
            darkMode ? "text-[#A49B8B]" : "text-[#756A55]"
          }`}
        >
          {subtitle}
        </p>
      )}
    </div>
  );
}
