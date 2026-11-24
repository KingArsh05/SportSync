export function TrophyIcon({ className, ...props }) {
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
      <path
        d="M8 3h8v6a4 4 0 0 1-8 0V3Z"
        fill="currentColor"
        fillOpacity={0.12}
      />
      <path d="M8 5H4v2a4 4 0 0 0 4 4" />
      <path d="M16 5h4v2a4 4 0 0 1-4 4" />
      <path d="M12 13v6" />
      <path d="M8 21h8" />
      <path d="M9 19h6" />
    </svg>
  );
}

export function MedalIcon({ className, ...props }) {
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
      <circle cx="12" cy="15" r="5" fill="currentColor" fillOpacity={0.12} />
      <path d="M8.21 13.89 4 4h5l3 6 3-6h5l-4.21 9.89" />
      <path d="M12 13v4" />
      <path d="M10 15h4" />
    </svg>
  );
}

export function AwardIcon({ className, ...props }) {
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
      <circle cx="12" cy="8" r="6" fill="currentColor" fillOpacity={0.12} />
      <path d="m15.477 12.89 2.523 8.11-6-3.5-6 3.5 2.523-8.11" />
    </svg>
  );
}
