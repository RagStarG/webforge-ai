"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Cpu,
  Database,
  FolderKanban,
  Layers,
  ShieldCheck,
  Sparkles,
  Wand2,
} from "lucide-react";
import {
  Bar,
  BarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
} from "recharts";
import { WebForgeLogo } from "@/components/brand/WebForgeLogo";
import { Button } from "@/components/ui/Button";
import { StatusBadge } from "@/components/ui/StatusBadge";

type CockpitTab = "overview" | "studio" | "projects" | "templates" | "security";

const stackChartData = [
  { name: "Plan", frontend: 42, backend: 28 },
  { name: "UI", frontend: 68, backend: 35 },
  { name: "API", frontend: 52, backend: 74 },
  { name: "DB", frontend: 38, backend: 82 },
  { name: "Test", frontend: 76, backend: 64 },
  { name: "Ship", frontend: 88, backend: 90 },
] as const;

const cockpitTabs: readonly { id: CockpitTab; label: string; href: string }[] = [
  { id: "overview", label: "Overview", href: "/dashboard" },
  { id: "studio", label: "AI Studio", href: "/studio" },
  { id: "projects", label: "Projects", href: "/projects" },
  { id: "templates", label: "Templates", href: "/workspace/templates" },
  { id: "security", label: "Security", href: "/workspace/security" },
] as const;

export function HeroCockpitWindow(): React.JSX.Element {
  const [activeTab, setActiveTab] = useState<CockpitTab>("overview");

  return (
    <div className="relative mx-auto mt-12 w-full max-w-6xl">
      {/* Curved Horizon Arc Glow matching the Muzli reference */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 h-56 w-[92%] -translate-x-1/2 rounded-[100%] opacity-85 blur-[56px]"
        style={{
          background:
            "radial-gradient(ellipse at center, var(--accent-primary) 0%, var(--glow-primary) 42%, transparent 74%)",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-px left-1/2 h-[2px] w-3/4 -translate-x-1/2 bg-gradient-to-r from-transparent via-[var(--accent-primary)] to-transparent opacity-90"
      />

      {/* Sleek Dark App Window Frame */}
      <div className="relative overflow-hidden rounded-2xl border border-white/[0.12] bg-[#0D0D11]/95 shadow-[0_40px_100px_-24px_rgba(0,0,0,0.95),inset_0_1px_0_rgba(255,255,255,0.08)] backdrop-blur-2xl">
        {/* Internal Cockpit Navbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] bg-[#121216]/95 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2.5">
            <WebForgeLogo size={24} />
            <span className="text-xs font-semibold text-[#FAFAFA]">
              WebForge Cockpit
            </span>
          </div>

          <div
            role="tablist"
            aria-label="Workspace preview tabs"
            className="hidden items-center gap-1 rounded-full border border-white/[0.08] bg-[#0A0A0C] p-1 md:flex"
          >
            {cockpitTabs.map((tab) => {
              const isSelected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveTab(tab.id)}
                  className={`rounded-full px-3.5 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                    isSelected
                      ? "bg-[#1C1C23] text-[#FAFAFA] border border-white/12"
                      : "text-[#A1A1AA] hover:text-[#FAFAFA]"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.1] bg-[#18181D] px-3 py-1 text-[11px] font-medium text-[#FAFAFA] hover:border-[var(--accent-primary)]/50"
          >
            <span>Open Live App</span>
            <ArrowUpRight className="h-3 w-3 text-[var(--accent-primary)]" />
          </Link>
        </div>

        {/* Cockpit Body */}
        <div className="p-5 sm:p-7 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-base font-semibold text-[#FAFAFA] sm:text-lg">
                Full-Stack Build Engine
              </p>
              <p className="text-xs text-[#A1A1AA]">
                Active tab:{" "}
                <span className="capitalize text-[#FAFAFA]">{activeTab}</span> ·
                Next.js App Router + FastAPI + Supabase PostgreSQL
              </p>
            </div>
            <StatusBadge tone="success" label="Control Plane Ready" pulse />
          </div>

          {/* 3-Column RichPath-inspired Cockpit Grid */}
          <div className="grid gap-4 lg:grid-cols-12">
            {/* Left: Workspace Stack & Quick Launch */}
            <div className="space-y-3 lg:col-span-4">
              <div className="rounded-xl border border-white/[0.08] bg-[#131318] p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-[#A1A1AA]">
                    Configured AI Engines
                  </span>
                  <span className="rounded-md border border-white/10 bg-[#0A0A0C] px-2 py-0.5 font-mono text-[10px] text-[#FAFAFA]">
                    MULTI-LLM
                  </span>
                </div>
                <p className="text-2xl font-semibold tracking-tight text-[#FAFAFA]">
                  Claude + Gemini
                </p>
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <Link href="/studio">
                    <Button
                      variant="primary"
                      size="sm"
                      className="w-full"
                      leftIcon={<Wand2 className="h-3.5 w-3.5" />}
                    >
                      Generate
                    </Button>
                  </Link>
                  <Link href="/projects">
                    <Button
                      variant="secondary"
                      size="sm"
                      className="w-full"
                      leftIcon={<FolderKanban className="h-3.5 w-3.5" />}
                    >
                      Projects
                    </Button>
                  </Link>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                {[
                  { label: "Next.js", status: "Active" },
                  { label: "FastAPI", status: "Active" },
                  { label: "Postgres", status: "Active" },
                ].map((node) => (
                  <div
                    key={node.label}
                    className="rounded-xl border border-white/[0.08] bg-[#131318] p-3"
                  >
                    <p className="text-xs font-semibold text-[#FAFAFA]">
                      {node.label}
                    </p>
                    <p className="mt-1 text-[10px] text-[#22C55E]">
                      ● {node.status}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Center: 2x2 KPI Grid with Signature Featured Gradient Card */}
            <div className="grid grid-cols-2 gap-3 lg:col-span-4">
              <div
                className="rounded-xl border border-white/15 p-4 flex flex-col justify-between text-white shadow-[0_12px_34px_-12px_var(--glow-primary)]"
                style={{
                  background:
                    "linear-gradient(145deg, var(--accent-primary) 0%, #9A3412 100%)",
                }}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-white/90">
                    AI Models
                  </span>
                  <Sparkles className="h-4 w-4 text-white/90" />
                </div>
                <div className="mt-4">
                  <p className="text-2xl font-semibold">3 Providers</p>
                  <p className="mt-0.5 text-[11px] text-white/80">
                    Claude · Gemini · OpenAI
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-white/[0.08] bg-[#131318] p-4 flex flex-col justify-between">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-[#A1A1AA]">Database</span>
                  <Database className="h-4 w-4 text-[var(--accent-primary)]" />
                </div>
                <div className="mt-4">
                  <p className="text-xl font-semibold text-[#FAFAFA]">
                    PostgreSQL
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#22C55E]">
                    Supabase Pooled
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-white/[0.08] bg-[#131318] p-4 flex flex-col justify-between">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-[#A1A1AA]">Templates</span>
                  <Layers className="h-4 w-4 text-[var(--accent-secondary)]" />
                </div>
                <div className="mt-4">
                  <p className="text-xl font-semibold text-[#FAFAFA]">
                    8 Starters
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#A1A1AA]">
                    21st.dev &amp; MIT
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-white/[0.08] bg-[#131318] p-4 flex flex-col justify-between">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-[#A1A1AA]">Auth &amp; MFA</span>
                  <ShieldCheck className="h-4 w-4 text-[#22C55E]" />
                </div>
                <div className="mt-4">
                  <p className="text-xl font-semibold text-[#FAFAFA]">
                    JWT + TOTP
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#A1A1AA]">
                    Server-verified
                  </p>
                </div>
              </div>
            </div>

            {/* Right: Grouped Pipeline Throughput Chart */}
            <div className="rounded-xl border border-white/[0.08] bg-[#131318] p-4 flex flex-col justify-between lg:col-span-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-[#FAFAFA]">
                    Synthesis Pipeline
                  </p>
                  <p className="text-[11px] text-[#A1A1AA]">
                    Frontend vs Backend coverage
                  </p>
                </div>
                <Cpu className="h-4 w-4 text-[var(--accent-primary)]" />
              </div>

              <div className="mt-3 h-36 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={[...stackChartData]} barGap={4}>
                    <XAxis
                      dataKey="name"
                      tick={{ fill: "#71717A", fontSize: 10 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      cursor={{ fill: "rgba(255,255,255,0.03)" }}
                      contentStyle={{
                        backgroundColor: "#18181D",
                        borderColor: "rgba(255,255,255,0.12)",
                        borderRadius: "10px",
                        fontSize: "11px",
                        color: "#FAFAFA",
                      }}
                    />
                    <Bar
                      dataKey="frontend"
                      fill="#2A2A35"
                      radius={[4, 4, 0, 0]}
                    />
                    <Bar
                      dataKey="backend"
                      fill="var(--accent-primary)"
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
