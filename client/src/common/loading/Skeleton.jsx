import { useTheme } from "../../context/ThemeContext";

/**
 * Base Shimmer Primitive (Internal)
 * Consumes centralized CSS variables (--skeleton-base, --skeleton-highlight, etc.)
 * Provides hardware-accelerated CSS shimmer animation respecting prefers-reduced-motion.
 */
function ShimmerBase({
  className = "",
  style = {},
  "aria-hidden": ariaHidden = true,
  ...props
}) {
  const { darkMode } = useTheme();

  return (
    <div
      aria-hidden={ariaHidden}
      className={`relative overflow-hidden pointer-events-none select-none ${
        darkMode
          ? "bg-[#202020] border border-white/5"
          : "bg-[#ECE4D8]/80 border border-[#D8CCBD]/60"
      } ${className}`}
      style={style}
      {...props}
    >
      <div
        className={`absolute inset-0 animate-shimmer pointer-events-none ${
          darkMode
            ? "bg-linear-to-r from-transparent via-[#E9C99B]/10 to-transparent"
            : "bg-linear-to-r from-transparent via-white/70 to-transparent"
        }`}
      />
    </div>
  );
}

/**
 * ============================================================================
 * 1. ProfileSkeleton
 * ============================================================================
 * Used exclusively for profile-related pages and profile data loading.
 * Accurately replicates:
 * - Profile Hero (Avatar dropzone/frame, name, username, contact badges, URN/CRN, progress dial)
 * - Personal Information Section (Section header + 6 modular fields)
 * - Academic Information Section (Section header + 5 modular fields)
 */
export function ProfileSkeleton({ className = "" }) {
  const { darkMode } = useTheme();

  return (
    <div
      role="region"
      aria-busy="true"
      aria-label="Loading profile details"
      className={`w-full sm:pb-4 space-y-6 animate-in fade-in duration-200 ${className}`}
    >
      <span className="sr-only">Loading your sports profile records...</span>

      {/* Hero Banner Skeleton */}
      <div
        className={`rounded-3xl p-5 sm:p-7 md:p-8 border relative overflow-hidden ${
          darkMode
            ? "bg-linear-to-r from-[#2A231C] via-[#221D18] to-[#1A1714] border-[#C18A49]/20"
            : "bg-linear-to-r from-[#F7F2EA] via-[#EFE6D8] to-[#E9DEC9] border-[#D8CCBD]"
        }`}
      >
        <div className="flex flex-col lg:flex-row items-center justify-between gap-6">
          {/* Left: Avatar + Identity */}
          <div className="flex flex-col sm:flex-row items-center gap-5 sm:gap-7 flex-1 min-w-0 w-full">
            <div className="flex flex-col items-center justify-center shrink-0 self-center">
              <div className="relative w-28 h-28 sm:w-[120px] sm:h-[120px] lg:w-32 lg:h-32 shrink-0">
                <ShimmerBase className="w-full h-full rounded-2xl" />
              </div>
              <div className="flex flex-col items-center mt-2.5 min-h-11 justify-start">
                <ShimmerBase className="w-24 h-5 rounded-full" />
              </div>
            </div>

            <div className="flex flex-col justify-center gap-2.5 text-center sm:text-left flex-1 min-w-0 self-center w-full">
              <div className="flex items-center justify-center sm:justify-start gap-2">
                <ShimmerBase className="w-28 h-5 rounded-full" />
              </div>

              <div className="flex flex-col items-center sm:items-start gap-1">
                <div className="flex items-center justify-center sm:justify-start gap-3 w-full">
                  <ShimmerBase className="w-48 sm:w-60 h-8 rounded-xl" />
                  <ShimmerBase className="hidden sm:block w-24 h-7 rounded-lg" />
                </div>
                <ShimmerBase className="w-28 h-4 rounded-md mt-0.5" />
              </div>

              <div className="flex flex-col items-center sm:items-start gap-1.5 text-xs w-full">
                <div className="flex items-center gap-2 w-full max-w-xs justify-center sm:justify-start">
                  <ShimmerBase className="w-3.5 h-3.5 rounded-full shrink-0" />
                  <ShimmerBase className="w-48 h-4 rounded-md" />
                </div>
                <div className="flex items-center gap-2 w-full max-w-xs justify-center sm:justify-start">
                  <ShimmerBase className="w-3.5 h-3.5 rounded-full shrink-0" />
                  <ShimmerBase className="w-32 h-4 rounded-md" />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-1">
                <ShimmerBase className="w-24 h-6 rounded-lg" />
                <ShimmerBase className="w-24 h-6 rounded-lg" />
              </div>
            </div>
          </div>

          {/* Right: Progress Meter Card */}
          <div className="w-full lg:w-auto flex justify-center lg:justify-end shrink-0 self-center">
            <div
              className={`p-5 rounded-2xl border w-full max-w-sm sm:w-88 flex flex-col gap-3.5 ${
                darkMode
                  ? "bg-[#292522] border-[#C18A49]/20"
                  : "bg-white/90 border-[#D8CCBD]"
              }`}
            >
              <div className="flex items-center gap-4">
                <ShimmerBase className="w-13 h-13 rounded-full shrink-0" />
                <div className="flex-1 min-w-0 space-y-1.5">
                  <div className="flex items-center justify-between gap-1.5">
                    <ShimmerBase className="w-24 h-3.5 rounded-md" />
                    <ShimmerBase className="w-16 h-3.5 rounded-full" />
                  </div>
                  <ShimmerBase className="w-36 h-4 rounded-md" />
                  <ShimmerBase className="w-32 h-3 rounded-md" />
                </div>
              </div>
              <ShimmerBase className="w-full h-1.5 rounded-full" />
            </div>
          </div>
        </div>
      </div>

      {/* Section 1: Personal Information */}
      <div
        className={`rounded-2xl p-5 sm:p-6 border ${
          darkMode
            ? "bg-[#202020] border-[#C18A49]/15"
            : "bg-white border-[#ECE4D8]"
        }`}
      >
        <div className="flex items-center justify-between pb-4 border-b border-black/5 dark:border-white/5 mb-5">
          <div className="flex items-center gap-3">
            <ShimmerBase className="w-9 h-9 rounded-xl shrink-0" />
            <div className="space-y-1">
              <ShimmerBase className="w-48 h-5 rounded-md" />
              <ShimmerBase className="w-64 h-3.5 rounded-md" />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="flex items-center gap-3.5 py-3.5 border-b border-black/5 dark:border-white/5 last:border-b-0"
            >
              <ShimmerBase className="w-8.5 h-8.5 rounded-xl shrink-0" />
              <div className="flex flex-col gap-1.5 flex-1 min-w-0">
                <ShimmerBase className="w-20 h-2.5 rounded-md" />
                <ShimmerBase className="w-36 h-4 rounded-md" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Section 2: Academic Information */}
      <div
        className={`rounded-2xl p-5 sm:p-6 border ${
          darkMode
            ? "bg-[#202020] border-[#C18A49]/15"
            : "bg-white border-[#ECE4D8]"
        }`}
      >
        <div className="flex items-center justify-between pb-4 border-b border-black/5 dark:border-white/5 mb-5">
          <div className="flex items-center gap-3">
            <ShimmerBase className="w-9 h-9 rounded-xl shrink-0" />
            <div className="space-y-1">
              <ShimmerBase className="w-48 h-5 rounded-md" />
              <ShimmerBase className="w-64 h-3.5 rounded-md" />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {Array.from({ length: 5 }).map((_, i) => (
            <div
              key={i}
              className="flex items-center gap-3.5 py-3.5 border-b border-black/5 dark:border-white/5 last:border-b-0"
            >
              <ShimmerBase className="w-8.5 h-8.5 rounded-xl shrink-0" />
              <div className="flex flex-col gap-1.5 flex-1 min-w-0">
                <ShimmerBase className="w-24 h-2.5 rounded-md" />
                <ShimmerBase className="w-40 h-4 rounded-md" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/**
 * ============================================================================
 * 2. OtherSkeleton
 * ============================================================================
 * Universal content loading skeleton for all non-profile pages.
 * Supports configurable layouts:
 * - "dashboard" (Metrics cards + active events grid) [Default]
 * - "cards" (Responsive card grid)
 * - "table" (Tabular header + row rows)
 * - "list" (Horizontal rows with icons and metadata)
 * - "details" (Article / event banner + split details panel)
 * - "auth" (Centered brand verification checkpoint)
 */
export function OtherSkeleton({
  layout = "dashboard",
  count = 4,
  title,
  subtitle,
  className = "",
}) {
  const { darkMode } = useTheme();

  return (
    <div
      role="region"
      aria-busy="true"
      aria-label="Loading content"
      className={`w-full space-y-6 animate-in fade-in duration-200 ${className}`}
    >
      <span className="sr-only">Loading portal content...</span>

      {/* Optional Custom Header */}
      {(title || subtitle) && (
        <div className="space-y-1.5 mb-2">
          {title ? (
            <h2 className="text-xl sm:text-2xl font-bold font-['Outfit']">{title}</h2>
          ) : (
            <ShimmerBase className="w-48 h-7 rounded-xl" />
          )}
          {subtitle ? (
            <p className="text-xs text-[#8E8271]">{subtitle}</p>
          ) : (
            <ShimmerBase className="w-64 h-3.5 rounded-md" />
          )}
        </div>
      )}

      {/* LAYOUT: AUTHENTICATION CHECKPOINT */}
      {layout === "auth" && (
        <div className="min-h-[60vh] flex flex-col items-center justify-center text-center p-6 sm:p-8">
          <div
            className={`w-full max-w-md p-6 sm:p-8 rounded-3xl border flex flex-col items-center text-center gap-4 ${
              darkMode
                ? "bg-[#202020] border-[#C18A49]/20"
                : "bg-white border-[#ECE4D8] shadow-sm"
            }`}
          >
            <ShimmerBase className="w-16 h-16 rounded-2xl mb-1" />
            <ShimmerBase className="w-48 h-6 rounded-xl" />
            <ShimmerBase className="w-64 h-3.5 rounded-md" />
            <div className="w-full space-y-2.5 pt-2">
              <ShimmerBase className="w-full h-11 rounded-xl" />
              <ShimmerBase className="w-full h-11 rounded-xl" />
            </div>
          </div>
        </div>
      )}

      {/* LAYOUT: DASHBOARD (Default) */}
      {layout === "dashboard" && (
        <div className="space-y-6">
          {/* Metrics Top Row */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className={`p-4 sm:p-5 rounded-2xl border flex flex-col gap-2.5 ${
                  darkMode
                    ? "bg-[#202020] border-white/5"
                    : "bg-white border-[#ECE4D8]"
                }`}
              >
                <div className="flex items-center justify-between">
                  <ShimmerBase className="w-16 h-3 rounded-md" />
                  <ShimmerBase className="w-7 h-7 rounded-lg" />
                </div>
                <ShimmerBase className="w-24 h-7 rounded-xl" />
                <ShimmerBase className="w-32 h-2.5 rounded-md" />
              </div>
            ))}
          </div>

          {/* Main Dashboard Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div
              className={`lg:col-span-2 p-5 sm:p-6 rounded-2xl border space-y-4 ${
                darkMode
                  ? "bg-[#202020] border-white/5"
                  : "bg-white border-[#ECE4D8]"
              }`}
            >
              <div className="flex items-center justify-between pb-3 border-b border-black/5 dark:border-white/5">
                <ShimmerBase className="w-36 h-5 rounded-md" />
                <ShimmerBase className="w-20 h-4 rounded-md" />
              </div>
              <div className="space-y-3">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div
                    key={i}
                    className="flex items-center gap-4 p-3 rounded-xl border border-black/5 dark:border-white/5"
                  >
                    <ShimmerBase className="w-12 h-12 rounded-xl shrink-0" />
                    <div className="flex-1 min-w-0 space-y-1.5">
                      <ShimmerBase className="w-3/4 h-4 rounded-md" />
                      <ShimmerBase className="w-1/2 h-3 rounded-md" />
                    </div>
                    <ShimmerBase className="w-16 h-7 rounded-lg shrink-0" />
                  </div>
                ))}
              </div>
            </div>

            <div
              className={`p-5 sm:p-6 rounded-2xl border space-y-4 ${
                darkMode
                  ? "bg-[#202020] border-white/5"
                  : "bg-white border-[#ECE4D8]"
              }`}
            >
              <ShimmerBase className="w-32 h-5 rounded-md" />
              <div className="space-y-3">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <ShimmerBase className="w-8 h-8 rounded-full shrink-0" />
                    <div className="flex-1 space-y-1">
                      <ShimmerBase className="w-full h-3 rounded-md" />
                      <ShimmerBase className="w-20 h-2.5 rounded-md" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* LAYOUT: CARDS GRID */}
      {layout === "cards" && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {Array.from({ length: count }).map((_, i) => (
            <div
              key={i}
              className={`p-5 rounded-2xl border flex flex-col gap-3.5 ${
                darkMode
                  ? "bg-[#202020] border-white/5"
                  : "bg-white border-[#ECE4D8]"
              }`}
            >
              <ShimmerBase className="w-full h-36 rounded-xl" />
              <div className="space-y-1.5 flex-1">
                <div className="flex items-center justify-between">
                  <ShimmerBase className="w-20 h-4 rounded-full" />
                  <ShimmerBase className="w-14 h-3 rounded-md" />
                </div>
                <ShimmerBase className="w-4/5 h-5 rounded-md mt-1" />
                <ShimmerBase className="w-full h-3 rounded-md" />
              </div>
              <div className="pt-2 border-t border-black/5 dark:border-white/5 flex items-center justify-between">
                <ShimmerBase className="w-24 h-3 rounded-md" />
                <ShimmerBase className="w-20 h-7 rounded-lg" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* LAYOUT: TABLE */}
      {layout === "table" && (
        <div
          className={`rounded-2xl border overflow-hidden ${
            darkMode
              ? "bg-[#202020] border-white/5"
              : "bg-white border-[#ECE4D8]"
          }`}
        >
          {/* Table Header */}
          <div className="p-4 sm:p-5 border-b border-black/5 dark:border-white/5 flex items-center justify-between">
            <ShimmerBase className="w-36 h-5 rounded-md" />
            <ShimmerBase className="w-24 h-8 rounded-lg" />
          </div>
          {/* Table Columns */}
          <div className="px-5 py-3 border-b border-black/5 dark:border-white/5 flex items-center justify-between bg-black/2 dark:bg-white/2">
            <ShimmerBase className="w-24 h-3 rounded-md" />
            <ShimmerBase className="w-32 h-3 rounded-md" />
            <ShimmerBase className="w-20 h-3 rounded-md" />
            <ShimmerBase className="w-16 h-3 rounded-md" />
          </div>
          {/* Table Rows */}
          <div className="divide-y divide-black/5 dark:divide-white/5">
            {Array.from({ length: count }).map((_, i) => (
              <div key={i} className="px-5 py-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <ShimmerBase className="w-8 h-8 rounded-full shrink-0" />
                  <div className="space-y-1">
                    <ShimmerBase className="w-28 h-3.5 rounded-md" />
                    <ShimmerBase className="w-16 h-2.5 rounded-md" />
                  </div>
                </div>
                <ShimmerBase className="w-32 h-3.5 rounded-md hidden sm:block" />
                <ShimmerBase className="w-20 h-5 rounded-full" />
                <ShimmerBase className="w-12 h-6 rounded-lg" />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* LAYOUT: LIST */}
      {layout === "list" && (
        <div
          className={`rounded-2xl border divide-y divide-black/5 dark:divide-white/5 ${
            darkMode
              ? "bg-[#202020] border-white/5"
              : "bg-white border-[#ECE4D8]"
          }`}
        >
          {Array.from({ length: count }).map((_, i) => (
            <div key={i} className="p-4 sm:p-5 flex items-center gap-4">
              <ShimmerBase className="w-10 h-10 rounded-xl shrink-0" />
              <div className="flex-1 min-w-0 space-y-1.5">
                <ShimmerBase className="w-1/2 h-4 rounded-md" />
                <ShimmerBase className="w-1/3 h-3 rounded-md" />
              </div>
              <ShimmerBase className="w-20 h-8 rounded-xl shrink-0" />
            </div>
          ))}
        </div>
      )}

      {/* LAYOUT: DETAILS */}
      {layout === "details" && (
        <div className="space-y-6">
          <ShimmerBase className="w-full h-56 sm:h-72 rounded-3xl" />
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div
              className={`lg:col-span-2 p-6 rounded-2xl border space-y-4 ${
                darkMode
                  ? "bg-[#202020] border-white/5"
                  : "bg-white border-[#ECE4D8]"
              }`}
            >
              <ShimmerBase className="w-2/3 h-7 rounded-xl" />
              <ShimmerBase className="w-full h-4 rounded-md" />
              <ShimmerBase className="w-full h-4 rounded-md" />
              <ShimmerBase className="w-4/5 h-4 rounded-md" />
            </div>
            <div
              className={`p-6 rounded-2xl border space-y-4 ${
                darkMode
                  ? "bg-[#202020] border-white/5"
                  : "bg-white border-[#ECE4D8]"
              }`}
            >
              <ShimmerBase className="w-1/2 h-5 rounded-md" />
              <ShimmerBase className="w-full h-10 rounded-xl" />
              <ShimmerBase className="w-full h-10 rounded-xl" />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Default export providing both components
export default {
  ProfileSkeleton,
  OtherSkeleton,
};
