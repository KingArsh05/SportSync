import { useState, useEffect } from "react";
import PortalSidebar from "./PortalSidebar";
import PortalTopbar from "./PortalTopbar";
import { Icons } from "./PortalIcons";

export default function AppShell({
  children,
  user,
  onLogout,
  darkMode,
  setDarkMode,
  activeTab,
  setActiveTab,
}) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [searchModalOpen, setSearchModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  // Responsive breakpoint collapse on tablet
  useEffect(() => {
    function handleResize() {
      if (window.innerWidth < 1024 && window.innerWidth >= 768) {
        setSidebarCollapsed(true);
      } else if (window.innerWidth >= 1024) {
        setSidebarCollapsed(false);
      }
      if (window.innerWidth >= 768) {
        setMobileDrawerOpen(false);
      }
    }
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Keyboard shortcut listener
  useEffect(() => {
    function handleKeyDown(e) {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setSearchModalOpen((prev) => !prev);
      }
      if (e.key === "Escape") {
        setSearchModalOpen(false);
        setMobileDrawerOpen(false);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const searchableItems = [
    { title: "GNDEC Annual Athletics Meet 2026", cat: "Tournaments", tab: "sports", icon: Icons.Trophy },
    { title: "Badminton Inter-College Championship", cat: "Tournaments", tab: "sports", icon: Icons.Trophy },
    { title: "Table Tennis Trials & Rosters", cat: "Athletes", tab: "athletes", icon: Icons.Users },
    { title: "Main Sports Complex & Football Turf", cat: "Venues", tab: "venues", icon: Icons.Stadium },
    { title: "Active Session Security & Role Caps", cat: "Security", tab: "security", icon: Icons.Shield },
    { title: "Workspace & Profile Preferences", cat: "Settings", tab: "settings", icon: Icons.Settings },
  ];

  const filteredSearchResults = searchQuery.trim()
    ? searchableItems.filter(
        (i) =>
          i.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          i.cat.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : searchableItems;

  return (
    <div
      className={`min-h-screen w-full flex transition-colors duration-300 ${
        darkMode ? "bg-[#030816] text-slate-100" : "bg-slate-50 text-slate-900"
      }`}
    >
      {/* Desktop Persistent Sidebar */}
      <div className="hidden md:flex shrink-0 h-screen sticky top-0 z-30">
        <PortalSidebar
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          onLogout={onLogout}
          user={user}
        />
      </div>

      {/* Mobile Drawer */}
      {mobileDrawerOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div
            onClick={() => setMobileDrawerOpen(false)}
            className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity"
            aria-hidden="true"
          />

          <div className="relative w-72 max-w-[85vw] h-full shadow-2xl z-10 flex flex-col bg-white dark:bg-slate-900">
            <PortalSidebar
              collapsed={false}
              onToggleCollapse={() => setMobileDrawerOpen(false)}
              activeTab={activeTab}
              setActiveTab={(tab) => {
                setActiveTab(tab);
                setMobileDrawerOpen(false);
              }}
              onLogout={onLogout}
              user={user}
            />
          </div>
        </div>
      )}

      {/* Main Area */}
      <div className="flex-1 flex flex-col min-w-0 min-h-screen">
        <PortalTopbar
          onToggleSidebar={() => setMobileDrawerOpen(true)}
          sidebarCollapsed={sidebarCollapsed}
          darkMode={darkMode}
          setDarkMode={setDarkMode}
          user={user}
          onLogout={onLogout}
          onOpenSearchModal={() => setSearchModalOpen(true)}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Quick Search Modal (⌘K) */}
      {searchModalOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 sm:pt-28 px-4">
          <div
            onClick={() => setSearchModalOpen(false)}
            className="fixed inset-0 bg-black/60 backdrop-blur-xs"
          />
          <div className="relative w-full max-w-lg bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden z-10">
            <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center gap-3">
              <Icons.Search className="w-5 h-5 text-cyan-500 shrink-0" />
              <input
                autoFocus
                type="text"
                placeholder="Search athletes, tournaments, grounds, session..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-transparent text-sm sm:text-base outline-none text-slate-900 dark:text-slate-100 placeholder-slate-400"
              />
              <button
                onClick={() => setSearchModalOpen(false)}
                className="px-2 py-0.5 text-xs text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded border border-slate-200 dark:border-slate-800"
              >
                ESC
              </button>
            </div>

            <div className="p-2 max-h-72 overflow-y-auto space-y-1">
              {filteredSearchResults.length > 0 ? (
                filteredSearchResults.map((item, idx) => {
                  const ItemIcon = item.icon;
                  return (
                    <button
                      key={idx}
                      onClick={() => {
                        setActiveTab(item.tab);
                        setSearchModalOpen(false);
                        setSearchQuery("");
                      }}
                      className="w-full flex items-center justify-between p-3 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer text-left group"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-8 h-8 rounded-lg bg-cyan-500/10 text-cyan-500 flex items-center justify-center shrink-0">
                          <ItemIcon className="w-4 h-4" />
                        </div>
                        <span className="text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-200 truncate group-hover:text-cyan-500 transition-colors">
                          {item.title}
                        </span>
                      </div>
                      <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider shrink-0">
                        {item.cat}
                      </span>
                    </button>
                  );
                })
              ) : (
                <div className="p-6 text-center text-xs text-slate-400">
                  No matching records found for "{searchQuery}"
                </div>
              )}
            </div>

            <div className="p-2.5 bg-slate-50 dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800 text-[11px] text-slate-400 flex items-center justify-between">
              <span>Select item to navigate directly</span>
              <span className="font-mono text-cyan-500">Arenova QuickNav</span>
            </div>
          </div>
        </div>
      )}

      {/* Floating Assistant Button */}
      <div className="fixed bottom-5 right-5 z-40">
        <button
          onClick={() => setActiveTab("sports")}
          className="flex items-center gap-2 px-4 py-2.5 rounded-full bg-linear-to-r from-cyan-500 via-blue-600 to-purple-600 text-white font-bold text-xs sm:text-sm shadow-xl hover:shadow-cyan-500/25 hover:scale-105 active:scale-95 transition-all cursor-pointer"
        >
          <Icons.Sparkles className="w-4 h-4" />
          <span>Arenova Assistant</span>
        </button>
      </div>
    </div>
  );
}
