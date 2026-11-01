import { useEffect, useState, useRef } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import axios from "axios";
import { useTheme } from "../../context/ThemeContext";
import { useAuth } from "../../context/AuthContext";
import HamburgerMenu from "./HamburgerMenu";

import {
  HamburgerIcon,
  SunIcon,
  MoonIcon,
  LogoutIcon,
} from "../../icons/Portal/PortalLayoutIcons";
import { LogOut } from "lucide-react";

export default function PortalLayout() {
  const navigate = useNavigate();
  const { darkMode, toggleTheme } = useTheme();
  const { user, fetchUserProfile, checkAuth } = useAuth();

  const [menuOpen, setMenuOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showLogoutPopup, setShowLogoutPopup] = useState(false);
  const [logoutState, setLogoutState] = useState("confirm");
  const timeoutRef = useRef(null);

  const API_URL = import.meta.env.VITE_API_URL;

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const loadUser = async () => {
      if (checkAuth) {
        await checkAuth();
      } else if (fetchUserProfile) {
        await fetchUserProfile();
      }
      setLoading(false);
    };
    loadUser();
  }, [checkAuth, fetchUserProfile]);

  const handleLogout = async () => {
    setLogoutState("logging-out");
    try {
      const { data: response } = await axios.post(
        `${API_URL}/auth/logout`,
        {},
        { withCredentials: true },
      );

      if (response?.success) {
        setLogoutState("success");
        timeoutRef.current = setTimeout(() => {
          setShowLogoutPopup(false);
          setLogoutState("confirm");
          navigate("/");
        }, 1500);
      } else {
        setLogoutState("confirm");
      }
    } catch (err) {
      console.error("Logout failed:", err);

      setLogoutState("success");
      timeoutRef.current = setTimeout(() => {
        setShowLogoutPopup(false);
        setLogoutState("confirm");
        navigate("/");
      }, 1000);
    }
  };

  if (loading) return null;

  const userDetail = user;
  const userRole = userDetail?.role
    ? userDetail.role.charAt(0).toUpperCase() + userDetail.role.slice(1)
    : "Manager";

  return (
    <div
      className={`min-h-screen ${
        darkMode ? "bg-[#040814] text-white" : "bg-[#f8fafc] text-slate-900"
      }`}
    >
      {/* ================= FIXED FLOATING COMPACT HEADER ================= */}
      <header className="fixed inset-x-0 top-3 sm:top-4 z-40 select-none">
        <div className="mx-auto max-w-7xl px-3 sm:px-6 lg:px-8">
          <div
            className={`h-16 sm:h-16.5 rounded-2xl px-3 sm:px-4 lg:px-5 flex items-center justify-between gap-3 border backdrop-blur-xl ${
              darkMode
                ? "bg-[#0b1528]/95 border-sky-500/20 shadow-[0_12px_36px_-6px_rgba(0,0,0,0.7),inset_0_1px_0_rgba(56,189,248,0.12)] text-white"
                : "bg-white/95 border-slate-200/90 shadow-[0_8px_30px_-6px_rgba(15,23,42,0.06),inset_0_1px_0_rgba(255,255,255,0.9)] text-slate-900"
            }`}
          >
            {/* LEFT SECTION: Hamburger + Logo & Sports Badge */}
            <div className="flex items-center gap-2.5 sm:gap-3.5 min-w-0 shrink-0">
              {/* Navigation Drawer Trigger */}
              <button
                type="button"
                onClick={() => setMenuOpen(true)}
                aria-label="Open navigation menu"
                aria-expanded={menuOpen}
                className={`flex h-10 w-10 sm:h-10.5 sm:w-10.5 shrink-0 items-center justify-center rounded-xl cursor-pointer border shadow-2xs hover:shadow-xs active:scale-95 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-sky-500/50 hover:transition-[background-color,border-color,box-shadow,color] hover:duration-200 ${
                  darkMode
                    ? "bg-[#0b162c] border-white/5 text-slate-300 hover:text-white hover:bg-[#122344] hover:border-white/10"
                    : "bg-slate-50 border-slate-200 text-slate-700 hover:text-black hover:bg-slate-100 hover:border-slate-300"
                }`}
              >
                <HamburgerIcon className="h-4.5 w-4.5 sm:h-5 sm:w-5" />
              </button>

              {/* Brand Lockup */}
              <div
                onClick={() => navigate("/portal")}
                className="flex items-center gap-2 sm:gap-3 cursor-pointer group min-w-0"
                role="button"
                tabIndex={0}
                onKeyDown={(e) => e.key === "Enter" && navigate("/portal")}
                aria-label="Go to portal home"
              >
                <img
                  src={
                    darkMode ? "/dark_mode_logo.png" : "/light_mode_logo.png"
                  }
                  alt="ARENOVA Logo"
                  onError={(e) => {
                    e.currentTarget.src = "/favicon.svg";
                  }}
                  className="h-9 sm:h-10.5 w-auto shrink-0 object-contain drop-shadow-sm"
                />

                <div className="flex flex-col justify-center leading-none min-w-0">
                  <div className="flex items-center gap-1.5 sm:gap-2">
                    <span
                      className={`font-['Outfit'] text-base sm:text-[17px] font-black tracking-tight ${
                        darkMode ? "text-white" : "text-black"
                      }`}
                    >
                      ARENOVA
                    </span>
                    <span
                      className={`hidden xs:inline-flex items-center px-1.5 py-0.5 rounded-md text-[10px] font-extrabold tracking-wider uppercase ${
                        darkMode
                          ? "bg-sky-500/15 text-sky-400 border border-sky-500/30"
                          : "bg-slate-100 text-slate-800 border border-slate-300"
                      }`}
                    >
                      SPORTS
                    </span>
                  </div>
                  <span
                    className={`text-[10px] sm:text-xs font-semibold tracking-tight truncate max-w-44 xs:max-w-64 sm:max-w-none ${
                      darkMode ? "text-slate-400" : "text-slate-500"
                    }`}
                  >
                    GNDEC Sports Portal
                  </span>
                </div>
              </div>
            </div>

            {/* RIGHT SECTION: Theme Toggle + Profile Card + Logout */}
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              {/* Theme Toggle Button - Unified Capsule in both Light & Dark modes */}
              <button
                type="button"
                onClick={toggleTheme}
                aria-label={
                  darkMode ? "Switch to light mode" : "Switch to dark mode"
                }
                title={
                  darkMode ? "Switch to light mode" : "Switch to dark mode"
                }
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl cursor-pointer border shadow-2xs hover:shadow-xs active:scale-95 focus-visible:outline-hidden focus-visible:ring-2 hover:transition-[background-color,border-color,box-shadow,color] hover:duration-200 ${
                  darkMode
                    ? "bg-[#0b162c] border-white/5 text-amber-400 hover:text-amber-300 hover:bg-[#122344] hover:border-white/10 focus-visible:ring-sky-500/40"
                    : "bg-slate-50 border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-100 hover:border-slate-300 focus-visible:ring-slate-400"
                }`}
              >
                {darkMode ? (
                  <SunIcon className="h-5 w-5" />
                ) : (
                  <MoonIcon className="h-4.5 w-4.5 text-slate-600 hover:text-slate-900" />
                )}
              </button>

              {/* Athlete / Staff Profile Pill - Navigates to athlete profile on click */}
              <div
                onClick={() => navigate("/portal/athlete-onboarding")}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  e.key === "Enter" && navigate("/portal/athlete-onboarding");
                }}
                aria-label="View athlete profile"
                className={`flex items-center gap-2 p-1 sm:pl-1.5 sm:pr-3 sm:py-1 rounded-xl select-none cursor-pointer border shadow-2xs hover:shadow-xs active:scale-98 focus-visible:outline-hidden focus-visible:ring-2 hover:transition-[background-color,border-color,box-shadow] hover:duration-200 ${
                  darkMode
                    ? "bg-[#0b162c] border-white/5 hover:bg-[#122344] hover:border-white/10 focus-visible:ring-sky-500/40"
                    : "bg-slate-50 border-slate-200 hover:bg-slate-100 hover:border-slate-300 focus-visible:ring-slate-400"
                }`}
              >
                {/* Sports Avatar Initial - Reflecting Logo Gradient Tone */}
                <div
                  className={`flex h-8 w-8 sm:h-8.5 sm:w-8.5 shrink-0 items-center justify-center rounded-lg text-xs sm:text-sm font-extrabold shadow-xs ${
                    darkMode
                      ? "bg-linear-to-br from-cyan-400 via-sky-500 to-blue-600 text-white shadow-sky-500/25"
                      : "bg-linear-to-br from-slate-600 via-slate-800 to-black text-white shadow-slate-900/15 border border-slate-700/30"
                  }`}
                >
                  {user?.username?.charAt(0)?.toUpperCase() || "A"}
                </div>

                {/* Identity Metadata */}
                <div className="hidden sm:flex flex-col text-left leading-tight">
                  <span
                    className={`max-w-24 md:max-w-32 xl:max-w-36 truncate text-xs font-bold tracking-tight ${
                      darkMode ? "text-slate-100" : "text-black"
                    }`}
                  >
                    {user?.username
                      ? user.username.charAt(0).toUpperCase() +
                        user.username.slice(1)
                      : "Athlete"}
                  </span>
                  <span
                    className={`text-[10px] font-semibold tracking-wide capitalize ${
                      darkMode ? "text-sky-400" : "text-slate-500"
                    }`}
                  >
                    {user?.role
                      ? user.role.charAt(0).toUpperCase() +
                        user.role.slice(1).toLowerCase()
                      : "Student"}
                  </span>
                </div>
              </div>

              {/* Logout Action Button - Hidden on mobile (<sm), accessible via Hamburger drawer */}
              <button
                type="button"
                onClick={() => setShowLogoutPopup(true)}
                aria-label="Logout"
                title="Logout"
                className={`group hidden sm:flex h-10 items-center justify-center gap-1.5 rounded-xl px-2.5 sm:px-3 text-xs font-semibold cursor-pointer border select-none shadow-2xs hover:shadow-xs active:scale-95 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-rose-500/40 shrink-0 hover:transition-[background-color,border-color,box-shadow,color] hover:duration-200 ${
                  darkMode
                    ? "bg-rose-500/10 border-rose-500/20 text-rose-400 hover:bg-rose-500/20 hover:border-rose-400/35 hover:text-rose-300"
                    : "bg-rose-50/80 border-rose-200 text-rose-600 hover:bg-rose-100 hover:border-rose-300 hover:text-rose-700"
                }`}
              >
                <LogOut className="h-4 w-4 shrink-0 transition-transform duration-100 motion-safe:group-hover:translate-x-0.5" />
                <span className="tracking-tight font-bold">Logout</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      <HamburgerMenu
        menuOpen={menuOpen}
        setMenuOpen={setMenuOpen}
        user={userDetail}
      />

      <main className="pt-20 sm:pt-22 min-h-screen flex flex-col">
        <div className="w-full max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6 flex-1 flex flex-col">
          <Outlet />
        </div>
      </main>

      {/* ================= LOGOUT CONFIRMATION POPUP ================= */}
      {showLogoutPopup && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() =>
              logoutState === "confirm" && setShowLogoutPopup(false)
            }
          />
          <div
            className={`relative w-full max-w-sm rounded-2xl overflow-hidden shadow-2xl transition-transform ${
              darkMode
                ? "bg-slate-900 border border-white/10"
                : "bg-white border border-slate-200"
            }`}
          >
            {/* Glow based on user role */}
            {darkMode && (
              <div
                className={`absolute -top-20 -right-20 w-40 h-40 rounded-full blur-3xl pointer-events-none ${
                  logoutState === "success"
                    ? "bg-emerald-500/30"
                    : userRole === "Manager"
                      ? "bg-red-500/20"
                      : userRole === "Admin"
                        ? "bg-sky-500/20"
                        : "bg-slate-500/20"
                }`}
              />
            )}

            <div className="relative p-6 text-center">
              {/* Icon - Changes based on state */}
              <div
                className={`w-16 h-16 mx-auto mb-4 rounded-full flex items-center justify-center transition-transform ${
                  logoutState === "success"
                    ? "bg-emerald-500/15 scale-110"
                    : logoutState === "logging-out"
                      ? "bg-amber-500/15"
                      : userRole === "Manager"
                        ? "bg-red-500/10"
                        : userRole === "Admin"
                          ? "bg-sky-500/10"
                          : "bg-slate-500/10"
                }`}
              >
                {logoutState === "success" ? (
                  <svg
                    viewBox="0 0 24 24"
                    className="w-8 h-8 text-emerald-500"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    fill="none"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                ) : logoutState === "logging-out" ? (
                  <span className="animate-spin h-8 w-8 border-3 border-amber-500/30 rounded-full border-t-amber-500" />
                ) : (
                  <LogoutIcon
                    className={`w-8 h-8 ${
                      userRole === "Manager"
                        ? "text-red-500"
                        : userRole === "Admin"
                          ? "text-sky-500"
                          : darkMode
                            ? "text-slate-400"
                            : "text-slate-600"
                    }`}
                  />
                )}
              </div>

              <h3
                className={`text-xl font-bold mb-2 ${
                  logoutState === "success"
                    ? darkMode
                      ? "text-emerald-400"
                      : "text-emerald-600"
                    : darkMode
                      ? "text-white"
                      : "text-slate-900"
                }`}
              >
                {logoutState === "success"
                  ? "Logged out successfully!"
                  : logoutState === "logging-out"
                    ? "Logging out..."
                    : "Confirm Logout"}
              </h3>
              <p
                className={`text-sm mb-6 ${
                  darkMode ? "text-slate-400" : "text-slate-500"
                }`}
              >
                {logoutState === "success"
                  ? "Redirecting you to the landing page..."
                  : logoutState === "logging-out"
                    ? "Please wait while we secure your session..."
                    : "Are you sure you want to logout from your account?"}
              </p>

              {logoutState === "confirm" && (
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => setShowLogoutPopup(false)}
                    className={`flex-1 py-3 rounded-xl font-bold text-sm cursor-pointer transition-transform ${
                      darkMode
                        ? "bg-slate-800 text-slate-300 hover:bg-slate-700"
                        : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                    }`}
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className={`flex-1 py-3 rounded-xl font-bold text-sm text-white cursor-pointer transition-transform shadow-lg hover:brightness-110 ${
                      userRole === "Manager"
                        ? "bg-linear-to-r from-red-500 to-red-600 shadow-red-500/25"
                        : userRole === "Admin"
                          ? "bg-linear-to-r from-sky-500 to-blue-600 shadow-sky-500/25"
                          : "bg-linear-to-r from-slate-700 to-slate-800 shadow-slate-500/25"
                    }`}
                  >
                    Logout
                  </button>
                </div>
              )}

              {logoutState === "success" && (
                <p
                  className={`text-xs ${
                    darkMode ? "text-slate-500" : "text-slate-400"
                  }`}
                >
                  See you soon!
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
