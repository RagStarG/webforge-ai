"use client";

import React, { useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";

export interface TiltCardProps {
  readonly children: React.ReactNode;
  readonly className?: string;
  readonly maxTilt?: number;
}

/**
 * Interactive 3D perspective card with cursor-tracking radial spotlight.
 * Automatically disables tilt/motion when prefers-reduced-motion is active.
 */
export function TiltCard({
  children,
  className = "",
  maxTilt = 4.5,
}: TiltCardProps): React.JSX.Element {
  const cardRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0 });
  const [spot, setSpot] = useState({ x: 50, y: 50, active: false });

  function handleMouseMove(event: React.MouseEvent<HTMLDivElement>): void {
    if (prefersReducedMotion || !cardRef.current) {
      return;
    }
    const rect = cardRef.current.getBoundingClientRect();
    const xPct = ((event.clientX - rect.left) / rect.width) * 100;
    const yPct = ((event.clientY - rect.top) / rect.height) * 100;
    const xNorm = xPct / 100 - 0.5;
    const yNorm = yPct / 100 - 0.5;

    setTilt({
      rotateX: Number((-yNorm * maxTilt * 2).toFixed(2)),
      rotateY: Number((xNorm * maxTilt * 2).toFixed(2)),
    });
    setSpot({ x: xPct, y: yPct, active: true });
  }

  function handleMouseLeave(): void {
    setTilt({ rotateX: 0, rotateY: 0 });
    setSpot((prev) => ({ ...prev, active: false }));
  }

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <div style={{ perspective: "1000px" }} className="h-full">
      <motion.div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        animate={{ rotateX: tilt.rotateX, rotateY: tilt.rotateY }}
        transition={{ type: "spring", stiffness: 260, damping: 24, mass: 0.6 }}
        style={{ transformStyle: "preserve-3d" }}
        className={`relative h-full overflow-hidden rounded-xl ${className}`}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 transition-opacity duration-300"
          style={{
            opacity: spot.active ? 1 : 0,
            background: `radial-gradient(280px circle at ${spot.x}% ${spot.y}%, var(--glow-primary), transparent 70%)`,
          }}
        />
        <div className="relative z-20 h-full">{children}</div>
      </motion.div>
    </div>
  );
}
