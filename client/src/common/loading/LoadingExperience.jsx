import { useTheme } from "../../context/ThemeContext";

/**
 * ARENOVA Centralized Loading Experience Component
 * One unified, context-aware loading interface across the application:
 * - Session authentication & token verification
 * - Module directory & user data loading
 * - Profile and event details initialization
 *
 * Props:
 * @param {"authenticating" | "loading" | "preparing"} phase - Current loading stage
 * @param {string} title - Primary human-readable headline (e.g. "Authenticating your session")
 * @param {string} description - Secondary context explanation
 * @param {string} identity - Name, username or module label (e.g. "Arsh", "User Management")
 * @param {"user" | "module"} identityType - "user" extracts initials; "module" renders designated icon
 * @param {React.ComponentType} icon - Optional custom icon component when identityType is "module"
 * @param {"fullscreen" | "inline"} variant - Display variant
 * @param {string} className - Additional container overrides
 */
export default function LoadingExperience({
  phase = "loading",
  title = "Loading...",
  description = "Please wait while we retrieve your information...",
  identity = "SportSync",
  identityType = "module",
  icon: IconComponent,
  variant = "fullscreen",
  className = "",
}) {
  const { darkMode } = useTheme();

  // Extract initial(s) for user identity or fallback
  const initials =
    identityType === "user"
      ? String(identity || "A")
          .split(/[\s_]+/)
          .filter(Boolean)
          .slice(0, 2)
          .map((part) => part[0])
          .join("")
          .toUpperCase() || "A"
      : null;

  const content = (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className="flex flex-col items-center justify-center text-center max-w-sm sm:max-w-md w-full px-6 select-none animate-in fade-in duration-200"
    >
      {/* 1. CENTRAL IDENTITY CONTAINER (Breathing Glow + Refined Rounded Badge) */}
      <div className="relative mb-6 flex items-center justify-center">
        {/* Ambient Warm Breathing Halo */}
        <div
          className={`absolute -inset-3 rounded-3xl blur-xl opacity-60 animate-pulse transition-colors duration-300 ${
            darkMode ? "bg-[#C18A49]/25" : "bg-[#E9C99B]/50"
          }`}
        />

        {/* Outer Ring with subtle rotation / pulse */}
        <div
          className={`relative size-20 sm:size-22 rounded-2xl border flex items-center justify-center shadow-lg transition-colors duration-300 ${
            darkMode
              ? "bg-[#202020] border-[#C18A49]/30 shadow-black/60 text-[#E9C99B]"
              : "bg-white border-[#D8CCBD] shadow-[#292522]/5 text-[#825329]"
          }`}
        >
          {identityType === "user" ? (
            <span className="font-['Outfit'] font-black text-2xl sm:text-3xl tracking-tight">
              {initials}
            </span>
          ) : IconComponent ? (
            <IconComponent className="size-8 sm:size-9 text-[#C18A49] dark:text-[#E9C99B] animate-pulse" />
          ) : (
            <div className="size-7 sm:size-8 rounded-lg bg-linear-to-br from-[#C18A49] to-[#825329] flex items-center justify-center text-white font-['Outfit'] font-black text-sm">
              A
            </div>
          )}

          {/* Small Orbiting Status Dot */}
          <span className="absolute -top-1 -right-1 size-3.5 rounded-full bg-[#C18A49] border-2 border-white dark:border-[#202020] animate-ping" />
          <span className="absolute -top-1 -right-1 size-3.5 rounded-full bg-[#C18A49] border-2 border-white dark:border-[#202020]" />
        </div>
      </div>

      {/* 2. TYPOGRAPHY HIERARCHY */}
      <div className="space-y-2 mb-6">
        <h2 className="font-['Outfit'] font-bold text-lg sm:text-xl tracking-tight text-[#171717] dark:text-[#F9F6F0]">
          {title}
        </h2>
        <p className="text-xs sm:text-sm text-[#8E8271] dark:text-[#8E8271] leading-relaxed max-w-xs sm:max-w-sm mx-auto">
          {description}
        </p>
      </div>

      {/* 3. INDETERMINATE WARM PROGRESS INDICATOR */}
      <div className="w-48 sm:w-56 h-1.5 rounded-full overflow-hidden bg-[#ECE4D8]/80 dark:bg-white/10 relative">
        <div
          className="absolute inset-y-0 w-1/3 rounded-full bg-linear-to-r from-[#C18A49] via-[#E9C99B] to-[#C18A49] animate-shimmer"
          style={{
            animation: "indeterminateProgress 1.6s ease-in-out infinite",
          }}
        />
      </div>

      {/* 4. OPTIONAL PHASE CHIP */}
      {phase && (
        <span className="mt-4 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wider uppercase bg-[#ECE4D8]/60 text-[#825329] dark:bg-[#C18A49]/10 dark:text-[#E9C99B] border border-[#D8CCBD]/60 dark:border-[#C18A49]/20">
          <span className="size-1.5 rounded-full bg-[#C18A49] animate-pulse" />
          <span>{phase}</span>
        </span>
      )}
    </div>
  );

  if (variant === "inline") {
    return (
      <div
        className={`w-full py-16 flex items-center justify-center ${className}`}
      >
        {content}
      </div>
    );
  }

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center ${
        darkMode ? "bg-[#171717] text-[#F9F6F0]" : "bg-[#F9F6F0] text-[#171717]"
      } ${className}`}
    >
      {content}
    </div>
  );
}

export { LoadingExperience };
