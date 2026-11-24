export function CalendarIcon({ className, ...props }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <rect width="18" height="18" x="3" y="4" rx="3" />
      <path d="M16 2v4" />
      <path d="M8 2v4" />
      <path d="M3 10h18" />
      <path d="M8 14h.01" />
      <path d="M12 14h.01" />
      <path d="M16 14h.01" />
      <path d="M8 18h.01" />
      <path d="M12 18h.01" />
    </svg>
  );
}

export function ParticipationIcon({ className, ...props }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <circle cx="9" cy="7" r="3" fill="currentColor" fillOpacity={0.12} />
      <path d="M3 19v-2a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v2" />
      <path d="m15 11 2 2 4-4" />
    </svg>
  );
}

export function TeamIcon({ className, ...props }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <circle cx="9" cy="8" r="3" fill="currentColor" fillOpacity={0.12} />
      <path d="M3 19v-2a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v2" />
      <circle cx="17" cy="9" r="2.5" />
      <path d="M17 14c2.2 0 4 1.3 4 3v2" />
    </svg>
  );
}

export function LiveScoreIcon({ className, ...props }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <rect
        x="2"
        y="4"
        width="20"
        height="15"
        rx="3"
        fill="currentColor"
        fillOpacity={0.08}
      />
      <path d="M12 4v15" />
      <path d="M7 9v4" />
      <path d="M17 8h-2v3h2v3h-2" />
      <circle cx="7" cy="8" r="0.5" fill="currentColor" />
      <circle cx="7" cy="14" r="0.5" fill="currentColor" />
      <path d="M8 21h8" />
    </svg>
  );
}

export function CertificateIcon({ className, ...props }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <rect
        x="3"
        y="3"
        width="18"
        height="14"
        rx="2"
        fill="currentColor"
        fillOpacity={0.08}
      />
      <path d="M7 7h10" />
      <path d="M7 10h6" />
      <circle cx="16" cy="17" r="3" fill="currentColor" fillOpacity={0.15} />
      <path d="m14 19-1 3 3-1 3 1-1-3" />
    </svg>
  );
}

export function ArchiveIcon({ className, ...props }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <rect
        width="20"
        height="5"
        x="2"
        y="3"
        rx="1"
        fill="currentColor"
        fillOpacity={0.12}
      />
      <path d="M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8" />
      <path d="M10 12h4" />
    </svg>
  );
}
