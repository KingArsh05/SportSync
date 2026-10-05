import { Link } from "react-router-dom";
import { useTheme } from "../context/ThemeContext";

/**
 * AuthBrandHeader - Exact arrangement from reference design:
 * 1. Centered circular collegiate logo with subtle shadow/border
 * 2. Vibrant gradient "Athletic Championship" (or ARENOVA Athletic Championship)
 * 3. College name "Guru Nanak Dev Engineering College" directly beneath
 * 4. Distinct section action title: "Login In Your Credentials" / "Create Your Account"
 */
export default function AuthBrandHeader({
  title,
  subtitle,
  className = "mb-6",
}) {
  const { darkMode } = useTheme();

  return (
    <div className={`flex flex-col items-center text-center ${className}`}>
      {/* 1. Centered 3D Flippable Crest: ARENOVA (Front) <-> GNDEC Seal (Back) with Instagram Aura */}
      <Link
        to="/"
        className="mb-3.5 group relative inline-flex items-center justify-center cursor-pointer [perspective:1000px] focus:outline-none select-none"
        aria-label="ARENOVA Sports Portal Homepage"
      >
        {/* Cinematic Athletic Neon Glow Aura (Brand Cyan -> Electric Blue -> Violet -> Neon Magenta) */}
        <div
          className="absolute -inset-2 rounded-full bg-gradient-to-tr from-cyan-400 via-blue-500 via-indigo-500 to-purple-500 opacity-25 blur-md group-hover:opacity-90 group-hover:blur-xl group-hover:scale-120 group-hover:rotate-180 transition-all duration-700 pointer-events-none"
          aria-hidden="true"
        />

        {/* Crisp Dynamic Orbit Rim */}
        <div
          className="absolute -inset-1 rounded-full bg-gradient-to-tr from-cyan-400 via-blue-500 to-purple-500 opacity-60 group-hover:opacity-100 group-hover:rotate-180 transition-all duration-700 pointer-events-none"
          aria-hidden="true"
        />

        {/* 3D Coin Flipper */}
        <div
          className="relative w-15 h-15 rounded-full transition-transform duration-700 [transform-style:preserve-3d] group-hover:[transform:rotateY(180deg)]"
        >
          {/* FRONT FACE: ARENOVA Logo */}
          <div
            className={`absolute inset-0 w-full h-full rounded-full border flex items-center justify-center p-2 [backface-visibility:hidden] transition-colors duration-300 ${
              darkMode
                ? "bg-[#09152b] border-cyan-400/40 shadow-[0_0_25px_rgba(6,182,212,0.3)]"
                : "bg-white border-slate-200/90 shadow-md"
            }`}
          >
            <img
              src="/dark_mode_logo.png"
              alt="ARENOVA Logo"
              className="w-full h-full object-contain drop-shadow-sm transition-transform duration-300 group-hover:scale-105"
            />
          </div>

          {/* BACK FACE: GNDEC College Seal */}
          <div
            className={`absolute inset-0 w-full h-full rounded-full border flex items-center justify-center p-1.5 [backface-visibility:hidden] [transform:rotateY(180deg)] transition-colors duration-300 ${
              darkMode
                ? "bg-[#09152b] border-purple-400/40 shadow-[0_0_25px_rgba(168,85,247,0.3)]"
                : "bg-white border-slate-200/90 shadow-md"
            }`}
          >
            <img
              src="/gne_logo.png"
              alt="Guru Nanak Dev Engineering College Seal"
              className="w-full h-full object-contain drop-shadow-sm transition-transform duration-300 group-hover:scale-105"
            />
          </div>
        </div>
      </Link>

      {/* 2. Main Brand Title: ARENOVA */}
      <h2
        className={`font-black text-2xl sm:text-[28px] tracking-tight font-['Outfit'] bg-linear-to-r ${
          darkMode
            ? "from-cyan-400 via-blue-400 to-purple-400 drop-shadow-[0_2px_12px_rgba(6,182,212,0.25)]"
            : "from-[#00b4d8] via-[#0077b6] to-[#7209b7]"
        } bg-clip-text text-transparent leading-tight uppercase`}
      >
        ARENOVA
      </h2>

      {/* 3. Institution & Ecosystem Role: Year-Round GNDEC Sports Portal */}
      <p
        className={`text-xs sm:text-[13px] font-semibold tracking-tight mt-1 mb-5 ${
          darkMode ? "text-slate-300" : "text-slate-600"
        }`}
      >
        Sports Portal • Guru Nanak Dev Engineering College
      </p>

      {/* 4. Action Headline (e.g., Login In Your Credentials / Create Your Account) */}
      {title && (
        <h3
          className={`text-[17px] sm:text-[18px] font-extrabold tracking-tight font-['Outfit'] leading-snug ${
            darkMode ? "text-slate-100" : "text-slate-800"
          }`}
        >
          {title}
        </h3>
      )}

      {/* 5. Optional Supporting Context */}
      {subtitle && (
        <p
          className={`text-xs mt-1 max-w-[320px] leading-relaxed ${
            darkMode ? "text-slate-400" : "text-slate-500"
          }`}
        >
          {subtitle}
        </p>
      )}
    </div>
  );
}


