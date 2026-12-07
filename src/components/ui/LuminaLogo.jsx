import React from 'react';

export function LuminaLogo({ className = 'w-7 h-7 shrink-0' }) {
  return (
    <svg
      className={className}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <rect width="32" height="32" rx="9" fill="#1E5B50" />
      <path
        d="M16 7.5C12.41 7.5 9.5 10.41 9.5 14V22.5H22.5V14C22.5 10.41 19.59 7.5 16 7.5Z"
        stroke="#E3EEE8"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path d="M16 12V18.5" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M13.2 15.2H18.8" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}
