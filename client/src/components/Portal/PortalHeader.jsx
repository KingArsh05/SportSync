import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";

export default function PortalHeader({ onToggleSidebar }) {
  const { user, logout } = useAuth();
  const { darkMode, toggleTheme } = useTheme();

  // User display metadata (2 variables)
  const username = user?.username
    ? user.username[0].toUpperCase() + user.username.slice(1)
    : "Athlete";
  const role = user?.role
    ? user.role[0].toUpperCase() + user.role.slice(1)
    : "Manager";

  return (
    <header className="w-full pt-3 sm:pt-4 pb-2 px-2.5 sm:px-6 sticky top-0 z-40">
      <div
        className={`max-w-7xl mx-auto rounded-2xl px-3 sm:px-5 py-2 sm:py-2.5 flex items-center justify-between relative border ${
          darkMode
            ? "bg-[#0b1329]/90 border-slate-700/60 shadow-[0_12px_32px_rgba(0,0,0,0.6),inset_0_1px_0_rgba(255,255,255,0.06)] backdrop-blur-xl"
            : "bg-linear-to-b from-[#ffffff] via-[#f8fafc] to-[#f1f5f9] border-slate-300/80 shadow-[0_4px_20px_rgba(15,23,42,0.06),0_1px_3px_rgba(15,23,42,0.03)] backdrop-blur-xl"
        }`}
      >
        {/* ================= LEFT SECTION: Hamburger + Logo & Title ================= */}
        <div className="flex items-center gap-2 sm:gap-3.5 min-w-0">
          {/* Hamburger Menu Button */}
          <button
            type="button"
            onClick={onToggleSidebar}
            aria-label="Toggle navigation menu"
            className={`p-1.5 sm:p-2 rounded-xl cursor-pointer shrink-0 flex items-center justify-center ${
              darkMode
                ? "text-slate-400 hover:text-slate-200 hover:bg-slate-800/60 active:scale-95"
                : "text-slate-500 hover:text-slate-800 hover:bg-slate-100/80 active:scale-95"
            }`}
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1="3" y1="6" x2="21" y2="6" />
              <line x1="3" y1="12" x2="21" y2="12" />
              <line x1="3" y1="18" x2="21" y2="18" />
            </svg>
          </button>

          {/* Logo & Brand Details */}
          <div className="flex items-center gap-2 sm:gap-3 select-none min-w-0">
            {/* Logo Emblem Icon */}
            <img
              src={darkMode ? "/dark_mode_logo.png" : "/light_mode_logo.png"}
              alt="ARENOVA Logo"
              className="h-8 sm:h-11 w-auto object-contain select-none shrink-0"
              onError={(e) => {
                e.currentTarget.src = "/favicon.svg";
              }}
            />

            {/* Typography */}
            <div className="flex flex-col justify-center text-left leading-tight min-w-0">
              <span
                className={`font-black text-sm sm:text-base tracking-tight font-['Outfit'] truncate ${
                  darkMode ? "text-white" : "text-slate-900"
                }`}
              >
                ARENOVA
              </span>
              <span
                className={`text-[10px] sm:text-xs font-semibold tracking-tight mt-0.5 truncate hidden xs:inline sm:inline ${
                  darkMode ? "text-[#0099ff]" : "text-slate-500"
                }`}
              >
                GNDEC
              </span>
            </div>
          </div>
        </div>

        {/* ================= RIGHT SECTION: Theme Toggle + Profile Pill + Logout ================= */}
        <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
          {/* Theme Toggle Button */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={
              darkMode ? "Switch to light mode" : "Switch to dark mode"
            }
            title={darkMode ? "Switch to light mode" : "Switch to dark mode"}
            className={`p-1.5 sm:p-2 rounded-xl cursor-pointer flex items-center justify-center shrink-0 ${
              darkMode
                ? "text-amber-400 hover:text-amber-300 hover:bg-slate-800/60 active:scale-95"
                : "text-slate-600 hover:text-slate-900 hover:bg-slate-100/80 active:scale-95"
            }`}
          >
            {darkMode ? (
              <svg
                className="w-4 h-4 sm:w-5 sm:h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                strokeWidth="2"
              >
                <circle cx="12" cy="12" r="4.5" />
                <path
                  strokeLinecap="round"
                  d="M12 1.5v2.5M12 20v2.5M4.22 4.22l1.77 1.77M18.01 18.01l1.77 1.77M1.5 12H4M20 12h2.5M4.22 19.78l1.77-1.77M18.01 5.99l1.77-1.77"
                />
              </svg>
            ) : (
              <svg
                className="w-4 h-4 sm:w-5 sm:h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                strokeWidth="2"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"
                />
              </svg>
            )}
          </button>

          {/* User Profile Pill Container (Compact on mobile, full on tablet/desktop) */}
          <div
            className={`flex items-center gap-2 p-1 sm:pl-1.5 sm:pr-3 sm:py-1 rounded-xl border select-none ${
              darkMode
                ? "bg-[#0f1b34]/70 border-slate-700/60"
                : "bg-white border-slate-200/90 shadow-xs"
            }`}
          >
            {/* Square Rounded Avatar Initial */}
            <div
              className={`w-7 h-7 sm:w-8 sm:h-8 rounded-lg flex items-center justify-center font-black text-xs sm:text-sm shadow-xs shrink-0 ${
                darkMode ? "bg-[#0099ff] text-white" : "bg-[#0f172a] text-white"
              }`}
            >
              {username[0]}
            </div>

            {/* Username and Role (Hidden on small mobile screens to prevent overflow) */}
            <div className="hidden sm:flex flex-col text-left leading-tight">
              <span
                className={`text-xs sm:text-[13px] font-bold tracking-tight truncate max-w-24 md:max-w-32 ${
                  darkMode ? "text-slate-100" : "text-slate-800"
                }`}
              >
                {username}
              </span>
              <span
                className={`text-[10px] sm:text-[11px] font-semibold tracking-tight ${
                  darkMode ? "text-[#0099ff]" : "text-slate-500"
                }`}
              >
                {role}
              </span>
            </div>
          </div>

          {/* Vertical Separator Hairline */}
          <div
            className={`h-4 sm:h-5 w-px ${darkMode ? "bg-slate-700/80" : "bg-slate-200"}`}
            aria-hidden="true"
          />

          {/* Logout Action (Icon only on mobile, text on tablet/desktop) */}
          <button
            type="button"
            onClick={logout}
            title="Logout"
            aria-label="Logout"
            className="flex items-center gap-1.5 px-2 py-1.5 sm:px-2.5 rounded-xl font-bold text-xs sm:text-sm tracking-tight text-[#ff334b] hover:bg-rose-500/10 cursor-pointer active:scale-95 transition-none"
          >
            <svg
              className="w-4 h-4 shrink-0"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4" />
              <polyline points="16 17 21 12 16 7" />
              <line x1="21" y1="12" x2="9" y2="12" />
            </svg>
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </div>
    </header>
  );
}
