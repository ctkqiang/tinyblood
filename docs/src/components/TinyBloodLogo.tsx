import { cn } from "@/lib/utils";

interface TinyBloodLogoProps {
  className?: string;
}

export function TinyBloodLogo({ className }: TinyBloodLogoProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={cn("size-9 shrink-0", className)}
    >
      <defs>
        <linearGradient id="tb-logo-drop" x1="32" y1="16" x2="32" y2="48" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#f43f5e" />
          <stop offset="55%" stopColor="#dc2626" />
          <stop offset="100%" stopColor="#991b1b" />
        </linearGradient>
        <linearGradient id="tb-logo-die" x1="12" y1="12" x2="52" y2="52" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1e2230" />
          <stop offset="100%" stopColor="#0d1017" />
        </linearGradient>
      </defs>
      <g stroke="#94a3b8" strokeWidth="2.75" strokeLinecap="round">
        <line x1="22" y1="5" x2="22" y2="12" />
        <line x1="32" y1="5" x2="32" y2="12" />
        <line x1="42" y1="5" x2="42" y2="12" />
        <line x1="22" y1="52" x2="22" y2="59" />
        <line x1="32" y1="52" x2="32" y2="59" />
        <line x1="42" y1="52" x2="42" y2="59" />
        <line x1="5" y1="22" x2="12" y2="22" />
        <line x1="5" y1="32" x2="12" y2="32" />
        <line x1="5" y1="42" x2="12" y2="42" />
        <line x1="52" y1="22" x2="59" y2="22" />
        <line x1="52" y1="32" x2="59" y2="32" />
        <line x1="52" y1="42" x2="59" y2="42" />
      </g>
      <rect
        x="12"
        y="12"
        width="40"
        height="40"
        rx="8"
        fill="url(#tb-logo-die)"
        stroke="#ef4444"
        strokeOpacity="0.55"
        strokeWidth="2"
      />
      <circle cx="17.5" cy="17.5" r="1.5" fill="#64748b" />
      <path
        d="M32 18C32 18 21.5 29.5 21.5 36.8C21.5 42.6 26.2 47 32 47C37.8 47 42.5 42.6 42.5 36.8C42.5 29.5 32 18 32 18Z"
        fill="url(#tb-logo-drop)"
      />
      <path
        d="M25.5 36.5H29L30.8 33L33.4 39.5L35.2 36.5H38.5"
        stroke="#fef2f2"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
