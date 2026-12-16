"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Code2,
  Cpu,
  Layers,
  Monitor,
  Smartphone,
  Sparkles,
  Tablet,
} from "lucide-react";
import { WebForgeLogo } from "@/components/brand/WebForgeLogo";
import { Button } from "@/components/ui/Button";

type Breakpoint = "desktop" | "tablet" | "mobile";
type LayerId = "hero" | "bento" | "api" | "db";
type CanvasAccent = "#0099FF" | "#8B5CF6" | "#22C55E";

const layers: readonly { id: LayerId; label: string; tag: string }[] = [
  { id: "hero", label: "Hero Section", tag: "TSX" },
  { id: "bento", label: "Feature Bento", tag: "TSX" },
  { id: "api", label: "FastAPI Routes", tag: "PY" },
  { id: "db", label: "PostgreSQL Schema", tag: "SQL" },
] as const;

const layerDetails: Record<
  LayerId,
  { title: string; subtitle: string; codeLine: string }
> = {
  hero: {
    title: "Your Ideas. Your AI. Your Website.",
    subtitle: "Generated Next.js App Router + Tailwind CSS",
    codeLine: '<HeroSection accent="#0099FF" motion="spring" />',
  },
  bento: {
    title: "Asymmetric Bento Grid",
    subtitle: "Responsive 12-column architectural layout",
    codeLine: '<BentoShowcase columns={12} gap="16px" />',
  },
  api: {
    title: "POST /api/v1/ai/generate",
    subtitle: "Pydantic v2 validated FastAPI endpoint",
    codeLine: "return await ai_registry.generate(payload)",
  },
  db: {
    title: "projects · generation_runs",
    subtitle: "SQLAlchemy 2.0 pooled PostgreSQL models",
    codeLine: "owner_id: Mapped[str] = mapped_column(index=True)",
  },
};

const breakpointMeta: Record<
  Breakpoint,
  { label: string; dims: string; widthClass: string }
> = {
  desktop: { label: "Desktop", dims: "1440 × 900", widthClass: "w-full" },
  tablet: { label: "Tablet", dims: "768 × 1024", widthClass: "w-[76%]" },
  mobile: { label: "Mobile", dims: "390 × 844", widthClass: "w-[52%]" },
};

export function FramerCanvasHero(): React.JSX.Element {
  const [breakpoint, setBreakpoint] = useState<Breakpoint>("desktop");
  const [selectedLayer, setSelectedLayer] = useState<LayerId>("hero");
  const [accent, setAccent] = useState<CanvasAccent>("#0099FF");
  const [radiusMode, setRadiusMode] = useState<"sharp" | "rounded">("rounded");
  const [aiEngine, setAiEngine] = useState<"Claude" | "Gemini" | "OpenAI">(
    "Gemini",
  );

  const activeLayer = layerDetails[selectedLayer];
  const bp = breakpointMeta[breakpoint];

  return (
    <div className="relative mx-auto mt-14 w-full max-w-6xl">
      {/* Studio electric blue + violet radial light */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-20 left-1/2 h-64 w-[86%] -translate-x-1/2 rounded-full blur-[110px] opacity-60"
        style={{
          background: `radial-gradient(circle, ${accent}55 0%, rgba(139,92,246,0.22) 48%, transparent 76%)`,
        }}
      />

      {/* Framer Studio Outer Frame */}
      <div className="relative overflow-hidden rounded-2xl border border-white/[0.12] bg-[#0B0B0E]/95 shadow-[0_40px_120px_-24px_rgba(0,0,0,0.98),inset_0_1px_0_rgba(255,255,255,0.08)] backdrop-blur-2xl">
        {/* Top Studio Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] bg-[#111115] px-4 py-2.5">
          <div className="flex items-center gap-3">
            <WebForgeLogo size={22} />
            <span className="text-xs font-medium text-[#FAFAFA]">
              WebForge Canvas
            </span>
            <span className="hidden rounded-md border border-white/[0.08] bg-black/50 px-2 py-0.5 font-mono text-[10px] text-[#A1A1AA] sm:inline">
              {bp.dims}
            </span>
          </div>

          {/* Breakpoint Switcher */}
          <div
            role="group"
            aria-label="Canvas breakpoint"
            className="flex items-center gap-1 rounded-lg border border-white/[0.08] bg-black/60 p-1"
          >
            {(
              [
                { id: "desktop", icon: Monitor, label: "Desktop" },
                { id: "tablet", icon: Tablet, label: "Tablet" },
                { id: "mobile", icon: Smartphone, label: "Mobile" },
              ] as const
            ).map(({ id, icon: Icon, label }) => (
              <button
                key={id}
                type="button"
                aria-label={`${label} breakpoint`}
                aria-pressed={breakpoint === id}
                onClick={() => setBreakpoint(id)}
                className={`rounded-md p-1.5 transition-colors cursor-pointer ${
                  breakpoint === id
                    ? "bg-[#1C1C22] text-[#FAFAFA]"
                    : "text-[#71717A] hover:text-[#FAFAFA]"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
              </button>
            ))}
          </div>

          <Link href="/studio">
            <Button
              variant="primary"
              size="sm"
              className="h-7 rounded-lg px-3 text-[11px]"
              rightIcon={<ArrowUpRight className="h-3 w-3" />}
            >
              Publish / Studio
            </Button>
          </Link>
        </div>

        {/* 3-Pane Canvas: Layers (3) | Artboard (6) | Inspector (3) */}
        <div className="grid lg:grid-cols-12">
          {/* Left: Layers / Files */}
          <div className="border-b border-white/[0.08] bg-[#0D0D11] p-3.5 lg:col-span-3 lg:border-b-0 lg:border-r">
            <div className="mb-2.5 flex items-center justify-between px-1">
              <span className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-[#71717A]">
                <Layers className="h-3 w-3" />
                Layers &amp; Code
              </span>
            </div>
            <div className="space-y-1">
              {layers.map((layer) => {
                const isSelected = selectedLayer === layer.id;
                return (
                  <button
                    key={layer.id}
                    type="button"
                    onClick={() => setSelectedLayer(layer.id)}
                    className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs transition-colors cursor-pointer ${
                      isSelected
                        ? "bg-[#0099FF]/15 text-[#FAFAFA] border border-[#0099FF]/40"
                        : "text-[#A1A1AA] hover:bg-white/[0.04] hover:text-[#FAFAFA] border border-transparent"
                    }`}
                  >
                    <span className="truncate font-medium">{layer.label}</span>
                    <span className="font-mono text-[10px] text-[#71717A]">
                      {layer.tag}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Center: Dot-Grid Artboard with Blue Selection Handles */}
          <div className="flex min-h-[290px] items-center justify-center bg-[#050507] bg-forge-grid p-6 lg:col-span-6">
            <div
              className={`relative border-2 bg-[#0B0B0F] p-5 transition-all duration-300 ${bp.widthClass} ${
                radiusMode === "rounded" ? "rounded-xl" : "rounded-none"
              }`}
              style={{ borderColor: accent }}
            >
              {/* Framer-style 4 Corner Selection Handles */}
              <span
                aria-hidden="true"
                className="absolute -top-1.5 -left-1.5 h-2.5 w-2.5 border bg-white"
                style={{ borderColor: accent }}
              />
              <span
                aria-hidden="true"
                className="absolute -top-1.5 -right-1.5 h-2.5 w-2.5 border bg-white"
                style={{ borderColor: accent }}
              />
              <span
                aria-hidden="true"
                className="absolute -bottom-1.5 -left-1.5 h-2.5 w-2.5 border bg-white"
                style={{ borderColor: accent }}
              />
              <span
                aria-hidden="true"
                className="absolute -bottom-1.5 -right-1.5 h-2.5 w-2.5 border bg-white"
                style={{ borderColor: accent }}
              />

              {/* Top Selection Label */}
              <span
                className="absolute -top-6 left-0 rounded px-1.5 py-0.5 font-mono text-[10px] font-medium text-white"
                style={{ backgroundColor: accent }}
              >
                {selectedLayer} · {bp.label}
              </span>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span
                    className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-medium text-white"
                    style={{ backgroundColor: `${accent}26`, color: accent }}
                  >
                    <Sparkles className="h-2.5 w-2.5" />
                    {aiEngine} Engine
                  </span>
                  <span className="font-mono text-[10px] text-[#71717A]">
                    PostgreSQL
                  </span>
                </div>

                <h3 className="text-base font-semibold tracking-tight text-[#FAFAFA] sm:text-lg">
                  {activeLayer.title}
                </h3>
                <p className="text-xs text-[#A1A1AA]">{activeLayer.subtitle}</p>

                <div className="rounded-lg border border-white/[0.08] bg-black/70 px-3 py-2 font-mono text-[11px] text-[#FAFAFA]/90">
                  <Code2
                    className="mr-1.5 inline h-3 w-3"
                    style={{ color: accent }}
                  />
                  {activeLayer.codeLine}
                </div>
              </div>
            </div>
          </div>

          {/* Right: Live Properties Inspector */}
          <div className="border-t border-white/[0.08] bg-[#0D0D11] p-4 space-y-4 lg:col-span-3 lg:border-t-0 lg:border-l">
            <span className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-[#71717A]">
              <Cpu className="h-3 w-3" />
              Inspector
            </span>

            <div className="space-y-1.5">
              <p className="text-[11px] font-medium text-[#A1A1AA]">Accent</p>
              <div className="flex items-center gap-2">
                {(["#0099FF", "#8B5CF6", "#22C55E"] as const).map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    aria-label={`Set canvas accent ${hex}`}
                    onClick={() => setAccent(hex)}
                    className={`h-6 w-6 rounded-full border transition-transform cursor-pointer ${
                      accent === hex
                        ? "scale-110 border-white"
                        : "border-white/20 opacity-75 hover:opacity-100"
                    }`}
                    style={{ backgroundColor: hex }}
                  />
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <p className="text-[11px] font-medium text-[#A1A1AA]">
                Corner Radius
              </p>
              <div className="grid grid-cols-2 gap-1.5">
                {(["rounded", "sharp"] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setRadiusMode(mode)}
                    className={`rounded-md border px-2 py-1 text-[11px] capitalize transition-colors cursor-pointer ${
                      radiusMode === mode
                        ? "border-white/25 bg-[#1C1C22] text-[#FAFAFA]"
                        : "border-white/[0.07] text-[#A1A1AA] hover:text-[#FAFAFA]"
                    }`}
                  >
                    {mode}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <p className="text-[11px] font-medium text-[#A1A1AA]">
                AI Provider
              </p>
              <div className="grid grid-cols-3 gap-1">
                {(["Gemini", "Claude", "OpenAI"] as const).map((engine) => (
                  <button
                    key={engine}
                    type="button"
                    onClick={() => setAiEngine(engine)}
                    className={`rounded-md border px-1.5 py-1 text-[10px] font-medium transition-colors cursor-pointer ${
                      aiEngine === engine
                        ? "border-[#0099FF]/50 bg-[#0099FF]/15 text-[#FAFAFA]"
                        : "border-white/[0.07] text-[#A1A1AA] hover:text-[#FAFAFA]"
                    }`}
                  >
                    {engine}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
