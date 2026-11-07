import axios from "axios";
import { useEffect, useState, useMemo, useCallback } from "react";
import { useTheme } from "../../../../../context/ThemeContext";
import { LoadingExperience } from "../../../../../common/loading";
import UserCard from "./UserCard";
import UserFilterSelect from "./UserFilterSelect";
import { Users, AlertCircle } from "lucide-react";
import {
  ActiveUsersIcon,
  AllUsersIcon,
  PendingUsersIcon,
  ProvisionalUsersIcon,
  RefreshIcon,
  SearchIcon,
} from "../../../../../icons/Portal/AllUsersIcons";
import { ChevronDownIcon } from "../../../../../icons/common/FormControlIcons";
import { CloseIcon } from "../../../../../icons/common/ActionIcons";

const API_URL = import.meta.env.VITE_API_URL;

const ROLE_OPTIONS = [
  { value: "all", label: "All Roles" },
  { value: "manager", label: "Manager" },
  { value: "teacher", label: "Teacher" },
  { value: "admin", label: "Admin" },
  { value: "student", label: "Student" },
];

const STATUS_OPTIONS = [
  { value: "all", label: "All Statuses" },
  { value: "active", label: "Active" },
  { value: "pending", label: "Pending" },
  { value: "inactive", label: "Inactive" },
  { value: "suspended", label: "Suspended" },
];

const VERIFICATION_OPTIONS = [
  { value: "all", label: "All Verification" },
  { value: "verified", label: "Verified" },
  { value: "unverified", label: "Unverified" },
];

const TYPE_OPTIONS = [
  { value: "all", label: "All Types" },
  { value: "regular", label: "Regular" },
  { value: "provisional", label: "Provisional" },
];

const DEFAULT_FILTERS = Object.freeze({
  searchQuery: "",
  selectedRole: "all",
  selectedStatus: "all",
  selectedVerification: "all",
  selectedType: "all",
});

export default function AllUsers() {
  const { darkMode } = useTheme();

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Consolidated Unified Filter State
  const [filters, setFilters] = useState(DEFAULT_FILTERS);

  const updateFilter = useCallback((key, value) => {
    setFilters((prev) =>
      prev[key] === value ? prev : { ...prev, [key]: value },
    );
  }, []);

  const handleClearAllFilters = useCallback(() => {
    setFilters(DEFAULT_FILTERS);
  }, []);

  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const { data: response } = await axios.get(`${API_URL}/admin/users`, {
        withCredentials: true,
      });

      setUsers(
        Array.isArray(response?.data?.filteredUsers)
          ? response.data.filteredUsers
          : [],
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to fetch user records. Please retry.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const metrics = useMemo(() => {
    const total = users.length;
    const active = users.filter((u) => u.status === "active").length;
    const pending = users.filter((u) => u.status === "pending").length;
    const provisional = users.filter((u) => u.is_provisional === true).length;
    return { total, active, pending, provisional };
  }, [users]);

  // Active filter chip helpers
  const activeChips = useMemo(() => {
    const chips = [];
    if (filters.selectedRole !== "all") {
      const match = ROLE_OPTIONS.find((o) => o.value === filters.selectedRole);
      chips.push({
        key: "role",
        label: match?.label || filters.selectedRole,
        onRemove: () => updateFilter("selectedRole", "all"),
      });
    }
    if (filters.selectedStatus !== "all") {
      const match = STATUS_OPTIONS.find(
        (o) => o.value === filters.selectedStatus,
      );
      chips.push({
        key: "status",
        label: match?.label || filters.selectedStatus,
        onRemove: () => updateFilter("selectedStatus", "all"),
      });
    }
    if (filters.selectedVerification !== "all") {
      const match = VERIFICATION_OPTIONS.find(
        (o) => o.value === filters.selectedVerification,
      );
      chips.push({
        key: "verification",
        label: match?.label || filters.selectedVerification,
        onRemove: () => updateFilter("selectedVerification", "all"),
      });
    }
    if (filters.selectedType !== "all") {
      const match = TYPE_OPTIONS.find((o) => o.value === filters.selectedType);
      chips.push({
        key: "type",
        label: match?.label || filters.selectedType,
        onRemove: () => updateFilter("selectedType", "all"),
      });
    }
    return chips;
  }, [filters, updateFilter]);

  const hasActiveFilters =
    filters.searchQuery.trim() !== "" || activeChips.length > 0;

  // Filtered Users List
  const filteredUsers = useMemo(() => {
    const query = filters.searchQuery.trim().toLowerCase();

    return users.filter((u) => {
      // Search filter
      if (query) {
        const usernameMatch = u.username?.toLowerCase().includes(query);
        const emailMatch = u.email?.toLowerCase().includes(query);
        const creatorMatch = u.created_by?.username
          ?.toLowerCase()
          .includes(query);
        if (!usernameMatch && !emailMatch && !creatorMatch) return false;
      }

      // Role filter
      if (
        filters.selectedRole !== "all" &&
        u.role?.toLowerCase() !== filters.selectedRole
      ) {
        return false;
      }

      // Status filter
      if (
        filters.selectedStatus !== "all" &&
        u.status?.toLowerCase() !== filters.selectedStatus
      ) {
        return false;
      }

      // Verification filter
      if (filters.selectedVerification === "verified" && !u.is_email_verified) {
        return false;
      }
      if (
        filters.selectedVerification === "unverified" &&
        u.is_email_verified
      ) {
        return false;
      }

      // Type filter
      if (filters.selectedType === "provisional" && !u.is_provisional) {
        return false;
      }
      if (filters.selectedType === "regular" && u.is_provisional) {
        return false;
      }

      return true;
    });
  }, [users, filters]);

  // 1. Initial Blocking Loading Gate: Full-screen coordinated loader
  if (loading && users.length === 0 && !error) {
    return (
      <LoadingExperience
        phase="loading"
        title="Fetching user accounts"
        description="Retrieving account records and preparing the directory..."
        identity="User Directory"
        identityType="module"
        icon={Users}
        variant="fullscreen"
      />
    );
  }

  // 2. Initial Blocking Error Gate: Only if no usable data exists
  if (error && users.length === 0) {
    return (
      <div className="w-full pb-20 space-y-7">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#D8CCBD]/60 pb-5 dark:border-[#C18A49]/20">
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="font-['Outfit'] font-black text-2xl sm:text-3xl tracking-tight text-[#171717] dark:text-[#F9F6F0]">
                User Management
              </h1>
              <span className="rounded-full border border-[#D8CCBD] bg-[#ECE4D8]/60 px-2.5 py-0.5 text-xs font-bold text-[#825329] dark:border-[#C18A49]/30 dark:bg-[#C18A49]/10 dark:text-[#E9C99B]">
                Directory
              </span>
            </div>
            <p className="mt-1 text-xs sm:text-sm font-medium text-[#8E8271] dark:text-[#8E8271]">
              Manage, verify and monitor institutional accounts across all GNDEC
              sports departments.
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-rose-500/20 bg-rose-500/10 p-6 text-rose-600 dark:text-rose-400 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <AlertCircle className="w-6 h-6 shrink-0" />
            <div>
              <h3 className="font-bold text-sm">
                Failed to Load User Directory
              </h3>
              <p className="text-xs text-rose-500/90 mt-0.5">{error}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={fetchUsers}
            className="h-10 px-5 rounded-xl bg-rose-600 text-white font-bold text-xs hover:bg-rose-700 cursor-pointer transition-colors shrink-0"
          >
            Retry Fetch
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full min-h-[calc(100dvh-180px)] flex flex-col gap-7 pb-4">
      {/* 1. Page Header (Warm Editorial Heading matching Athlete Profile) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#D8CCBD]/60 pb-5 dark:border-[#C18A49]/20">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="font-['Outfit'] font-black text-2xl sm:text-3xl tracking-tight text-[#171717] dark:text-[#F9F6F0]">
              User Management
            </h1>
            <span className="rounded-full border border-[#D8CCBD] bg-[#ECE4D8]/60 px-2.5 py-0.5 text-xs font-bold text-[#825329] dark:border-[#C18A49]/30 dark:bg-[#C18A49]/10 dark:text-[#E9C99B]">
              Directory
            </span>
          </div>
          <p className="mt-1 text-xs sm:text-sm font-medium text-[#8E8271] dark:text-[#8E8271]">
            Manage, verify and monitor institutional accounts across all GNDEC
            sports departments.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchUsers}
          disabled={loading}
          className={`h-10 px-4 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 cursor-pointer transition-colors duration-150 ${
            darkMode
              ? "bg-[#292522] border-[#C18A49]/30 text-[#E9C99B] hover:bg-[#332B25]"
              : "bg-white border-[#D8CCBD] text-[#171717] hover:bg-[#ECE4D8]/60"
          }`}
        >
          <RefreshIcon className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          <span>Refresh Data</span>
        </button>
      </div>

      {/* 2. Summary Statistics Row (Editorial & Compact) */}
      <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4">
        {/* Metric 1: Total Users */}
        <div className="rounded-2xl border border-[#D8CCBD]/70 bg-white p-4 shadow-sm dark:border-[#C18A49]/20 dark:bg-[#202020]">
          <div className="flex items-center justify-between text-[#8E8271]">
            <span className="text-[10px] font-bold uppercase tracking-wider">
              Total Users
            </span>
            <AllUsersIcon />
          </div>
          <div className="mt-2 font-['Outfit'] font-black text-2xl text-[#171717] dark:text-[#F9F6F0]">
            {metrics.total}
          </div>
          <p className="mt-0.5 text-[11px] text-[#8E8271]">
            All registered accounts
          </p>
        </div>

        {/* Metric 2: Active Users */}
        <div className="rounded-2xl border border-[#D8CCBD]/70 bg-white p-4 shadow-sm dark:border-[#C18A49]/20 dark:bg-[#202020]">
          <div className="flex items-center justify-between text-[#8E8271]">
            <span className="text-[10px] font-bold uppercase tracking-wider">
              Active Users
            </span>
            <ActiveUsersIcon />
          </div>
          <div className="mt-2 font-['Outfit'] font-black text-2xl text-emerald-700 dark:text-emerald-400">
            {metrics.active}
          </div>
          <p className="mt-0.5 text-[11px] text-[#8E8271]">
            Active portal access
          </p>
        </div>

        {/* Metric 3: Pending Users */}
        <div className="rounded-2xl border border-[#D8CCBD]/70 bg-white p-4 shadow-sm dark:border-[#C18A49]/20 dark:bg-[#202020]">
          <div className="flex items-center justify-between text-[#8E8271]">
            <span className="text-[10px] font-bold uppercase tracking-wider">
              Pending Users
            </span>
            <PendingUsersIcon />
          </div>
          <div className="mt-2 font-['Outfit'] font-black text-2xl text-amber-700 dark:text-amber-400">
            {metrics.pending}
          </div>
          <p className="mt-0.5 text-[11px] text-[#8E8271]">
            Awaiting verification
          </p>
        </div>

        {/* Metric 4: Provisional Accounts */}
        <div className="rounded-2xl border border-[#D8CCBD]/70 bg-white p-4 shadow-sm dark:border-[#C18A49]/20 dark:bg-[#202020]">
          <div className="flex items-center justify-between text-[#8E8271]">
            <span className="text-[10px] font-bold uppercase tracking-wider">
              Provisional
            </span>
            <ProvisionalUsersIcon />
          </div>
          <div className="mt-2 font-['Outfit'] font-black text-2xl text-[#825329] dark:text-[#E9C99B]">
            {metrics.provisional}
          </div>
          <p className="mt-0.5 text-[11px] text-[#8E8271]">
            1st-year temporary
          </p>
        </div>
      </div>

      {/* 3. Invariant-Geometry Filter Toolbar (Zero Layout Shift) */}
      <div className="rounded-2xl border border-[#D8CCBD]/70 bg-white p-4.5 shadow-sm dark:border-[#C18A49]/20 dark:bg-[#202020] space-y-3.5">
        {/* Area A: Full-Width Search Input with Independent Clear Button */}
        <div className="relative w-full">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#8E8271]">
            <SearchIcon />
          </div>
          <input
            id="user-directory-search"
            name="userDirectorySearch"
            type="search"
            value={filters.searchQuery}
            onChange={(e) => updateFilter("searchQuery", e.target.value)}
            placeholder="Search username, email, creator..."
            aria-label="Search users by username, email, or creator"
            autoComplete="off"
            className={`w-full h-10.5 pl-10 pr-10 rounded-xl text-xs font-medium border outline-none transition-colors duration-150 ${
              darkMode
                ? "bg-[#292522] border-[#C18A49]/20 text-[#F9F6F0] focus:border-[#C18A49] placeholder:text-[#8E8271]"
                : "bg-[#F9F6F0] border-[#D8CCBD]/80 text-[#171717] focus:border-[#C18A49] placeholder:text-[#8E8271]"
            }`}
          />
          {filters.searchQuery && (
            <button
              type="button"
              onClick={() => updateFilter("searchQuery", "")}
              aria-label="Clear search input"
              className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-[#8E8271] hover:text-[#171717] dark:hover:text-[#F9F6F0] cursor-pointer"
            >
              <ChevronDownIcon />
            </button>
          )}
        </div>

        {/* Area B: Dropdown Controls on a Balanced Responsive Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          <UserFilterSelect
            value={filters.selectedRole}
            onChange={(val) => updateFilter("selectedRole", val)}
            options={ROLE_OPTIONS}
            placeholder="All Roles"
          />
          <UserFilterSelect
            value={filters.selectedStatus}
            onChange={(val) => updateFilter("selectedStatus", val)}
            options={STATUS_OPTIONS}
            placeholder="All Statuses"
          />
          <UserFilterSelect
            value={filters.selectedVerification}
            onChange={(val) => updateFilter("selectedVerification", val)}
            options={VERIFICATION_OPTIONS}
            placeholder="All Verification"
          />
          <UserFilterSelect
            value={filters.selectedType}
            onChange={(val) => updateFilter("selectedType", val)}
            options={TYPE_OPTIONS}
            placeholder="All Types"
          />
        </div>

        {/* Area C: Unified Results & Active Chips Footer (Invariant Height, Zero Downward Push) */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pt-2 border-t border-[#D8CCBD]/30 dark:border-white/5 min-h-[36px]">
          {/* Left Side: Count + Integrated Refined Chips */}
          <div className="flex items-center gap-2.5 min-w-0 overflow-x-auto no-scrollbar py-0.5">
            <span className="text-[11px] text-[#8E8271] shrink-0">
              {loading ? (
                <span className="italic">Loading accounts...</span>
              ) : (
                <>
                  Showing{" "}
                  <strong className="text-[#171717] dark:text-[#F9F6F0]">
                    {filteredUsers.length}
                  </strong>{" "}
                  of {users.length} accounts
                </>
              )}
            </span>

            {/* Chips rendered side-by-side in same footer row */}
            {!loading && activeChips.length > 0 && (
              <div className="flex items-center gap-1.5 shrink-0 pl-1">
                {activeChips.map((chip) => (
                  <span
                    key={chip.key}
                    className="inline-flex items-center gap-1 pl-2 pr-1 py-0.5 rounded-md text-[10px] font-semibold bg-[#ECE4D8]/80 text-[#825329] border border-[#D8CCBD] dark:bg-[#C18A49]/15 dark:text-[#E9C99B] dark:border-[#C18A49]/30"
                  >
                    <span>{chip.label}</span>
                    <button
                      type="button"
                      onClick={chip.onRemove}
                      aria-label={`Remove ${chip.label} filter`}
                      className="size-3.5 rounded flex items-center justify-center hover:bg-black/10 dark:hover:bg-white/10 cursor-pointer text-[#8E8271] hover:text-[#171717] dark:hover:text-[#F9F6F0]"
                    >
                      <CloseIcon color="#8E8271" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Right Side: Clear Filters (Subtle text action, no reserved layout hole) */}
          {!loading && hasActiveFilters && (
            <button
              type="button"
              onClick={handleClearAllFilters}
              className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-600 hover:text-rose-700 dark:text-rose-400 dark:hover:text-rose-300 transition-colors duration-150 cursor-pointer shrink-0 self-start sm:self-center"
            >
              <CloseIcon color="#E11D48" />
              <span>Clear filters</span>
            </button>
          )}
        </div>
      </div>

      {/* 4. Empty State */}
      {!error && filteredUsers.length === 0 && (
        <div className="flex-1 min-h-65 flex items-center justify-center rounded-[22px] border border-[#D8CCBD]/70 bg-white px-6 py-12 text-center shadow-sm dark:border-[#C18A49]/20 dark:bg-[#202020]">
          <div className="flex flex-col items-center max-w-md">
            {/* Icon */}
            <div className="flex size-16 items-center justify-center rounded-[22px] border border-[#D8CCBD]/60 bg-[#F9F6F0] text-[#825329] dark:border-[#C18A49]/20 dark:bg-[#C18A49]/10 dark:text-[#E9C99B]">
              <AllUsersIcon className="w-8 h-8" />
            </div>

            {/* Heading */}
            <h3 className="mt-5 font-['Outfit'] text-lg font-bold tracking-tight text-[#171717] dark:text-[#F9F6F0]">
              {hasActiveFilters
                ? "No Matching Accounts"
                : "No User Accounts Yet"}
            </h3>

            {/* Description */}
            <p className="mt-2 text-sm leading-relaxed text-[#8E8271]">
              {hasActiveFilters
                ? "We couldn't find any accounts matching your current search and filter criteria. Try adjusting your filters."
                : "There are currently no registered accounts in the portal directory. New accounts will appear here once created."}
            </p>

            {/* Fixed-height action area */}
            <div className="mt-5 h-10 flex items-center justify-center">
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleClearAllFilters}
                  className="inline-flex h-10 items-center gap-2 rounded-xl border border-[#D8CCBD] bg-[#F9F6F0] px-4 text-xs font-bold text-[#825329] transition-colors hover:bg-[#ECE4D8] dark:border-[#C18A49]/30 dark:bg-[#292522] dark:text-[#E9C99B] dark:hover:bg-[#332B25]"
                >
                  <RefreshIcon />
                  Clear all filters
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 5. Populated Grid (STRICT 3-Column on Laptops, Desktops and Large Desktops) */}
      {filteredUsers.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredUsers.map((user) => (
            <UserCard key={user.username} user={user} />
          ))}
        </div>
      )}
    </div>
  );
}
