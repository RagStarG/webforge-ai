"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import {
  Blocks,
  Bot,
  Check,
  ChevronDown,
  Code2,
  Cpu,
  Database,
  ShieldCheck,
  TerminalSquare,
} from "lucide-react";
import { WebForgeLogo } from "@/components/brand/WebForgeLogo";
import { FramerCanvasHero } from "@/components/marketing/FramerCanvasHero";
import { CursorSpotlight } from "@/components/motion/CursorSpotlight";
import {
  PageTransition,
  ScrollReveal,
  TextReveal,
  useGsapScrollReveal,
} from "@/components/motion/MotionPrimitives";
import { TiltCard } from "@/components/motion/TiltCard";
import { SystemStatusPanel } from "@/components/system/SystemStatusPanel";
import { Button } from "@/components/ui/Button";
import CTASection from "@/components/ui/cta-section";
import Hero38 from "@/components/ui/hero-38";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { env } from "@/lib/env";

const stackEcosystem = [
  "Anthropic Claude",
  "Google Gemini",
  "OpenAI",
  "Next.js",
  "FastAPI",
  "PostgreSQL",
  "Supabase",
] as const;

const featureGrid = [
  {
    title: "Natural Language Specs",
    description:
      "Describe pages, data models, and UI workflows in plain English and convert them into structured blueprints.",
    icon: TerminalSquare,
  },
  {
    title: "Provider-Independent AI",
    description:
      "Switch freely between Anthropic Claude, Google Gemini, and OpenAI behind a unified FastAPI adapter.",
    icon: Cpu,
  },
  {
    title: "PostgreSQL Persistence",
    description:
      "Store projects, source files, templates, and token usage runs in normalized PostgreSQL tables.",
    icon: Database,
  },
  {
    title: "Supabase Auth & TOTP MFA",
    description:
      "Server-verified Bearer JWT authentication paired with OAuth, password recovery, and authenticator MFA.",
    icon: ShieldCheck,
  },
  {
    title: "Reusable UI Registry",
    description:
      "Preview installed blocks like Hero35, CTASection, and RevenueWidget live or save custom TSX snippets.",
    icon: Blocks,
  },
  {
    title: "Full-Stack Type Safety",
    description:
      "Strict TypeScript on the frontend paired with Pydantic v2 validation schemas on every API route.",
    icon: Code2,
  },
] as const;

const templateHighlights = [
  {
    name: "AI Voice Agent SaaS",
    source: "21st.dev Community",
    status: "Free",
  },
  {
    name: "Chronicle Admin & SaaS",
    source: "GitHub MIT",
    status: "Free",
  },
  {
    name: "Horizon AI Workspace",
    source: "GitHub MIT",
    status: "Free",
  },
] as const;

const faqItems = [
  {
    q: "What is WebForge AI used for?",
    a: "WebForge AI is a full-stack application builder that converts natural language prompts into real Next.js TypeScript frontends, FastAPI backends, and PostgreSQL schemas.",
  },
  {
    q: "Which AI models are currently active?",
    a: "The backend supports Anthropic Claude, Google Gemini, and OpenAI through a provider-independent adapter layer configured via environment variables.",
  },
  {
    q: "Are AI API keys ever exposed to the browser?",
    a: "No. All AI provider keys remain strictly on the FastAPI backend and are never sent to client bundles.",
  },
  {
    q: "Can I use free community templates?",
    a: "Yes. Visit the Templates Gallery inside the workspace to filter free starters from 21st.dev and MIT GitHub repositories and create PostgreSQL projects directly from them.",
  },
] as const;

export default function LandingPage(): React.JSX.Element {
  const scrollScopeRef = useRef<HTMLDivElement>(null);
  const [billingCycle, setBillingCycle] = useState<"monthly" | "yearly">(
    "monthly",
  );
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  useGsapScrollReveal(scrollScopeRef);

  const proPrice = billingCycle === "monthly" ? "$29" : "$23";
  const businessPrice = billingCycle === "monthly" ? "$99" : "$79";

  return (
    <div className="relative min-h-screen bg-[#000000] text-[#FAFAFA]">
      <CursorSpotlight />

      <main id="main-content" ref={scrollScopeRef} className="relative z-10">
        <PageTransition>
          {/* 1. Hero38 Cinematic Entry + Interactive Framer Canvas */}
          <Hero38 />

          <section className="relative overflow-hidden px-4 pb-20 pt-8 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-7xl">
              <ScrollReveal>
                <TiltCard maxTilt={2}>
                  <FramerCanvasHero />
                </TiltCard>
              </ScrollReveal>
            </div>
          </section>

          {/* 2. Ecosystem Strip */}
          <section className="border-y border-white/[0.06] bg-[#0D0D10]/70 py-10">
            <div className="mx-auto max-w-6xl px-4 text-center sm:px-6 lg:px-8 space-y-6">
              <p className="text-xs font-medium text-[#A1A1AA]">
                Powered by Modern Full-Stack &amp; AI Infrastructure
              </p>
              <div className="flex flex-wrap items-center justify-center gap-x-10 gap-y-4">
                {stackEcosystem.map((item) => (
                  <span
                    key={item}
                    className="text-sm font-semibold tracking-tight text-[#71717A] transition-colors hover:text-[#FAFAFA]"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>
          </section>

          {/* 3. 2x2 Bento Feature Showcase ("WebForge for the Modern Business") */}
          <section
            id="architecture"
            className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8 space-y-12"
          >
            <div className="mx-auto max-w-2xl text-center space-y-3">
              <h2 className="text-3xl font-semibold tracking-tight text-[#FAFAFA] sm:text-4xl">
                <TextReveal text="Engineering for the Modern Builder" />
              </h2>
              <p className="text-sm text-[#A1A1AA]">
                Everything you need to plan, generate, inspect, and persist
                real full-stack applications in one workspace.
              </p>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              {/* Bento 1: Multi-Model Gateway */}
              <div
                data-gsap-reveal
                className="rounded-2xl border border-white/[0.08] bg-[#121216] p-6 space-y-6"
              >
                <div className="relative flex h-48 items-center justify-center overflow-hidden rounded-xl border border-white/[0.07] bg-[#0A0A0C]">
                  <div className="grid grid-cols-3 gap-3 opacity-80">
                    {["Claude", "Gemini", "OpenAI", "Next.js", "FastAPI", "SQL"].map(
                      (node) => (
                        <div
                          key={node}
                          className="rounded-lg border border-white/[0.08] bg-[#16161C] px-3 py-2 text-center font-mono text-[11px] text-[#A1A1AA]"
                        >
                          {node}
                        </div>
                      ),
                    )}
                  </div>
                  <div className="absolute flex h-12 w-12 items-center justify-center rounded-2xl border border-[var(--accent-primary)]/60 bg-[#121216] shadow-[0_0_32px_var(--glow-primary)]">
                    <WebForgeLogo size={26} />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <h3 className="text-base font-semibold text-[#FAFAFA]">
                    Provider-Independent AI Gateway
                  </h3>
                  <p className="text-xs leading-relaxed text-[#A1A1AA]">
                    Route generation prompts seamlessly across Anthropic Claude,
                    Google Gemini, and OpenAI with server-side key isolation.
                  </p>
                </div>
              </div>

              {/* Bento 2: Orbital Agent Architecture */}
              <div
                data-gsap-reveal
                className="rounded-2xl border border-white/[0.08] bg-[#121216] p-6 space-y-6"
              >
                <div className="relative flex h-48 items-center justify-center overflow-hidden rounded-xl border border-white/[0.07] bg-[#0A0A0C]">
                  <div className="h-40 w-40 rounded-full border border-white/[0.06]" />
                  <div className="absolute h-28 w-28 rounded-full border border-white/[0.08]" />
                  <div
                    className="absolute flex h-12 w-12 items-center justify-center rounded-full text-white shadow-[0_0_36px_var(--glow-primary)]"
                    style={{ background: "var(--accent-primary)" }}
                  >
                    <Bot className="h-5 w-5" />
                  </div>
                  <span className="absolute top-5 left-12 rounded-full border border-white/10 bg-[#16161C] px-2.5 py-0.5 text-[10px] text-[#FAFAFA]">
                    Planner
                  </span>
                  <span className="absolute bottom-6 left-10 rounded-full border border-white/10 bg-[#16161C] px-2.5 py-0.5 text-[10px] text-[#FAFAFA]">
                    Frontend
                  </span>
                  <span className="absolute top-6 right-10 rounded-full border border-white/10 bg-[#16161C] px-2.5 py-0.5 text-[10px] text-[#FAFAFA]">
                    Backend
                  </span>
                  <span className="absolute bottom-5 right-12 rounded-full border border-white/10 bg-[#16161C] px-2.5 py-0.5 text-[10px] text-[#FAFAFA]">
                    Security
                  </span>
                </div>
                <div className="space-y-1.5">
                  <h3 className="text-base font-semibold text-[#FAFAFA]">
                    Specialized Agent Orchestration
                  </h3>
                  <p className="text-xs leading-relaxed text-[#A1A1AA]">
                    Planner, UI/UX, Frontend, Backend, and Security agents
                    coordinate cleanly with scoped permissions and validation.
                  </p>
                </div>
              </div>

              {/* Bento 3: Curated Community Templates */}
              <div
                data-gsap-reveal
                className="rounded-2xl border border-white/[0.08] bg-[#121216] p-6 space-y-6"
              >
                <div className="flex h-48 flex-col justify-center gap-2.5 rounded-xl border border-white/[0.07] bg-[#0A0A0C] p-4">
                  {templateHighlights.map((tpl) => (
                    <div
                      key={tpl.name}
                      className="flex items-center justify-between rounded-lg border border-white/[0.07] bg-[#141419] px-3.5 py-2.5"
                    >
                      <div>
                        <p className="text-xs font-medium text-[#FAFAFA]">
                          {tpl.name}
                        </p>
                        <p className="text-[10px] text-[#A1A1AA]">
                          {tpl.source}
                        </p>
                      </div>
                      <StatusBadge tone="success" label={tpl.status} />
                    </div>
                  ))}
                </div>
                <div className="space-y-1.5">
                  <h3 className="text-base font-semibold text-[#FAFAFA]">
                    Free Templates &amp; Component Library
                  </h3>
                  <p className="text-xs leading-relaxed text-[#A1A1AA]">
                    Launch projects directly from curated 21st.dev and MIT
                    open-source templates stored in PostgreSQL.
                  </p>
                </div>
              </div>

              {/* Bento 4: Live Platform Diagnostics */}
              <div
                data-gsap-reveal
                className="rounded-2xl border border-white/[0.08] bg-[#121216] p-6 space-y-4"
              >
                <SystemStatusPanel />
              </div>
            </div>
          </section>

          {/* 4. 3x2 Symmetrical Feature Grid */}
          <section
            id="features"
            className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8 space-y-12"
          >
            <div className="mx-auto max-w-2xl text-center space-y-3">
              <h2 className="text-3xl font-semibold tracking-tight text-[#FAFAFA] sm:text-4xl">
                <TextReveal text="Development Reimagined for the Future You" />
              </h2>
              <p className="text-sm text-[#A1A1AA]">
                Every core primitive is designed for real code ownership,
                security, and production scalability.
              </p>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {featureGrid.map(({ title, description, icon: Icon }) => (
                <div
                  key={title}
                  data-gsap-reveal
                  className="group relative overflow-hidden rounded-2xl border border-white/[0.08] bg-[#121216] p-6 text-center transition-colors hover:border-[var(--accent-primary)]/45"
                >
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-12 left-1/2 h-24 w-36 -translate-x-1/2 rounded-full blur-2xl opacity-35 transition-opacity group-hover:opacity-65"
                    style={{ background: "var(--accent-primary)" }}
                  />
                  <span className="relative mx-auto flex h-11 w-11 items-center justify-center rounded-xl border border-white/[0.1] bg-[#18181D] text-[var(--accent-primary)]">
                    <Icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-5 text-sm font-semibold text-[#FAFAFA]">
                    {title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#A1A1AA]">
                    {description}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* 5. Pricing Section with Monthly / Yearly Toggle */}
          <section
            id="pricing"
            className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8 space-y-10"
          >
            <div className="mx-auto max-w-2xl text-center space-y-4">
              <h2 className="text-3xl font-semibold tracking-tight text-[#FAFAFA] sm:text-4xl">
                <TextReveal text="Flexible Plans for Every Need and Budget" />
              </h2>
              <p className="text-sm text-[#A1A1AA]">
                Start free with your own keys or scale with managed team
                governance.
              </p>

              <div className="inline-flex items-center gap-1 rounded-full border border-white/[0.1] bg-[#121216] p-1">
                <button
                  type="button"
                  onClick={() => setBillingCycle("monthly")}
                  className={`rounded-full px-4 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                    billingCycle === "monthly"
                      ? "bg-[var(--accent-primary)] text-white"
                      : "text-[#A1A1AA] hover:text-[#FAFAFA]"
                  }`}
                >
                  Monthly
                </button>
                <button
                  type="button"
                  onClick={() => setBillingCycle("yearly")}
                  className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                    billingCycle === "yearly"
                      ? "bg-[var(--accent-primary)] text-white"
                      : "text-[#A1A1AA] hover:text-[#FAFAFA]"
                  }`}
                >
                  <span>Yearly</span>
                  <span className="rounded-full bg-black/25 px-1.5 py-0.5 text-[10px]">
                    -20%
                  </span>
                </button>
              </div>
            </div>

            <div className="grid gap-6 lg:grid-cols-3">
              {/* Free Plan */}
              <div
                data-gsap-reveal
                className="flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#121216] p-7"
              >
                <div className="space-y-4">
                  <p className="text-sm font-semibold text-[#FAFAFA]">
                    Free Plan
                  </p>
                  <p className="text-3xl font-semibold text-[#FAFAFA]">Free</p>
                  <p className="text-xs text-[#A1A1AA]">
                    Explore the workspace and test local AI generation.
                  </p>
                  <ul className="space-y-2.5 pt-4 border-t border-white/[0.08] text-xs text-[#FAFAFA]/85">
                    {[
                      "Core project management",
                      "Free templates & component registry",
                      "Bring your own Claude / Gemini / OpenAI key",
                    ].map((feat) => (
                      <li key={feat} className="flex items-center gap-2">
                        <Check className="h-3.5 w-3.5 text-[#22C55E]" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <Link href="/dashboard" className="mt-8 block">
                  <Button variant="secondary" className="w-full rounded-full">
                    Start Free
                  </Button>
                </Link>
              </div>

              {/* Featured Pro Plan with Warm Top-Glow Gradient */}
              <div
                data-gsap-reveal
                className="relative flex flex-col justify-between overflow-hidden rounded-2xl border border-[var(--accent-primary)]/50 bg-[#151318] p-7 shadow-[0_24px_60px_-20px_var(--glow-primary)]"
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-24 left-1/2 h-44 w-72 -translate-x-1/2 rounded-full blur-3xl opacity-45"
                  style={{ background: "var(--accent-primary)" }}
                />
                <div className="relative space-y-4">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-semibold text-[#FAFAFA]">
                      Pro Plan
                    </p>
                    <StatusBadge tone="accent" label="Popular" />
                  </div>
                  <div className="flex items-baseline gap-1">
                    <span className="text-4xl font-semibold text-[#FAFAFA]">
                      {proPrice}
                    </span>
                    <span className="text-xs text-[#A1A1AA]">/Month</span>
                  </div>
                  <p className="text-xs text-[#A1A1AA]">
                    For builders shipping full-stack Next.js &amp; FastAPI apps.
                  </p>
                  <ul className="space-y-2.5 pt-4 border-t border-white/[0.08] text-xs text-[#FAFAFA]/90">
                    {[
                      "Higher generation quotas",
                      "Full-stack Next.js + FastAPI codegen",
                      "IDE diff workflows & preview",
                      "GitHub repository synchronization",
                    ].map((feat) => (
                      <li key={feat} className="flex items-center gap-2">
                        <Check className="h-3.5 w-3.5 text-[#22C55E]" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <Link href="/auth" className="relative mt-8 block">
                  <Button variant="primary" className="w-full rounded-full">
                    Start a Project
                  </Button>
                </Link>
              </div>

              {/* Enterprise / Business Plan */}
              <div
                data-gsap-reveal
                className="flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#121216] p-7"
              >
                <div className="space-y-4">
                  <p className="text-sm font-semibold text-[#FAFAFA]">
                    Business Plan
                  </p>
                  <div className="flex items-baseline gap-1">
                    <span className="text-4xl font-semibold text-[#FAFAFA]">
                      {businessPrice}
                    </span>
                    <span className="text-xs text-[#A1A1AA]">/Month</span>
                  </div>
                  <p className="text-xs text-[#A1A1AA]">
                    For engineering teams requiring RBAC and security audits.
                  </p>
                  <ul className="space-y-2.5 pt-4 border-t border-white/[0.08] text-xs text-[#FAFAFA]/85">
                    {[
                      "Shared workspaces & RBAC",
                      "Security Center & audit logs",
                      "Priority Vercel / AWS deployments",
                      "Higher execution resource limits",
                    ].map((feat) => (
                      <li key={feat} className="flex items-center gap-2">
                        <Check className="h-3.5 w-3.5 text-[#22C55E]" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <Link href="/auth" className="mt-8 block">
                  <Button variant="secondary" className="w-full rounded-full">
                    Configure Team
                  </Button>
                </Link>
              </div>
            </div>
          </section>

          {/* 6. 2-Column Split FAQ Section */}
          <section
            id="faq"
            className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8"
          >
            <div className="grid gap-10 lg:grid-cols-12">
              <div className="lg:col-span-5 space-y-3">
                <h2 className="text-3xl font-semibold tracking-tight text-[#FAFAFA]">
                  <TextReveal text="Your Questions, Everything You Need" />
                </h2>
                <p className="text-sm leading-relaxed text-[#A1A1AA]">
                  Clear answers about code ownership, AI provider isolation,
                  database storage, and starter templates.
                </p>
              </div>

              <div className="space-y-3 lg:col-span-7">
                {faqItems.map((item, index) => {
                  const isOpen = openFaqIndex === index;
                  return (
                    <div
                      key={item.q}
                      className="rounded-xl border border-white/[0.08] bg-[#121216]"
                    >
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() =>
                          setOpenFaqIndex(isOpen ? null : index)
                        }
                        className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left cursor-pointer"
                      >
                        <span className="text-sm font-medium text-[#FAFAFA]">
                          {index + 1}. {item.q}
                        </span>
                        <ChevronDown
                          className={`h-4 w-4 shrink-0 text-[#A1A1AA] transition-transform ${
                            isOpen ? "rotate-180" : ""
                          }`}
                        />
                      </button>
                      {isOpen ? (
                        <p className="border-t border-white/[0.06] px-5 py-4 text-xs leading-relaxed text-[#A1A1AA]">
                          {item.a}
                        </p>
                      ) : null}
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          {/* 7. Final CTA */}
          <section className="border-t border-white/[0.06]">
            <CTASection
              badge="WebForge AI · Ready to Build"
              headingLine1="Ready to forge your next app."
              headingHighlight="real code."
              subtext="Open the developer dashboard, connect your PostgreSQL database, and generate full-stack code with Claude, Gemini, or OpenAI."
              primaryCTA={{
                label: "Launch Developer Dashboard",
                href: "/dashboard",
              }}
              secondaryCTA={{
                label: "Open AI Studio",
                href: "/studio",
              }}
            />
          </section>
        </PageTransition>
      </main>

      <footer className="border-t border-white/[0.08] bg-[#0A0A0C]">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <div className="space-y-1">
            <div className="flex items-center gap-2.5 text-sm font-semibold text-[#FAFAFA]">
              <WebForgeLogo size={24} />
              <span>WebForge AI</span>
            </div>
            <p className="text-xs text-[#A1A1AA]">
              Your Ideas. Your AI. Your Website.
            </p>
          </div>

          <nav
            aria-label="Footer links"
            className="flex flex-wrap items-center gap-6 text-xs text-[#A1A1AA]"
          >
            <Link href="/dashboard" className="hover:text-[#FAFAFA]">
              Dashboard
            </Link>
            <Link href="/projects" className="hover:text-[#FAFAFA]">
              Projects
            </Link>
            <Link href="/studio" className="hover:text-[#FAFAFA]">
              AI Studio
            </Link>
            <Link href="/workspace/templates" className="hover:text-[#FAFAFA]">
              Templates
            </Link>
            <Link href="/auth" className="hover:text-[#FAFAFA]">
              Authentication
            </Link>
            <a
              href={`${env.apiBaseUrl}/docs`}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#FAFAFA]"
            >
              API Docs
            </a>
          </nav>
        </div>
      </footer>
    </div>
  );
}
