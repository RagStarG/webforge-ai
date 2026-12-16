"use client";

import React, { useEffect } from "react";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "framer-motion";

/**
 * Smooth 60fps GPU-composited cursor-tracking ambient spotlight across the viewport.
 */
export function CursorSpotlight(): React.JSX.Element | null {
  const prefersReducedMotion = useReducedMotion();
  const mouseX = useMotionValue(-400);
  const mouseY = useMotionValue(-400);

  const smoothX = useSpring(mouseX, { stiffness: 180, damping: 28, mass: 0.4 });
  const smoothY = useSpring(mouseY, { stiffness: 180, damping: 28, mass: 0.4 });

  const background = useMotionTemplate`radial-gradient(460px circle at ${smoothX}px ${smoothY}px, var(--glow-primary), transparent 72%)`;

  useEffect(() => {
    if (prefersReducedMotion) {
      return;
    }

    function handlePointerMove(event: PointerEvent): void {
      mouseX.set(event.clientX);
      mouseY.set(event.clientY);
    }

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
    };
  }, [mouseX, mouseY, prefersReducedMotion]);

  if (prefersReducedMotion) {
    return null;
  }

  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-30 opacity-45"
      style={{ background }}
    />
  );
}
