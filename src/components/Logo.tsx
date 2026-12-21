import React from 'react';

interface LogoMarkProps {
  size?: number;
  className?: string;
}

/** RL-Lab logomark: "RL" monogram over an oscilloscope-style sine trace. */
export const LogoMark: React.FC<LogoMarkProps> = ({ size = 32, className }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 64 64"
    width={size}
    height={size}
    className={className}
    role="img"
    aria-label="RL-Lab"
  >
    <defs>
      <linearGradient id="rl-logo-bg" x1="8" y1="4" x2="58" y2="62" gradientUnits="userSpaceOnUse">
        <stop offset="0" stopColor="#0EA5E9" />
        <stop offset="1" stopColor="#1E3A8A" />
      </linearGradient>
    </defs>
    <rect width="64" height="64" rx="15" fill="url(#rl-logo-bg)" />
    <g fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 44V15h8a7.5 7.5 0 0 1 0 15h-8" />
      <path d="M21.5 30 29 44" />
      <path d="M38 15v29h14" />
    </g>
    <path
      d="M10 54.5q5.5-7 11 0t11 0t11 0t11 0"
      fill="none"
      stroke="#FBBF24"
      strokeWidth="2.6"
      strokeLinecap="round"
    />
  </svg>
);

/** Logomark + "RL-Lab" wordmark, used in the header. */
export const Logo: React.FC<{ className?: string }> = ({ className = '' }) => (
  <span className={`inline-flex items-center gap-2.5 ${className}`}>
    <LogoMark size={30} />
    <span className="text-lg font-bold tracking-tight text-slate-900">
      RL<span className="text-sky-600">-</span>Lab
    </span>
  </span>
);
