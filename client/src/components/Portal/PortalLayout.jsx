import { useEffect, useState, useRef } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import axios from "axios";
import { useTheme } from "../../context/ThemeContext";
import { useAuth } from "../../context/AuthContext";
import HamburgerMenu from "./HamburgerMenu";
import UserControlCenter from "./UserControlCenter";

import {
  HamburgerIcon,
  SunIcon,
  MoonIcon,
  LogoutIcon,
} from "../../icons/Portal/PortalLayoutIcons";

export default function PortalLayout() {
  const navigate = useNavigate();
  const { darkMode, toggleTheme } = useTheme();
  const { user, fetchUserProfile, checkAuth } = useAuth();

  const [menuOpen, setMenuOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showLogoutPopup, setShowLogoutPopup] = useState(false);
  const [logoutState, setLogoutState] = useState("confirm"); // 'confirm' | 'logging-out' | 'success'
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
        // Wait for success animation then navigate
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
      // Fallback: logout on client and redirect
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
        darkMode
          ? "bg-slate-950 text-white"
          : "bg-slate-50 text-slate-900"
      }`}
    >
      <header className="fixed inset-x-0 top-3 z-40">
        <div className="mx-auto max-w-7xl px-3 sm:px-6">
          <div
            className={`h-16 rounded-2xl transition-colors ${
              darkMode
                ? "bg-slate-900/80 border border-white/10 shadow-[0_10px_35px_rgba(0,0,0,0.6)] backdrop-blur-xl"
                : "bg-white/95 border border-slate-200/90 shadow-[0_4px_20px_rgba(15,23,42,0.06)] backdrop-blur-xl"
            }`}
          >
            <div className="h-full rounded-2xl px-3.5 sm:px-5 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setMenuOpen(true)}
                  aria-label="Open menu"
                  className={`p-2 rounded-xl cursor-pointer transition-colors active:scale-95 ${
                    darkMode
                      ? "text-slate-300 hover:text-white hover:bg-white/10"
                      : "text-slate-700 hover:text-slate-950 hover:bg-slate-100"
                  }`}
                >
                  <HamburgerIcon className="w-5 h-5" />
                </button>

                <div className="flex items-center gap-2.5">
                  <img
                    src={darkMode ? "/dark_mode_logo.png" : "/light_mode_logo.png"}
                    alt="ARENOVA Logo"
                    className="h-10 sm:h-12 w-auto object-contain select-none shrink-0"
                    onError={(e) => {
                      e.currentTarget.src = "/favicon.svg";
                    }}
                  />

                  <div className="hidden sm:block leading-tight select-none">
                    <h1
                      className={`font-black tracking-tight text-base font-['Outfit'] ${
                        darkMode ? "text-white" : "text-slate-900"
                      }`}
                    >
                      ARENOVA
                    </h1>
                    <p
                      className={`text-xs font-semibold ${
                        darkMode
                          ? "bg-linear-to-r from-sky-400 via-cyan-400 to-blue-400 bg-clip-text text-transparent"
                          : "text-slate-500"
                      }`}
                    >
                      GNDEC Sports Portal
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={toggleTheme}
                  aria-label="Toggle theme"
                  className="relative w-10 h-10 rounded-xl cursor-pointer flex items-center justify-center hover:bg-black/5 dark:hover:bg-white/10"
                >
                  <span
                    className={`absolute inset-0 rounded-xl blur-lg transition-opacity ${
                      darkMode ? "bg-yellow-400/20" : "bg-slate-400/20"
                    }`}
                  />
                  {darkMode ? (
                    <SunIcon className="w-5 h-5 text-yellow-400" />
                  ) : (
                    <MoonIcon className="w-5 h-5 text-slate-700" />
                  )}
                </button>

                {!loading && userDetail && (
                  <UserControlCenter
                    user={userDetail}
                    onLogoutClick={() => setShowLogoutPopup(true)}
                  />
                )}
              </div>
            </div>
          </div>
        </div>
      </header>

      <HamburgerMenu
        menuOpen={menuOpen}
        setMenuOpen={setMenuOpen}
        user={userDetail}
      />

      <main className="pt-24 min-h-screen">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <Outlet context={{ user: userDetail }} />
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
