"use client";

import React, { useEffect, useRef, useState } from "react";

export interface BubbleCursorProps {
  readonly wrapperElement?: HTMLElement | null;
  readonly zIndex?: number;
}

class Particle {
  lifeSpan: number;
  initialLifeSpan: number;
  velocity: { x: number; y: number };
  position: { x: number; y: number };
  baseDimension: number;

  constructor(x: number, y: number) {
    this.initialLifeSpan = Math.floor(Math.random() * 60 + 60);
    this.lifeSpan = this.initialLifeSpan;
    this.velocity = {
      x: (Math.random() < 0.5 ? -1 : 1) * (Math.random() / 10),
      y: -0.4 + Math.random() * -1,
    };
    this.position = { x, y };
    this.baseDimension = 4;
  }

  update(context: CanvasRenderingContext2D): void {
    this.position.x += this.velocity.x;
    this.position.y += this.velocity.y;
    this.velocity.x += ((Math.random() < 0.5 ? -1 : 1) * 2) / 75;
    this.velocity.y -= Math.random() / 600;
    this.lifeSpan--;

    const scale =
      0.2 + (this.initialLifeSpan - this.lifeSpan) / this.initialLifeSpan;

    context.fillStyle = "rgba(230, 241, 247, 0.75)";
    context.strokeStyle = "#3a92c5";
    context.beginPath();
    context.arc(
      this.position.x - (this.baseDimension / 2) * scale,
      this.position.y - this.baseDimension / 2,
      this.baseDimension * scale,
      0,
      2 * Math.PI,
    );
    context.stroke();
    context.fill();
    context.closePath();
  }
}

export function BubbleCursor({
  wrapperElement,
  zIndex = 60,
}: BubbleCursorProps): React.JSX.Element | null {
  const [mounted, setMounted] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const cursorRef = useRef({ x: 0, y: 0 });
  const animationFrameRef = useRef<number | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) {
      return;
    }
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    );
    if (prefersReducedMotion.matches) {
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }

    const context = canvas.getContext("2d");
    if (!context) {
      return;
    }

    const syncSize = (): void => {
      if (!canvasRef.current) {
        return;
      }
      if (wrapperElement) {
        canvasRef.current.width = wrapperElement.clientWidth;
        canvasRef.current.height = wrapperElement.clientHeight;
      } else {
        canvasRef.current.width = window.innerWidth;
        canvasRef.current.height = window.innerHeight;
      }
    };

    syncSize();

    const addParticle = (x: number, y: number): void => {
      particlesRef.current.push(new Particle(x, y));
    };

    const onTouchMove = (e: TouchEvent): void => {
      for (let i = 0; i < e.touches.length; i++) {
        const touch = e.touches[i];
        if (touch) {
          addParticle(touch.clientX, touch.clientY);
        }
      }
    };

    const onMouseMove = (e: MouseEvent): void => {
      if (wrapperElement) {
        const boundingRect = wrapperElement.getBoundingClientRect();
        cursorRef.current.x = e.clientX - boundingRect.left;
        cursorRef.current.y = e.clientY - boundingRect.top;
      } else {
        cursorRef.current.x = e.clientX;
        cursorRef.current.y = e.clientY;
      }
      addParticle(cursorRef.current.x, cursorRef.current.y);
    };

    const updateParticles = (): void => {
      if (particlesRef.current.length === 0) {
        return;
      }

      context.clearRect(0, 0, canvas.width, canvas.height);

      for (let i = 0; i < particlesRef.current.length; i++) {
        particlesRef.current[i]?.update(context);
      }

      for (let i = particlesRef.current.length - 1; i >= 0; i--) {
        const particle = particlesRef.current[i];
        if (particle && particle.lifeSpan < 0) {
          particlesRef.current.splice(i, 1);
        }
      }

      if (particlesRef.current.length === 0) {
        context.clearRect(0, 0, canvas.width, canvas.height);
      }
    };

    const loop = (): void => {
      updateParticles();
      animationFrameRef.current = requestAnimationFrame(loop);
    };

    const targetElement = wrapperElement ?? window;
    targetElement.addEventListener("mousemove", onMouseMove as EventListener);
    targetElement.addEventListener("touchmove", onTouchMove as EventListener, {
      passive: true,
    });
    targetElement.addEventListener("touchstart", onTouchMove as EventListener, {
      passive: true,
    });
    window.addEventListener("resize", syncSize);

    loop();

    return () => {
      if (animationFrameRef.current !== null) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      targetElement.removeEventListener(
        "mousemove",
        onMouseMove as EventListener,
      );
      targetElement.removeEventListener(
        "touchmove",
        onTouchMove as EventListener,
      );
      targetElement.removeEventListener(
        "touchstart",
        onTouchMove as EventListener,
      );
      window.removeEventListener("resize", syncSize);
    };
  }, [mounted, wrapperElement]);

  if (!mounted) {
    return null;
  }

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={
        wrapperElement
          ? "pointer-events-none absolute top-0 left-0"
          : "pointer-events-none fixed top-0 left-0"
      }
      style={{ zIndex }}
    />
  );
}

export default BubbleCursor;
