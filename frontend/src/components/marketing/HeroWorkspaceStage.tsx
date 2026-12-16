"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowUpRight,
  Bot,
  CheckCircle2,
  Code2,
  Eye,
  Monitor,
  Smartphone,
  Terminal,
} from "lucide-react";

type CodeFileKey = "page.tsx" | "routes.py" | "schema.sql";
type PreviewTheme = "violet" | "blue" | "cyan";

const codeFiles: Record<CodeFileKey, { label: string; content: string }> = {
  "page.tsx": {
    label: "app/dashboard/page.tsx",
    content: `export default async function Workspace() {\n  const metrics = await api.dashboard.summary();\n  return (\n    <ForgeShell accent="violet">\n      <MetricStrip data={metrics} />\n      <LivePreviewSandbox />\n    </ForgeShell>\n  );\n}`,
  },
  "routes.py": {
    label: "app/api/v1/projects.py",
    content: `@router.post("/projects", status_code=201)\ndef create_project(\n  payload: ProjectCreate,\n  user: AuthenticatedUser = Depends(get_current_user),\n  db: Session = Depends(get_db),\n) -> ProjectRead:\n  return project_service.create(db, user.user_id, payload)`,
  },
  "schema.sql": {
    label: "db/migrations/001_init.sql",
    content: `CREATE TABLE projects (\n  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),\n  owner_id TEXT NOT NULL,\n  name VARCHAR(120) NOT NULL,\n  framework VARCHAR(50) NOT NULL DEFAULT 'nextjs',\n  created_at TIMESTAMPTZ NOT NULL DEFAULT now()\n);`,
  },
};

const agentPipeline = [
  { id: "planner", name: "Planner", task: "Extracted 4 routes & DB schema" },
  { id: "frontend", name: "Frontend", task: "Generated Next.js App Router UI" },
  { id: "backend", name: "Backend", task: "Built FastAPI + Pydantic routes" },
  { id: "security", name: "Security", task: "Verified JWT & parameterized ORM" },
] as const;

const themeAccentStyles: Record<
  PreviewTheme,
  { badge: string; bar: string; ring: string; label: string }
> = {
  violet: {
    badge: "bg-[#8B5CF6]/20 text-[#C4B5FD] border-[#8B5CF6]/40",
    bar: "from-[#8B5CF6] to-[#3B82F6]",
    ring: "border-[#8B5CF6]/40",
    label: "Violet",
  },
  blue: {
    badge: "bg-[#3B82F6]/20 text-[#93C5FD] border-[#3B82F6]/40",
    bar: "from-[#3B82F6] to-[#06B6D4]",
    ring: "border-[#3B82F6]/40",
    label: "Electric Blue",
  },
  cyan: {
    badge: "bg-[#06B6D4]/20 text-[#67E8F9] border-[#06B6D4]/40",
    bar: "from-[#06B6D4] to-[#8B5CF6]",
    ring: "border-[#06B6D4]/40",
    label: "Cyan",
  },
};

export function HeroWorkspaceStage(): React.JSX.Element {
  const stageRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();

  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0 });
  const [activeFile, setActiveFile] = useState<CodeFileKey>("page.tsx");
  const [previewViewport, setPreviewViewport] = useState<"desktop" | "mobile">(
    "desktop",
  );
  const [previewTheme, setPreviewTheme] = useState<PreviewTheme>("violet");
  const [activeAgentId, setActiveAgentId] = useState<string>("planner");

  const activeThemeStyle = themeAccentStyles[previewTheme];
  const activeAgent =
    agentPipeline.find((item) => item.id === activeAgentId) ?? agentPipeline[0];

  function handleMouseMove(event: React.MouseEvent<HTMLDivElement>): void {
    if (prefersReducedMotion || !stageRef.current) {
      return;
    }
    const rect = stageRef.current.getBoundingClientRect();
    const xNorm = (event.clientX - rect.left) / rect.width - 0.5;
    const yNorm = (event.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rotateX: Number((-yNorm * 6).toFixed(2)),
      rotateY: Number((xNorm * 7).toFixed(2)),
    });
  }

  function handleMouseLeave(): void {
    setTilt({ rotateX: 0, rotateY: 0 });
  }

  return (
    <div
      ref={stageRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative w-full"
      style={{ perspective: "1400px" }}
    >
      {/* Volumetric ambient glow behind stage */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-6 rounded-3xl bg-gradient-to-tr from-[#8B5CF6]/20 via-[#3B82F6]/12 to-[#06B6D4]/18 blur-3xl opacity-75"
      />

      <motion.div
        animate={
          prefersReducedMotion
            ? undefined
            : { rotateX: tilt.rotateX, rotateY: tilt.rotateY }
        }
        transition={{ type: "spring", stiffness: 200, damping: 24 }}
        className="relative rounded-2xl border border-white/[0.12] bg-[#0B0B10]/90 backdrop-blur-2xl shadow-[0_32px_90px_-24px_rgba(0,0,0,0.95)] overflow-hidden"
        style={{ transformStyle: "preserve-3d" }}
      >
        {/* Top IDE Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] bg-[#111116]/95 px-4 py-2.5">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
            <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
            <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
            <span className="ml-2 flex items-center gap-1.5 font-mono text-[11px] text-[#A1A1AA]">
              <Terminal className="h-3 w-3 text-[#8B5CF6]" />
              webforge-studio
            </span>
          </div>

          <Link
            href="/studio"
            className="inline-flex items-center gap-1 rounded-md border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[11px] font-medium text-[#FAFAFA] transition-colors hover:border-[#8B5CF6]/50 hover:bg-[#8B5CF6]/15"
          >
            <span>Open Live Studio</span>
            <ArrowUpRight className="h-3 w-3 text-[#06B6D4]" />
          </Link>
        </div>

        {/* Main 3-Layer Composition */}
        <div className="grid lg:grid-cols-12">
          {/* Layer 1: Code Generation Pane */}
          <div className="border-b border-white/[0.08] p-4 lg:col-span-7 lg:border-b-0 lg:border-r">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
              <div className="flex items-center gap-1">
                {(Object.keys(codeFiles) as CodeFileKey[]).map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setActiveFile(key)}
                    className={`rounded-md px-2.5 py-1 font-mono text-[11px] transition-colors cursor-pointer ${
                      activeFile === key
                        ? "bg-[#18181F] text-[#FAFAFA] border border-white/12"
                        : "text-[#A1A1AA] hover:text-[#FAFAFA]"
                    }`}
                  >
                    {key}
                  </button>
                ))}
              </div>
              <span className="flex items-center gap-1 text-[10px] font-mono text-[#06B6D4]">
                <Code2 className="h-3 w-3" />
                {codeFiles[activeFile].label}
              </span>
            </div>

            <pre className="min-h-[168px] overflow-x-auto rounded-xl border border-white/[0.07] bg-[#060609] p-3.5 font-mono text-[11px] leading-relaxed text-[#FAFAFA]/90">
              <code>{codeFiles[activeFile].content}</code>
            </pre>

            {/* Agent Strip */}
            <div className="mt-3 rounded-xl border border-white/[0.07] bg-[#111116]/90 p-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="flex items-center gap-1.5 text-[11px] font-medium text-[#FAFAFA]">
                  <Bot className="h-3.5 w-3.5 text-[#8B5CF6]" />
                  Multi-Agent Orchestrator
                </span>
                <span className="text-[11px] text-[#22C55E] flex items-center gap-1">
                  <CheckCircle2 className="h-3 w-3" />
                  {activeAgent.task}
                </span>
              </div>

              <div className="mt-2.5 grid grid-cols-4 gap-1.5">
                {agentPipeline.map((agent) => {
                  const isCurrent = agent.id === activeAgentId;
                  return (
                    <button
                      key={agent.id}
                      type="button"
                      onClick={() => setActiveAgentId(agent.id)}
                      className={`rounded-lg border px-2 py-1.5 text-[11px] font-medium transition-colors cursor-pointer ${
                        isCurrent
                          ? "border-[#8B5CF6]/50 bg-[#8B5CF6]/15 text-[#FAFAFA]"
                          : "border-white/[0.06] bg-[#09090B]/80 text-[#A1A1AA] hover:text-[#FAFAFA]"
                      }`}
                    >
                      {agent.name}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Layer 2: Live Preview Pane */}
          <div className="flex flex-col justify-between bg-[#09090B]/70 p-4 lg:col-span-5">
            <div className="flex items-center justify-between gap-2 pb-3">
              <span className="flex items-center gap-1.5 text-[11px] font-medium text-[#FAFAFA]">
                <Eye className="h-3.5 w-3.5 text-[#06B6D4]" />
                Live Preview
              </span>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  aria-label="Desktop preview"
                  aria-pressed={previewViewport === "desktop"}
                  onClick={() => setPreviewViewport("desktop")}
                  className={`rounded-md p-1.5 transition-colors cursor-pointer ${
                    previewViewport === "desktop"
                      ? "bg-[#18181F] text-[#FAFAFA]"
                      : "text-[#A1A1AA] hover:text-[#FAFAFA]"
                  }`}
                >
                  <Monitor className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  aria-label="Mobile preview"
                  aria-pressed={previewViewport === "mobile"}
                  onClick={() => setPreviewViewport("mobile")}
                  className={`rounded-md p-1.5 transition-colors cursor-pointer ${
                    previewViewport === "mobile"
                      ? "bg-[#18181F] text-[#FAFAFA]"
                      : "text-[#A1A1AA] hover:text-[#FAFAFA]"
                  }`}
                >
                  <Smartphone className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Rendered Mini App */}
            <div className="flex flex-1 items-center justify-center rounded-xl border border-white/[0.07] bg-[#060609] p-3">
              <div
                className={`rounded-xl border bg-[#111116] p-3.5 transition-all duration-300 ${
                  activeThemeStyle.ring
                } ${previewViewport === "desktop" ? "w-full" : "w-44"}`}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`rounded-full border px-2 py-0.5 text-[10px] font-medium ${activeThemeStyle.badge}`}
                  >
                    {activeThemeStyle.label}
                  </span>
                  <span className="font-mono text-[10px] text-[#A1A1AA]">
                    :3000
                  </span>
                </div>

                <div
                  className={`mt-3 h-1.5 w-2/3 rounded-full bg-gradient-to-r ${activeThemeStyle.bar}`}
                />
                <div className="mt-2 h-2 w-full rounded bg-white/[0.08]" />
                <div className="mt-1.5 h-2 w-4/5 rounded bg-white/[0.05]" />

                <div className="mt-4 grid grid-cols-2 gap-2">
                  <div className="rounded-lg border border-white/[0.06] bg-[#09090B] p-2">
                    <div className="h-1.5 w-8 rounded bg-white/20" />
                    <div className="mt-2 h-3 w-12 rounded bg-white/10" />
                  </div>
                  <div className="rounded-lg border border-white/[0.06] bg-[#09090B] p-2">
                    <div className="h-1.5 w-8 rounded bg-white/20" />
                    <div className="mt-2 h-3 w-12 rounded bg-white/10" />
                  </div>
                </div>
              </div>
            </div>

            {/* Theme Accent Switcher */}
            <div className="mt-3 flex items-center justify-between gap-2 pt-1">
              <span className="text-[11px] text-[#A1A1AA]">Accent</span>
              <div className="flex items-center gap-1.5">
                {(Object.keys(themeAccentStyles) as PreviewTheme[]).map(
                  (themeKey) => (
                    <button
                      key={themeKey}
                      type="button"
                      aria-label={`Switch preview accent to ${themeAccentStyles[themeKey].label}`}
                      onClick={() => setPreviewTheme(themeKey)}
                      className={`h-5 w-5 rounded-full border transition-transform cursor-pointer ${
                        themeKey === "violet"
                          ? "bg-[#8B5CF6]"
                          : themeKey === "blue"
                            ? "bg-[#3B82F6]"
                            : "bg-[#06B6D4]"
                      } ${
                        previewTheme === themeKey
                          ? "scale-110 border-white"
                          : "border-white/20 opacity-70 hover:opacity-100"
                      }`}
                    />
                  ),
                )}
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
