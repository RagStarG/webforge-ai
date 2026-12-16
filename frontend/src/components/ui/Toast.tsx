"use client";

import React, { createContext, useCallback, useContext, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  AlertCircle,
  CheckCircle2,
  Info,
  TriangleAlert,
  X,
} from "lucide-react";
import { toastVariants } from "@/lib/motion";

export type ToastType = "success" | "error" | "info" | "warning";

export interface ToastMessage {
  readonly id: string;
  readonly type: ToastType;
  readonly title: string;
  readonly description?: string;
}

interface ToastContextValue {
  readonly notify: (toast: Omit<ToastMessage, "id">) => void;
  readonly success: (title: string, description?: string) => void;
  readonly error: (title: string, description?: string) => void;
  readonly info: (title: string, description?: string) => void;
  readonly warning: (title: string, description?: string) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

const toastIcons: Record<ToastType, React.ReactNode> = {
  success: <CheckCircle2 className="h-4 w-4 text-[#22C55E]" />,
  error: <AlertCircle className="h-4 w-4 text-[#EF4444]" />,
  info: <Info className="h-4 w-4 text-[#06B6D4]" />,
  warning: <TriangleAlert className="h-4 w-4 text-amber-400" />,
};

const toastBorders: Record<ToastType, string> = {
  success: "border-[#22C55E]/30",
  error: "border-[#EF4444]/35",
  info: "border-[#06B6D4]/30",
  warning: "border-amber-500/30",
};

export function ToastProvider({
  children,
}: {
  readonly children: React.ReactNode;
}): React.JSX.Element {
  const [toasts, setToasts] = useState<readonly ToastMessage[]>([]);
  const prefersReducedMotion = useReducedMotion();

  const dismiss = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const notify = useCallback(
    (toast: Omit<ToastMessage, "id">) => {
      const id =
        typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
          ? crypto.randomUUID()
          : `${Date.now()}-${Math.random()}`;

      setToasts((prev) => [...prev.slice(-3), { ...toast, id }]);

      window.setTimeout(() => {
        dismiss(id);
      }, 4500);
    },
    [dismiss],
  );

  const value: ToastContextValue = {
    notify,
    success: (title, description) =>
      notify({ type: "success", title, description }),
    error: (title, description) =>
      notify({ type: "error", title, description }),
    info: (title, description) => notify({ type: "info", title, description }),
    warning: (title, description) =>
      notify({ type: "warning", title, description }),
  };

  return (
    <ToastContext.Provider value={value}>
      {children}

      <div
        aria-live="polite"
        aria-label="Notifications"
        className="pointer-events-none fixed bottom-4 right-4 z-[60] flex w-full max-w-sm flex-col gap-2.5 px-4 sm:px-0"
      >
        <AnimatePresence>
          {toasts.map((item) => (
            <motion.div
              key={item.id}
              layout
              variants={prefersReducedMotion ? undefined : toastVariants}
              initial={prefersReducedMotion ? false : "initial"}
              animate={prefersReducedMotion ? undefined : "animate"}
              exit={prefersReducedMotion ? undefined : "exit"}
              className={`pointer-events-auto flex items-start gap-3 rounded-xl border bg-[#18181F]/95 p-3.5 shadow-[0_14px_38px_-10px_rgba(0,0,0,0.85)] backdrop-blur-md ${toastBorders[item.type]}`}
            >
              <span className="mt-0.5 shrink-0" aria-hidden="true">
                {toastIcons[item.type]}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-[#FAFAFA]">
                  {item.title}
                </p>
                {item.description ? (
                  <p className="mt-0.5 text-[11px] leading-relaxed text-[#A1A1AA]">
                    {item.description}
                  </p>
                ) : null}
              </div>
              <button
                type="button"
                aria-label="Dismiss notification"
                onClick={() => dismiss(item.id)}
                className="rounded-md p-1 text-[#A1A1AA] transition-colors hover:bg-white/[0.08] hover:text-[#FAFAFA] cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error("useToast must be used within a ToastProvider.");
  }
  return ctx;
}
