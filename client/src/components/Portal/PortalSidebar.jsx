import { useState } from "react";
import { Link } from "react-router-dom";
import { Badge } from "./PortalUI";
import { Icons } from "./PortalIcons";

export default function PortalSidebar({
  collapsed,
  onToggleCollapse,
  activeTab,
  setActiveTab,
  onLogout,

}) {
  const [workspaceDropdown, setWorkspaceDropdown] = useState(false);
  const [currentWorkspace, setCurrentWorkspace] = useState("GNDEC Sports Arena");
  const [openGroups, setOpenGroups] = useState({
    sports: true,
    management: true,
  });

  const workspaces = [
    { id: "gndec", name: "GNDEC Sports Arena", badge: "Primary" },
    { id: "inter-poly", name: "State Inter-Poly Roster", badge: "Tournament" },
    { id: "pt-rec", name: "Physical Education Dept", badge: "Dept" },
  ];

  const toggleGroup = (groupKey) => {
    setOpenGroups((prev) => ({ ...prev, [groupKey]: !prev[groupKey] }));
  };

  return (
    <aside
      className={`h-full flex flex-col bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 transition-all duration-300 select-none ${
        collapsed ? "w-20" : "w-64"
      }`}
    >
      {/* 1. Brand Header */}
      <div className="h-16 px-4 flex items-center justify-between border-b border-slate-200 dark:border-slate-800 shrink-0">
        <Link to="/" className="flex items-center gap-3 overflow-hidden group">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center bg-linear-to-tr from-cyan-500 via-blue-600 to-purple-600 p-1.5 shadow-sm shrink-0 group-hover:scale-105 transition-transform">
            <img
              src="/logo.png"
              alt="Arenova Logo"
              className="w-full h-full object-contain"
              onError={(e) => {
                e.target.style.display = "none";
              }}
            />
          </div>
          {!collapsed && (
            <div className="flex flex-col min-w-0">
              <span className="font-black text-lg tracking-tight font-['Outfit'] bg-linear-to-r from-cyan-400 via-blue-500 to-purple-500 bg-clip-text text-transparent uppercase truncate">
                ARENOVA
              </span>
              <span className="text-[10px] text-slate-400 tracking-wider font-semibold uppercase -mt-1 truncate">
                Sports Management
              </span>
            </div>
          )}
        </Link>

        {/* Collapse toggle chevron button (desktop/tablet) */}
        <button
          onClick={onToggleCollapse}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          className="hidden lg:flex w-7 h-7 rounded-lg items-center justify-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
        >
          <Icons.ChevronLeft
            className={`w-4 h-4 transition-transform duration-300 ${
              collapsed ? "rotate-180" : ""
            }`}
          />
        </button>
      </div>

      {/* 2. Workspace Switcher */}
      {!collapsed && (
        <div className="p-3 border-b border-slate-200 dark:border-slate-800 relative">
          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 px-1">
            Active Workspace
          </div>
          <button
            onClick={() => setWorkspaceDropdown(!workspaceDropdown)}
            className="w-full flex items-center justify-between p-2 rounded-xl bg-slate-100 dark:bg-slate-950 hover:bg-slate-200/70 dark:hover:bg-slate-850 border border-slate-200/90 dark:border-slate-800 transition-all cursor-pointer text-left group"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="w-6 h-6 rounded-lg bg-linear-to-tr from-cyan-500 to-blue-600 text-white text-[11px] font-bold flex items-center justify-center shrink-0">
                G
              </span>
              <div className="min-w-0">
                <p className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate">
                  {currentWorkspace}
                </p>
                <p className="text-[10px] text-emerald-500 font-medium flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> Connected
                </p>
              </div>
            </div>
            <Icons.ChevronDown
              className={`w-3.5 h-3.5 text-slate-400 transition-transform ${
                workspaceDropdown ? "rotate-180" : ""
              }`}
            />
          </button>

          {workspaceDropdown && (
            <div className="absolute left-3 right-3 top-20 z-40 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-xl p-1 space-y-1">
              {workspaces.map((ws) => (
                <button
                  key={ws.id}
                  onClick={() => {
                    setCurrentWorkspace(ws.name);
                    setWorkspaceDropdown(false);
                  }}
                  className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                    currentWorkspace === ws.name
                      ? "bg-cyan-500/15 text-cyan-600 dark:text-cyan-400 font-bold"
                      : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700"
                  }`}
                >
                  <span className="truncate">{ws.name}</span>
                  <span className="text-[9px] px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-900 text-slate-500">
                    {ws.badge}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 3. Primary Navigation List */}
      <nav className="flex-1 overflow-y-auto p-3 space-y-1.5">
        {/* Overview Item */}
        <button
          onClick={() => setActiveTab("overview")}
          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl font-semibold text-xs sm:text-sm transition-all cursor-pointer group ${
            activeTab === "overview"
              ? "bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border-l-4 border-cyan-500 font-bold"
              : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100"
          }`}
          title={collapsed ? "Overview" : undefined}
        >
          <Icons.Overview className="w-5 h-5 shrink-0" />
          {!collapsed && (
            <div className="flex items-center justify-between flex-1 min-w-0">
              <span className="truncate">Overview</span>
              <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-cyan-500/20 text-cyan-600 dark:text-cyan-300 font-bold">
                Main
              </span>
            </div>
          )}
        </button>

        {/* Sports Category Header */}
        {!collapsed && (
          <div
            onClick={() => toggleGroup("sports")}
            className="flex items-center justify-between px-3 pt-3 pb-1 text-[10px] font-bold uppercase tracking-wider text-slate-400 cursor-pointer hover:text-slate-600 dark:hover:text-slate-300"
          >
            <span>Athletics & Events</span>
            <Icons.ChevronRight
              className={`w-3 h-3 transition-transform ${openGroups.sports ? "rotate-90" : ""}`}
            />
          </div>
        )}

        {(collapsed || openGroups.sports) && (
          <>
            <button
              onClick={() => setActiveTab("sports")}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl font-semibold text-xs sm:text-sm transition-all cursor-pointer ${
                activeTab === "sports" || activeTab === "tournaments" || activeTab === "fixtures"
                  ? "bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border-l-4 border-cyan-500 font-bold"
                  : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100"
              }`}
              title={collapsed ? "Tournaments" : undefined}
            >
              <Icons.Trophy className="w-5 h-5 shrink-0" />
              {!collapsed && (
                <div className="flex items-center justify-between flex-1 min-w-0">
                  <span className="truncate">Tournaments</span>
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                </div>
              )}
            </button>

            <button
              onClick={() => setActiveTab("athletes")}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl font-semibold text-xs sm:text-sm transition-all cursor-pointer ${
                activeTab === "athletes"
                  ? "bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border-l-4 border-cyan-500 font-bold"
                  : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100"
              }`}
              title={collapsed ? "Athletes" : undefined}
            >
              <Icons.Users className="w-5 h-5 shrink-0" />
              {!collapsed && <span className="truncate">Athlete Roster</span>}
            </button>
          </>
        )}

        {/* Management Category Header */}
        {!collapsed && (
          <div
            onClick={() => toggleGroup("management")}
            className="flex items-center justify-between px-3 pt-3 pb-1 text-[10px] font-bold uppercase tracking-wider text-slate-400 cursor-pointer hover:text-slate-600 dark:hover:text-slate-300"
          >
            <span>Infrastructure</span>
            <Icons.ChevronRight
              className={`w-3 h-3 transition-transform ${openGroups.management ? "rotate-90" : ""}`}
            />
          </div>
        )}

        {(collapsed || openGroups.management) && (
          <>
            <button
              onClick={() => setActiveTab("venues")}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl font-semibold text-xs sm:text-sm transition-all cursor-pointer ${
                activeTab === "venues"
                  ? "bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border-l-4 border-cyan-500 font-bold"
                  : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100"
              }`}
              title={collapsed ? "Venues & Arenas" : undefined}
            >
              <Icons.Stadium className="w-5 h-5 shrink-0" />
              {!collapsed && <span className="truncate">Venues & Arenas</span>}
            </button>

            <button
              onClick={() => setActiveTab("security")}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl font-semibold text-xs sm:text-sm transition-all cursor-pointer ${
                activeTab === "security"
                  ? "bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border-l-4 border-cyan-500 font-bold"
                  : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100"
              }`}
              title={collapsed ? "Session Security" : undefined}
            >
              <Icons.Shield className="w-5 h-5 shrink-0" />
              {!collapsed && (
                <div className="flex items-center justify-between flex-1 min-w-0">
                  <span className="truncate">Session & Auth</span>
                  <Badge variant="success" className="text-[9px] py-0 px-1">
                    Guarded
                  </Badge>
                </div>
              )}
            </button>

            <button
              onClick={() => setActiveTab("settings")}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl font-semibold text-xs sm:text-sm transition-all cursor-pointer ${
                activeTab === "settings"
                  ? "bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border-l-4 border-cyan-500 font-bold"
                  : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100"
              }`}
              title={collapsed ? "Settings" : undefined}
            >
              <Icons.Settings className="w-5 h-5 shrink-0" />
              {!collapsed && <span className="truncate">Settings</span>}
            </button>
          </>
        )}
      </nav>

      {/* 4. Bottom-pinned Logout Action */}
      <div className="p-3 border-t border-slate-200 dark:border-slate-800 shrink-0">
        <button
          onClick={onLogout}
          title={collapsed ? "Log out of session" : undefined}
          className={`w-full flex items-center justify-center gap-2.5 py-2.5 rounded-xl font-bold text-xs sm:text-sm transition-all cursor-pointer ${
            collapsed
              ? "px-0 text-red-500 hover:bg-red-500/10"
              : "px-3 bg-red-500/10 hover:bg-red-500/20 text-red-600 dark:text-red-400 border border-red-500/20"
          }`}
        >
          <Icons.Logout className="w-4 h-4 shrink-0" />
          {!collapsed && <span>Logout Session</span>}
        </button>
      </div>
    </aside>
  );
}
