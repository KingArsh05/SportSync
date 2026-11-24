import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useTheme } from "../../context/ThemeContext";
import { LogoutIcon } from "../../icons/Portal/PortalLayoutIcons";
import {
  UsersIcon,
  ShieldIcon,
  SettingsIcon,
} from "../../icons/Portal/HamburgerMenuIcons";

/**
 * UserControlCenter - Modular header profile pill & control center dropdown.
 * Consumes user details from context or props with clean state isolation and outside-click dismissal.
 */
export default function UserControlCenter({ user, onLogoutClick }) {
  const navigate = useNavigate();
  const { darkMode } = useTheme();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Close dropdown on outside click or Escape key
  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (e) => {
      if (e.key === "Escape") setIsOpen(false);
    };

    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  if (!user) return null;

  // Normalized user metadata
  const avatarLetter = (
    user?.fullname?.charAt(0) ||
    user?.username?.charAt(0) ||
    "A"
  ).toUpperCase();

  const rawRole = user?.role || "Manager";
  const userRole = rawRole.charAt(0).toUpperCase() + rawRole.slice(1);
  const firstName =
    user?.fullname?.split(" ")[0] ||
    (user?.username
      ? user.username.charAt(0).toUpperCase() + user.username.slice(1)
      : "Athlete");

  const displayName =
    user?.fullname ||
    (user?.username
      ? user.username.charAt(0).toUpperCase() + user.username.slice(1)
      : "Athlete");

  const handleAction = (path) => {
    setIsOpen(false);
    navigate(path);
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <div className="flex items-center gap-1.5 sm:gap-2">
        {/* Interactive User Profile Trigger Pill */}
        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          aria-expanded={isOpen}
          aria-label="User control center menu"
          className={`flex items-center gap-2.5 px-2.5 py-1.5 rounded-xl cursor-pointer transition-all select-none border ${
            isOpen
              ? darkMode
                ? "bg-slate-800/80 border-cyan-500/40 shadow-lg shadow-cyan-950/30"
                : "bg-slate-100 border-slate-300 shadow-xs"
              : darkMode
                ? "bg-slate-800/40 border-white/5 hover:bg-slate-800/70 hover:border-white/10"
                : "bg-slate-50 border-slate-200/80 hover:bg-slate-100/90"
          }`}
        >
          {/* Avatar Icon */}
          <div
            className={`relative w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold overflow-hidden shadow-xs shrink-0 ${
              darkMode
                ? "bg-linear-to-br from-cyan-500 to-blue-500 text-white"
                : "text-white"
            }`}
            style={
              !darkMode
                ? {
                    background:
                      "linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f0f23 100%)",
                  }
                : {}
            }
          >
            {!darkMode && (
              <span className="absolute inset-0 bg-linear-to-br from-white/20 via-transparent to-transparent pointer-events-none" />
            )}
            <span className="relative z-10">{avatarLetter}</span>
          </div>

          {/* Username & Role label */}
          <div className="hidden sm:block leading-tight text-left">
            <p
              className={`text-sm font-semibold truncate max-w-28 ${
                darkMode ? "text-white" : "text-slate-900"
              }`}
            >
              {firstName}
            </p>
            <p
              className={`text-xs font-semibold ${
                darkMode ? "text-cyan-400" : "text-slate-500"
              }`}
            >
              {userRole}
            </p>
          </div>

          {/* Chevron Indicator */}
          <svg
            className={`w-4 h-4 transition-transform duration-200 shrink-0 ${
              isOpen ? "rotate-180" : ""
            } ${darkMode ? "text-slate-400" : "text-slate-500"}`}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth="2.2"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M19 9l-7 7-7-7"
            />
          </svg>
        </button>

        <div className="hidden sm:block w-px h-6 bg-black/10 dark:bg-white/10" />

        {/* Primary Header Logout Button */}
        <button
          type="button"
          onClick={onLogoutClick}
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-red-500 font-semibold hover:bg-red-500/10 cursor-pointer text-sm"
        >
          <LogoutIcon className="w-4 h-4" />
          <span className="hidden sm:inline">Logout</span>
        </button>
      </div>

      {/* ================= CONTROL CENTER DROPDOWN ================= */}
      {isOpen && (
        <div
          className={`absolute right-0 mt-2.5 w-80 rounded-2xl p-4 shadow-2xl border z-50 animate-in fade-in zoom-in-95 duration-150 ${
            darkMode
              ? "bg-slate-900/95 border-white/10 shadow-[0_25px_60px_rgba(0,0,0,0.8)] backdrop-blur-2xl text-white"
              : "bg-white/95 border-slate-200 shadow-[0_20px_50px_rgba(15,23,42,0.14)] backdrop-blur-2xl text-slate-900"
          }`}
        >
          {/* Identity Header Card */}
          <div
            className={`p-3.5 rounded-xl mb-3 flex items-center gap-3.5 border ${
              darkMode
                ? "bg-slate-800/60 border-white/5"
                : "bg-slate-50 border-slate-200/80"
            }`}
          >
            {/* Glowing Avatar */}
            <div className="relative shrink-0">
              <div
                className="absolute -inset-1 rounded-xl blur-sm opacity-50"
                style={{
                  background:
                    "linear-gradient(135deg, #06b6d4, #3b82f6, #8b5cf6, #d946ef)",
                }}
              />
              <div
                className="relative w-11 h-11 rounded-xl flex items-center justify-center font-black text-base text-white shadow-md overflow-hidden"
                style={{
                  background: darkMode
                    ? "linear-gradient(135deg, #0f172a 0%, #1e1b4b 100%)"
                    : "linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%)",
                }}
              >
                <span className="relative z-10">{avatarLetter}</span>
              </div>
              <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-500 rounded-full border-2 border-slate-900" />
            </div>

            <div className="min-w-0 flex-1">
              <p
                className={`font-black text-sm tracking-tight truncate ${
                  darkMode ? "text-white" : "text-slate-900"
                }`}
              >
                {displayName}
              </p>
              <p
                className={`text-xs truncate font-medium ${
                  darkMode ? "text-slate-400" : "text-slate-500"
                }`}
              >
                {user?.email || "athlete@gndec.ac.in"}
              </p>

              {/* Role Pill Badge */}
              <div className="mt-1.5 inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-500/15 text-amber-400 ring-1 ring-amber-400/30">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                <span>{userRole} Portal</span>
              </div>
            </div>
          </div>

          {/* Institutional Status Badge */}
          <div
            className={`px-3 py-2 rounded-xl mb-3 flex items-center justify-between text-xs ${
              darkMode
                ? "bg-slate-800/30 text-slate-400 border border-white/5"
                : "bg-slate-100/70 text-slate-600 border border-slate-200/50"
            }`}
          >
            <span className="font-semibold">Institution</span>
            <span className="font-bold text-slate-800 dark:text-slate-200">
              GNDEC Sports Wing
            </span>
          </div>

          {/* Navigation Action Shortcuts */}
          <div className="space-y-1">
            <button
              type="button"
              onClick={() => handleAction("/portal/admin/users")}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer group ${
                darkMode
                  ? "text-slate-200 hover:bg-white/5"
                  : "text-slate-700 hover:bg-slate-100"
              }`}
            >
              <span className="flex items-center gap-3">
                <span
                  className={`w-7 h-7 rounded-lg flex items-center justify-center transition-colors ${
                    darkMode
                      ? "bg-sky-500/15 text-sky-400 group-hover:bg-sky-500/25"
                      : "bg-sky-100 text-sky-600 group-hover:bg-sky-200"
                  }`}
                >
                  <UsersIcon className="w-4 h-4" />
                </span>
                <span className="font-medium text-[13px]">
                  Profile & Credentials
                </span>
              </span>
              <span className="text-slate-400 text-xs transition-transform group-hover:translate-x-0.5">
                →
              </span>
            </button>

            <button
              type="button"
              onClick={() => handleAction("/portal/manager/bulk-admin")}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer group ${
                darkMode
                  ? "text-slate-200 hover:bg-white/5"
                  : "text-slate-700 hover:bg-slate-100"
              }`}
            >
              <span className="flex items-center gap-3">
                <span
                  className={`w-7 h-7 rounded-lg flex items-center justify-center transition-colors ${
                    darkMode
                      ? "bg-teal-500/15 text-teal-400 group-hover:bg-teal-500/25"
                      : "bg-teal-100 text-teal-600 group-hover:bg-teal-200"
                  }`}
                >
                  <ShieldIcon className="w-4 h-4" />
                </span>
                <span className="font-medium text-[13px]">
                  Security & Concurrency
                </span>
              </span>
              <span className="text-slate-400 text-xs transition-transform group-hover:translate-x-0.5">
                →
              </span>
            </button>

            <button
              type="button"
              onClick={() => handleAction("/portal/manager/event-controls")}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer group ${
                darkMode
                  ? "text-slate-200 hover:bg-white/5"
                  : "text-slate-700 hover:bg-slate-100"
              }`}
            >
              <span className="flex items-center gap-3">
                <span
                  className={`w-7 h-7 rounded-lg flex items-center justify-center transition-colors ${
                    darkMode
                      ? "bg-purple-500/15 text-purple-400 group-hover:bg-purple-500/25"
                      : "bg-purple-100 text-purple-600 group-hover:bg-purple-200"
                  }`}
                >
                  <SettingsIcon className="w-4 h-4" />
                </span>
                <span className="font-medium text-[13px]">
                  Control Center Settings
                </span>
              </span>
              <span className="text-slate-400 text-xs transition-transform group-hover:translate-x-0.5">
                →
              </span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
