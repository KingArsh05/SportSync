import { useId } from "react";

export function EmeraldSecurityShieldIcon({
  className = "w-20 h-20",
  darkMode = false,
}) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");

  const fullShieldGrad = `fullShield-${id}`;
  const facetLightingGrad = `facetLighting-${id}`;
  const lockGrad = `lockGrad-${id}`;
  const shackleGrad = `shackleGrad-${id}`;
  const rimStrokeGrad = `rimStroke-${id}`;
  const dropGlow = `dropGlow-${id}`;

  return (
    <svg
      className={className}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Security Access Control Shield"
    >
      <defs>
        {/* Continuous Shield Body Gradient: Sweeps smoothly from top-left to bottom-right */}
        <linearGradient
          id={fullShieldGrad}
          x1="20"
          y1="12"
          x2="80"
          y2="94"
          gradientUnits="userSpaceOnUse"
        >
          <stop
            offset="0%"
            stopColor={darkMode ? "#34D399" : "#10B981"}
          />
          <stop
            offset="40%"
            stopColor={darkMode ? "#10B981" : "#059669"}
          />
          <stop
            offset="80%"
            stopColor={darkMode ? "#059669" : "#047857"}
          />
          <stop
            offset="100%"
            stopColor={darkMode ? "#047857" : "#064E3B"}
          />
        </linearGradient>

        {/* Soft Ambient Left-Facet Illumination (subtle smooth highlight rather than hard cutoff) */}
        <linearGradient
          id={facetLightingGrad}
          x1="20"
          y1="14"
          x2="50"
          y2="90"
          gradientUnits="userSpaceOnUse"
        >
          <stop
            offset="0%"
            stopColor="#FFFFFF"
            stopOpacity={darkMode ? "0.22" : "0.28"}
          />
          <stop
            offset="60%"
            stopColor="#FFFFFF"
            stopOpacity={darkMode ? "0.08" : "0.1"}
          />
          <stop
            offset="100%"
            stopColor="#FFFFFF"
            stopOpacity="0"
          />
        </linearGradient>

        {/* Rim Stroke Gradient: Micro-beveled crest highlight */}
        <linearGradient
          id={rimStrokeGrad}
          x1="14"
          y1="12"
          x2="86"
          y2="96"
          gradientUnits="userSpaceOnUse"
        >
          <stop
            offset="0%"
            stopColor={darkMode ? "#A7F3D0" : "#6EE7B7"}
            stopOpacity={darkMode ? "0.85" : "0.75"}
          />
          <stop
            offset="50%"
            stopColor={darkMode ? "#34D399" : "#10B981"}
            stopOpacity={darkMode ? "0.45" : "0.35"}
          />
          <stop
            offset="100%"
            stopColor={darkMode ? "#059669" : "#047857"}
            stopOpacity={darkMode ? "0.25" : "0.2"}
          />
        </linearGradient>

        {/* Solid Porcelain Padlock Body Gradient */}
        <linearGradient
          id={lockGrad}
          x1="36"
          y1="52"
          x2="64"
          y2="80"
          gradientUnits="userSpaceOnUse"
        >
          <stop
            offset="0%"
            stopColor="#FFFFFF"
          />
          <stop
            offset="100%"
            stopColor={darkMode ? "#E2E8F0" : "#F1F5F9"}
          />
        </linearGradient>

        {/* Forged Shackle Gradient */}
        <linearGradient
          id={shackleGrad}
          x1="41"
          y1="36"
          x2="59"
          y2="55"
          gradientUnits="userSpaceOnUse"
        >
          <stop
            offset="0%"
            stopColor="#FFFFFF"
          />
          <stop
            offset="100%"
            stopColor={darkMode ? "#CBD5E1" : "#E2E8F0"}
          />
        </linearGradient>

        {/* Subtle Ambient Shield Bloom */}
        <filter
          id={dropGlow}
          x="6"
          y="10"
          width="88"
          height="92"
          filterUnits="userSpaceOnUse"
        >
          <feGaussianBlur
            stdDeviation={darkMode ? "4.5" : "3.5"}
            result="blur"
          />
          <feColorMatrix
            type="matrix"
            values="0 0 0 0 0.06   0 0 0 0 0.72   0 0 0 0 0.5   0 0 0 0.3 0"
          />
          <feComposite in2="blur" in="SourceGraphic" operator="over" />
        </filter>
      </defs>

      {/* 
        Full Heraldic Shield Paths:
        Centered vertically (+4.5px downshift: top at y: 12.5, crown dip at y: 12.5, bottom tip at y: 94)
      */}

      {/* 1. Underlying Cast Shadow */}
      <path
        d="
          M50 12.5
          C42 15 28 18.5 14 22.5
          C12 40.5 15 62.5 27 78.5
          C36 89.5 46 93.5 50 95
          C54 93.5 64 89.5 73 78.5
          C85 62.5 88 40.5 86 22.5
          C72 18.5 58 15 50 12.5 Z
        "
        fill="#064E3B"
        opacity={darkMode ? "0.45" : "0.22"}
        transform="translate(0, 3.5)"
      />

      {/* 2. Unified Base Shield Surface (Smooth continuous gradient) */}
      <path
        d="
          M50 12.5
          C42 15 28 18.5 14 22.5
          C12 40.5 15 62.5 27 78.5
          C36 89.5 46 93.5 50 95
          C54 93.5 64 89.5 73 78.5
          C85 62.5 88 40.5 86 22.5
          C72 18.5 58 15 50 12.5 Z
        "
        fill={`url(#${fullShieldGrad})`}
      />

      {/* 3. Soft Architectural Light Facet (Smooth lighting blend, NO harsh line) */}
      <path
        d="
          M50 12.5
          C42 15 28 18.5 14 22.5
          C12 40.5 15 62.5 27 78.5
          C36 89.5 46 93.5 50 95
          V12.5 Z
        "
        fill={`url(#${facetLightingGrad})`}
      />

      {/* 4. Soft Center Spine Ridge (Smooth translucent highlight) */}
      <line
        x1="50"
        y1="13"
        x2="50"
        y2="94"
        stroke="#FFFFFF"
        strokeWidth="1"
        strokeOpacity={darkMode ? "0.2" : "0.18"}
      />

      {/* 5. Precision Outer Bevel Stroke */}
      <path
        d="
          M50 12.5
          C42 15 28 18.5 14 22.5
          C12 40.5 15 62.5 27 78.5
          C36 89.5 46 93.5 50 95
          C54 93.5 64 89.5 73 78.5
          C85 62.5 88 40.5 86 22.5
          C72 18.5 58 15 50 12.5 Z
        "
        stroke={`url(#${rimStrokeGrad})`}
        strokeWidth="1.4"
        strokeLinejoin="round"
      />

      {/* 6. Subtle Inset Defense Groove Accent */}
      <path
        d="
          M50 19.5
          C43 21.5 32 24.5 20 27.5
          C19 42.5 21 60.5 31 74.5
          C38 83.5 46 87.5 50 89
          C54 87.5 62 83.5 69 74.5
          C79 60.5 81 42.5 80 27.5
          C68 24.5 57 21.5 50 19.5 Z
        "
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="1"
        strokeOpacity={darkMode ? "0.15" : "0.16"}
        strokeDasharray="4 2.5"
      />

      {/* 7. Padlock Forged Shackle */}
      <path
        d="M42 52.5 V45 C42 40.58 45.58 37 50 37 C54.42 37 58 40.58 58 45 V52.5"
        stroke={`url(#${shackleGrad})`}
        strokeWidth="4.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* 8. Padlock Body Drop Shadow */}
      <rect
        x="35.5"
        y="51.5"
        width="29"
        height="24"
        rx="6"
        fill="#064E3B"
        opacity={darkMode ? "0.4" : "0.26"}
        transform="translate(0, 2)"
      />

      {/* 9. Solid Porcelain Matte Padlock Body */}
      <rect
        x="35.5"
        y="51.5"
        width="29"
        height="24"
        rx="6"
        fill={`url(#${lockGrad})`}
        stroke={darkMode ? "#E2E8F0" : "#E2E8F0"}
        strokeWidth="1.1"
      />

      {/* 10. High-Contrast Tumbler Keyhole */}
      <circle
        cx="50"
        cy="61"
        r="2.5"
        fill="#0F172A"
      />
      <path
        d="M48.8 62 L47.8 69 H52.2 L51.2 62 Z"
        fill="#0F172A"
      />
    </svg>
  );
}
