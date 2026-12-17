import React from "react";

type CardVariant = "default" | "elevated" | "glass" | "interactive";

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  readonly variant?: CardVariant;
  readonly elevated?: boolean;
}

const variantStyles: Record<CardVariant, string> = {
  default:
    "bg-[#151236]/70 backdrop-blur-2xl border-[#b2a6f6]/16 shadow-[0_14px_40px_-18px_rgba(7,6,26,0.9),inset_0_1px_0_0_rgba(235,231,255,0.08)]",
  elevated:
    "bg-gradient-to-b from-[#1e194d]/90 to-[#141132]/92 backdrop-blur-2xl border-[#b2a6f6]/24 shadow-[0_22px_54px_-18px_rgba(7,6,26,0.95),inset_0_1px_0_0_rgba(235,231,255,0.12)]",
  glass:
    "bg-[#191443]/55 backdrop-blur-2xl border-[#b2a6f6]/20 shadow-[inset_0_1px_0_0_rgba(235,231,255,0.1)]",
  interactive:
    "bg-[#151236]/72 backdrop-blur-2xl border-[#b2a6f6]/18 shadow-[inset_0_1px_0_0_rgba(235,231,255,0.08)] transition-all duration-200 hover:bg-[#1e194d]/85 hover:border-[#b2a6f6]/45 hover:shadow-[0_16px_44px_-14px_var(--glow-primary)]",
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
      className={`rounded-2xl border ${variantStyles[resolvedVariant]} ${className}`}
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
