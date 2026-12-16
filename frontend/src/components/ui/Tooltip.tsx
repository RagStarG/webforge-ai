"use client";

import React, { useId, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

export type TooltipPlacement = "top" | "bottom" | "left" | "right";

export interface TooltipProps {
  readonly content: string;
  readonly placement?: TooltipPlacement;
  readonly children: React.ReactElement<{
    "aria-describedby"?: string;
  }>;
  readonly disabled?: boolean;
}

const placementClasses: Record<TooltipPlacement, string> = {
  top: "bottom-full left-1/2 -translate-x-1/2 mb-2",
  bottom: "top-full left-1/2 -translate-x-1/2 mt-2",
  left: "right-full top-1/2 -translate-y-1/2 mr-2",
  right: "left-full top-1/2 -translate-y-1/2 ml-2",
};

export function Tooltip({
  content,
  placement = "top",
  children,
  disabled = false,
}: TooltipProps): React.JSX.Element {
  const [open, setOpen] = useState(false);
  const tooltipId = useId();
  const prefersReducedMotion = useReducedMotion();

  if (disabled || !content) {
    return children;
  }

  return (
    <span
      className="relative inline-flex"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onFocusCapture={() => setOpen(true)}
      onBlurCapture={() => setOpen(false)}
    >
      {React.cloneElement(children, {
        "aria-describedby": open ? tooltipId : undefined,
      })}

      <AnimatePresence>
        {open ? (
          <motion.span
            id={tooltipId}
            role="tooltip"
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.14 }}
            className={`pointer-events-none absolute z-50 whitespace-nowrap rounded-lg border border-white/12 bg-[#18181F] px-2.5 py-1 text-[11px] font-medium text-[#FAFAFA] shadow-lg ${placementClasses[placement]}`}
          >
            {content}
          </motion.span>
        ) : null}
      </AnimatePresence>
    </span>
  );
}
