import React from "react";

export type BadgeTone =
  | "success"
  | "warning"
  | "error"
  | "info"
  | "accent"
  | "neutral";

export interface StatusBadgeProps {
  readonly tone: BadgeTone;
  readonly label: string;
  readonly pulse?: boolean;
}

const toneClasses: Record<BadgeTone, string> = {
  success: "bg-[#22C55E]/10 text-[#4ADE80] border-[#22C55E]/30",
  warning: "bg-amber-500/10 text-amber-300 border-amber-500/30",
  error: "bg-[#EF4444]/10 text-[#FCA5A5] border-[#EF4444]/30",
  info: "bg-[#06B6D4]/10 text-[#22D3EE] border-[#06B6D4]/30",
  accent: "bg-[#8B5CF6]/15 text-[#C4B5FD] border-[#8B5CF6]/35",
  neutral: "bg-white/[0.05] text-[#A1A1AA] border-white/[0.1]",
};

const dotClasses: Record<BadgeTone, string> = {
  success: "bg-[#22C55E]",
  warning: "bg-amber-400",
  error: "bg-[#EF4444]",
  info: "bg-[#06B6D4]",
  accent: "bg-[#8B5CF6]",
  neutral: "bg-[#A1A1AA]",
};

export function StatusBadge({
  tone,
  label,
  pulse = false,
}: StatusBadgeProps): React.JSX.Element {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium tracking-wide ${toneClasses[tone]}`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${dotClasses[tone]} ${
          pulse ? "animate-pulse" : ""
        }`}
        aria-hidden="true"
      />
      {label}
    </span>
  );
}
