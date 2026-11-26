/**
 * @deprecated Superseded by custom uploaded Jatayu logo image on 2026-11-26.
 * Retained per Jatayu Non-Destructive Code Policy (ADR-001).
 */
export function JatayuLogo({ className = "w-9 h-9" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="Jatayu Logo"
    >
      {/* Protective Shield Base */}
      <rect width="64" height="64" rx="16" fill="#0F172A" />
      <path
        d="M32 10L50 18V32C50 43.5 42.3 52.8 32 56C21.7 52.8 14 43.5 14 32V18L32 10Z"
        fill="#1E293B"
        stroke="#F59E0B"
        strokeWidth="2.5"
      />
      {/* Stylized Eagle Wings */}
      <path
        d="M19 29C23 23 28 22 32 25C36 22 41 23 45 29C40 28 36 29.5 32 33C28 29.5 24 28 19 29Z"
        fill="#F59E0B"
      />
      {/* Clean Air Current Arc */}
      <path
        d="M22 39C26 36.5 38 36.5 42 39"
        stroke="#10B981"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        d="M26 44.5C29 43 35 43 38 44.5"
        stroke="#34D399"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

