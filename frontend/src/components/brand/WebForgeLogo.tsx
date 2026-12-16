import React, { useId } from "react";

export interface WebForgeLogoProps {
  readonly size?: number;
  readonly className?: string;
}

/**
 * Custom geometric WebForge AI monogram combining a precision forge prism and "W" mark.
 */
export function WebForgeLogo({
  size = 30,
  className = "",
}: WebForgeLogoProps): React.JSX.Element {
  const gradId = useId();

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient
          id={`${gradId}-bg`}
          x1="2"
          y1="2"
          x2="30"
          y2="30"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#FF5A2C" />
          <stop offset="55%" stopColor="#F2542D" />
          <stop offset="100%" stopColor="#F59E0B" />
        </linearGradient>
        <linearGradient
          id={`${gradId}-stroke`}
          x1="6"
          y1="7"
          x2="26"
          y2="25"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#FAFAFA" />
          <stop offset="100%" stopColor="#E0F2FE" />
        </linearGradient>
      </defs>

      <rect
        x="1"
        y="1"
        width="30"
        height="30"
        rx="8.5"
        fill="#0B0B10"
        stroke={`url(#${gradId}-bg)`}
        strokeWidth="1.5"
      />
      <rect
        x="3.5"
        y="3.5"
        width="25"
        height="25"
        rx="6.5"
        fill={`url(#${gradId}-bg)`}
        fillOpacity="0.14"
      />
      <path
        d="M8.5 10.5L12.3 21.5L16 13.5L19.7 21.5L23.5 10.5"
        stroke={`url(#${gradId}-stroke)`}
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="16" cy="8.5" r="1.25" fill="#FF5A2C" />
    </svg>
  );
}
