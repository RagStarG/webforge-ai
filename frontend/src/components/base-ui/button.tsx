import * as React from "react";
import { cn } from "@/lib/cn";

export type BaseButtonVariant = "default" | "outline" | "secondary" | "ghost";
export type BaseButtonSize = "sm" | "md" | "lg";

export interface BaseButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  readonly variant?: BaseButtonVariant;
  readonly size?: BaseButtonSize;
  readonly asChild?: boolean;
}

const variantClasses: Record<BaseButtonVariant, string> = {
  default: "bg-primary text-white hover:bg-primary/90",
  outline: "border border-border bg-transparent hover:bg-muted",
  secondary: "bg-muted text-foreground hover:bg-muted/80",
  ghost: "bg-transparent hover:bg-muted",
};

const sizeClasses: Record<BaseButtonSize, string> = {
  sm: "h-8 px-3 text-xs",
  md: "h-10 px-4 text-sm",
  lg: "h-11 px-6 text-sm",
};

export function Button({
  variant = "default",
  size = "md",
  asChild = false,
  className,
  children,
  type = "button",
  ...props
}: BaseButtonProps): React.JSX.Element {
  const classes = cn(
    "inline-flex items-center justify-center rounded-md font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:pointer-events-none disabled:opacity-50 cursor-pointer",
    variantClasses[variant],
    sizeClasses[size],
    className,
  );

  if (asChild && React.isValidElement<{ className?: string }>(children)) {
    return React.cloneElement(children, {
      className: cn(classes, children.props.className),
    });
  }

  return (
    <button type={type} className={classes} {...props}>
      {children}
    </button>
  );
}
