import React from "react";

type CardVariant = "default" | "elevated" | "glass" | "interactive";

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  readonly variant?: CardVariant;
  readonly elevated?: boolean;
}

const variantStyles: Record<CardVariant, string> = {
  default:
    "bg-[var(--bg-secondary)]/80 backdrop-blur-xl border-white/[0.1] shadow-[0_12px_36px_-18px_rgba(0,0,0,0.85),inset_0_1px_0_0_rgba(255,255,255,0.06)]",
  elevated:
    "bg-gradient-to-b from-[var(--bg-elevated)]/95 to-[var(--bg-secondary)]/95 backdrop-blur-xl border-white/[0.13] shadow-[0_20px_50px_-18px_rgba(0,0,0,0.9),inset_0_1px_0_0_rgba(255,255,255,0.09)]",
  glass:
    "bg-[var(--bg-secondary)]/65 backdrop-blur-2xl border-white/[0.12] shadow-[inset_0_1px_0_0_rgba(255,255,255,0.08)]",
  interactive:
    "bg-[var(--bg-secondary)]/80 backdrop-blur-xl border-white/[0.1] shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)] transition-all duration-200 hover:bg-[var(--bg-elevated)]/95 hover:border-[var(--accent-primary)]/50 hover:shadow-[0_14px_40px_-14px_var(--glow-primary)]",
};

export function Card({
  variant,
  elevated = false,
  className = "",
  children,
  ...props
}: CardProps): React.JSX.Element {
  const resolvedVariant = variant ?? (elevated ? "elevated" : "default");

  return (
    <div
      className={`rounded-xl border ${variantStyles[resolvedVariant]} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardHeader({
  className = "",
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>): React.JSX.Element {
  return (
    <div
      className={`border-b border-white/[0.07] px-5 py-4 ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardTitle({
  className = "",
  children,
  ...props
}: React.HTMLAttributes<HTMLHeadingElement>): React.JSX.Element {
  return (
    <h3
      className={`text-sm font-semibold tracking-tight text-[#FAFAFA] ${className}`}
      {...props}
    >
      {children}
    </h3>
  );
}

export function CardDescription({
  className = "",
  children,
  ...props
}: React.HTMLAttributes<HTMLParagraphElement>): React.JSX.Element {
  return (
    <p className={`text-xs text-[#A1A1AA] leading-relaxed ${className}`} {...props}>
      {children}
    </p>
  );
}

export function CardContent({
  className = "",
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>): React.JSX.Element {
  return (
    <div className={`px-5 py-4 ${className}`} {...props}>
      {children}
    </div>
  );
}

export function CardFooter({
  className = "",
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>): React.JSX.Element {
  return (
    <div
      className={`border-t border-white/[0.07] px-5 py-3.5 flex items-center justify-between gap-3 ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
