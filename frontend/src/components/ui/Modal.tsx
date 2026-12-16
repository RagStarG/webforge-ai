"use client";

import React, { useEffect, useId, useRef } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { X } from "lucide-react";
import { modalBackdropVariants, modalDialogVariants } from "@/lib/motion";

export interface ModalProps {
  readonly open: boolean;
  readonly onClose: () => void;
  readonly title: string;
  readonly description?: string;
  readonly size?: "sm" | "md" | "lg";
  readonly children: React.ReactNode;
  readonly footer?: React.ReactNode;
}

const sizeClasses: Record<"sm" | "md" | "lg", string> = {
  sm: "max-w-md",
  md: "max-w-lg",
  lg: "max-w-2xl",
};

export function Modal({
  open,
  onClose,
  title,
  description,
  size = "md",
  children,
  footer,
}: ModalProps): React.JSX.Element | null {
  const titleId = useId();
  const descriptionId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const [mounted, setMounted] = React.useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open) {
      return;
    }

    previousFocusRef.current = document.activeElement as HTMLElement | null;
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    requestAnimationFrame(() => {
      dialogRef.current?.focus();
    });

    function handleKeyDown(event: KeyboardEvent): void {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = originalOverflow;
      document.removeEventListener("keydown", handleKeyDown);
      previousFocusRef.current?.focus();
    };
  }, [open, onClose]);

  if (!mounted) {
    return null;
  }

  return createPortal(
    <AnimatePresence>
      {open ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            aria-hidden="true"
            variants={prefersReducedMotion ? undefined : modalBackdropVariants}
            initial={prefersReducedMotion ? false : "initial"}
            animate={prefersReducedMotion ? undefined : "animate"}
            exit={prefersReducedMotion ? undefined : "exit"}
            onClick={onClose}
            className="fixed inset-0 bg-black/75 backdrop-blur-sm"
          />

          <motion.div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            aria-describedby={description ? descriptionId : undefined}
            tabIndex={-1}
            variants={prefersReducedMotion ? undefined : modalDialogVariants}
            initial={prefersReducedMotion ? false : "initial"}
            animate={prefersReducedMotion ? undefined : "animate"}
            exit={prefersReducedMotion ? undefined : "exit"}
            className={`relative z-10 w-full rounded-2xl border border-white/12 bg-[#18181F] shadow-[0_24px_64px_-12px_rgba(0,0,0,0.9)] focus:outline-none ${sizeClasses[size]}`}
          >
            <div className="flex items-start justify-between gap-4 border-b border-white/[0.08] px-6 py-4">
              <div>
                <h2
                  id={titleId}
                  className="text-base font-semibold tracking-tight text-[#FAFAFA]"
                >
                  {title}
                </h2>
                {description ? (
                  <p
                    id={descriptionId}
                    className="mt-1 text-xs leading-relaxed text-[#A1A1AA]"
                  >
                    {description}
                  </p>
                ) : null}
              </div>
              <button
                type="button"
                aria-label="Close dialog"
                onClick={onClose}
                className="rounded-lg p-1.5 text-[#A1A1AA] transition-colors hover:bg-white/[0.08] hover:text-[#FAFAFA] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="px-6 py-5">{children}</div>

            {footer ? (
              <div className="flex items-center justify-end gap-2.5 border-t border-white/[0.08] px-6 py-4">
                {footer}
              </div>
            ) : null}
          </motion.div>
        </div>
      ) : null}
    </AnimatePresence>,
    document.body,
  );
}
