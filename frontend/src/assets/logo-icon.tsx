import React from "react";

export interface LogoIconProps {
  readonly className?: string;
}

export default function LogoIcon({
  className = "size-8",
}: LogoIconProps): React.JSX.Element {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect
        x="2"
        y="2"
        width="28"
        height="28"
        rx="8"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeOpacity="0.85"
      />
      <path
        d="M9 11L13.5 21L16 14.5L18.5 21L23 11"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
