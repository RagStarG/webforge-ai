"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import {
  CheckCircle2,
  Code2,
  Cpu,
  Eye,
  Layers,
  Play,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { StatusBadge } from "@/components/ui/StatusBadge";

const demoScenarios = [
  {
    id: "saas",
    label: "SaaS Analytics",
    prompt:
      "Build a dark-mode SaaS analytics dashboard with Next.js App Router, FastAPI REST endpoints, PostgreSQL schema, and Supabase Auth.",
    plan: [
      "Extract auth, metrics API, and PostgreSQL schema",
      "Generate Next.js App Router pages & Tailwind UI",
      "Create FastAPI routes + SQLAlchemy models",
    ],
    codeSnippet: `// src/app/dashboard/page.tsx\nexport default async function AnalyticsPage() {\n  const summary = await fetchDashboardSummary();\n  return (\n    <DashboardGrid\n      projects={summary.total_projects}\n      tokens={summary.total_tokens_used}\n    />\n  );\n}`,
    previewTitle: "Acme Metrics Studio",
    previewSubtitle: "PostgreSQL-backed workspace · Role-verified API",
  },
  {
    id: "ecommerce",
    label: "Automotive Store",
    prompt:
      "Build a premium automotive showcase with smooth animations, inventory management, authentication, and PostgreSQL product catalog.",
    plan: [
      "Define products, categories, and orders schema",
      "Scaffold responsive showroom & product cards",
      "Wire FastAPI CRUD + JWT ownership checks",
    ],
    codeSnippet: `# backend/app/api/v1/catalog.py\n@router.get("/vehicles", response_model=list[VehicleRead])\ndef list_vehicles(db: Session = Depends(get_db)):\n    return vehicle_service.list_available(db)`,
    previewTitle: "Apex Motors Showroom",
    previewSubtitle: "Inventory API · Authenticated Admin Console",
  },
] as const;

export function PromptDemo(): React.JSX.Element {
  const [selectedId, setSelectedId] = useState<"saas" | "ecommerce">("saas");
  const [activeTab, setActiveTab] = useState<"code" | "preview">("code");
  const prefersReducedMotion = useReducedMotion();

  const scenario =
    demoScenarios.find((item) => item.id === selectedId) ?? demoScenarios[0];

  return (
    <div className="rounded-2xl border border-white/[0.1] bg-[#111116] shadow-[0_24px_80px_-20px_rgba(0,0,0,0.9)] overflow-hidden">
      {/* Window Chrome */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] bg-[#18181F] px-4 py-3">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-[#EF4444]/80" />
          <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#22C55E]/80" />
          <span className="ml-2 font-mono text-[11px] text-[#A1A1AA]">
            webforge-pipeline — interactive walkthrough
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          {demoScenarios.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelectedId(item.id)}
              className={`rounded-lg px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                selectedId === item.id
                  ? "bg-[#8B5CF6]/20 text-[#C4B5FD] border border-[#8B5CF6]/40"
                  : "text-[#A1A1AA] hover:bg-white/[0.05] hover:text-[#FAFAFA]"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid lg:grid-cols-12">
        {/* Left: Prompt & Agent Plan */}
        <div className="border-b border-white/[0.08] p-5 lg:col-span-5 lg:border-b-0 lg:border-r">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-xs font-semibold text-[#FAFAFA]">
              <Sparkles className="h-3.5 w-3.5 text-[#8B5CF6]" />
              Natural Language Prompt
            </span>
            <StatusBadge tone="accent" label="Architect Plan" />
          </div>

          <p className="mt-3 rounded-xl border border-white/[0.08] bg-[#09090B] p-3.5 text-xs leading-relaxed text-[#FAFAFA]/90">
            {scenario.prompt}
          </p>

          <div className="mt-4 space-y-2">
            <p className="text-[11px] font-medium uppercase tracking-wider text-[#A1A1AA]">
              Structured Pipeline Steps
            </p>
            {scenario.plan.map((step, index) => (
              <motion.div
                key={step}
                initial={prefersReducedMotion ? false : { opacity: 0, x: -6 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.06, duration: 0.25 }}
                className="flex items-center gap-2.5 rounded-lg border border-white/[0.06] bg-[#18181F]/60 px-3 py-2 text-xs text-[#FAFAFA]/85"
              >
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#22C55E]" />
                <span>{step}</span>
              </motion.div>
            ))}
          </div>

          <div className="mt-5">
            <Link href="/studio">
              <Button
                variant="primary"
                size="sm"
                leftIcon={<Play className="h-3.5 w-3.5" />}
                className="w-full"
              >
                Try in Live AI Studio
              </Button>
            </Link>
          </div>
        </div>

        {/* Right: Code / Preview Switcher */}
        <div className="p-5 lg:col-span-7 flex flex-col">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-white/[0.07]">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setActiveTab("code")}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  activeTab === "code"
                    ? "bg-[#18181F] text-[#FAFAFA] border border-white/12"
                    : "text-[#A1A1AA] hover:text-[#FAFAFA]"
                }`}
              >
                <Code2 className="h-3.5 w-3.5 text-[#06B6D4]" />
                Source Code
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("preview")}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  activeTab === "preview"
                    ? "bg-[#18181F] text-[#FAFAFA] border border-white/12"
                    : "text-[#A1A1AA] hover:text-[#FAFAFA]"
                }`}
              >
                <Eye className="h-3.5 w-3.5 text-[#8B5CF6]" />
                Structure Preview
              </button>
            </div>

            <span className="flex items-center gap-1.5 font-mono text-[11px] text-[#A1A1AA]">
              <Cpu className="h-3.5 w-3.5 text-[#06B6D4]" />
              Claude · Gemini · OpenAI
            </span>
          </div>

          {activeTab === "code" ? (
            <pre className="mt-4 flex-1 overflow-auto rounded-xl border border-white/[0.08] bg-[#09090B] p-4 font-mono text-xs leading-relaxed text-[#FAFAFA]">
              <code>{scenario.codeSnippet}</code>
            </pre>
          ) : (
            <div className="mt-4 flex-1 rounded-xl border border-white/[0.08] bg-[#09090B] p-5 space-y-4">
              <div className="flex items-center justify-between border-b border-white/[0.07] pb-3">
                <div>
                  <p className="text-sm font-semibold text-[#FAFAFA]">
                    {scenario.previewTitle}
                  </p>
                  <p className="text-[11px] text-[#A1A1AA]">
                    {scenario.previewSubtitle}
                  </p>
                </div>
                <StatusBadge tone="info" label="Blueprint" />
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-lg border border-white/[0.07] bg-[#111116] p-3">
                  <div className="flex items-center gap-2 text-xs font-medium text-[#FAFAFA]">
                    <Layers className="h-3.5 w-3.5 text-[#8B5CF6]" />
                    Frontend App Router
                  </div>
                  <p className="mt-1 text-[11px] text-[#A1A1AA]">
                    Strict TypeScript components + Tailwind CSS layout
                  </p>
                </div>
                <div className="rounded-lg border border-white/[0.07] bg-[#111116] p-3">
                  <div className="flex items-center gap-2 text-xs font-medium text-[#FAFAFA]">
                    <Cpu className="h-3.5 w-3.5 text-[#06B6D4]" />
                    FastAPI + PostgreSQL
                  </div>
                  <p className="mt-1 text-[11px] text-[#A1A1AA]">
                    Pydantic validation + SQLAlchemy ORM models
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
