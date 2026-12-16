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
        "group relative border border-white/10 bg-black/50 backdrop-blur-md transition-colors duration-300 hover:bg-white/[0.025]",
        className,
      )}
      {...props}
    >
      {accentCorners ? (
        <>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-0 left-0 h-2 w-2 border-t border-l border-white/40 transition-colors group-hover:border-[#8B5CF6]"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-0 right-0 h-2 w-2 border-t border-r border-white/40 transition-colors group-hover:border-[#8B5CF6]"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 left-0 h-2 w-2 border-b border-l border-white/40 transition-colors group-hover:border-[#06B6D4]"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute right-0 bottom-0 h-2 w-2 border-r border-b border-white/40 transition-colors group-hover:border-[#06B6D4]"
          />
        </>
      ) : null}

      {tag ? (
        <div className="mb-3 flex items-center justify-between gap-2">
          <span className="font-mono text-[10px] tracking-widest text-white/45 uppercase transition-colors group-hover:text-white/80">
            [ {tag} ]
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
