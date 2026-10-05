import { useEffect, useState, useRef, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTheme } from "../../context/ThemeContext";
import { useAuth } from "../../context/AuthContext";

const REDIRECT_SECONDS = 4;

export default function Step3Success() {
  const navigate = useNavigate();
  const { user, checkAuth } = useAuth();
  const [countdown, setCountdown] = useState(REDIRECT_SECONDS);
  const [isStarted, setIsStarted] = useState(false);
  const hasRedirected = useRef(false);
  const { darkMode } = useTheme();

  // Ensure session is fresh
  useEffect(() => {
    if (!user) {
      checkAuth().catch(() => {});
    }
  }, [user, checkAuth]);

  const safeRedirect = useCallback(() => {
    if (!hasRedirected.current) {
      hasRedirected.current = true;
      navigate("/portal");
    }
  }, [navigate]);

  useEffect(() => {
    // Start CSS transition on mount
    const startTimer = setTimeout(() => setIsStarted(true), 50);

    const interval = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      clearTimeout(startTimer);
      clearInterval(interval);
    };
  }, []);

  useEffect(() => {
    if (countdown === 0) {
      safeRedirect();
    }
  }, [countdown, safeRedirect]);

  return (
    <div
      className={`w-full max-w-115 mx-auto rounded-3xl p-6 sm:p-8 flex flex-col justify-between transition-all duration-300 border relative overflow-hidden ${
        darkMode
          ? "bg-[#081225]/95 border-slate-800/90 shadow-[0_25px_60px_rgba(0,0,0,0.7),0_0_35px_rgba(6,182,212,0.08)]"
          : "bg-white border-slate-100 shadow-[0_20px_60px_rgba(0,0,0,0.06),0_1px_3px_rgba(0,0,0,0.03)]"
      }`}
    >
      {/* Precision Top Edge Accent Hairline */}
      <div
        className="absolute top-0 inset-x-8 h-0.5 bg-linear-to-r from-transparent via-cyan-400 to-transparent pointer-events-none"
        aria-hidden="true"
      />

      {/* Subtle athletic neon ambient accents */}
      <div className="absolute -top-12 -right-12 w-36 h-36 bg-cyan-500/15 rounded-full blur-2xl pointer-events-none" />
      <div className="absolute -bottom-12 -left-12 w-36 h-36 bg-purple-500/15 rounded-full blur-2xl pointer-events-none" />

      <div className="relative z-10 flex flex-col items-center text-center">
        {/* Dual Brand & Victory Header: 3D Flippable Crest + Celebration Ring */}
        <div className="flex items-center justify-center gap-4 sm:gap-5 mb-4">
          {/* 1. 3D Flippable Crest (ARENOVA <-> GNDEC Seal) with Instagram Aura */}
          <Link
            to="/"
            className="group relative inline-flex items-center justify-center cursor-pointer perspective-[1000px] focus:outline-none select-none"
            aria-label="ARENOVA Sports Portal Homepage"
            title="Hover to flip logo"
          >
            {/* Cinematic Neon Glow Aura */}
            <div
              className="absolute -inset-2 rounded-full bg-linear-to-tr from-cyan-400 via-blue-500 to-purple-500 opacity-30 blur-md group-hover:opacity-95 group-hover:blur-xl group-hover:scale-125 group-hover:rotate-180 transition-all duration-700 pointer-events-none"
              aria-hidden="true"
            />
            {/* Dynamic Orbit Rim */}
            <div
              className="absolute -inset-1 rounded-full bg-linear-to-tr from-cyan-400 via-blue-500 to-purple-500 opacity-60 group-hover:opacity-100 group-hover:rotate-180 transition-all duration-700 pointer-events-none"
              aria-hidden="true"
            />
            {/* Coin Flipper Container */}
            <div className="relative w-14 h-14 rounded-full transition-transform duration-700 transform-3d group-hover:transform-[rotateY(180deg)] shadow-lg">
              {/* Front: ARENOVA Logo */}
              <div
                className={`absolute inset-0 w-full h-full rounded-full border flex items-center justify-center p-2 backface-hidden transition-colors duration-300 ${
                  darkMode
                    ? "bg-[#09152b] border-cyan-400/40 shadow-[0_0_20px_rgba(6,182,212,0.3)]"
                    : "bg-white border-slate-200/90 shadow-md"
                }`}
              >
                <img
                  src="/dark_mode_logo.png"
                  alt="ARENOVA Logo"
                  className="w-full h-full object-contain drop-shadow-sm transition-transform duration-300 group-hover:scale-105"
                />
              </div>
              {/* Back: GNDEC Seal */}
              <div
                className={`absolute inset-0 w-full h-full rounded-full border flex items-center justify-center p-1.5 backface-hidden transform-[rotateY(180deg)] transition-colors duration-300 ${
                  darkMode
                    ? "bg-[#09152b] border-purple-400/40 shadow-[0_0_20px_rgba(168,85,247,0.3)]"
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

          {/* Connection Divider Sparkle */}
          <div className="flex items-center text-cyan-400/60">
            <svg className="w-5 h-5 animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M13 5l7 7-7 7M5 5l7 7-7 7" />
            </svg>
          </div>

          {/* 2. Premium 3D Flippable Victory Check Crest with Aura */}
          <div
            className="group relative inline-flex items-center justify-center cursor-pointer perspective-[1000px] select-none"
            title="Hover to flip victory crest"
          >
            {/* Cinematic Emerald-Cyan Ambient Aura */}
            <div
              className="absolute -inset-2 rounded-full bg-linear-to-tr from-emerald-400 via-teal-400 to-cyan-400 opacity-40 blur-md group-hover:opacity-95 group-hover:blur-xl group-hover:scale-125 group-hover:rotate-180 transition-all duration-700 pointer-events-none"
              aria-hidden="true"
            />
            {/* Dynamic Orbit Rim */}
            <div
              className="absolute -inset-1 rounded-full bg-linear-to-tr from-emerald-400 via-teal-400 to-cyan-400 opacity-60 group-hover:opacity-100 group-hover:rotate-180 transition-all duration-700 pointer-events-none"
              aria-hidden="true"
            />
            {/* Coin Flipper Container */}
            <div className="relative w-14 h-14 rounded-full transition-transform duration-700 transform-3d group-hover:transform-[rotateY(180deg)] shadow-lg">
              {/* Front: Emerald-Cyan Victory Check */}
              <div
                className={`absolute inset-0 w-full h-full rounded-full border flex items-center justify-center backface-hidden transition-colors duration-300 ${
                  darkMode
                    ? "bg-[#09152b] border-emerald-400/50 shadow-[0_0_20px_rgba(16,185,129,0.3)] text-emerald-400"
                    : "bg-white border-emerald-300/80 shadow-md text-emerald-500"
                }`}
              >
                <svg
                  className="w-7 h-7 drop-shadow-[0_2px_8px_rgba(16,185,129,0.5)] transition-transform duration-300 group-hover:scale-110"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  strokeWidth="3"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
              </div>

              {/* Back: Verified Seal Checkmark */}
              <div
                className={`absolute inset-0 w-full h-full rounded-full border flex items-center justify-center backface-hidden transform-[rotateY(180deg)] transition-colors duration-300 ${
                  darkMode
                    ? "bg-[#09152b] border-cyan-400/50 shadow-[0_0_20px_rgba(6,182,212,0.3)] text-cyan-400"
                    : "bg-white border-cyan-300/80 shadow-md text-cyan-500"
                }`}
              >
                <svg
                  className="w-7 h-7 drop-shadow-[0_2px_8px_rgba(6,182,212,0.5)] transition-transform duration-300 group-hover:scale-110"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  strokeWidth="3"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
              </div>
            </div>
          </div>
        </div>

        {/* Brand Title: ARENOVA */}
        <h2
          className={`font-black text-2xl sm:text-[26px] tracking-tight font-['Outfit'] bg-linear-to-r ${
            darkMode
              ? "from-cyan-400 via-blue-400 to-purple-400 drop-shadow-[0_2px_12px_rgba(6,182,212,0.25)]"
              : "from-[#00b4d8] via-[#0077b6] to-[#7209b7]"
          } bg-clip-text text-transparent leading-tight uppercase`}
        >
          ARENOVA
        </h2>

        {/* Institution & Ecosystem Role */}
        <p
          className={`text-xs sm:text-[13px] font-semibold tracking-tight mt-1 mb-2 ${
            darkMode ? "text-slate-300" : "text-slate-600"
          }`}
        >
          Sports Portal • Guru Nanak Dev Engineering College
        </p>

        {/* Action Title: Registration Successful! */}
        <h3
          className={`text-[17px] sm:text-[18px] font-extrabold tracking-tight font-['Outfit'] leading-snug ${
            darkMode ? "text-slate-100" : "text-slate-800"
          }`}
        >
          Registration Successful!
        </h3>

        <p
          className={`text-xs mt-1 max-w-85 leading-relaxed mb-4 ${
            darkMode ? "text-slate-400" : "text-slate-500"
          }`}
        >
          Your athlete account has been verified and activated in the collegiate roster
        </p>

        {/* Member Status Card */}
        <div
          className={`w-full p-3.5 sm:p-4 rounded-2xl border text-left flex items-center gap-3.5 transition-colors mb-5 ${
            darkMode
              ? "bg-[#0c1933]/70 border-slate-700/60 shadow-inner"
              : "bg-slate-50/80 border-slate-200/90 shadow-xs"
          }`}
        >
          <div className="w-11 h-11 rounded-xl bg-linear-to-tr from-[#00b4d8] to-[#7209b7] flex items-center justify-center text-white shrink-0 shadow-md">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z"
              />
            </svg>
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <p className={`text-xs sm:text-sm font-bold tracking-tight truncate ${darkMode ? "text-slate-100" : "text-slate-800"}`}>
                GNDEC Athlete Membership
              </p>
              <span className="px-1.5 py-0.5 rounded text-[9px] font-black tracking-wider bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 shrink-0">
                ACTIVE
              </span>
            </div>
            <p className={`text-[11px] sm:text-xs truncate mt-0.5 ${darkMode ? "text-slate-400" : "text-slate-500"}`}>
              Year-Round Sports & Tournament Access
            </p>
          </div>
        </div>

        {/* Dynamic Countdown & Smooth Linear Tracker */}
        <div
          className={`w-full p-3 sm:p-3.5 rounded-2xl border transition-colors mb-5 ${
            darkMode
              ? "bg-[#0c1933]/50 border-slate-700/60"
              : "bg-slate-50/70 border-slate-200/80"
          }`}
        >
          <div className="flex items-center justify-between text-xs font-semibold mb-2.5">
            <span
              className={`flex items-center gap-2 ${
                darkMode ? "text-slate-300" : "text-slate-600"
              }`}
            >
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-500" />
              </span>
              <span className="tracking-tight">Redirecting to Sports Portal</span>
            </span>
            <span
              className={`px-2 py-0.5 rounded-md font-mono text-[11px] font-bold border transition-colors ${
                darkMode
                  ? "bg-cyan-950/40 text-cyan-300 border-cyan-800/40"
                  : "bg-cyan-50 text-cyan-700 border-cyan-200"
              }`}
            >
              {countdown}s
            </span>
          </div>

          <div
            className={`w-full h-2 rounded-full overflow-hidden transition-colors ${
              darkMode ? "bg-slate-800/90" : "bg-slate-200/80"
            }`}
          >
            <div
              className={`h-full bg-linear-to-r from-[#00b4d8] via-[#0077b6] to-[#7209b7] rounded-full shadow-[0_0_12px_rgba(0,180,216,0.6)] ${
                isStarted
                  ? "w-full transition-[width] duration-4000 ease-linear"
                  : "w-0"
              }`}
            />
          </div>
        </div>

        {/* Primary CTA Button */}
        <button
          type="button"
          onClick={safeRedirect}
          className="w-full py-3.5 sm:py-4 px-6 rounded-xl font-bold text-sm sm:text-base tracking-wide text-white bg-linear-to-r from-[#00b4d8] via-[#0077b6] to-[#7209b7] hover:shadow-[0_10px_25px_rgba(0,180,216,0.35)] hover:scale-[1.01] active:scale-[0.99] transition-all flex items-center justify-center gap-2 cursor-pointer shadow-md"
        >
          <span>Go to ARENOVA Portal</span>
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M14 5l7 7m0 0l-7 7m7-7H3" />
          </svg>
        </button>

        {/* Institutional Accreditation */}
        <div className={`w-full mt-5 pt-4 border-t text-center ${darkMode ? "border-slate-800/80" : "border-slate-100"}`}>
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-cyan-500">
            Guru Nanak Dev Engineering College
          </p>
          <p className={`text-[11px] mt-0.5 ${darkMode ? "text-slate-400" : "text-slate-500"}`}>
            Sports Portal & Year-Round Events Management
          </p>
        </div>
      </div>
    </div>
  );
}

