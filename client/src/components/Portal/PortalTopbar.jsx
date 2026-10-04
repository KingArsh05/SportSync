import { useState, useRef, useEffect } from "react";
import { Avatar, Badge } from "./PortalUI";
import { Icons } from "./PortalIcons";

export default function PortalTopbar({
  onToggleSidebar,
  darkMode,
  setDarkMode,
  user,
  onLogout,
  onOpenSearchModal,
  setActiveTab,
}) {
  const [profileOpen, setProfileOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notifications, setNotifications] = useState([
    {
      id: 1,
      title: "Active Session Verified",
      time: "Just now",
      unread: true,
      Icon: Icons.Shield,
      desc: "Role-based cookie session initialized securely for GNDEC.",
    },
    {
      id: 2,
      title: "Inter-College Tournament",
      time: "2 hours ago",
      unread: true,
      Icon: Icons.Trophy,
      desc: "Badminton and Table Tennis roster submissions opened.",
    },
    {
      id: 3,
      title: "System Maintenance Notice",
      time: "Yesterday",
      unread: false,
      Icon: Icons.Lightning,
      desc: "Cloud database indexing completed with zero downtime.",
    },
  ]);

  const profileRef = useRef(null);
  const notifRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(e) {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotificationsOpen(false);
      }
    }
    function handleKeyDown(e) {
      if (e.key === "Escape") {
        setProfileOpen(false);
        setNotificationsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const unreadCount = notifications.filter((n) => n.unread).length;

  const markAllAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
  };

  const getRoleBadgeVariant = (role) => {
    switch (role?.toLowerCase()) {
      case "manager":
        return "purple";
      case "teacher":
        return "warning";
      case "admin":
        return "info";
      default:
        return "success";
    }
  };

  return (
    <header className="sticky top-0 z-30 h-16 w-full backdrop-blur-md bg-white/85 dark:bg-slate-900/85 border-b border-slate-200 dark:border-slate-800 transition-colors px-3 sm:px-6 flex items-center justify-between gap-2 sm:gap-4 select-none">
      {/* Left: Mobile Drawer Trigger + Search */}
      <div className="flex items-center gap-2.5 flex-1 max-w-xl">
        <button
          onClick={onToggleSidebar}
          aria-label="Toggle Navigation Sidebar"
          className="lg:hidden p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
        >
          <Icons.Menu className="w-5 h-5" />
        </button>

        {/* Global Search Bar */}
        <div
          onClick={onOpenSearchModal}
          className="flex-1 hidden sm:flex items-center gap-2.5 px-3.5 py-2 rounded-xl bg-slate-100/90 dark:bg-slate-950/80 hover:bg-slate-200/70 dark:hover:bg-slate-800 border border-slate-200/90 dark:border-slate-800 transition-all cursor-pointer group text-slate-500 dark:text-slate-400"
        >
          <Icons.Search className="w-4 h-4 group-hover:text-cyan-500 transition-colors shrink-0" />
          <span className="text-xs sm:text-sm font-medium flex-1 truncate">
            Search athletes, matches, teams, schedules...
          </span>
          <kbd className="hidden md:inline-flex items-center gap-0.5 px-1.5 py-0.5 text-[10px] font-mono font-bold bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 rounded border border-slate-200 dark:border-slate-700 shadow-xs">
            ⌘K
          </kbd>
        </div>

        {/* Mobile Search Icon */}
        <button
          onClick={onOpenSearchModal}
          aria-label="Open Search"
          className="sm:hidden p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
        >
          <Icons.Search className="w-5 h-5" />
        </button>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
        {/* Credits Pill */}
        <div className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200">
          <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
          <span className="text-slate-400 font-mono text-[11px]">CREDITS</span>
          <span className="font-bold text-cyan-600 dark:text-cyan-400 font-mono">1,450 XP</span>
        </div>

        {/* Theme Toggle Button */}
        <button
          onClick={() => setDarkMode(!darkMode)}
          aria-label="Toggle Theme"
          className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-700 dark:text-cyan-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all cursor-pointer active:scale-95"
          title={darkMode ? "Switch to light mode" : "Switch to dark mode"}
        >
          {darkMode ? <Icons.Sun className="w-4 h-4" /> : <Icons.Moon className="w-4 h-4" />}
        </button>

        {/* Notification Bell */}
        <div className="relative" ref={notifRef}>
          <button
            onClick={() => setNotificationsOpen(!notificationsOpen)}
            aria-label="Notifications"
            className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all cursor-pointer relative active:scale-95"
          >
            <Icons.Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-cyan-500 px-1 text-[10px] font-bold text-white shadow-xs">
                {unreadCount}
              </span>
            )}
          </button>

          {notificationsOpen && (
            <div className="fixed sm:absolute right-2 sm:right-0 top-18 sm:top-12 w-[calc(100vw-16px)] sm:w-84 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl p-4 z-50">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <h4 className="font-bold text-sm text-slate-900 dark:text-slate-100">Notifications</h4>
                  {unreadCount > 0 && (
                    <span className="text-[10px] font-extrabold bg-cyan-500/15 text-cyan-500 px-2 py-0.5 rounded-full">
                      {unreadCount} new
                    </span>
                  )}
                </div>
                {unreadCount > 0 && (
                  <button
                    onClick={markAllAsRead}
                    className="text-xs font-semibold text-cyan-600 dark:text-cyan-400 hover:underline cursor-pointer"
                  >
                    Mark read
                  </button>
                )}
              </div>

              <div className="divide-y divide-slate-100 dark:divide-slate-800/60 max-h-72 overflow-y-auto my-1">
                {notifications.map((item) => (
                  <div
                    key={item.id}
                    className={`py-3 px-2 flex gap-3 rounded-lg transition-colors ${
                      item.unread ? "bg-cyan-500/5 dark:bg-cyan-500/10" : ""
                    }`}
                  >
                    <div className="w-8 h-8 rounded-lg bg-cyan-500/10 text-cyan-500 flex items-center justify-center shrink-0">
                      <item.Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between">
                        <p className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate">
                          {item.title}
                        </p>
                        <span className="text-[10px] text-slate-400 shrink-0">{item.time}</span>
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-2">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="pt-2 text-center border-t border-slate-100 dark:border-slate-800">
                <button
                  onClick={() => {
                    setActiveTab("settings");
                    setNotificationsOpen(false);
                  }}
                  className="text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-cyan-500 cursor-pointer"
                >
                  Notification Preferences →
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Profile Chip & Popover */}
        <div className="relative" ref={profileRef}>
          <button
            onClick={() => setProfileOpen(!profileOpen)}
            className="flex items-center gap-2 p-1 sm:px-2.5 sm:py-1.5 rounded-xl sm:rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 hover:bg-slate-50 dark:hover:bg-slate-850 transition-all cursor-pointer active:scale-95"
          >
            <Avatar name={user?.username || "Guest"} size="sm" />
            <div className="hidden md:block text-left min-w-17.5">
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate max-w-22.5">
                  {user?.username || "Member"}
                </span>
                <Badge variant={getRoleBadgeVariant(user?.role)} className="text-[9px] py-0 px-1.5">
                  {user?.role || "STUDENT"}
                </Badge>
              </div>
              <p className="text-[10px] text-slate-400 truncate max-w-30">
                {user?.email || "verified"}
              </p>
            </div>
            <Icons.ChevronDown
              className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-200 ${
                profileOpen ? "rotate-180" : ""
              }`}
            />
          </button>

          {profileOpen && (
            <div className="fixed sm:absolute right-2 sm:right-0 top-18 sm:top-12 w-[calc(100vw-16px)] sm:w-72 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl p-3 z-50">
              <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700/60 flex items-center gap-3">
                <Avatar name={user?.username || "User"} size="md" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <p className="text-sm font-bold text-slate-900 dark:text-slate-100 truncate">
                      {user?.username || "User"}
                    </p>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                    {user?.email || "athlete@gndec.ac.in"}
                  </p>
                  <div className="mt-1 flex items-center gap-1.5">
                    <Badge variant={getRoleBadgeVariant(user?.role)} className="text-[9px]">
                      {user?.role || "STUDENT"}
                    </Badge>
                    <span className="text-[10px] text-emerald-500 font-semibold flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> Verified
                    </span>
                  </div>
                </div>
              </div>

              <div className="py-2 space-y-0.5 text-xs font-semibold text-slate-700 dark:text-slate-200">
                <button
                  onClick={() => {
                    setActiveTab("profile");
                    setProfileOpen(false);
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer text-left"
                >
                  <Icons.User className="w-4 h-4 text-slate-400" />
                  <span>View Profile & Details</span>
                </button>
                <button
                  onClick={() => {
                    setActiveTab("sports");
                    setProfileOpen(false);
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer text-left"
                >
                  <Icons.Trophy className="w-4 h-4 text-slate-400" />
                  <span>My Events & Roster</span>
                </button>
                <button
                  onClick={() => {
                    setActiveTab("settings");
                    setProfileOpen(false);
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer text-left"
                >
                  <Icons.Settings className="w-4 h-4 text-slate-400" />
                  <span>Workspace Preferences</span>
                </button>
              </div>

              <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
                <button
                  onClick={() => {
                    setProfileOpen(false);
                    onLogout();
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/15 transition-colors cursor-pointer"
                >
                  <Icons.Logout className="w-4 h-4" />
                  <span>Sign Out Session</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
