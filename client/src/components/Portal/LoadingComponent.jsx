import { useState, useEffect, useMemo } from "react";
import { useTheme } from "../../context/ThemeContext";

export default function LoadingComponent({
  title = "Authenticating",
  message,
  messages = [
    "Verifying your access...",
    "Securing GNDEC sports workspace...",
    "Validating encrypted session tokens...",
    "Almost ready to launch...",
  ],
  fullScreen = true,
}) {
  const { darkMode } = useTheme();

  // Progress message cycling with crossfade
  const [currentIdx, setCurrentIdx] = useState(0);
  const [isFading, setIsFading] = useState(false);
  const [isDelayed, setIsDelayed] = useState(false);

  // Memoize activeMessages to prevent recreation on every render
  const activeMessages = useMemo(() => {
    return message ? [message] : messages;
  }, [message, messages]);

  useEffect(() => {
    if (activeMessages.length <= 1) return;

    const interval = setInterval(() => {
      setIsFading(true);
      setTimeout(() => {
        setCurrentIdx((prev) => (prev + 1) % activeMessages.length);
        setIsFading(false);
      }, 220);
    }, 1900);

    return () => clearInterval(interval);
  }, [activeMessages]);

  // Timeout feedback state if authentication takes longer than 7s
  useEffect(() => {
    const timeout = setTimeout(() => {
      setIsDelayed(true);
    }, 7000);
    return () => clearTimeout(timeout);
  }, []);

  return (
    <div
      role="status"
      aria-live="polite"
      className={`${
        fullScreen ? "fixed inset-0 z-50" : "w-full py-16"
      } flex flex-col items-center justify-center transition-all duration-300 select-none overflow-hidden ${
        darkMode ? "bg-[#020615] text-white" : "bg-slate-50 text-slate-900"
      }`}
    >
      {/* 1. Background Ambience: Dual Drifting Parallax Orbs */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden flex items-center justify-center">
        {/* Cyan Orb */}
        <div
          className={`absolute w-110 h-110 rounded-full blur-[110px] -translate-x-12 -translate-y-8 animate-pulse ${
            darkMode ? "bg-cyan-500/15" : "bg-cyan-400/15"
          }`}
          style={{ animationDuration: "5s" }}
        />
        {/* Purple Orb */}
        <div
          className={`absolute w-90 h-90 rounded-full blur-[100px] translate-x-16 translate-y-12 animate-pulse ${
            darkMode ? "bg-purple-600/15" : "bg-purple-400/15"
          }`}
          style={{ animationDuration: "7s", animationDelay: "1s" }}
        />
      </div>

      {/* 2. Core Spinner & Arenova Emblem */}
      <div className="relative z-10 flex flex-col items-center text-center px-4 max-w-sm mx-auto">
        <div className="relative mb-6 flex items-center justify-center">
          {/* Breathing Ambient Glow behind Spinner */}
          <div
            className="absolute -inset-4 rounded-full bg-linear-to-tr from-cyan-400 via-blue-500 to-purple-500 opacity-40 blur-xl animate-pulse"
            style={{ animationDuration: "2.5s" }}
          />

          {/* Spinner Architecture: Nested Orbiting Counter-Rotating Rings */}
          <div className="relative w-20 h-20 rounded-full flex items-center justify-center">
            {/* Base Circular Track */}
            <div
              className={`absolute inset-0 rounded-full border-2 ${
                darkMode ? "border-slate-800/80" : "border-slate-200"
              }`}
            />

            {/* Ring 1: Primary Gradient Arc */}
            <div
              className="absolute inset-0 rounded-full border-3 border-transparent border-t-cyan-400 border-r-blue-500 animate-spin"
              style={{ animationDuration: "1.1s" }}
            />

            {/* Ring 2: Secondary Satellite Arc */}
            <div
              className="absolute inset-1.5 rounded-full border-2 border-transparent border-b-purple-500 border-l-cyan-400 animate-spin"
              style={{ animationDuration: "1.7s", animationDirection: "reverse" }}
            />

            {/* Ring 3: Satellite Dot */}
            <div
              className="absolute inset-0 rounded-full animate-spin"
              style={{ animationDuration: "3s" }}
            >
              <div className="w-1.5 h-1.5 rounded-full bg-cyan-300 shadow-[0_0_8px_#22d3ee] absolute -top-0.5 left-1/2 -translate-x-1/2" />
            </div>

            {/* Center Arenova Logo Badge */}
            <div
              className={`w-11 h-11 rounded-2xl flex items-center justify-center border shadow-lg transition-transform animate-pulse ${
                darkMode
                  ? "bg-[#081225]/90 border-cyan-500/30 text-cyan-400 shadow-cyan-500/10"
                  : "bg-white border-slate-200/90 text-blue-600 shadow-slate-300/40"
              }`}
              style={{ animationDuration: "2.8s" }}
            >
              <img
                src="/logo.png"
                alt="Arenova"
                className="w-6 h-6 object-contain drop-shadow-sm"
                onError={(e) => {
                  e.target.style.display = "none";
                }}
              />
            </div>
          </div>
        </div>

        {/* 3. Title */}
        <h2 className="text-lg sm:text-xl font-black tracking-tight font-['Outfit'] mb-1.5 bg-linear-to-r from-slate-900 via-slate-800 to-slate-900 dark:from-white dark:via-slate-100 dark:to-slate-300 bg-clip-text text-transparent">
          {title}
        </h2>

        {/* 4. Crossfading Stage Message with aria-live */}
        <div className="h-6 flex items-center justify-center">
          <p
            className={`text-xs sm:text-sm font-medium transition-all duration-200 transform ${
              isFading
                ? "opacity-0 -translate-y-1"
                : "opacity-100 translate-y-0"
            } ${
              isDelayed
                ? "text-amber-500 dark:text-amber-400"
                : darkMode
                ? "text-slate-400"
                : "text-slate-500"
            }`}
          >
            {isDelayed
              ? "Connecting to GNDEC workspace, please hold..."
              : activeMessages[currentIdx]}
          </p>
        </div>

        {/* 5. Continuous Flow Progress Bar */}
        <div className="relative w-44 h-1.5 rounded-full bg-slate-200/90 dark:bg-slate-800/90 overflow-hidden mt-4 shadow-inner">
          {/* Base Flowing Gradient */}
          <div className="absolute inset-0 bg-linear-to-r from-cyan-400 via-blue-500 to-purple-500 opacity-30" />

          {/* Gliding Shimmer Pulse */}
          <div
            className="absolute inset-0 bg-linear-to-r from-transparent via-cyan-300 to-transparent w-full -translate-x-full animate-pulse"
            style={{ animationDuration: "1.4s" }}
          />

          {/* Active Accent Bar */}
          <div
            className="h-full rounded-full bg-linear-to-r from-cyan-400 via-blue-500 to-purple-500 animate-pulse"
            style={{ width: "85%", animationDuration: "2s" }}
          />
        </div>

        {/* 6. Context Tag */}
        <div className="mt-4 flex items-center gap-1.5 text-[10px] font-mono font-semibold tracking-wider text-slate-400 dark:text-slate-500 uppercase">
          <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-ping" />
          <span>Arenova Secure Gateway</span>
        </div>
      </div>
    </div>
  );
}
