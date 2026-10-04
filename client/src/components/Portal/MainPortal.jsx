import { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";
import { useNavigate } from "react-router-dom";
import AppShell from "./AppShell";
import { Card, StatCard, Badge, Avatar, Button } from "./PortalUI";
import { Icons } from "./PortalIcons";

export default function MainPortal() {
  const { user, logout } = useAuth();
  const { darkMode, setDarkMode } = useTheme();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("overview");

  const handleLogout = async () => {
    try {
      await logout();
    } finally {
      navigate("/login");
    }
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
    <AppShell
      user={user}
      onLogout={handleLogout}
      darkMode={darkMode}
      setDarkMode={setDarkMode}
      activeTab={activeTab}
      setActiveTab={setActiveTab}
    >
      <div className="space-y-6 sm:space-y-8">
        {/* =========================================================================
            SECTION 1: HERO / BANNER CARD
           ========================================================================= */}
        <div className="relative overflow-hidden rounded-3xl p-6 sm:p-8 md:p-10 border border-slate-200/90 dark:border-cyan-500/20 bg-white/95 dark:bg-slate-900/90 shadow-sm backdrop-blur-md">
          {/* Ambient Glows */}
          <div className="absolute -top-24 -right-24 w-72 h-72 bg-cyan-500/10 dark:bg-cyan-500/20 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-24 -left-24 w-72 h-72 bg-purple-500/10 dark:bg-purple-600/20 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            {/* Headline & Description */}
            <div className="space-y-3.5 max-w-2xl">
              <div className="flex flex-wrap items-center gap-2.5">
                <Badge variant="success">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
                  Active Authenticated Session
                </Badge>
                <Badge variant="brand">GNDEC SPORTS WORKSPACE</Badge>
              </div>

              <h1 className="text-2xl sm:text-4xl lg:text-5xl font-black font-['Outfit'] tracking-tight text-slate-900 dark:text-white leading-tight">
                Welcome back,{" "}
                <span className="bg-linear-to-r from-cyan-400 via-blue-500 to-purple-500 bg-clip-text text-transparent">
                  {user?.username || "Athlete"}
                </span>
              </h1>

              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed max-w-xl">
                You have reached the verified member portal for Guru Nanak Dev Engineering College Sports Arena. The authentication check, role guards, and session cookie validation passed successfully.
              </p>

              {/* Quick Actions */}
              <div className="pt-2 flex flex-wrap items-center gap-3">
                <Button
                  size="md"
                  variant="primary"
                  icon={Icons.Trophy}
                  onClick={() => setActiveTab("sports")}
                >
                  Explore Tournaments
                </Button>
                <Button
                  size="md"
                  variant="secondary"
                  icon={Icons.Users}
                  onClick={() => setActiveTab("athletes")}
                >
                  Manage Roster
                </Button>
              </div>
            </div>

            {/* Profile Snapshot Card */}
            <div className="p-5 sm:p-6 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/80 shadow-xs shrink-0 min-w-70">
              <div className="flex items-center gap-3.5 mb-4">
                <Avatar name={user?.username || "User"} size="lg" />
                <div className="min-w-0">
                  <p className="font-bold text-sm sm:text-base text-slate-900 dark:text-white truncate">
                    {user?.username || "Authenticated User"}
                  </p>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <Badge variant={getRoleBadgeVariant(user?.role)} className="text-[10px]">
                      {user?.role || "STUDENT"}
                    </Badge>
                    <span className="text-[11px] text-emerald-500 font-semibold flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> Online
                    </span>
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-200/80 dark:border-slate-700/60 text-xs space-y-1.5">
                <div className="flex justify-between items-center">
                  <span className="text-slate-400">Account ID:</span>
                  <span className="font-mono text-slate-700 dark:text-slate-300">
                    {user?._id ? user._id.slice(-6).toUpperCase() : "ARE-9021"}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-400">Email:</span>
                  <span className="font-medium text-slate-700 dark:text-slate-300 truncate max-w-35">
                    {user?.email || "athlete@gndec.ac.in"}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-400">Tier:</span>
                  <span className="font-bold text-cyan-600 dark:text-cyan-400">Standard Athlete</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* =========================================================================
            SECTION 2: CORE STATS & INFRASTRUCTURE CARDS (Pure SVG Icons)
           ========================================================================= */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base sm:text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
              <Icons.Activity className="w-5 h-5 text-cyan-500" />
              <span>System Architecture & Security Metrics</span>
            </h2>
            <span className="text-xs font-semibold text-slate-400">Updated Real-Time</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              icon={Icons.Lightning}
              title="Guarded Route"
              badge="Active"
              description="Protected by ProtectedRoute.jsx wrapper with continuous session cookie verification."
              onClick={() => setActiveTab("security")}
            />
            <StatCard
              icon={Icons.Shield}
              title="Session Security"
              badge="Encrypted"
              description="MongoDB session validated with role-based expiration & concurrency caps."
              onClick={() => setActiveTab("security")}
            />
            <StatCard
              icon={Icons.Trophy}
              title="GNDEC Ecosystem"
              badge="Live"
              description="Ready for athlete management, tournaments, rosters, and event registrations."
              onClick={() => setActiveTab("sports")}
            />
            <StatCard
              icon={Icons.Cpu}
              title="Auto-Pilot Dispatch"
              badge="v2.4"
              description="AI matchmaking & automated court scheduling engine configured for GNDEC arena."
              trend="+14% efficiency"
              onClick={() => setActiveTab("sports")}
            />
          </div>
        </div>

        {/* =========================================================================
            SECTION 3: TOURNAMENTS & ARENA ACTIONS
           ========================================================================= */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Recent Tournaments & Live Events (2 Cols) */}
          <div className="lg:col-span-2 space-y-4">
            <Card className="p-5 sm:p-6">
              <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-cyan-500/10 text-cyan-500 flex items-center justify-center">
                    <Icons.Trophy className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="font-bold text-base text-slate-900 dark:text-white">
                      Active Tournaments & Meets
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      GNDEC Sports Arena Scheduled Events
                    </p>
                  </div>
                </div>
                <Badge variant="brand">Season 2026</Badge>
              </div>

              <div className="divide-y divide-slate-100 dark:divide-slate-800 mt-2">
                {[
                  {
                    sport: "Badminton",
                    title: "Inter-Department Men's Singles & Doubles",
                    date: "Tomorrow, 10:00 AM",
                    venue: "Indoor Badminton Hall - Court 1 & 2",
                    status: "Registrations Closed",
                    statusVariant: "warning",
                  },
                  {
                    sport: "Basketball",
                    title: "State College League Championship",
                    date: "Sept 18, 2026",
                    venue: "Main Outdoor Synthetic Court",
                    status: "Open for Entries",
                    statusVariant: "success",
                  },
                  {
                    sport: "Athletics",
                    title: "GNDEC 68th Annual Athletics Trials",
                    date: "Sept 25, 2026",
                    venue: "400m Track, Main Stadium",
                    status: "Upcoming",
                    statusVariant: "info",
                  },
                ].map((item, idx) => (
                  <div
                    key={idx}
                    className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 group hover:bg-slate-50 dark:hover:bg-slate-800/50 px-2 rounded-xl transition-colors"
                  >
                    <div className="flex items-start gap-3">
                      <div className="w-9 h-9 rounded-xl bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 font-bold flex items-center justify-center text-xs shrink-0 mt-0.5">
                        {item.sport.slice(0, 3).toUpperCase()}
                      </div>
                      <div>
                        <h4 className="font-bold text-sm text-slate-900 dark:text-slate-100 group-hover:text-cyan-500 transition-colors">
                          {item.title}
                        </h4>
                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mt-1">
                          <span className="flex items-center gap-1">
                            <Icons.Calendar className="w-3.5 h-3.5 text-slate-400" />
                            {item.date}
                          </span>
                          <span>•</span>
                          <span className="flex items-center gap-1">
                            <Icons.MapPin className="w-3.5 h-3.5 text-slate-400" />
                            {item.venue}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 shrink-0 self-end sm:self-center">
                      <Badge variant={item.statusVariant} className="text-[10px]">
                        {item.status}
                      </Badge>
                      <button
                        onClick={() => setActiveTab("sports")}
                        className="text-xs font-bold text-cyan-600 dark:text-cyan-400 hover:underline cursor-pointer flex items-center gap-1"
                      >
                        <span>Details</span>
                        <Icons.ArrowUpRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          {/* Quick Arena Actions & Session Verification */}
          <div className="space-y-6">
            <Card className="p-5 sm:p-6 space-y-4">
              <h3 className="font-bold text-base text-slate-900 dark:text-white flex items-center gap-2">
                <Icons.Lightning className="w-4 h-4 text-cyan-500" />
                <span>Arena Quick Actions</span>
              </h3>
              <div className="space-y-2">
                <button
                  onClick={() => setActiveTab("sports")}
                  className="w-full flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 hover:bg-cyan-500/10 dark:hover:bg-cyan-500/15 border border-slate-200/90 dark:border-slate-800 text-left transition-colors cursor-pointer group"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-7 h-7 rounded-lg bg-cyan-500/10 text-cyan-500 flex items-center justify-center">
                      <Icons.Trophy className="w-4 h-4" />
                    </div>
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200 group-hover:text-cyan-500">
                      Register Athlete for Match
                    </span>
                  </div>
                  <Icons.ChevronRight className="w-4 h-4 text-slate-400 group-hover:translate-x-0.5 transition-transform" />
                </button>

                <button
                  onClick={() => setActiveTab("venues")}
                  className="w-full flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 hover:bg-cyan-500/10 dark:hover:bg-cyan-500/15 border border-slate-200/90 dark:border-slate-800 text-left transition-colors cursor-pointer group"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-7 h-7 rounded-lg bg-cyan-500/10 text-cyan-500 flex items-center justify-center">
                      <Icons.Stadium className="w-4 h-4" />
                    </div>
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200 group-hover:text-cyan-500">
                      Check Court Availability
                    </span>
                  </div>
                  <Icons.ChevronRight className="w-4 h-4 text-slate-400 group-hover:translate-x-0.5 transition-transform" />
                </button>

                <button
                  onClick={() => setActiveTab("security")}
                  className="w-full flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 hover:bg-cyan-500/10 dark:hover:bg-cyan-500/15 border border-slate-200/90 dark:border-slate-800 text-left transition-colors cursor-pointer group"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-7 h-7 rounded-lg bg-cyan-500/10 text-cyan-500 flex items-center justify-center">
                      <Icons.Key className="w-4 h-4" />
                    </div>
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200 group-hover:text-cyan-500">
                      Audit Security Keys
                    </span>
                  </div>
                  <Icons.ChevronRight className="w-4 h-4 text-slate-400 group-hover:translate-x-0.5 transition-transform" />
                </button>
              </div>
            </Card>

            {/* Session Verification Status */}
            <Card className="p-5 sm:p-6 space-y-3 bg-linear-to-br from-cyan-500/5 via-blue-500/5 to-purple-500/5 border-cyan-500/20">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-cyan-600 dark:text-cyan-400 flex items-center gap-1.5">
                  <Icons.Shield className="w-3.5 h-3.5" />
                  Security Certificate
                </span>
                <span className="text-[10px] font-mono text-slate-400">SHA-256</span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Role tokens and HTTP-only session cookies are actively synced with the backend MongoDB database.
              </p>
              <div className="pt-2 flex items-center justify-between text-xs">
                <span className="text-slate-500 font-semibold">User Role Level</span>
                <Badge variant={getRoleBadgeVariant(user?.role)}>{user?.role || "Student"}</Badge>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
