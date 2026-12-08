import React from 'react';

interface BugsyMascotProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_CLASSES = {
  sm: 'h-7 w-7',
  md: 'h-11 w-11',
  lg: 'h-16 w-16',
} as const;

/**
 * Custom playful SVG mascot ("Bugsy") with cozy headphones and expressive smile.
 * Uses theme-friendly crisp vector shapes instead of external image assets.
 */
export function BugsyMascot({ size = 'md', className = '' }: BugsyMascotProps) {
  return (
    <svg
      viewBox="0 0 80 80"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={`${SIZE_CLASSES[size]} shrink-0 ${className}`}
    >
      {/* Headphone Band */}
      <path
        d="M14 40C14 23.4315 25.6406 11 40 11C54.3594 11 66 23.4315 66 40"
        stroke="#4C1D95"
        strokeWidth="5"
        strokeLinecap="round"
      />
      {/* Left & Right Ear Cups */}
      <rect x="7" y="33" width="11" height="19" rx="5.5" fill="#F472B6" stroke="#1E1B4B" strokeWidth="2.5" />
      <rect x="62" y="33" width="11" height="19" rx="5.5" fill="#F472B6" stroke="#1E1B4B" strokeWidth="2.5" />

      {/* Cute Antennae */}
      <path d="M32 23C29 15 24 14 21 15" stroke="#1E1B4B" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="20" cy="15" r="3" fill="#FACC15" stroke="#1E1B4B" strokeWidth="2" />
      <path d="M48 23C51 15 56 14 59 15" stroke="#1E1B4B" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="60" cy="15" r="3" fill="#FACC15" stroke="#1E1B4B" strokeWidth="2" />

      {/* Shell / Body */}
      <ellipse cx="40" cy="46" rx="22" ry="22" fill="#34D399" stroke="#1E1B4B" strokeWidth="2.8" />
      {/* Wing Highlight */}
      <path
        d="M27 36C30 31 35 29 40 29"
        stroke="#A7F3D0"
        strokeWidth="3"
        strokeLinecap="round"
      />
      {/* Belly Patch */}
      <ellipse cx="40" cy="52" rx="14" ry="11" fill="#ECFDF5" />

      {/* Expressive Eyes */}
      <circle cx="32" cy="40" r="4" fill="#1E1B4B" />
      <circle cx="48" cy="40" r="4" fill="#1E1B4B" />
      <circle cx="33.3" cy="38.7" r="1.4" fill="#FFFFFF" />
      <circle cx="49.3" cy="38.7" r="1.4" fill="#FFFFFF" />

      {/* Rosy Cheeks */}
      <ellipse cx="26" cy="46" rx="3.2" ry="2" fill="#FDA4AF" />
      <ellipse cx="54" cy="46" rx="3.2" ry="2" fill="#FDA4AF" />

      {/* Happy Smile */}
      <path
        d="M35 46.5C36.8 49.2 43.2 49.2 45 46.5"
        stroke="#1E1B4B"
        strokeWidth="2.5"
        strokeLinecap="round"
      />

      {/* Tiny Magnifying Sparkle Badge */}
      <circle cx="57" cy="58" r="7.5" fill="#FDE047" stroke="#1E1B4B" strokeWidth="2.2" />
      <path d="M57 54.5V61.5M53.5 58H60.5" stroke="#1E1B4B" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
