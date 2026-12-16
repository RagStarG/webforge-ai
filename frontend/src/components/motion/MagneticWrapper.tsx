"use client";

import React, { useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";

export interface MagneticWrapperProps {
  readonly children: React.ReactNode;
  readonly strength?: number;
  readonly className?: string;
}

/**
 * Subtle magnetic cursor attraction for hero CTAs and primary controls.
 * Automatically disabled when prefers-reduced-motion is active.
 */
export function MagneticWrapper({
  children,
  strength = 0.22,
  className = "",
}: MagneticWrapperProps): React.JSX.Element {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  function handleMouseMove(event: React.MouseEvent<HTMLDivElement>): void {
    if (prefersReducedMotion || !ref.current) {
      return;
    }
    const rect = ref.current.getBoundingClientRect();
    const dx = event.clientX - (rect.left + rect.width / 2);
    const dy = event.clientY - (rect.top + rect.height / 2);
    setOffset({
      x: Math.max(-10, Math.min(10, dx * strength)),
      y: Math.max(-8, Math.min(8, dy * strength)),
    });
  }

  function handleMouseLeave(): void {
    setOffset({ x: 0, y: 0 });
  }

  if (prefersReducedMotion) {
    return <div className={`inline-flex ${className}`}>{children}</div>;
  }

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      animate={{ x: offset.x, y: offset.y }}
      transition={{ type: "spring", stiffness: 320, damping: 22, mass: 0.5 }}
      className={`inline-flex ${className}`}
    >
      {children}
    </motion.div>
  );
}
