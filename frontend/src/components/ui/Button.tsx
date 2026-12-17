"use client";

import React from "react";
import { motion, useReducedMotion, type HTMLMotionProps } from "framer-motion";
import { Loader2 } from "lucide-react";

type ButtonVariant =
  | "primary"
  | "accent"
  | "secondary"
  | "outline"
  | "ghost"
  | "danger";
type ButtonSize = "sm" | "md" | "lg" | "icon";

export interface ButtonProps
  extends Omit<HTMLMotionProps<"button">, "children"> {
  readonly variant?: ButtonVariant;
  readonly size?: ButtonSize;
  readonly isLoading?: boolean;
  readonly leftIcon?: React.ReactNode;
  readonly rightIcon?: React.ReactNode;
  readonly children?: React.ReactNode;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "bg-gradient-to-r from-[#5f4fb8] to-[#9a8cec] text-[#f8f6ff] hover:brightness-110 border border-[#d6cfff]/30 shadow-[0_4px_22px_-4px_rgba(154,140,236,0.55)]",
  accent:
    "bg-gradient-to-r from-[var(--accent-primary)] to-[var(--accent-secondary)] text-[#0e0c24] font-semibold hover:brightness-105 border border-white/25 shadow-[0_4px_24px_-4px_var(--glow-primary)]",
  secondary:
    "bg-[#1e194d]/85 text-[#f8f6ff] hover:bg-[#2a2468] border border-[#b2a6f6]/20 shadow-[inset_0_1px_0_rgba(235,231,255,0.1)]",
  outline:
    "bg-[#151236]/55 text-[#f8f6ff] hover:bg-[#1e194d]/80 border border-[#b2a6f6]/25 hover:border-[#d6cfff]/50",
  ghost:
    "bg-transparent text-[#b8b3d8] hover:text-[#f8f6ff] hover:bg-[#b2a6f6]/[0.08] border border-transparent",
  danger:
    "bg-[#EF4444]/90 text-[#FAFAFA] hover:bg-[#EF4444] border border-[#EF4444]/40 shadow-[0_1px_14px_-4px_rgba(239,68,68,0.45)]",
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: "h-8 px-3.5 text-xs gap-1.5 rounded-full",
  md: "h-10 px-4.5 text-sm gap-2 rounded-full",
  lg: "h-11 px-5.5 text-sm gap-2.5 rounded-full",
  icon: "h-9 w-9 p-0 rounded-full",
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  function Button(
    {
      variant = "primary",
      size = "md",
      isLoading = false,
      leftIcon,
      rightIcon,
      disabled,
      className = "",
      children,
      type = "button",
      ...props
    },
    ref,
  ): React.JSX.Element {
    const prefersReducedMotion = useReducedMotion();
    const isDisabled = Boolean(disabled || isLoading);

    return (
      <motion.button
        ref={ref}
        type={type}
        disabled={isDisabled}
        whileHover={
          isDisabled || prefersReducedMotion ? undefined : { y: -1 }
        }
        whileTap={
          isDisabled || prefersReducedMotion ? undefined : { scale: 0.98 }
        }
        transition={{ duration: 0.14 }}
        className={`inline-flex items-center justify-center font-medium whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B5CF6] focus-visible:ring-offset-2 focus-visible:ring-offset-[#09090B] disabled:pointer-events-none disabled:opacity-50 cursor-pointer select-none ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
        {...props}
      >
        {isLoading ? (
          <Loader2 className="h-4 w-4 animate-spin shrink-0" aria-hidden="true" />
        ) : leftIcon ? (
          <span className="shrink-0 flex items-center" aria-hidden="true">
            {leftIcon}
          </span>
        ) : null}
        {children !== undefined && children !== null ? (
          <span>{children}</span>
        ) : null}
        {!isLoading && rightIcon ? (
          <span className="shrink-0 flex items-center" aria-hidden="true">
            {rightIcon}
          </span>
        ) : null}
      </motion.button>
    );
  },
);
