"use client";

import React from "react";
import Link from "next/link";
import { motion, type Variants } from "framer-motion";
import { ArrowRight, ChevronDown } from "lucide-react";
import LogoIcon from "@/assets/logo-icon";

export interface Hero38Props {
  readonly brandName?: string;
  readonly badgeText?: string;
  readonly headlineLine1?: string;
  readonly headlineLine2?: string;
  readonly subtitle?: string;
  readonly primaryCtaLabel?: string;
  readonly primaryCtaHref?: string;
  readonly secondaryCtaLabel?: string;
  readonly secondaryCtaHref?: string;
  readonly navCtaLabel?: string;
  readonly navCtaHref?: string;
}

export default function Hero38({
  brandName = "WebForge AI",
  badgeText = "8 AI Providers · BYOK & Live Studio",
  headlineLine1 = "Turn Your Ideas Into",
  headlineLine2 = "Production Websites",
  subtitle = "Describe your product in natural language, generate real full-stack code across 8 AI models, preview it live side-by-side, and persist to PostgreSQL.",
  primaryCtaLabel = "Start Building",
  primaryCtaHref = "/studio",
  secondaryCtaLabel = "Open Dashboard",
  secondaryCtaHref = "/dashboard",
  navCtaLabel = "Sign In",
  navCtaHref = "/auth",
}: Hero38Props): React.JSX.Element {
  // Nav: drops from top with blur
  const navVariants: Variants = {
    hidden: { opacity: 0, y: -20, filter: "blur(8px)" },
    show: {
      opacity: 1,
      y: 0,
      filter: "blur(0px)",
      transition: { type: "spring", damping: 22, stiffness: 180, delay: 0.05 },
    },
  };

  // Background: slow fade in with scale down
  const bgVariants: Variants = {
    hidden: { opacity: 0, scale: 1.05 },
    show: {
      opacity: 1,
      scale: 1,
      transition: { duration: 1.8, ease: [0.22, 1, 0.36, 1], delay: 0 },
    },
  };

  // Container for stagger
  const contentContainerVariants: Variants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.15, delayChildren: 0.3 },
    },
  };

  // General item rise up
  const itemVariants: Variants = {
    hidden: { opacity: 0, y: 20, filter: "blur(8px)" },
    show: {
      opacity: 1,
      y: 0,
      filter: "blur(0px)",
      transition: { type: "spring", damping: 24, stiffness: 100 },
    },
  };

  // Title lines: more dramatic rise up
  const titleLineVariants: Variants = {
    hidden: { opacity: 0, y: 40, filter: "blur(12px)" },
    show: {
      opacity: 1,
      y: 0,
      filter: "blur(0px)",
      transition: { type: "spring", damping: 28, stiffness: 80, mass: 1.2 },
    },
  };

  const navLinks = [
    { name: "Features", href: "#architecture", dropdown: true },
    { name: "Templates", href: "/workspace/templates", dropdown: false },
    { name: "Pricing", href: "#pricing", dropdown: true },
    { name: "FAQs", href: "#faq", dropdown: false },
  ] as const;

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-[#09090B] font-sans antialiased selection:bg-white/20 selection:text-white">
      {/* Background Image */}
      <motion.div
        variants={bgVariants}
        initial="hidden"
        animate="show"
        className="pointer-events-none absolute inset-0 z-0 will-change-transform select-none"
      >
        <img
          src="https://assets.watermelon.sh/bg-hero-38.avif"
          alt="Astronaut looking at a glowing planet"
          className="h-full w-full translate-y-20 object-cover object-bottom"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/45 via-black/20 to-[#09090B]" />
      </motion.div>

      <div className="relative z-10 flex min-h-screen flex-col">
        {/* Navigation */}
        <motion.nav
          variants={navVariants}
          initial="hidden"
          animate="show"
          className="flex w-full items-center justify-between px-6 py-5 sm:px-8 md:px-12 lg:px-16"
        >
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5 text-white">
            <LogoIcon className="size-8" />
            <span className="text-lg font-medium tracking-wide">
              {brandName}
            </span>
          </Link>

          {/* Links */}
          <div className="hidden items-center gap-8 md:flex">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                className="group flex min-h-[40px] items-center gap-1.5 text-[14px] font-medium text-white/80 transition-colors duration-200 hover:text-white"
              >
                {link.name}
                {link.dropdown && (
                  <ChevronDown className="h-3.5 w-3.5 opacity-70 transition-transform duration-200 group-hover:rotate-180" />
                )}
              </Link>
            ))}
          </div>

          {/* CTA */}
          <Link
            href={navCtaHref}
            className="group flex min-h-10 items-center gap-2 rounded-lg bg-zinc-200 px-5 py-2 text-sm font-medium text-black shadow-[inset_0_2px_0_1px_rgba(255,255,255,0.5),inset_0px_-2px_0px_1px_rgba(0,0,0,0.3)] transition-[transform,background-color] duration-150 ease-out hover:bg-white/90 active:scale-[0.96]"
          >
            {navCtaLabel}
            <ArrowRight className="h-4 w-4 text-black/80 transition-transform duration-150 ease-out group-hover:translate-x-0.5" />
          </Link>
        </motion.nav>

        {/* Main Content */}
        <main className="flex flex-1 flex-col items-center justify-start px-6 text-center">
          <motion.div
            variants={contentContainerVariants}
            initial="hidden"
            animate="show"
            className="flex max-w-[820px] flex-col items-center pt-12 xl:pt-20"
          >
            {/* Trusted Badge */}
            <motion.div
              variants={itemVariants}
              className="will-change-transform"
            >
              <div className="flex items-center gap-2 rounded-full bg-white px-4 py-1 shadow-[0_2px_8px_rgba(0,0,0,0.15)]">
                <span className="size-1.5 rounded-full bg-black/80" />
                <span className="text-xs font-medium text-black">
                  {badgeText}
                </span>
              </div>
            </motion.div>

            {/* Headline */}
            <motion.h1 className="mt-4 text-[2.75rem] leading-[1.08] font-normal tracking-[-0.02em] text-balance text-white sm:text-[3.5rem] md:text-[4.5rem] lg:text-[5rem]">
              <motion.span
                variants={titleLineVariants}
                className="block will-change-transform"
              >
                {headlineLine1}
              </motion.span>
              <motion.span
                variants={titleLineVariants}
                className="block will-change-transform"
              >
                {headlineLine2}
              </motion.span>
            </motion.h1>

            {/* Subtitle */}
            <motion.p
              variants={itemVariants}
              className="mt-4 max-w-[600px] text-sm leading-[1.6] font-normal text-pretty text-zinc-200 will-change-transform sm:text-[18px]"
            >
              {subtitle}
            </motion.p>

            {/* Buttons */}
            <motion.div
              variants={itemVariants}
              className="mt-10 flex w-full flex-col gap-4 will-change-transform sm:w-auto sm:flex-row"
            >
              <Link
                href={primaryCtaHref}
                className="text-md flex min-h-[48px] items-center justify-center rounded-lg bg-white px-8 py-3 font-medium text-black shadow-[inset_0_2px_2px_1px_rgba(255,255,255,0.3),inset_0px_-2px_2px_1px_rgba(0,0,0,0.1)] transition-[transform,background-color] duration-150 ease-out hover:bg-white/90 active:scale-[0.96] sm:w-auto"
              >
                {primaryCtaLabel}
              </Link>
              <Link
                href={secondaryCtaHref}
                className="text-md flex min-h-[48px] items-center justify-center rounded-lg border-2 border-white/50 bg-white/5 px-8 py-3 font-medium text-white backdrop-blur-md transition-[transform,background-color,border-color] duration-150 ease-out hover:border-white/40 hover:bg-white/10 active:scale-[0.96] sm:w-auto"
              >
                {secondaryCtaLabel}
              </Link>
            </motion.div>
          </motion.div>
        </main>
      </div>
    </div>
  );
}
