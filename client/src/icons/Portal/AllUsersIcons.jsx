export const RefreshIcon = ({ className = "w-4 h-4" }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.9"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={`${className} shrink-0`}
    aria-hidden="true"
  >
    <path d="M20 11a8 8 0 0 0-14.7-4.2L3 9" />
    <path d="M3 4v5h5" />
    <path d="M4 13a8 8 0 0 0 14.7 4.2L21 15" />
    <path d="M21 20v-5h-5" />
  </svg>
);

export const AllUsersIcon = ({ className = "w-4 h-4" }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.7"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={`${className} shrink-0 text-[#C18A49]`}
    aria-hidden="true"
  >
    <circle cx="9" cy="7" r="3.2" />
    <path d="M2.8 19v-1.2a6.2 6.2 0 0 1 12.4 0V19H2.8Z" />
    <path d="M15.5 5.8a2.8 2.8 0 0 1 0 5.4" />
    <path d="M17 13.2a5.2 5.2 0 0 1 4.2 5.1V19h-3" />
  </svg>
);

export const ActiveUsersIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.7"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="w-4 h-4 text-emerald-600 dark:text-emerald-400"
    aria-hidden="true"
  >
    <circle cx="9" cy="7" r="3.2" />
    <path d="M2.8 19v-1.2a6.2 6.2 0 0 1 12.4 0V19H2.8Z" />
    <circle cx="18" cy="17" r="4" fill="currentColor" stroke="none" />
    <path d="m16.2 17 1.2 1.2 2.4-2.5" stroke="white" strokeWidth="1.5" />
  </svg>
);

export const PendingUsersIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.7"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="w-4 h-4 text-amber-600 dark:text-amber-400"
    aria-hidden="true"
  >
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v5l3 2" />
    <path d="M12 3v1" />
  </svg>
);

export const ProvisionalUsersIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.7"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="w-4 h-4 text-[#C18A49]"
    aria-hidden="true"
  >
    <circle cx="9" cy="7" r="3.2" />
    <path d="M2.8 19v-1.2a6.2 6.2 0 0 1 12.4 0V19H2.8Z" />
    <circle cx="18" cy="17" r="4" fill="currentColor" stroke="none" />
    <path d="M18 14.8v2.4l1.4.9" stroke="white" strokeWidth="1.4" />
  </svg>
);

export const ChevronDownIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="w-4 h-4"
    aria-hidden="true"
  >
    <path d="m7 10 5 5 5-5" />
  </svg>
);

export const SearchIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    width="18"
    height="18"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="w-4 h-4 shrink-0"
    aria-hidden="true"
  >
    <circle cx="10.8" cy="10.8" r="7.2" />
    <path d="m16.2 16.2 4.2 4.2" />
  </svg>
);

export const CloseIcon = ({ color = "currentColor" }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke={color}
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="w-3.5 h-3.5 shrink-0"
    aria-hidden="true"
  >
    <path d="m6 6 12 12M18 6 6 18" />
  </svg>
);
