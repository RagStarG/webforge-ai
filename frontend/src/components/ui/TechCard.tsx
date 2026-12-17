import React from "react";
import { cn } from "@/lib/cn";

export interface TechCardProps extends React.HTMLAttributes<HTMLDivElement> {
  readonly tag?: string;
  readonly accentCorners?: boolean;
  readonly children: React.ReactNode;
}

/**
 * Technical Bento card with crisp 4-corner brackets, fine borders, and subtle hover highlight.
 */
export function TechCard({
  tag,
  accentCorners = true,
  className,
  children,
  ...props
}: TechCardProps): React.JSX.Element {
  return (
    <div
      className={cn(
        "group relative rounded-2xl border border-[#b2a6f6]/18 bg-[#151236]/68 backdrop-blur-2xl shadow-[0_16px_44px_-20px_rgba(7,6,26,0.9),inset_0_1px_0_rgba(235,231,255,0.08)] transition-all duration-300 hover:border-[#b2a6f6]/35 hover:bg-[#191443]/78 hover:shadow-[0_20px_52px_-18px_rgba(95,79,184,0.38)]",
        className,
      )}
      {...props}
    >
      {accentCorners ? (
        <>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-2.5 left-2.5 h-2 w-2 rounded-tl border-t border-l border-[#b2a6f6]/45 transition-colors group-hover:border-[#d6cfff]"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-2.5 right-2.5 h-2 w-2 rounded-tr border-t border-r border-[#b2a6f6]/45 transition-colors group-hover:border-[#d6cfff]"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-2.5 left-2.5 h-2 w-2 rounded-bl border-b border-l border-[#9a8cec]/40 transition-colors group-hover:border-[#b2a6f6]"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute right-2.5 bottom-2.5 h-2 w-2 rounded-br border-r border-b border-[#9a8cec]/40 transition-colors group-hover:border-[#b2a6f6]"
          />
        </>
      ) : null}

      {tag ? (
        <div className="mb-3 flex items-center justify-between gap-2">
          <span className="inline-flex items-center rounded-full border border-[#b2a6f6]/20 bg-[#25203d]/60 px-2.5 py-0.5 font-mono text-[10px] tracking-widest text-[#d6cfff]/80 uppercase transition-colors group-hover:border-[#b2a6f6]/40 group-hover:text-[#f8f6ff]">
            {tag}
          </span>
        </div>
      ) : null}

      {children}
    </div>
  );
}

export function TechKicker({
  label,
  className,
}: {
  readonly label: string;
  readonly className?: string;
}): React.JSX.Element {
  return (
    <div
      className={cn(
        "inline-flex items-center font-mono text-[11px] font-bold tracking-widest text-[#8B5CF6] uppercase",
        className,
      )}
    >
      <span className="mr-2 opacity-65">{"//"}</span>
      {label}
    </div>
  );
}
