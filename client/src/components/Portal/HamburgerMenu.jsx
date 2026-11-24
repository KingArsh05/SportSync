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
        icon: DashboardIcon,
      },
      {
        label: "Users",
        path: "/portal/users",
        roles: ["Admin", "Teacher", "Manager"],
        icon: UsersIcon,
      },
      {
        label: "Create User (Student)",
        path: "/portal/create-new-provisional-user",
        roles: ["Teacher", "Manager"],
        icon: AddUserIcon,
      },
      {
        label: "OTP Monitor",
        path: "/portal/otp-monitor",
        roles: ["Manager"],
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
        icon: EventsIcon,
      },
      {
        label: "Create New Event",
        path: "/portal/event/create",
        roles: ["Teacher", "Manager"],
        icon: AddEventIcon,
      },
      {
        label: "QR Scanner",
        path: "/portal/scanner",
        roles: ["Student", "Admin", "Teacher", "Manager"],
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
        icon: CertificateIcon,
      },
      {
        label: "Certificate Controls",
        path: "/portal/certificate-controls",
        roles: ["Manager"],
        icon: CertificateControlIcon,
      },
    ],
  },
  {
    title: "Reports",
    items: [
      {
        label: "Analytics",
        path: "/portal/analytics",
        roles: ["Teacher", "Manager"],
        icon: AnalyticsIcon,
      },
      {
        label: "Export Data",
        path: "/portal/data-export",
        roles: ["Teacher", "Manager"],
        icon: ExportIcon,
      },
    ],
  },
];

const roleStyles = {
  Student: "text-[#825329] bg-[#F2EBDD] border border-[#E5D7C2]",
  Admin: "text-[#825329] bg-[#F2EBDD] border border-[#E5D7C2]",
  Teacher: "text-[#825329] bg-[#F2EBDD] border border-[#E5D7C2]",
  Manager: "text-[#825329] bg-[#F2EBDD] border border-[#E5D7C2]",
  student: "text-[#825329] bg-[#F2EBDD] border border-[#E5D7C2]",
  admin: "text-[#825329] bg-[#F2EBDD] border border-[#E5D7C2]",
  teacher: "text-[#825329] bg-[#F2EBDD] border border-[#E5D7C2]",
  manager: "text-[#825329] bg-[#F2EBDD] border border-[#E5D7C2]",
};

const roleStylesDark = {
  Student: "text-[#D6B477] bg-[#292622] border border-[#493A29]",
  Admin: "text-[#D6B477] bg-[#292622] border border-[#493A29]",
  Teacher: "text-[#D6B477] bg-[#292622] border border-[#493A29]",
  Manager: "text-[#D6B477] bg-[#292622] border border-[#493A29]",
  student: "text-[#D6B477] bg-[#292622] border border-[#493A29]",
  admin: "text-[#D6B477] bg-[#292622] border border-[#493A29]",
  teacher: "text-[#D6B477] bg-[#292622] border border-[#493A29]",
  manager: "text-[#D6B477] bg-[#292622] border border-[#493A29]",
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
        className={`fixed inset-0 z-50 bg-black/60 backdrop-blur-sm transition-opacity duration-300 ${
          isAnimating ? "opacity-100" : "opacity-0"
        }`}
        onClick={handleClose}
      />

      {/* Panel with slide animation */}
      <aside
        className={`fixed top-0 left-0 z-50 h-full w-[min(300px,86vw)] flex flex-col overflow-hidden
          transition-transform duration-300 ease-out shadow-2xl
          ${isAnimating ? "translate-x-0" : "-translate-x-full"}
          ${
            darkMode
              ? "bg-[#201F1D] border-r border-[#493A29] text-[#F5F1E8]"
              : "bg-white border-r border-[#E5D7C2] text-[#26231F]"
          }`}
      >
        {/* Subtle Ambient Warm Glow */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div
            className={`absolute -top-24 -left-24 w-56 h-56 rounded-full blur-3xl ${
              darkMode ? "bg-[#C18A49]/15" : "bg-[#E9C99B]/30"
            }`}
          />
          <div
            className={`absolute bottom-10 -right-16 w-48 h-48 rounded-full blur-3xl ${
              darkMode ? "bg-[#825329]/15" : "bg-[#F3DCA5]/35"
            }`}
          />
        </div>

        {/* ================= 1. BRANDING HEADER (Fixed / Non-scrolling) ================= */}
        <div
          className={`relative p-5 shrink-0 border-b ${
            darkMode
              ? "bg-[#201F1D] border-[#493A29]"
              : "bg-[#F7F4EE] border-[#E5D7C2]"
          }`}
        >
          {/* Close button - top right */}
          <button
            type="button"
            onClick={handleClose}
            className={`absolute top-4 right-4 p-2 rounded-xl group cursor-pointer transition-none border ${
              darkMode
                ? "bg-[#292622] border-[#493A29] text-[#D6B477] hover:bg-[#332F2A] hover:text-[#F5F1E8]"
                : "bg-[#F2EBDD] border-[#E5D7C2] text-[#825329] hover:bg-[#EAE1D1] hover:text-[#26231F]"
            }`}
            aria-label="Close menu"
          >
            <CloseIcon className="w-4.5 h-4.5 transition-transform group-hover:rotate-90" />
          </button>

          {/* Centered Brand Container */}
          <div className="flex flex-col items-center pt-2 pb-1">
            {/* Brand Logo without frame */}
            <div className="relative mb-2.5 flex items-center justify-center">
              <img
                src="/SportSyncLogo.png"
                alt="SportSync Logo"
                className="h-16 sm:h-18 w-auto object-contain select-none drop-shadow-sm"
                onError={(e) => {
                  e.currentTarget.src = "/favicon.svg";
                }}
              />
            </div>

            {/* Brand name */}
            <h2
              className={`font-black text-2xl tracking-tight mb-1 font-['Outfit'] ${
                darkMode ? "text-[#E9C99B]" : "text-[#26231F]"
              }`}
            >
              SportSync
            </h2>

            {/* Subtitle */}
            <p
              className={`text-[11px] font-semibold tracking-tight mb-3 ${
                darkMode ? "text-[#A99A85]" : "text-[#8C7C67]"
              }`}
            >
              GNDEC Sports Portal
            </p>

            {/* Role badge */}
            <div
              className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider ${
                darkMode
                  ? roleStylesDark[role] || roleStylesDark.Manager
                  : roleStyles[role] || roleStyles.Manager
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full shrink-0 ${
                  darkMode ? "bg-[#D6B477]" : "bg-[#825329]"
                }`}
              />
              <span>{role} Portal</span>
            </div>
          </div>
        </div>

        {/* ================= 2. NAVIGATION REGION (Scrollable) ================= */}
        <nav className="flex-1 px-3 py-4 overflow-y-auto min-h-0 space-y-6">
          {menuSections.map((section) => {
            const visibleItems = section.items.filter(
              (item) =>
                item.roles.includes(role) || item.roles.includes(rawRole),
            );

            if (visibleItems.length === 0) return null;

            return (
              <div key={section.title}>
                {/* Section Header */}
                <div className="flex items-center gap-2 px-3 mb-2.5">
                  <h3
                    className={`text-[10px] font-extrabold tracking-[0.15em] uppercase ${
                      darkMode ? "text-[#A99A85]" : "text-[#8C7C67]"
                    }`}
                  >
                    {section.title}
                  </h3>
                  <div
                    className={`flex-1 h-px ${
                      darkMode ? "bg-[#493A29]" : "bg-[#E5D7C2]"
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
                        className={`group relative flex items-center gap-3 px-3 py-2.5 rounded-xl cursor-pointer transition-none border ${
                          active
                            ? darkMode
                              ? "bg-[#493A29] text-[#F5F1E8] border-[#C99A50]/40 shadow-sm"
                              : "bg-[#F2EBDD] text-[#26231F] border-[#C99A50]/50 shadow-sm"
                            : darkMode
                              ? "text-[#A99A85] hover:text-[#F5F1E8] hover:bg-[#292622] border-transparent"
                              : "text-[#8C7C67] hover:text-[#26231F] hover:bg-[#F2EBDD] border-transparent"
                        }`}
                      >
                        {/* Slim active indicator bar */}
                        {active && (
                          <div
                            className={`absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 rounded-r-full ${
                              darkMode ? "bg-[#D6B477]" : "bg-[#825329]"
                            }`}
                          />
                        )}

                        {/* Icon container */}
                        <div
                          className={`flex items-center justify-center w-8.5 h-8.5 rounded-lg shrink-0 border transition-none ${
                            active
                              ? darkMode
                                ? "bg-[#292622] border-[#C99A50]/40 text-[#D6B477]"
                                : "bg-white border-[#C99A50]/50 text-[#825329]"
                              : darkMode
                                ? "bg-[#292622] border-[#493A29] text-[#D6B477] group-hover:border-[#C99A50]/40"
                                : "bg-[#F2EBDD] border-[#E5D7C2] text-[#825329] group-hover:border-[#C99A50]/40"
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                        </div>

                        {/* Label */}
                        <span className="font-bold text-[13px] tracking-tight">
                          {item.label}
                        </span>

                        {/* Hover arrow indicator */}
                        {!active && (
                          <svg
                            className={`w-3.5 h-3.5 ml-auto opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all ${
                              darkMode ? "text-[#D6B477]" : "text-[#825329]"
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

        {/* ================= 3. USER PROFILE FOOTER (Fixed / Non-scrolling) ================= */}
        <div
          className={`relative p-3.5 shrink-0 border-t ${
            darkMode
              ? "bg-[#201F1D] border-[#493A29]"
              : "bg-[#F7F4EE] border-[#E5D7C2]"
          }`}
        >
          <div
            onClick={() => {
              handleClose();
            }}
            className={`flex items-center gap-3 p-2 rounded-xl select-none border transition-none ${
              darkMode
                ? "bg-[#292622] border-[#493A29]"
                : "bg-white border-[#E5D7C2]"
            }`}
          >
            {/* Avatar Initial with Champagne-Gold Border */}
            <div className="relative shrink-0">
              <div
                className={`w-9 h-9 rounded-lg flex items-center justify-center font-extrabold text-sm border shadow-xs ${
                  darkMode
                    ? "bg-linear-to-br from-[#E9C99B] via-[#C18A49] to-[#8E8271] text-[#171614] border-[#D6B477]/40 shadow-[#C18A49]/20"
                    : "bg-linear-to-br from-[#292622] via-[#202020] to-[#171717] text-[#E9C99B] border-[#C18A49]/30"
                }`}
              >
                {displayName?.charAt(0) || "A"}
              </div>

              {/* Online indicator dot */}
              <div
                className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-[#D6B477] rounded-full border-2 ${
                  darkMode ? "border-[#201F1D]" : "border-white"
                }`}
                title="Active Session"
              />
            </div>

            <div className="min-w-0 flex-1">
              <p
                className={`text-xs font-bold truncate ${
                  darkMode ? "text-[#F5F1E8]" : "text-[#26231F]"
                }`}
              >
                {displayName}
              </p>
              <p
                className={`text-[11px] truncate ${
                  darkMode ? "text-[#A99A85]" : "text-[#8C7C67]"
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
