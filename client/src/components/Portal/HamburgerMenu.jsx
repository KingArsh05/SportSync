import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";

import {
  DashboardIcon,
  EventsIcon,
  CertificateIcon,
  UsersIcon,
  QrIcon,
  ExportIcon,
  CertificateControlIcon,
  AddEventIcon,
  AnalyticsIcon,
  CloseIcon,
  OtpIcon,
  AddUserIcon,
} from "../../icons/Portal/HamburgerMenuIcons";

// ========== SECTION-BASED MENU STRUCTURE ==========
const menuSections = [
  {
    title: "Core",
    items: [
      {
        label: "Dashboard",
        path: "/portal",
        roles: ["Student", "Admin", "Teacher", "Manager"],
        gradient: "from-indigo-500 to-blue-600",
        shadowColor: "shadow-indigo-500/30",
        icon: DashboardIcon,
      },
      {
        label: "Users",
        path: "/portal/admin/users",
        roles: ["Admin", "Teacher", "Manager"],
        gradient: "from-sky-400 to-blue-600",
        shadowColor: "shadow-sky-500/30",
        icon: UsersIcon,
      },
      {
        label: "Create User (Student)",
        path: "/portal/teacher/create-student",
        roles: ["Teacher", "Manager"],
        gradient: "from-emerald-400 to-teal-600",
        shadowColor: "shadow-emerald-500/30",
        icon: AddUserIcon,
      },
      {
        label: "OTP Monitor",
        path: "/portal/manager/otp-monitor",
        roles: ["Manager"],
        gradient: "from-emerald-500 to-teal-600",
        shadowColor: "shadow-emerald-500/30",
        icon: OtpIcon,
      },
    ],
  },
  {
    title: "Events",
    items: [
      {
        label: "Events",
        path: "/portal/events",
        roles: ["Student", "Admin", "Teacher", "Manager"],
        gradient: "from-violet-500 to-purple-600",
        shadowColor: "shadow-violet-500/30",
        icon: EventsIcon,
      },
      {
        label: "Create New Event",
        path: "/portal/events/create",
        roles: ["Teacher", "Manager"],
        gradient: "from-lime-500 to-green-600",
        shadowColor: "shadow-lime-500/30",
        icon: AddEventIcon,
      },
      {
        label: "QR Scanner",
        path: "/portal/admin/scanner",
        roles: ["Admin", "Teacher", "Manager"],
        gradient: "from-cyan-500 to-blue-600",
        shadowColor: "shadow-cyan-500/30",
        icon: QrIcon,
      },
    ],
  },
  {
    title: "Certificates",
    items: [
      {
        label: "Certificates",
        path: "/portal/certificates",
        roles: ["Student", "Admin", "Manager"],
        gradient: "from-amber-400 to-orange-500",
        shadowColor: "shadow-amber-500/30",
        icon: CertificateIcon,
      },
      {
        label: "Certificate Controls",
        path: "/portal/manager/certificate-controls",
        roles: ["Manager"],
        gradient: "from-fuchsia-500 to-purple-700",
        shadowColor: "shadow-fuchsia-500/30",
        icon: CertificateControlIcon,
      },
    ],
  },
  {
    title: "Reports",
    items: [
      {
        label: "Analytics",
        path: "/portal/manager/analytics",
        roles: ["Teacher", "Manager"],
        gradient: "from-cyan-500 to-teal-600",
        shadowColor: "shadow-cyan-500/30",
        icon: AnalyticsIcon,
      },
      {
        label: "Export Data",
        path: "/portal/manager/export",
        roles: ["Teacher", "Manager"],
        gradient: "from-rose-400 to-pink-600",
        shadowColor: "shadow-rose-500/30",
        icon: ExportIcon,
      },
    ],
  },
];

const roleStyles = {
  Student: "text-sky-700 bg-sky-100 ring-1 ring-sky-300",
  Admin: "text-violet-700 bg-violet-100 ring-1 ring-violet-300",
  Teacher: "text-emerald-700 bg-emerald-100 ring-1 ring-emerald-300",
  Manager: "text-amber-700 bg-amber-100 ring-1 ring-amber-300",
  student: "text-sky-700 bg-sky-100 ring-1 ring-sky-300",
  admin: "text-violet-700 bg-violet-100 ring-1 ring-violet-300",
  teacher: "text-emerald-700 bg-emerald-100 ring-1 ring-emerald-300",
  manager: "text-amber-700 bg-amber-100 ring-1 ring-amber-300",
};

const roleStylesDark = {
  Student: "text-sky-300 bg-sky-500/20 ring-1 ring-sky-400/40",
  Admin: "text-violet-300 bg-violet-500/20 ring-1 ring-violet-400/40",
  Teacher: "text-emerald-300 bg-emerald-500/20 ring-1 ring-emerald-400/40",
  Manager: "text-amber-300 bg-amber-500/20 ring-1 ring-amber-400/40",
  student: "text-sky-300 bg-sky-500/20 ring-1 ring-sky-400/40",
  admin: "text-violet-300 bg-violet-500/20 ring-1 ring-violet-400/40",
  teacher: "text-emerald-300 bg-emerald-500/20 ring-1 ring-emerald-400/40",
  manager: "text-amber-300 bg-amber-500/20 ring-1 ring-amber-400/40",
};

export default function HamburgerMenu({
  menuOpen,
  setMenuOpen,
  isOpen,
  onClose,
  user: userProp,
}) {
  const auth = useAuth();
  const currentUser = userProp || auth?.user;
  const { darkMode } = useTheme();
  const location = useLocation();
  const [isAnimating, setIsAnimating] = useState(false);

  // Normalize open state & close function
  const effectiveOpen = menuOpen !== undefined ? menuOpen : isOpen;
  const handleClose = () => {
    if (typeof setMenuOpen === "function") setMenuOpen(false);
    if (typeof onClose === "function") onClose();
  };

  const rawRole = currentUser?.role || "Manager";
  const role = rawRole.charAt(0).toUpperCase() + rawRole.slice(1);
  const displayName = currentUser?.username
    ? currentUser.username.charAt(0).toUpperCase() +
      currentUser.username.slice(1)
    : currentUser?.fullname || "Athlete";

  /* -------- ANIMATION CONTROL -------- */
  useEffect(() => {
    if (effectiveOpen) {
      setIsAnimating(true);
    } else {
      setIsAnimating(false);
    }
  }, [effectiveOpen]);

  /* -------- CLOSE ON ROUTE CHANGE -------- */
  useEffect(() => {
    handleClose();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname]);

  /* -------- CLOSE ON ESCAPE -------- */
  useEffect(() => {
    if (!effectiveOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") handleClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [effectiveOpen]);

  /* -------- BODY SCROLL LOCK -------- */
  useEffect(() => {
    if (!effectiveOpen) return;
    const original = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => (document.body.style.overflow = original);
  }, [effectiveOpen]);

  if (!effectiveOpen) return null;

  return (
    <>
      {/* Backdrop with blur */}
      <div
        className={`fixed inset-0 z-50 bg-black/50 backdrop-blur-sm transition-opacity duration-300 ${
          isAnimating ? "opacity-100" : "opacity-0"
        }`}
        onClick={handleClose}
      />

      {/* Panel with slide animation */}
      <aside
        className={`fixed top-0 left-0 z-50 h-full w-70 flex flex-col overflow-hidden
          transition-transform duration-300 ease-out
          ${isAnimating ? "translate-x-0" : "-translate-x-full"}
          ${
            darkMode
              ? "bg-slate-950/98 backdrop-blur-xl border-r border-white/5 text-white"
              : "bg-white/98 backdrop-blur-xl border-r border-slate-200 shadow-2xl text-slate-800"
          }`}
      >
        {/* Animated gradient orbs background */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {/* Top-left cyan orb */}
          <div
            className={`absolute -top-20 -left-20 w-48 h-48 rounded-full blur-3xl animate-pulse duration-4000 ${
              darkMode ? "bg-cyan-500/25" : "bg-cyan-500/15"
            }`}
          />
          {/* Center-right purple orb */}
          <div
            className={`absolute top-1/3 -right-16 w-40 h-40 rounded-full blur-3xl animate-pulse duration-5000 ${
              darkMode ? "bg-purple-500/25" : "bg-purple-500/12"
            }`}
          />
          {/* Bottom-left pink orb */}
          <div
            className={`absolute bottom-20 -left-10 w-36 h-36 rounded-full blur-3xl animate-pulse duration-6000 ${
              darkMode ? "bg-pink-500/20" : "bg-pink-500/10"
            }`}
          />
          {/* Bottom-right blue orb */}
          <div
            className={`absolute -bottom-10 right-10 w-32 h-32 rounded-full blur-3xl animate-pulse ${
              darkMode ? "bg-blue-500/20" : "bg-blue-500/10"
            }`}
          />
        </div>

        {/* Header - Premium Brand Section */}
        <div
          className={`relative p-5 ${
            darkMode ? "border-b border-white/5" : "border-b border-slate-100"
          }`}
        >
          {/* Close button - top right */}
          <button
            type="button"
            onClick={handleClose}
            className={`absolute top-4 right-4 p-2 rounded-xl group cursor-pointer ${
              darkMode
                ? "hover:bg-white/10 text-slate-500 hover:text-white"
                : "hover:bg-slate-100 text-slate-400 hover:text-slate-600"
            }`}
            aria-label="Close menu"
          >
            <CloseIcon className="w-5 h-5 transition-transform group-hover:rotate-90" />
          </button>

          {/* Centered Brand Container */}
          <div className="flex flex-col items-center pt-2 pb-2">
            {/* Brand Logo without frame */}
            <div className="relative mb-3 flex items-center justify-center">
              <img
                src={darkMode ? "/dark_mode_logo.png" : "/light_mode_logo.png"}
                alt="ARENOVA Logo"
                className="h-16 sm:h-20 w-auto object-contain select-none"
                onError={(e) => {
                  e.currentTarget.src = "/favicon.svg";
                }}
              />
            </div>

            {/* Brand name */}
            <h2
              className={`font-black text-2xl tracking-tight mb-2.5 bg-clip-text text-transparent ${
                darkMode
                  ? "bg-linear-to-r from-sky-400 via-indigo-400 to-purple-400"
                  : "bg-linear-to-r from-sky-600 via-indigo-600 to-purple-600"
              }`}
            >
              ARENOVA
            </h2>

            {/* Role badge */}
            <div
              className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider ${
                darkMode
                  ? roleStylesDark[role] ||
                    "text-amber-300 bg-amber-500/15 ring-1 ring-amber-400/40"
                  : roleStyles[role] ||
                    "text-amber-700 bg-amber-100 ring-1 ring-amber-300"
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full shrink-0 ${
                  role === "Manager" || role === "manager"
                    ? "bg-amber-500"
                    : role === "Admin" || role === "admin"
                      ? "bg-purple-500"
                      : role === "Teacher" || role === "teacher"
                        ? "bg-emerald-500"
                        : "bg-sky-500"
                }`}
              />
              <span>{role} Portal</span>
            </div>
          </div>
        </div>

        {/* Navigation Sections */}
        <nav className="flex-1 px-3 py-5 overflow-y-auto">
          {menuSections.map((section, sectionIdx) => {
            const visibleItems = section.items.filter(
              (item) =>
                item.roles.includes(role) || item.roles.includes(rawRole),
            );

            if (visibleItems.length === 0) return null;

            return (
              <div key={section.title} className={sectionIdx > 0 ? "mt-6" : ""}>
                {/* Section Header */}
                <div className="flex items-center gap-2 px-3 mb-3">
                  <h3
                    className={`text-[10px] font-bold tracking-[0.15em] uppercase ${
                      darkMode ? "text-slate-500" : "text-slate-400"
                    }`}
                  >
                    {section.title}
                  </h3>
                  <div
                    className={`flex-1 h-px ${
                      darkMode ? "bg-slate-800" : "bg-slate-200"
                    }`}
                  />
                </div>

                {/* Section Items */}
                <div className="space-y-1">
                  {visibleItems.map((item) => {
                    const active =
                      location.pathname === item.path ||
                      (item.path === "/portal" &&
                        location.pathname === "/portal/");
                    const Icon = item.icon;

                    return (
                      <Link
                        key={item.path}
                        to={item.path}
                        onClick={handleClose}
                        className={`group relative flex items-center gap-3 px-3 py-2.5 rounded-xl cursor-pointer
                          ${
                            active
                              ? `bg-linear-to-r ${item.gradient} text-white shadow-lg ${item.shadowColor}`
                              : darkMode
                                ? "text-slate-400 hover:text-white hover:bg-white/5"
                                : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                          }`}
                      >
                        {/* Active indicator line */}
                        {active && (
                          <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-white/40 rounded-r-full" />
                        )}

                        {/* Icon container */}
                        <div
                          className={`flex items-center justify-center w-9 h-9 rounded-lg shrink-0 ${
                            active
                              ? "bg-white/20"
                              : darkMode
                                ? "bg-slate-800/80 group-hover:bg-slate-700"
                                : "bg-slate-100 group-hover:bg-slate-200"
                          }`}
                        >
                          <Icon
                            className={`w-4.5 h-4.5 ${
                              active
                                ? "text-white"
                                : darkMode
                                  ? "text-slate-400 group-hover:text-slate-200"
                                  : "text-slate-500 group-hover:text-slate-700"
                            }`}
                          />
                        </div>

                        {/* Label */}
                        <span className="font-semibold text-[13.5px] tracking-tight">
                          {item.label}
                        </span>

                        {/* Hover arrow indicator */}
                        {!active && (
                          <svg
                            className={`w-4 h-4 ml-auto opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 ${
                              darkMode ? "text-slate-500" : "text-slate-400"
                            }`}
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                          >
                            <path d="M9 18l6-6-6-6" />
                          </svg>
                        )}
                      </Link>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </nav>

        {/* Footer / Account */}
        <div
          className={`relative p-4 ${
            darkMode
              ? "bg-linear-to-t from-slate-900/90 to-transparent border-t border-white/5"
              : "bg-linear-to-t from-slate-100 to-transparent border-t border-slate-100"
          }`}
        >
          <div className="flex items-center gap-3 p-2 rounded-2xl">
            {/* Avatar with gradient border */}
            <div className="relative shrink-0">
              {/* Glow effect */}
              <div className="absolute -inset-1 rounded-xl blur-sm opacity-50 bg-linear-to-br from-cyan-500 via-blue-500 to-purple-500" />
              {/* Gradient border */}
              <div className="relative p-0.5 rounded-xl bg-linear-to-br from-cyan-500 via-blue-500 to-purple-500">
                <div
                  className={`w-10 h-10 rounded-[10px] flex items-center justify-center font-bold text-white overflow-hidden relative shadow-inner ${
                    darkMode
                      ? "bg-linear-to-br from-slate-900 to-indigo-950"
                      : "bg-linear-to-br from-blue-500 to-purple-600"
                  }`}
                >
                  {/* Shine effect */}
                  <span className="absolute inset-0 bg-linear-to-br from-white/25 via-transparent to-transparent pointer-events-none" />
                  <span className="relative z-10 text-sm font-black">
                    {displayName?.charAt(0) || "A"}
                  </span>
                </div>
              </div>
              {/* Online status dot */}
              <div
                className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-500 rounded-full border-2 shadow-xs ${
                  darkMode ? "border-slate-900" : "border-white"
                }`}
              />
            </div>

            <div className="min-w-0 flex-1">
              <p
                className={`text-sm font-semibold truncate ${
                  darkMode ? "text-white" : "text-slate-900"
                }`}
              >
                {displayName}
              </p>
              <p
                className={`text-xs truncate ${
                  darkMode ? "text-slate-400" : "text-slate-500"
                }`}
              >
                {currentUser?.email || "hackuser1102@gmail.com"}
              </p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
