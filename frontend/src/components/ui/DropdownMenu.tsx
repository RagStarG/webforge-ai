"use client";

import React, { useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { dropdownMenuVariants } from "@/lib/motion";

export interface DropdownMenuItem {
  readonly id: string;
  readonly label: string;
  readonly description?: string;
  readonly icon?: React.ReactNode;
  readonly danger?: boolean;
  readonly disabled?: boolean;
  readonly onSelect: () => void;
}

export interface DropdownMenuProps {
  readonly trigger: React.ReactNode;
  readonly items: readonly DropdownMenuItem[];
  readonly align?: "left" | "right";
  readonly ariaLabel: string;
  readonly className?: string;
}

export function DropdownMenu({
  trigger,
  items,
  align = "right",
  ariaLabel,
  className = "",
}: DropdownMenuProps): React.JSX.Element {
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const menuId = useId();
  const prefersReducedMotion = useReducedMotion();

  const enabledIndices = items
    .map((item, index) => (item.disabled ? -1 : index))
    .filter((index) => index !== -1);

  useEffect(() => {
    if (!open) {
      return;
    }

    function handleClickOutside(event: MouseEvent): void {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent): void {
      if (event.key === "Escape") {
        event.preventDefault();
        setOpen(false);
        triggerRef.current?.focus();
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  useEffect(() => {
    if (open) {
      const firstEnabled = enabledIndices[0] ?? 0;
      setActiveIndex(firstEnabled);
      requestAnimationFrame(() => {
        itemRefs.current[firstEnabled]?.focus();
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  function moveFocus(direction: "next" | "prev" | "first" | "last"): void {
    if (enabledIndices.length === 0) {
      return;
    }
    const currentPos = enabledIndices.indexOf(activeIndex);
    let nextIndex = enabledIndices[0] ?? 0;

    if (direction === "first") {
      nextIndex = enabledIndices[0] ?? 0;
    } else if (direction === "last") {
      nextIndex = enabledIndices[enabledIndices.length - 1] ?? 0;
    } else if (direction === "next") {
      const nextPos = currentPos === -1 ? 0 : (currentPos + 1) % enabledIndices.length;
      nextIndex = enabledIndices[nextPos] ?? 0;
    } else {
      const prevPos =
        currentPos <= 0 ? enabledIndices.length - 1 : currentPos - 1;
      nextIndex = enabledIndices[prevPos] ?? 0;
    }

    setActiveIndex(nextIndex);
    itemRefs.current[nextIndex]?.focus();
  }

  function handleMenuKeyDown(event: React.KeyboardEvent<HTMLDivElement>): void {
    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        moveFocus("next");
        break;
      case "ArrowUp":
        event.preventDefault();
        moveFocus("prev");
        break;
      case "Home":
        event.preventDefault();
        moveFocus("first");
        break;
      case "End":
        event.preventDefault();
        moveFocus("last");
        break;
      case "Tab":
        setOpen(false);
        break;
    }
  }

  return (
    <div ref={containerRef} className={`relative inline-flex ${className}`}>
      <button
        ref={triggerRef}
        type="button"
        aria-label={ariaLabel}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        onClick={() => setOpen((prev) => !prev)}
        className="inline-flex items-center justify-center rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B5CF6] cursor-pointer"
      >
        {trigger}
      </button>

      <AnimatePresence>
        {open ? (
          <motion.div
            id={menuId}
            role="menu"
            aria-label={ariaLabel}
            variants={prefersReducedMotion ? undefined : dropdownMenuVariants}
            initial={prefersReducedMotion ? false : "initial"}
            animate={prefersReducedMotion ? undefined : "animate"}
            exit={prefersReducedMotion ? undefined : "exit"}
            onKeyDown={handleMenuKeyDown}
            className={`absolute top-full z-50 mt-2 min-w-52 rounded-xl border border-white/12 bg-[#18181F] p-1.5 shadow-[0_18px_48px_-12px_rgba(0,0,0,0.85)] ${
              align === "right" ? "right-0" : "left-0"
            }`}
          >
            {items.map((item, index) => (
              <button
                key={item.id}
                ref={(el) => {
                  itemRefs.current[index] = el;
                }}
                type="button"
                role="menuitem"
                disabled={item.disabled}
                tabIndex={activeIndex === index ? 0 : -1}
                onClick={() => {
                  if (item.disabled) {
                    return;
                  }
                  setOpen(false);
                  item.onSelect();
                  triggerRef.current?.focus();
                }}
                className={`flex w-full items-start gap-2.5 rounded-lg px-3 py-2 text-left text-xs transition-colors focus:outline-none focus:bg-white/[0.08] disabled:pointer-events-none disabled:opacity-45 cursor-pointer ${
                  item.danger
                    ? "text-[#FCA5A5] hover:bg-[#EF4444]/15 hover:text-[#FEE2E2]"
                    : "text-[#FAFAFA]/90 hover:bg-white/[0.07] hover:text-[#FAFAFA]"
                }`}
              >
                {item.icon ? (
                  <span className="mt-0.5 shrink-0 opacity-85" aria-hidden="true">
                    {item.icon}
                  </span>
                ) : null}
                <span className="min-w-0 flex-1">
                  <span className="block font-medium">{item.label}</span>
                  {item.description ? (
                    <span className="mt-0.5 block text-[11px] text-[#A1A1AA]">
                      {item.description}
                    </span>
                  ) : null}
                </span>
              </button>
            ))}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
