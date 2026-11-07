import {
  ShieldCheck,
  GraduationCap,
  Shield,
  UserRound,
  MoreHorizontal,
  ArrowUpRight,
  MailCheck,
  Clock3,
  CalendarDays,
  AlertTriangle,
} from "lucide-react";

/**
 * ARENOVA Role Configuration
 * Refined tonal accents that complement the institutional gold/champagne theme:
 * - Manager: Refined Crimson / Garnet
 * - Teacher: Refined Forest Emerald
 * - Admin: Warm Amber / Bronze
 * - Student: Refined Slate Blue
 * - Unknown: Warm Stone Neutral
 */
const ROLE_CONFIG = {
  manager: {
    label: "Manager",
    icon: ShieldCheck,
    avatarBg: "from-[#991B1B] via-[#B91C1C] to-[#DC2626]",
    badge:
      "bg-red-500/10 text-red-700 border-red-500/20 dark:bg-red-500/15 dark:text-red-300 dark:border-red-500/30",
    hoverBorder: "hover:border-red-500/40 dark:hover:border-red-500/30",
    actionHover:
      "group-hover/btn:text-red-600 dark:group-hover/btn:text-red-400",
  },
  teacher: {
    label: "Teacher",
    icon: GraduationCap,
    avatarBg: "from-[#065F46] via-[#047857] to-[#059669]",
    badge:
      "bg-emerald-500/10 text-emerald-700 border-emerald-500/20 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30",
    hoverBorder: "hover:border-emerald-500/40 dark:hover:border-emerald-500/30",
    actionHover:
      "group-hover/btn:text-emerald-600 dark:group-hover/btn:text-emerald-400",
  },
  admin: {
    label: "Admin",
    icon: Shield,
    avatarBg: "from-[#92400E] via-[#B45309] to-[#D97706]",
    badge:
      "bg-amber-500/10 text-amber-700 border-amber-500/20 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30",
    hoverBorder: "hover:border-amber-500/40 dark:hover:border-amber-500/30",
    actionHover:
      "group-hover/btn:text-amber-600 dark:group-hover/btn:text-amber-400",
  },
  student: {
    label: "Student",
    icon: UserRound,
    avatarBg: "from-[#1E40AF] via-[#1D4ED8] to-[#2563EB]",
    badge:
      "bg-blue-500/10 text-blue-700 border-blue-500/20 dark:bg-blue-500/15 dark:text-blue-300 dark:border-blue-500/30",
    hoverBorder: "hover:border-blue-500/40 dark:hover:border-blue-500/30",
    actionHover:
      "group-hover/btn:text-blue-600 dark:group-hover/btn:text-blue-400",
  },
  unknown: {
    label: "Member",
    icon: UserRound,
    avatarBg: "from-[#57534E] via-[#44403C] to-[#292524]",
    badge:
      "bg-stone-500/10 text-stone-700 border-stone-500/20 dark:bg-stone-500/15 dark:text-stone-300 dark:border-stone-500/30",
    hoverBorder: "hover:border-stone-400/40 dark:hover:border-stone-500/30",
    actionHover:
      "group-hover/btn:text-stone-600 dark:group-hover/btn:text-stone-400",
  },
};

const STATUS_CONFIG = {
  active: {
    label: "Active",
    dot: "bg-emerald-500",
    text: "text-emerald-700 dark:text-emerald-400",
  },
  pending: {
    label: "Pending",
    dot: "bg-amber-500",
    text: "text-amber-700 dark:text-amber-400",
  },
  inactive: {
    label: "Inactive",
    dot: "bg-stone-400",
    text: "text-stone-500 dark:text-stone-400",
  },
  suspended: {
    label: "Suspended",
    dot: "bg-rose-500",
    text: "text-rose-700 dark:text-rose-400",
  },
};

/**
 * Format timestamps with date and time parts
 */
const formatDateTime = (date) => {
  if (!date) return null;
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return null;

  const datePart = new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(parsed);

  const timePart = new Intl.DateTimeFormat("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(parsed);

  return {
    datePart,
    timePart,
    full: `${datePart} · ${timePart}`,
    isExpired: parsed.getTime() < Date.now(),
  };
};

export default function UserCard({ user, onView, onMore }) {
  const roleKey = String(user?.role || "").toLowerCase();
  const role = ROLE_CONFIG[roleKey] || ROLE_CONFIG.unknown;
  const statusKey = String(user?.status || "inactive").toLowerCase();
  const status = STATUS_CONFIG[statusKey] || STATUS_CONFIG.inactive;

  const isProvisional = user?.is_provisional === true;
  const isVerified = user?.is_email_verified === true;

  // Lifecycle dates
  const createdInfo = formatDateTime(user?.created_at || user?.createdAt);
  const expiryInfo = formatDateTime(user?.provisional_expires_at);
  const creatorName = user?.created_by?.username;

  const initials =
    user?.username
      ?.split(/[\s_]+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0])
      .join("")
      .toUpperCase() || "U";

  return (
    <article
      className={`group relative flex flex-col justify-between h-full rounded-[22px] border border-[#D8CCBD]/75 bg-white p-5 shadow-[0_4px_18px_rgba(41,37,34,0.03)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_10px_24px_rgba(41,37,34,0.06)] dark:border-[#C18A49]/20 dark:bg-[#202020] dark:shadow-none dark:hover:border-[#C18A49]/40 ${role.hoverBorder}`}
    >
      {/* Upper Content Wrapper */}
      <div className="flex-1 flex flex-col">
        {/* 1. IDENTITY HEADER (Focal Point) */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3.5">
            {/* Avatar 58px */}
            <div
              className={`flex size-[58px] shrink-0 items-center justify-center rounded-2xl bg-linear-to-br font-['Outfit'] font-black text-xl text-white shadow-sm transition-transform duration-200 group-hover:scale-102 ${role.avatarBg}`}
            >
              {initials}
            </div>

            {/* Username & Metadata */}
            <div className="min-w-0">
              <h3
                className="truncate font-['Outfit'] font-bold text-base text-[#171717] tracking-tight dark:text-[#F9F6F0]"
                title={user?.username}
              >
                {user?.username[0].toUpperCase() + user?.username.slice(1)}
              </h3>
              <p
                className="truncate text-xs font-medium text-[#8E8271] mt-0.5"
                title={user?.email}
              >
                {user?.email}
              </p>
              <div className="mt-1.5 flex items-center gap-1.5">
                <span
                  className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${role.badge}`}
                >
                  <span>{role.label}</span>
                </span>
              </div>
            </div>
          </div>

          {/* More options button */}
          <button
            type="button"
            onClick={() => onMore?.(user)}
            aria-label="More options"
            className="flex size-8 shrink-0 items-center justify-center rounded-xl text-[#8E8271] transition-colors duration-150 hover:bg-[#ECE4D8]/60 hover:text-[#171717] dark:hover:bg-white/5 dark:hover:text-[#F9F6F0]"
          >
            <MoreHorizontal size={18} />
          </button>
        </div>

        {/* 2. UNIFIED THREE-ROW ACCOUNT INFORMATION PANEL */}
        <div className="mt-5 rounded-2xl bg-[#F9F6F0]/90 p-3.5 dark:bg-[#292522]/80 flex flex-col justify-between flex-1 space-y-3 min-h-[178px]">
          {/* ROW 1: Account Role & Status */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <span className="block text-[10px] font-bold uppercase tracking-wider text-[#8E8271]">
                Account Role
              </span>
              <span className="mt-0.5 block truncate text-xs font-semibold text-[#171717] dark:text-[#F9F6F0]">
                {role.label}
              </span>
            </div>

            <div>
              <span className="block text-[10px] font-bold uppercase tracking-wider text-[#8E8271]">
                Status
              </span>
              <div className="mt-0.5 flex items-center gap-1.5">
                <span className={`size-1.5 rounded-full ${status.dot}`} />
                <span className={`text-xs font-semibold ${status.text}`}>
                  {status.label}
                </span>
              </div>
            </div>
          </div>

          <div className="h-px w-full bg-[#D8CCBD]/40 dark:bg-white/5" />

          {/* ROW 2: Verification & Account Type */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <span className="block text-[10px] font-bold uppercase tracking-wider text-[#8E8271]">
                Verification
              </span>
              <div className="mt-0.5 flex items-center gap-1.5">
                {isVerified ? (
                  <>
                    <MailCheck
                      size={13}
                      className="text-emerald-600 dark:text-emerald-400 shrink-0"
                    />
                    <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                      Verified
                    </span>
                  </>
                ) : (
                  <>
                    <Clock3
                      size={13}
                      className="text-amber-600 dark:text-amber-400 shrink-0"
                    />
                    <span className="text-xs font-semibold text-amber-700 dark:text-amber-400">
                      Unverified
                    </span>
                  </>
                )}
              </div>
            </div>

            <div>
              <span className="block text-[10px] font-bold uppercase tracking-wider text-[#8E8271]">
                Account Type
              </span>
              <div className="mt-0.5 flex items-center gap-1">
                {isProvisional ? (
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-[#825329] dark:text-[#E9C99B]">
                    Provisional
                  </span>
                ) : (
                  <span className="text-xs font-semibold text-[#171717] dark:text-[#F9F6F0]">
                    Regular
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="h-px w-full bg-[#D8CCBD]/40 dark:bg-white/5" />

          {/* ROW 3: Account Lifecycle Metadata (Unified across Regular & Provisional) */}
          {isProvisional ? (
            /* Provisional Account: Created At (with Creator) on Left, Expires On on Right */
            <div className="grid grid-cols-2 gap-3">
              <div className="min-w-0">
                <span className="block text-[10px] font-bold uppercase tracking-wider text-[#8E8271] truncate">
                  Created At {creatorName ? `· by ${creatorName}` : ""}
                </span>
                <span className="mt-0.5 flex items-center gap-1 text-[11px] font-medium text-[#825329] dark:text-[#E9C99B] tabular-nums truncate">
                  <CalendarDays size={12} className="shrink-0 text-[#C18A49]" />
                  <span className="truncate">
                    {createdInfo ? createdInfo.full : "Date unavailable"}
                  </span>
                </span>
              </div>

              <div className="min-w-0">
                <span className="block text-[10px] font-bold uppercase tracking-wider text-[#8E8271] truncate">
                  Expires On
                </span>
                <span
                  className={`mt-0.5 flex items-center gap-1 text-[11px] font-medium tabular-nums truncate ${
                    expiryInfo?.isExpired
                      ? "text-rose-600 dark:text-rose-400 font-semibold"
                      : "text-[#825329] dark:text-[#E9C99B]"
                  }`}
                >
                  {expiryInfo?.isExpired ? (
                    <AlertTriangle
                      size={12}
                      className="shrink-0 text-rose-500"
                    />
                  ) : (
                    <Clock3 size={12} className="shrink-0 text-[#C18A49]" />
                  )}
                  <span className="truncate">
                    {expiryInfo ? expiryInfo.full : "Not specified"}
                    {expiryInfo?.isExpired && " (Expired)"}
                  </span>
                </span>
              </div>
            </div>
          ) : (
            /* Regular Account: Created At spanning the row, optionally with Creator */
            <div className="min-w-0">
              <span className="block text-[10px] font-bold uppercase tracking-wider text-[#8E8271]">
                Created At
              </span>
              <span className="mt-0.5 flex items-center gap-1.5 text-[11px] font-medium text-[#171717] dark:text-[#F9F6F0] tabular-nums truncate">
                <CalendarDays size={12} className="shrink-0 text-[#C18A49]" />
                <span className="truncate">
                  {createdInfo ? createdInfo.full : "Date unavailable"}
                  {creatorName ? ` · by ${creatorName}` : ""}
                </span>
              </span>
            </div>
          )}
        </div>
      </div>

      {/* 3. FOOTER ACTIONS */}
      <div className="mt-5 flex items-center justify-between border-t border-[#D8CCBD]/40 pt-3.5 dark:border-white/5">
        <span className="text-[11px] font-medium text-[#8E8271]">
          Account overview
        </span>

        <button
          type="button"
          onClick={() => onView?.(user)}
          className={`group/btn inline-flex items-center gap-1 text-xs font-bold text-[#825329] hover:text-[#C18A49] transition-colors duration-150 cursor-pointer dark:text-[#E9C99B] dark:hover:text-[#F9F6F0] focus-visible:outline-none ${role.actionHover}`}
        >
          <span>View details</span>
          <ArrowUpRight
            size={14}
            className="transition-transform duration-150 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5"
          />
        </button>
      </div>
    </article>
  );
}
