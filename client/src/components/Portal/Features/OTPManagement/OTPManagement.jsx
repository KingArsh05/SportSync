import axios from "axios";
import { useState, useEffect } from "react";
import { useTheme } from "../../../../context/ThemeContext";
import { LoadingExperience } from "../../../../common/loading";
import UserFilterSelect from "../UserManagement/AllUsers/UserFilterSelect";
import {
  RefreshIcon,
  SearchIcon,
  AllUsersIcon,
  ActiveUsersIcon,
  PendingUsersIcon,
  ProvisionalUsersIcon,
} from "../../../../icons/Portal/AllUsersIcons";
import { CloseIcon } from "../../../../icons/common/ActionIcons";

const API_URL = import.meta.env.VITE_API_URL;
const OTP_TTL_MS = 5 * 60 * 1000;

const TYPE_OPTIONS = [
  { value: "all", label: "All Types" },
  { value: "registration", label: "Registration" },
  { value: "forgotPassword", label: "Password Reset" },
  { value: "emailUpdate", label: "Email Update" },
];

const ATTEMPTS_OPTIONS = [
  { value: "all", label: "All Attempts" },
  { value: "0", label: "0 Attempts" },
  { value: "1", label: "1 Attempt" },
  { value: "2", label: "2 Attempts" },
];

const EXPIRY_OPTIONS = [
  { value: "all", label: "All" },
  { value: "active", label: "Active" },
  { value: "expiring", label: "Expiring Soon" },
];

const TYPE_META = {
  registration: {
    label: "Registration",
    badge:
      "bg-emerald-500/10 text-emerald-700 border-emerald-500/20 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30",
    bar: "bg-emerald-600 dark:bg-emerald-400",
    barBg: "bg-emerald-500/15 dark:bg-emerald-500/20",
    num: "text-emerald-700 dark:text-emerald-400",
  },
  forgotPassword: {
    label: "Password Reset",
    badge:
      "bg-amber-500/10 text-amber-700 border-amber-500/20 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30",
    bar: "bg-amber-600 dark:bg-amber-400",
    barBg: "bg-amber-500/15 dark:bg-amber-500/20",
    num: "text-amber-700 dark:text-amber-400",
  },
  emailUpdate: {
    label: "Email Update",
    badge:
      "bg-stone-500/10 text-stone-700 border-stone-500/20 dark:bg-stone-500/15 dark:text-stone-300 dark:border-stone-500/30",
    bar: "bg-stone-600 dark:bg-stone-400",
    barBg: "bg-stone-500/15 dark:bg-stone-500/20",
    num: "text-stone-700 dark:text-stone-300",
  },
};

export default function OTPManagement() {
  const { darkMode } = useTheme();
  const [otpsDoc, setOtpsDoc] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [now, setNow] = useState(() => Date.now());
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [attemptsFilter, setAttemptsFilter] = useState("all");
  const [expiryFilter, setExpiryFilter] = useState("all");
  const [lastFetchedAt, setLastFetchedAt] = useState(null);

  const fetchOTPs = async (isBackground = false) => {
    try {
      if (!isBackground) {
        setIsRefreshing(true);
        if (otpsDoc.length === 0) setLoading(true);
      }
      setError(null);
      const { data: response } = await axios.get(
        `${API_URL}/manager/otp-management`,
        { withCredentials: true },
      );
      setOtpsDoc(Array.isArray(response?.data) ? response.data : []);
      setLastFetchedAt(new Date());
    } catch (err) {
      console.log(err);
      setError(err?.response?.data?.message || "Unable to fetch OTP records.");
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchOTPs();
    const pollId = setInterval(() => fetchOTPs(true), 60000);
    return () => clearInterval(pollId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  // Stable composite key since _id is excluded in backend projection
  const otpKey = (o) => `${o.email}::${o.otp_type}::${o.createdAt}::${o.otp}`;

  const getExpiry = (createdAt) => {
    const expiresAt = new Date(createdAt).getTime() + OTP_TTL_MS;
    const remaining = expiresAt - now;
    const state = remaining <= 0 ? "expired" : remaining <= 60_000 ? "expiring" : "active";
    const s = Math.max(0, Math.floor(remaining / 1000));
    const mm = String(Math.floor(s / 60)).padStart(2, "0");
    const ss = String(s % 60).padStart(2, "0");
    return { remaining, state, label: `${mm}:${ss}` };
  };

  // Automatically filter out expired OTPs in real-time
  const activeOtps = otpsDoc.filter((o) => {
    const expiresAt = new Date(o.createdAt).getTime() + OTP_TTL_MS;
    return expiresAt - now > 0;
  });

  const filtered = activeOtps.filter((o) => {
    if (search && !o.email.toLowerCase().includes(search.toLowerCase()))
      return false;
    if (typeFilter !== "all" && o.otp_type !== typeFilter) return false;
    if (attemptsFilter !== "all" && String(o.attempts) !== attemptsFilter)
      return false;
    if (expiryFilter !== "all") {
      const { state } = getExpiry(o.createdAt);
      if (expiryFilter !== state) return false;
    }
    return true;
  });

  const stats = [
    {
      label: "TOTAL OTPS",
      value: activeOtps.length,
      sub: "Active in portal",
      color: "text-[#171717] dark:text-[#F9F6F0]",
      icon: <AllUsersIcon className="w-4 h-4" />,
    },
    {
      label: "REGISTRATION",
      value: activeOtps.filter((o) => o.otp_type === "registration").length,
      sub: "New account creation",
      color: "text-emerald-700 dark:text-emerald-400",
      icon: <ActiveUsersIcon />,
    },
    {
      label: "PASSWORD RESET",
      value: activeOtps.filter((o) => o.otp_type === "forgotPassword").length,
      sub: "Credential recovery",
      color: "text-amber-700 dark:text-amber-400",
      icon: <PendingUsersIcon />,
    },
    {
      label: "EMAIL UPDATE",
      value: activeOtps.filter((o) => o.otp_type === "emailUpdate").length,
      sub: "Profile email change",
      color: "text-[#825329] dark:text-[#E9C99B]",
      icon: <ProvisionalUsersIcon />,
    },
  ];

  const hasFilters =
    search ||
    typeFilter !== "all" ||
    attemptsFilter !== "all" ||
    expiryFilter !== "all";

  const TABLE_HEADERS = [
    "S.No.",
    "Email",
    "OTP Code",
    "Type",
    "Attempts",
    "Created At",
    "Expires In",
  ];

  // Initial Blocking Loading Gate: Same coordinated LoadingExperience as AllUsers and AthleteProfile
  if (loading && otpsDoc.length === 0 && !error) {
    return (
      <LoadingExperience
        phase="loading"
        title="Fetching verification records"
        description="Retrieving active OTP codes and monitoring status..."
        identity="OTP Monitoring"
        identityType="module"
        icon={AllUsersIcon}
        variant="fullscreen"
      />
    );
  }

  return (
    <div className="w-full flex-1 flex flex-col gap-7 pb-6 min-h-[calc(100vh-140px)]">
      {/* ── Page Header: Exactly matching User Management ── */}
      <div
        className={`flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#D8CCBD]/60 pb-5 dark:border-[#C18A49]/20`}
      >
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="font-['Outfit'] font-black text-2xl sm:text-3xl tracking-tight text-[#171717] dark:text-[#F9F6F0]">
              OTP Monitoring
            </h1>
            <span className="rounded-full border border-[#D8CCBD] bg-[#ECE4D8]/60 px-2.5 py-0.5 text-xs font-bold text-[#825329] dark:border-[#C18A49]/30 dark:bg-[#C18A49]/10 dark:text-[#E9C99B]">
              Security
            </span>
          </div>
          <p className="mt-1 text-xs sm:text-sm font-medium text-[#8E8271] dark:text-[#8E8271]">
            Monitor active verification codes, track verification attempts, and oversee OTP expiration.
          </p>
        </div>

        <button
          type="button"
          onClick={() => fetchOTPs(false)}
          disabled={isRefreshing || loading}
          className={`h-10 px-4 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 cursor-pointer transition-colors duration-150 shrink-0 ${
            darkMode
              ? "bg-[#292522] border-[#C18A49]/30 text-[#E9C99B] hover:bg-[#332B25]"
              : "bg-white border-[#D8CCBD] text-[#171717] hover:bg-[#ECE4D8]/60"
          }`}
        >
          <RefreshIcon
            className={`w-4 h-4 ${isRefreshing ? "animate-spin" : ""}`}
          />
          <span>Refresh Data</span>
        </button>
      </div>

      {/* ── Summary Statistics Cards: Exact AllUsers Layout with Icons & Subtext ── */}
      <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4">
        {stats.map((s) => (
          <div
            key={s.label}
            className="rounded-2xl border border-[#D8CCBD]/70 bg-white p-4 shadow-sm dark:border-[#C18A49]/20 dark:bg-[#202020]"
          >
            <div className="flex items-center justify-between text-[#8E8271]">
              <span className="text-[10px] font-bold uppercase tracking-wider">
                {s.label}
              </span>
              {s.icon}
            </div>
            <div
              className={`mt-2 font-['Outfit'] font-black text-2xl ${s.color}`}
            >
              {s.value}
            </div>
            <p className="mt-0.5 text-[11px] text-[#8E8271]">{s.sub}</p>
          </div>
        ))}
      </div>

      {/* ── Main Records Container ── */}
      <div
        className="rounded-2xl border border-[#D8CCBD]/70 bg-white shadow-sm flex-1 flex flex-col dark:border-[#C18A49]/20 dark:bg-[#202020]"
      >
        {/* Panel Top Heading */}
        <div
          className="flex items-center justify-between gap-3 px-5 py-4 border-b border-[#D8CCBD]/40 dark:border-white/5"
        >
          <div className="flex items-center gap-2.5 flex-wrap">
            <span className="font-['Outfit'] font-bold text-sm text-[#171717] dark:text-[#F9F6F0]">
              OTP Records
            </span>
            <span className="rounded-full border border-[#D8CCBD] bg-[#ECE4D8]/60 px-2 py-0.5 text-[10px] font-bold text-[#825329] dark:border-[#C18A49]/30 dark:bg-[#C18A49]/10 dark:text-[#E9C99B]">
              {activeOtps.length}
            </span>
            {lastFetchedAt && (
              <span className="text-[11px] text-[#8E8271]">
                · Last updated:{" "}
                <strong className="font-semibold text-[#171717] dark:text-[#F9F6F0]">
                  {lastFetchedAt.toLocaleTimeString("en-IN", {
                    hour: "2-digit",
                    minute: "2-digit",
                    second: "2-digit",
                    hour12: true,
                  })}
                </strong>
              </span>
            )}
          </div>
          <span className="text-[11px] text-[#8E8271]">
            {loading ? (
              "Loading…"
            ) : (
              <>
                Showing{" "}
                <strong className="text-[#171717] dark:text-[#F9F6F0]">
                  {filtered.length}
                </strong>{" "}
                of {activeOtps.length}
              </>
            )}
          </span>
        </div>

        {/* ── Search & Filter Controls: Single Row (3:1:1:1) with Warm Beige Inputs ── */}
        <div
          className="px-5 py-4 space-y-3 border-b border-[#D8CCBD]/40 dark:border-white/5"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2.5 items-center">
            {/* Search Input: 3 parts (3:1:1:1 ratio) */}
            <div className="lg:col-span-3 relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#8E8271]">
                <SearchIcon />
              </div>
              <input
                type="search"
                autoComplete="off"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search email..."
                className={`w-full h-10.5 pl-10 pr-10 rounded-xl text-xs font-medium border outline-none transition-colors duration-150 ${
                  darkMode
                    ? "bg-[#292522] border-[#C18A49]/20 text-[#F9F6F0] focus:border-[#C18A49] placeholder:text-[#8E8271]"
                    : "bg-[#F9F6F0] border-[#D8CCBD]/80 text-[#171717] focus:border-[#C18A49] placeholder:text-[#8E8271]"
                }`}
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-[#8E8271] hover:text-[#171717] dark:hover:text-[#F9F6F0] cursor-pointer"
                >
                  <CloseIcon color="#8E8271" />
                </button>
              )}
            </div>

            {/* OTP Type Filter: 1 part */}
            <div className="lg:col-span-1">
              <UserFilterSelect
                value={typeFilter}
                onChange={setTypeFilter}
                options={TYPE_OPTIONS}
                placeholder="All Types"
              />
            </div>

            {/* Attempts Filter: 1 part */}
            <div className="lg:col-span-1">
              <UserFilterSelect
                value={attemptsFilter}
                onChange={setAttemptsFilter}
                options={ATTEMPTS_OPTIONS}
                placeholder="All Attempts"
              />
            </div>

            {/* Expiry Filter: 1 part */}
            <div className="lg:col-span-1">
              <UserFilterSelect
                value={expiryFilter}
                onChange={setExpiryFilter}
                options={EXPIRY_OPTIONS}
                placeholder="All Expiry"
              />
            </div>
          </div>

          {/* Active Filter Clear Row */}
          {hasFilters && (
            <div className="flex items-center justify-between pt-1 border-t border-[#D8CCBD]/30 dark:border-white/5">
              <span className="text-[11px] text-[#8E8271]">
                <strong className="text-[#171717] dark:text-[#F9F6F0]">
                  {filtered.length}
                </strong>{" "}
                result{filtered.length !== 1 ? "s" : ""} match your filters
              </span>
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setTypeFilter("all");
                  setAttemptsFilter("all");
                  setExpiryFilter("all");
                }}
                className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-600 hover:text-rose-700 dark:text-rose-400 dark:hover:text-rose-300 cursor-pointer"
              >
                <CloseIcon color="#E11D48" />
                <span>Clear filters</span>
              </button>
            </div>
          )}
        </div>

        {/* Error Banner */}
        {error && (
          <div
            className={`mx-5 mt-4 px-4 py-3 rounded-xl flex items-center justify-between gap-3 text-xs ${darkMode ? "bg-rose-500/10 border border-rose-500/20 text-rose-400" : "bg-rose-50 border border-rose-200 text-rose-600"}`}
          >
            <span>{error}</span>
            <button
              type="button"
              onClick={() => fetchOTPs(false)}
              className="font-bold underline cursor-pointer shrink-0"
            >
              Retry
            </button>
          </div>
        )}

        {/* Empty State */}
        {!loading && filtered.length === 0 && (
          <div className="flex-1 flex flex-col items-center justify-center py-12 sm:py-16 px-4 sm:px-6 text-center">
            <div
              className={`flex size-14 sm:size-16 items-center justify-center rounded-[22px] border text-[#825329] dark:text-[#E9C99B] mb-4 sm:mb-5 ${
                darkMode
                  ? "border-[#C18A49]/20 bg-[#C18A49]/10"
                  : "border-[#D8CCBD]/60 bg-[#F9F6F0]"
              }`}
            >
              <AllUsersIcon className="w-7 h-7" />
            </div>
            <h3 className="font-['Outfit'] font-bold text-base sm:text-lg tracking-tight text-[#171717] dark:text-[#F9F6F0]">
              {hasFilters ? "No Matching Records" : "No Active OTPs"}
            </h3>
            <p className="mt-1.5 sm:mt-2 text-xs sm:text-sm leading-relaxed text-[#8E8271] max-w-xs">
              {hasFilters
                ? "No OTP records match your current filters. Try adjusting or clearing them."
                : "There are currently no active verification codes in the portal."}
            </p>
            {hasFilters && (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setTypeFilter("all");
                  setAttemptsFilter("all");
                  setExpiryFilter("all");
                }}
                className={`mt-4 sm:mt-5 inline-flex h-10 items-center gap-2 rounded-xl border px-4 text-xs font-bold cursor-pointer transition-colors ${
                  darkMode
                    ? "border-[#C18A49]/30 bg-[#292522] text-[#E9C99B] hover:bg-[#332B25]"
                    : "border-[#D8CCBD] bg-[#F9F6F0] text-[#825329] hover:bg-[#ECE4D8]"
                }`}
              >
                <RefreshIcon className="w-3.5 h-3.5" />
                <span>Clear all filters</span>
              </button>
            )}
          </div>
        )}

        {/* ── Desktop Table: Matching User Management Table Palette ── */}
        {filtered.length > 0 && (
          <>
            <div className="hidden md:block overflow-x-auto max-h-115 overflow-y-auto">
              <table className="w-full text-xs">
                <thead className="sticky top-0 z-10">
                  <tr
                    className={`border-b ${
                      darkMode
                        ? "border-white/5 bg-[#202020]"
                        : "border-[#D8CCBD]/40 bg-[#F9F6F0]/90"
                    }`}
                  >
                    {TABLE_HEADERS.map((h) => (
                      <th
                        key={h}
                        className="px-4 py-3 text-center text-[10px] font-bold uppercase tracking-wider text-[#8E8271]"
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((otp, index) => {
                    const key = otpKey(otp);
                    const { state, label: expiryLabel } = getExpiry(
                      otp.createdAt,
                    );
                    const typeMeta =
                      TYPE_META[otp.otp_type] || TYPE_META.emailUpdate;
                    const serialNumber = String(index + 1);

                    return (
                      <tr
                        key={key}
                        className={`border-b last:border-0 transition-colors duration-150 ${
                          darkMode
                            ? "border-white/5 hover:bg-white/2"
                            : "border-[#D8CCBD]/30 hover:bg-[#F9F6F0]/60"
                        }`}
                      >
                        {/* 1. S.No. */}
                        <td className="px-4 py-3.5 text-center font-mono font-medium text-[#8E8271]">
                          {serialNumber}
                        </td>

                        {/* 2. Email */}
                        <td className="px-4 py-3.5 text-center font-semibold text-[#171717] dark:text-[#F9F6F0]">
                          {otp.email}
                        </td>

                        {/* 3. OTP Code: Warm beige container with bronze touch */}
                        <td className="px-4 py-3.5 text-center">
                          <span
                            className={`inline-block px-3 py-1 rounded-xl font-mono font-bold tracking-[0.18em] text-sm border ${
                              darkMode
                                ? "bg-[#292522] border-[#C18A49]/25 text-[#E9C99B]"
                                : "bg-[#F9F6F0] border-[#D8CCBD] text-[#171717]"
                            }`}
                          >
                            {otp.otp}
                          </span>
                        </td>

                        {/* 4. Type: Refined Pill Badge matching UserCard */}
                        <td className="px-4 py-3.5 text-center">
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full border text-[10px] font-bold uppercase tracking-wider ${typeMeta.badge}`}
                          >
                            {typeMeta.label}
                          </span>
                        </td>

                        {/* 5. Attempts */}
                        <td className="px-4 py-3.5">
                          <div className="flex flex-col items-center gap-1">
                            <span
                              className={`font-bold tabular-nums text-xs ${typeMeta.num}`}
                            >
                              {otp.attempts} / 3
                            </span>
                            <div
                              className={`h-1.5 w-14 rounded-full overflow-hidden ${typeMeta.barBg}`}
                            >
                              <div
                                className={`h-full rounded-full ${typeMeta.bar}`}
                                style={{
                                  width: `${(otp.attempts / 3) * 100}%`,
                                }}
                              />
                            </div>
                          </div>
                        </td>

                        {/* 6. Created At */}
                        <td className="px-4 py-3.5 text-center text-[#8E8271] text-[11px] font-medium whitespace-nowrap">
                          {new Date(otp.createdAt).toLocaleString("en-IN", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                            hour12: true,
                          })}
                        </td>

                        {/* 7. Expires In: Emerald / Amber Indicator */}
                        <td className="px-4 py-3.5 text-center">
                          {state === "expiring" ? (
                            <span className="inline-flex items-center gap-1.5 font-bold text-amber-700 dark:text-amber-400 tabular-nums text-xs">
                              <span className="size-1.5 rounded-full bg-amber-500 animate-pulse" />
                              <span>{expiryLabel}</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums text-xs">
                              <span className="size-1.5 rounded-full bg-emerald-500" />
                              <span>{expiryLabel}</span>
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* ── Mobile Stacked Cards ── */}
            <div className="md:hidden p-3 sm:p-4 space-y-3 max-h-125 overflow-y-auto">
              {filtered.map((otp, index) => {
                const key = otpKey(otp);
                const { state, label: expiryLabel } = getExpiry(otp.createdAt);
                const typeMeta =
                  TYPE_META[otp.otp_type] || TYPE_META.emailUpdate;
                const serialNumber = String(index + 1);

                return (
                  <div
                    key={key}
                    className={`rounded-[18px] border p-3.5 sm:p-4 space-y-3 ${
                      darkMode
                        ? "border-[#C18A49]/15 bg-[#292522]/80"
                        : "border-[#D8CCBD]/75 bg-[#F9F6F0]/90"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="font-mono text-xs text-[#8E8271] shrink-0 font-bold">
                          #{serialNumber}
                        </span>
                        <p className="text-xs font-semibold text-[#171717] dark:text-[#F9F6F0] truncate">
                          {otp.email}
                        </p>
                      </div>
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-full border text-[10px] font-bold uppercase tracking-wider shrink-0 ${typeMeta.badge}`}
                      >
                        {typeMeta.label}
                      </span>
                    </div>

                    <div
                      className={`flex items-center justify-center py-2.5 rounded-xl border ${
                        darkMode
                          ? "bg-[#1E1B18] border-[#C18A49]/20 text-[#E9C99B]"
                          : "bg-white border-[#D8CCBD] text-[#171717]"
                      }`}
                    >
                      <span className="font-mono font-bold tracking-[0.2em] text-base">
                        {otp.otp}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-3 pt-0.5">
                      <div>
                        <span className="block text-[10px] font-bold uppercase tracking-wider text-[#8E8271]">
                          Attempts
                        </span>
                        <div className="mt-1 flex flex-col gap-1">
                          <span
                            className={`text-xs font-bold tabular-nums ${typeMeta.num}`}
                          >
                            {otp.attempts} / 3
                          </span>
                          <div
                            className={`h-1.5 w-full max-w-15 rounded-full overflow-hidden ${typeMeta.barBg}`}
                          >
                            <div
                              className={`h-full rounded-full ${typeMeta.bar}`}
                              style={{
                                width: `${(otp.attempts / 3) * 100}%`,
                              }}
                            />
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="block text-[10px] font-bold uppercase tracking-wider text-[#8E8271]">
                          Expires In
                        </span>
                        <div className="mt-1">
                          {state === "expiring" ? (
                            <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-700 dark:text-amber-400 tabular-nums">
                              <span className="size-1.5 rounded-full bg-amber-500 animate-pulse" />
                              <span>{expiryLabel}</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums">
                              <span className="size-1.5 rounded-full bg-emerald-500" />
                              <span>{expiryLabel}</span>
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <p className="text-[11px] text-[#8E8271] pt-2.5 border-t border-[#D8CCBD]/30 dark:border-white/5">
                      {new Date(otp.createdAt).toLocaleString("en-IN", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                        hour12: true,
                      })}
                    </p>
                  </div>
                );
              })}
            </div>
          </>
        )}

        {/* ── Footer ── */}
        <div
          className="mt-auto px-5 py-3.5 border-t border-[#D8CCBD]/40 flex items-center justify-between dark:border-white/5"
        >
          <p className="text-[11px] text-[#8E8271]">
            Validity:{" "}
            <strong className="text-[#171717] dark:text-[#F9F6F0]">
              5 min
            </strong>{" "}
            · Maximum attempts:{" "}
            <strong className="text-[#171717] dark:text-[#F9F6F0]">3</strong>
          </p>
          <span className="text-[11px] text-[#8E8271]">Read-only view</span>
        </div>
      </div>
    </div>
  );
}
