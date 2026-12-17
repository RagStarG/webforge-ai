"use client";

import React from "react";
import { CursorSpotlight } from "@/components/motion/CursorSpotlight";
import { PageTransition } from "@/components/motion/MotionPrimitives";
import Hero38 from "@/components/ui/hero-38";
import TesselAgentLanding from "@/components/ui/tessel-agent-landing";

export default function LandingPage(): React.JSX.Element {
  return (
    <div className="relative min-h-screen bg-[#09090B] text-[#FAFAFA]">
      <CursorSpotlight />

      <PageTransition>
        {/* Top Hero */}
        <Hero38 />

        {/* Interactive Pixel-Mosaic Inner Experience (Tessel Architecture) */}
        <TesselAgentLanding
          embedInnerOnly
          brand="WebForge AI"
          theme="dark"
          themeToggle={false}
          palette={{
            stops: ["#1e1b4b", "#4c1d95", "#8b5cf6", "#06b6d4"],
            accent: "#8b5cf6",
          }}
          hero={{
            prompt: {
              label: "Describe your website or full-stack app",
              placeholder:
                "Build a luxury watch brand site in HTML, CSS & JS with interactive 3D-inspired showcase...",
              suggestions: [
                "Luxury watch store in HTML, CSS & JS",
                "SaaS analytics dashboard with pricing",
                "Developer portfolio with dark theme",
                "AI voice agent landing page",
              ],
              models: [
                "Gemini 3.5 Flash Lite",
                "NVIDIA NIM Qwen4",
                "Claude Sonnet 4",
                "Groq Llama 3.3",
              ],
            },
          }}
          logos={null}
          stats={null}
          caseStudy={null}
          testimonials={null}
          problem={{
            kicker: "Why WebForge AI",
            title: "Most AI builders stop at *static mockups.*",
            items: [
              {
                title: "Pure HTML, CSS & JS or React",
                text: "Generate clean, self-contained HTML5, CSS, and vanilla JS by default — or request React & TypeScript when your stack needs it.",
                icon: "layers",
              },
              {
                title: "8 AI Providers + BYOK Vault",
                text: "Connect your own Fernet-encrypted API keys for Gemini, NVIDIA NIM, Groq, Kimi, DeepSeek, OpenRouter, Claude, or OpenAI.",
                icon: "steps",
              },
              {
                title: "Real PostgreSQL Persistence",
                text: "Save generated websites directly to My Projects, inspect source files, preview live side-by-side, and deploy to Vercel.",
                icon: "eye",
              },
            ],
          }}
          solution={{
            kicker: "Architecture",
            title: "One workspace from prompt to production.",
            features: [
              {
                kicker: "01 / AI Website Studio",
                title: "Describe your site, preview it live side-by-side",
                text: "Write a natural-language prompt on the left and watch your site render immediately in desktop, tablet, or mobile viewports.",
                points: [
                  "Pure HTML, CSS & JS output by default",
                  "On-demand React/TSX live compilation",
                  "One-click Save as Project to PostgreSQL",
                ],
                visual: "builder",
              },
              {
                kicker: "02 / 8-Provider BYOK Engine",
                title: "Bring your own encrypted keys for any model",
                text: "Never get locked into a single AI vendor. Store personal API keys encrypted with Fernet AES in PostgreSQL.",
                points: [
                  "Gemini, NVIDIA NIM, Claude, OpenAI",
                  "Groq LPU, Kimi, DeepSeek & OpenRouter",
                  "Automatic fallback & per-run token telemetry",
                ],
                visual: "tools",
              },
              {
                kicker: "03 / Telemetry & Security",
                title: "Track every token, latency metric, and session",
                text: "Inspect real-time execution traces, per-provider token accounting, Supabase JWT verification, and TOTP MFA.",
                points: [
                  "Recharts latency & token distribution",
                  "Row-scoped PostgreSQL project ownership",
                  "Server-side key decryption only",
                ],
                visual: "trace",
              },
              {
                kicker: "04 / GitHub & Vercel Deploy",
                title: "Ship directly to production without friction",
                text: "Sync generated projects, manage reusable components and templates, and deploy cleanly to Vercel.",
                points: [
                  "Responsive viewport testing built in",
                  "Reusable template & component catalog",
                  "Production-ready FastAPI + Next.js stack",
                ],
                visual: "deploy",
              },
            ],
          }}
          pricing={{
            kicker: "Pricing",
            title: "Start free with BYOK or scale with managed credits.",
            annualDiscount: 0.2,
            estimator: { included: 2000, per1k: 4, max: 50000 },
            plans: [
              {
                name: "Starter (BYOK)",
                price: 0,
                unit: "/mo",
                blurb:
                  "Bring your own API keys for Gemini, Groq, NVIDIA NIM, Kimi, DeepSeek, Claude, OpenAI, or OpenRouter.",
                features: [
                  "Unlimited generations with your own keys",
                  "Fernet AES encrypted key vault",
                  "Live split-screen HTML/CSS/JS preview",
                  "Up to 10 saved PostgreSQL projects",
                ],
                cta: { label: "Start Building", href: "/studio" },
              },
              {
                name: "Pro Studio",
                price: 29,
                unit: "/mo",
                blurb:
                  "Managed AI credits, unlimited PostgreSQL projects, and production deployment workflows.",
                features: [
                  "2,000,000 managed AI tokens included",
                  "Unlimited saved projects & file versions",
                  "Full-stack FastAPI + Next.js blueprints",
                  "Priority Vercel & AWS deploy targets",
                ],
                cta: { label: "Open Billing", href: "/workspace/billing" },
                featured: true,
              },
              {
                name: "Business",
                price: 79,
                unit: "/mo",
                blurb:
                  "Shared team workspaces, organization RBAC, and extended security audit logs.",
                features: [
                  "10,000,000 managed AI tokens included",
                  "Organization roles & shared projects",
                  "Security Center & TOTP MFA enforcement",
                  "Custom provider endpoints",
                ],
                cta: { label: "Open Dashboard", href: "/dashboard" },
              },
            ],
          }}
          cta={{
            title: "Ready to build your next website with AI?",
            text: "Launch AI Studio, connect your favorite provider key, and preview your site live in seconds.",
            action: "Open AI Studio",
            placeholder: "you@company.com",
            done: "Subscribed — launch /studio anytime to start building.",
          }}
          footer={{
            tagline:
              "Your Ideas. Your AI. Your Website. Built on Next.js, FastAPI, PostgreSQL, and Supabase.",
            columns: [
              {
                title: "Platform",
                links: [
                  { label: "AI Studio", href: "/studio" },
                  { label: "Dashboard", href: "/dashboard" },
                  { label: "My Projects", href: "/projects" },
                  { label: "Templates", href: "/workspace/templates" },
                ],
              },
              {
                title: "Workspace",
                links: [
                  { label: "Components", href: "/workspace/components" },
                  { label: "BYOK API Keys", href: "/workspace/settings" },
                  { label: "Billing & Quotas", href: "/workspace/billing" },
                  { label: "Security Center", href: "/workspace/security" },
                ],
              },
              {
                title: "Account",
                links: [
                  { label: "Sign In", href: "/auth" },
                  { label: "TOTP MFA", href: "/auth/mfa" },
                  { label: "Usage Analytics", href: "/workspace/analytics" },
                ],
              },
            ],
            note: "© 2026 WebForge AI. All rights reserved.",
          }}
        />
      </PageTransition>
    </div>
  );
}
