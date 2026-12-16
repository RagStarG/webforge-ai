"use client";

import React, { useEffect } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
} from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { pageTransitionVariants } from "@/lib/motion";

let scrollTriggerRegistered = false;

function ensureScrollTrigger(): void {
  if (!scrollTriggerRegistered && typeof window !== "undefined") {
    gsap.registerPlugin(ScrollTrigger);
    scrollTriggerRegistered = true;
  }
}

export interface PageTransitionProps {
  readonly children: React.ReactNode;
  readonly className?: string;
}

export function PageTransition({
  children,
  className = "",
}: PageTransitionProps): React.JSX.Element {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      variants={pageTransitionVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Registers scroll-triggered reveal animations using GSAP ScrollTrigger.
 * Automatically disables motion when the user prefers reduced motion.
 */
export function useGsapScrollReveal(
  containerRef: React.RefObject<HTMLElement | null>,
  selector = "[data-gsap-reveal]",
): void {
  useEffect(() => {
    const container = containerRef.current;
    if (!container || typeof window === "undefined") {
      return;
    }

    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mediaQuery.matches) {
      return;
    }

    ensureScrollTrigger();

    const ctx = gsap.context(() => {
      const targets = gsap.utils.toArray<HTMLElement>(selector, container);
      targets.forEach((target, index) => {
        gsap.fromTo(
          target,
          { opacity: 0, y: 26 },
          {
            opacity: 1,
            y: 0,
            duration: 0.65,
            delay: (index % 4) * 0.08,
            ease: "power3.out",
            clearProps: "transform",
            scrollTrigger: {
              trigger: target,
              start: "top 88%",
              once: true,
            },
          },
        );
      });

      const parallaxTargets = gsap.utils.toArray<HTMLElement>(
        "[data-gsap-parallax]",
        container,
      );
      parallaxTargets.forEach((el) => {
        gsap.to(el, {
          yPercent: -12,
          ease: "none",
          scrollTrigger: {
            trigger: el,
            start: "top bottom",
            end: "bottom top",
            scrub: true,
          },
        });
      });
    }, container);

    return () => {
      ctx.revert();
    };
  }, [containerRef, selector]);
}

/**
 * Fixed top scroll-progress bar driven by Framer Motion's useScroll + useSpring.
 */
export function ScrollProgressBar(): React.JSX.Element | null {
  const prefersReducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    restDelta: 0.001,
  });

  if (prefersReducedMotion) {
    return null;
  }

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX }}
      className="pointer-events-none fixed top-0 right-0 left-0 z-[70] h-[2px] origin-left bg-gradient-to-r from-[#8B5CF6] via-[#06B6D4] to-[#22C55E]"
    />
  );
}

export interface TextRevealProps {
  readonly text: string;
  readonly className?: string;
  readonly delay?: number;
}

/**
 * Word-by-word scroll-triggered text reveal with subtle upward spring + blur.
 */
export function TextReveal({
  text,
  className = "",
  delay = 0,
}: TextRevealProps): React.JSX.Element {
  const prefersReducedMotion = useReducedMotion();
  const words = text.split(" ");

  if (prefersReducedMotion) {
    return <span className={className}>{text}</span>;
  }

  return (
    <motion.span
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.35 }}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: 0.055,
            delayChildren: delay,
          },
        },
      }}
      className={className}
    >
      {words.map((word, idx) => (
        <motion.span
          key={`${word}-${idx}`}
          variants={{
            hidden: { opacity: 0, y: 18, filter: "blur(6px)" },
            visible: {
              opacity: 1,
              y: 0,
              filter: "blur(0px)",
              transition: { type: "spring", damping: 24, stiffness: 130 },
            },
          }}
          className="mr-[0.26em] inline-block last:mr-0"
        >
          {word}
        </motion.span>
      ))}
    </motion.span>
  );
}

export interface ScrollRevealProps {
  readonly children: React.ReactNode;
  readonly className?: string;
  readonly delay?: number;
  readonly yOffset?: number;
}

/**
 * Smooth scroll-triggered block reveal using Framer Motion whileInView.
 */
export function ScrollReveal({
  children,
  className = "",
  delay = 0,
  yOffset = 22,
}: ScrollRevealProps): React.JSX.Element {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: yOffset, filter: "blur(4px)" }}
      whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{
        duration: 0.55,
        delay,
        ease: [0.22, 1, 0.36, 1],
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
