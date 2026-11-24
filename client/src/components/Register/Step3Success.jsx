import { useEffect, useState, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const REDIRECT_SECONDS = 4;

export default function Step3Success() {
  const navigate = useNavigate();
  const { user, checkAuth } = useAuth();
  const [countdown, setCountdown] = useState(REDIRECT_SECONDS);
  const [isStarted, setIsStarted] = useState(false);
  const [isFlipped, setIsFlipped] = useState(false);
  const hasRedirected = useRef(false);

  const handleCrestClick = (e) => {
    e.preventDefault();
    setIsFlipped((prev) => !prev);
  };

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
    <div className="w-full max-w-115 mx-auto rounded-3xl p-6 sm:p-8 flex flex-col justify-between border relative overflow-hidden bg-white dark:bg-[#1B1915] border-[#E7E0D4] dark:border-[#353025] shadow-xs">
      {/* Precision Top Edge Accent Hairline */}
      <div
        className="absolute top-0 inset-x-8 h-0.5 bg-linear-to-r from-transparent via-[#D4AF37] to-transparent pointer-events-none"
        aria-hidden="true"
      />

      {/* Subtle athletic gold ambient accents */}
      <div className="absolute -top-12 -right-12 w-36 h-36 bg-[#D4AF37]/15 rounded-full blur-2xl pointer-events-none" />
      <div className="absolute -bottom-12 -left-12 w-36 h-36 bg-[#D4AF37]/10 rounded-full blur-2xl pointer-events-none" />

      <div className="relative z-10 flex flex-col items-center text-center">
        {/* Dual Brand & Victory Header: 3D Flippable Crest + Celebration Ring */}
        <div className="flex items-center justify-center gap-4 sm:gap-5 mb-4">
          {/* 1. 3D Flippable Crest (SportSync <-> GNDEC Seal) with Golden Aura */}
          <button
            type="button"
            onClick={handleCrestClick}
            className="group relative inline-flex items-center justify-center cursor-pointer [perspective:1000px] focus:outline-hidden select-none bg-transparent border-0 p-0"
            aria-label="Toggle SportSync and GNDEC Seal"
            title="Click or hover to flip logo"
          >
            {/* Soft, luminous ambient halo */}
            <div
              className="absolute -inset-2.5 rounded-full bg-linear-to-tr from-[#F0D27D]/40 via-[#D4AF37]/30 to-[#C49A3A]/20 opacity-30 blur-md group-hover:opacity-80 group-hover:blur-lg transition-opacity duration-500 pointer-events-none"
              aria-hidden="true"
            />
            {/* Dynamic Orbit Rim */}
            <div
              className="absolute -inset-1 rounded-full bg-linear-to-tr from-[#F0D27D]/50 via-[#D4AF37]/40 to-[#C49A3A]/30 opacity-40 group-hover:opacity-90 transition-opacity duration-500 pointer-events-none"
              aria-hidden="true"
            />
            {/* Coin Flipper Container */}
            <div
              className={`relative w-14 h-14 rounded-full [transform-style:preserve-3d] transition-transform duration-700 ease-[cubic-bezier(0.34,1.56,0.64,1)] shadow-lg ${
                isFlipped
                  ? "[transform:rotateY(180deg)]"
                  : "group-hover:[transform:rotateY(180deg)]"
              }`}
            >
              {/* Front: SportSync Logo */}
              <div className="absolute inset-0 w-full h-full rounded-full border flex items-center justify-center p-2 [backface-visibility:hidden] bg-white dark:bg-[#1B1915] border-[#E7E0D4] dark:border-[#353025] shadow-xs">
                <img
                  src="/SportSyncLogo.png"
                  alt="SportSync Logo"
                  className="w-full h-full object-contain drop-shadow-sm transition-transform duration-300 group-hover:scale-105"
                />
              </div>
              {/* Back: GNDEC Seal */}
              <div className="absolute inset-0 w-full h-full rounded-full border flex items-center justify-center p-1.5 [backface-visibility:hidden] [transform:rotateY(180deg)] bg-white dark:bg-[#1B1915] border-[#E7E0D4] dark:border-[#353025] shadow-xs">
                <img
                  src="/gne_logo.png"
                  alt="Guru Nanak Dev Engineering College Seal"
                  className="w-full h-full object-contain drop-shadow-sm transition-transform duration-300 group-hover:scale-105"
                />
              </div>
            </div>
          </button>

          {/* Connection Divider Sparkle */}
          <div className="flex items-center text-[#D4AF37]">
            <svg
              className="w-5 h-5 animate-pulse"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              strokeWidth="2"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M13 5l7 7-7 7M5 5l7 7-7 7"
              />
            </svg>
          </div>

          {/* 2. Premium 3D Flippable Victory Check Crest with Golden Aura */}
          <div
            className="group relative inline-flex items-center justify-center cursor-pointer [perspective:1000px] select-none"
            title="Hover to flip victory crest"
          >
            {/* Soft, luminous ambient halo */}
            <div
              className="absolute -inset-2.5 rounded-full bg-linear-to-tr from-[#F0D27D]/40 via-[#D4AF37]/30 to-[#C49A3A]/20 opacity-30 blur-md group-hover:opacity-80 group-hover:blur-lg transition-opacity duration-500 pointer-events-none"
              aria-hidden="true"
            />
            {/* Dynamic Orbit Rim */}
            <div
              className="absolute -inset-1 rounded-full bg-linear-to-tr from-[#F0D27D]/50 via-[#D4AF37]/40 to-[#C49A3A]/30 opacity-40 group-hover:opacity-90 transition-opacity duration-500 pointer-events-none"
              aria-hidden="true"
            />
            {/* Coin Flipper Container */}
            <div className="relative w-14 h-14 rounded-full [transform-style:preserve-3d] transition-transform duration-700 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:[transform:rotateY(180deg)] shadow-lg">
              {/* Front: Golden Victory Check */}
              <div className="absolute inset-0 w-full h-full rounded-full border flex items-center justify-center [backface-visibility:hidden] bg-white dark:bg-[#1B1915] border-[#E7E0D4] dark:border-[#353025] text-[#80520E] dark:text-[#E6C66B] shadow-xs">
                <svg
                  className="w-7 h-7 drop-shadow-sm transition-transform duration-300 group-hover:scale-110"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  strokeWidth="3"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              </div>

              {/* Back: Verified Seal Checkmark */}
              <div className="absolute inset-0 w-full h-full rounded-full border flex items-center justify-center [backface-visibility:hidden] [transform:rotateY(180deg)] bg-white dark:bg-[#1B1915] border-[#E7E0D4] dark:border-[#353025] text-[#80520E] dark:text-[#E6C66B] shadow-xs">
                <svg
                  className="w-7 h-7 drop-shadow-sm transition-transform duration-300 group-hover:scale-110"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  strokeWidth="3"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              </div>
            </div>
          </div>
        </div>

        {/* Brand Title: SportSync */}
        <h2 className="font-black text-2xl sm:text-[26px] tracking-tight font-['Outfit'] bg-linear-to-r from-[#F0D27D] via-[#D4AF37] to-[#C49A3A] bg-clip-text text-transparent leading-tight">
          SportSync
        </h2>

        {/* Institution & Ecosystem Role */}
        <p className="text-xs sm:text-[13px] font-semibold tracking-tight mt-1 mb-2 text-[#756A55] dark:text-[#A49B8B]">
          Sports Portal • Guru Nanak Dev Engineering College
        </p>

        {/* Action Title: Registration Successful! */}
        <h3 className="text-[17px] sm:text-[18px] font-extrabold tracking-tight font-['Outfit'] leading-snug text-[#201C16] dark:text-[#F5F1E8]">
          Registration Successful!
        </h3>

        <p className="text-xs mt-1 max-w-85 leading-relaxed mb-4 text-[#756A55] dark:text-[#A49B8B]">
          Your athlete account has been verified and activated in the collegiate
          roster
        </p>

        {/* Member Status Card */}
        <div className="w-full p-3.5 sm:p-4 rounded-2xl border text-left flex items-center gap-3.5 mb-5 bg-[#FAF9F6] dark:bg-[#282115]/50 border-[#E7E0D4] dark:border-[#353025] shadow-xs">
          <div className="w-11 h-11 rounded-xl bg-linear-to-tr from-[#F0D27D] via-[#D4AF37] to-[#C49A3A] flex items-center justify-center text-[#211A0D] shrink-0 shadow-xs">
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              strokeWidth="2"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z"
              />
            </svg>
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <p className="text-xs sm:text-sm font-bold tracking-tight truncate text-[#201C16] dark:text-[#F5F1E8]">
                GNDEC Athlete Membership
              </p>
              <span className="px-1.5 py-0.5 rounded text-[9px] font-black tracking-wider bg-[#F5ECD5] dark:bg-[#282115] text-[#80520E] dark:text-[#E6C66B] border border-[#D8C9A9] dark:border-[#685126] shrink-0">
                ACTIVE
              </span>
            </div>
            <p className="text-[11px] sm:text-xs truncate mt-0.5 text-[#756A55] dark:text-[#A49B8B]">
              Year-Round Sports & Tournament Access
            </p>
          </div>
        </div>

        {/* Dynamic Countdown & Smooth Linear Tracker */}
        <div className="w-full p-3 sm:p-3.5 rounded-2xl border mb-5 bg-[#FAF9F6] dark:bg-[#282115]/50 border-[#E7E0D4] dark:border-[#353025]">
          <div className="flex items-center justify-between text-xs font-semibold mb-2.5">
            <span className="flex items-center gap-2 text-[#756A55] dark:text-[#A49B8B]">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#D4AF37] opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-[#D4AF37]" />
              </span>
              <span className="tracking-tight">
                Redirecting to Sports Portal
              </span>
            </span>
            <span className="px-2 py-0.5 rounded-md font-mono text-[11px] font-bold border bg-[#F5ECD5] dark:bg-[#282115] text-[#80520E] dark:text-[#E6C66B] border-[#D8C9A9] dark:border-[#685126]">
              {countdown}s
            </span>
          </div>

          <div className="w-full h-2 rounded-full overflow-hidden bg-[#E7E0D4] dark:bg-[#353025]">
            <div
              className={`h-full bg-linear-to-r from-[#F0D27D] via-[#D4AF37] to-[#C49A3A] rounded-full ${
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
          className="w-full py-3.5 sm:py-4 px-6 rounded-xl font-bold text-sm sm:text-base tracking-wide text-[#211A0D] bg-linear-to-r from-[#F0D27D] via-[#D4AF37] to-[#C49A3A] hover:brightness-105 active:scale-[0.99] flex items-center justify-center gap-2 cursor-pointer shadow-sm focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#D4AF37] focus-visible:outline-hidden"
        >
          <span>Go to SportSync Portal</span>
          <svg
            className="w-4 h-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            strokeWidth="2.5"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M14 5l7 7m0 0l-7 7m7-7H3"
            />
          </svg>
        </button>

        {/* Institutional Accreditation */}
        <div className="w-full mt-5 pt-4 border-t text-center border-[#E7E0D4] dark:border-[#353025]">
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#80520E] dark:text-[#E6C66B]">
            Guru Nanak Dev Engineering College
          </p>
          <p className="text-[11px] mt-0.5 text-[#756A55] dark:text-[#A49B8B]">
            Sports Portal & Year-Round Events Management
          </p>
        </div>
      </div>
    </div>
  );
}
