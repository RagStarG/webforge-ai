"use client";

import React from "react";
import Link from "next/link";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  ArrowUpRight,
  Cpu,
  FolderKanban,
  KeyRound,
  Layers,
  ShieldCheck,
  Sparkles,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { TechCard } from "@/components/ui/TechCard";
import type { AIProviderInfo } from "@/types/ai";
import type { UsageAnalyticsResponse } from "@/types/catalog";
import type { DashboardSummaryResponse } from "@/types/dashboard";

const PROVIDER_COLORS: readonly string[] = [
  "#8B5CF6",
  "#06B6D4",
  "#22C55E",
  "#F59E0B",
  "#EC4899",
  "#3B82F6",
  "#14B8A6",
  "#A855F7",
];

interface TooltipPayloadItem {
  name?: string;
  value?: number | string;
  color?: string;
  dataKey?: string | number;
  payload?: {
    name?: string;
    fill?: string;
  };
}

function DashboardChartTooltip({
  active,
  label,
  payload,
  unit = "",
}: {
  active?: boolean;
  label?: string | number;
  payload?: readonly TooltipPayloadItem[];
  unit?: string;
}): React.JSX.Element | null {
  const items =
    payload?.filter((item) => item.value !== undefined && item.value !== null) ??
    [];
  if (!active || items.length === 0) {
    return null;
  }
  const header = items[0]?.payload?.name ?? label;
  return (
    <div className="rounded-lg border border-white/[0.12] bg-[#14141A]/95 p-3 text-xs text-[#FAFAFA] shadow-xl backdrop-blur-md">
      {header ? (
        <div className="mb-1.5 font-medium text-[#A1A1AA]">{header}</div>
      ) : null}
      <div className="space-y-1">
        {items.map((item, idx) => (
          <div
            key={`${String(item.dataKey ?? idx)}`}
            className="flex items-center justify-between gap-4"
          >
            <span className="flex items-center gap-1.5">
              <span
                className="inline-block h-2.5 w-2.5 rounded-xs"
                style={{
                  backgroundColor:
                    item.color ?? item.payload?.fill ?? "#8B5CF6",
                }}
              />
              <span>{item.name ?? item.dataKey}</span>
            </span>
            <span className="font-mono font-semibold">
              {item.value}
              {unit}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export interface CapitalioWorkspaceDashboardProps {
  readonly summary: DashboardSummaryResponse | null;
  readonly analytics: UsageAnalyticsResponse | null;
  readonly providers: readonly AIProviderInfo[];
}

export function CapitalioWorkspaceDashboard({
  summary,
  analytics,
  providers,
}: CapitalioWorkspaceDashboardProps): React.JSX.Element {
  const totalProjects = summary?.total_projects ?? 0;
  const activeProjects = summary?.active_projects ?? 0;
  const totalRuns = analytics?.total_runs ?? summary?.ai_generations_count ?? 0;
  const totalTokens =
    summary?.total_tokens_used ??
    (analytics
      ? analytics.total_input_tokens + analytics.total_output_tokens
      : 0);

  const byokCount = providers.filter((p) => p.key_source === "user").length;
  const envCount = providers.filter((p) => p.key_source === "env").length;
  const unconfiguredCount = Math.max(
    0,
    providers.length - byokCount - envCount,
  );
  const readyCount = byokCount + envCount;

  // Latency series from recent activity (reversed chronological -> left-to-right)
  const activitySeries =
    summary && summary.recent_activity.length > 0
      ? [...summary.recent_activity].reverse().map((act, idx) => ({
          name: `${act.provider} #${idx + 1}`,
          latency: Math.round(act.latency_ms),
          provider: act.provider,
        }))
      : [{ name: "No runs yet", latency: 0, provider: "none" }];

  const avgLatency =
    analytics && analytics.by_provider.length > 0
      ? Math.round(
          analytics.by_provider.reduce((acc, r) => acc + r.avg_latency_ms, 0) /
            analytics.by_provider.length,
        )
      : 0;

  // Provider bar / donut data
  const providerBreakdown =
    analytics && analytics.by_provider.length > 0
      ? analytics.by_provider.map((row, idx) => ({
          name: row.provider,
          runs: row.runs,
          tokens: row.input_tokens + row.output_tokens,
          fill: PROVIDER_COLORS[idx % PROVIDER_COLORS.length] ?? "#8B5CF6",
        }))
      : [
          {
            name: "Ready",
            runs: readyCount,
            tokens: Math.max(1, readyCount),
            fill: "#8B5CF6",
          },
        ];

  const allocationStackData = [
    {
      name: "Providers",
      byok: byokCount,
      server: envCount,
      unconfigured: unconfiguredCount,
    },
  ];

  // Sparkline data for projects
  const projectSparkData =
    summary && summary.recent_projects.length > 0
      ? summary.recent_projects.map((p, i) => ({
          name: p.name,
          files: Math.max(1, p.files?.length ?? 1) + i * 0.1,
        }))
      : [
          { name: "Drafts", files: 1 },
          { name: "Active", files: Math.max(1, totalProjects) },
        ];

  return (
    <div className="space-y-4">
      {/* Row 1: 4 Technical Bento KPI Cards */}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {/* Card 1: Total Projects */}
        <TechCard tag="PROJECTS" className="flex min-h-48 flex-col justify-between p-5">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-mono text-xs font-medium tracking-wider text-[#A1A1AA] uppercase">
              Total Projects
            </h2>
            <span className="flex size-8 items-center justify-center border border-[#8B5CF6]/30 bg-[#8B5CF6]/15 text-[#A78BFA]">
              <FolderKanban className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-3 flex items-end gap-2">
            <span className="font-mono text-3xl font-bold leading-none text-[#FAFAFA] tabular-nums">
              {totalProjects}
            </span>
            <span className="font-mono text-xs text-[#22C55E]">
              {activeProjects} active
            </span>
          </div>
          <div className="mt-4 h-16 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={projectSparkData}
                margin={{ top: 2, right: 0, bottom: 0, left: 0 }}
              >
                <defs>
                  <linearGradient id="proj-fill" x1="0" x2="0" y1="0" y2="1">
                    <stop offset="0%" stopColor="#8B5CF6" stopOpacity={0.35} />
                    <stop offset="100%" stopColor="#8B5CF6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <RechartsTooltip
                  cursor={false}
                  content={<DashboardChartTooltip />}
                />
                <Area
                  type="monotone"
                  dataKey="files"
                  stroke="#8B5CF6"
                  strokeWidth={2}
                  fill="url(#proj-fill)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </TechCard>

        {/* Card 2: AI Generations */}
        <TechCard tag="AI RUNS" className="flex min-h-48 flex-col justify-between p-5">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-mono text-xs font-medium tracking-wider text-[#A1A1AA] uppercase">
              AI Generations
            </h2>
            <span className="flex size-8 items-center justify-center border border-[#06B6D4]/30 bg-[#06B6D4]/15 text-[#06B6D4]">
              <Sparkles className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-3 flex items-end gap-2">
            <span className="font-mono text-3xl font-bold leading-none text-[#FAFAFA] tabular-nums">
              {totalRuns}
            </span>
            <span className="font-mono text-xs text-[#A1A1AA]">
              {avgLatency > 0 ? `${avgLatency} ms avg` : "runs logged"}
            </span>
          </div>
          <div className="mt-4 h-16 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={activitySeries}
                margin={{ top: 2, right: 0, bottom: 0, left: 0 }}
              >
                <defs>
                  <linearGradient id="gen-fill" x1="0" x2="0" y1="0" y2="1">
                    <stop offset="0%" stopColor="#06B6D4" stopOpacity={0.38} />
                    <stop offset="100%" stopColor="#06B6D4" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <RechartsTooltip
                  cursor={false}
                  content={<DashboardChartTooltip unit=" ms" />}
                />
                <Area
                  type="monotone"
                  dataKey="latency"
                  stroke="#06B6D4"
                  strokeWidth={2}
                  fill="url(#gen-fill)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </TechCard>

        {/* Card 3: Tokens Used */}
        <TechCard tag="TOKENS" className="flex min-h-48 flex-col justify-between p-5">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-mono text-xs font-medium tracking-wider text-[#A1A1AA] uppercase">
              Tokens Consumed
            </h2>
            <span className="flex size-8 items-center justify-center border border-[#22C55E]/30 bg-[#22C55E]/15 text-[#22C55E]">
              <Zap className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-3 flex items-end gap-2">
            <span className="font-mono text-3xl font-bold leading-none text-[#FAFAFA] tabular-nums">
              {totalTokens.toLocaleString()}
            </span>
            <span className="font-mono text-xs text-[#A1A1AA]">total</span>
          </div>
          <div className="mt-4 h-16 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={providerBreakdown}
                margin={{ top: 2, right: 0, bottom: 0, left: 0 }}
              >
                <RechartsTooltip
                  cursor={false}
                  content={<DashboardChartTooltip unit=" tok" />}
                />
                <Bar dataKey="tokens" radius={[4, 4, 0, 0]}>
                  {providerBreakdown.map((entry) => (
                    <Cell key={entry.name} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </TechCard>

        {/* Card 4: AI Providers & BYOK Allocation */}
        <TechCard tag="PROVIDERS" className="flex min-h-48 flex-col justify-between p-5">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-mono text-xs font-medium tracking-wider text-[#A1A1AA] uppercase">
              AI Providers Ready
            </h2>
            <span className="flex size-8 items-center justify-center border border-white/[0.12] bg-white/[0.06] text-[#FAFAFA]">
              <Cpu className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-3 flex items-end gap-2">
            <span className="font-mono text-3xl font-bold leading-none text-[#FAFAFA] tabular-nums">
              {readyCount}
              <span className="ml-1 text-base font-medium text-[#A1A1AA]">
                / {providers.length || 8}
              </span>
            </span>
            <span className="font-mono text-xs text-[#06B6D4]">{byokCount} BYOK</span>
          </div>
          <div className="mt-3 space-y-2">
            <div className="h-4 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={allocationStackData}
                  layout="vertical"
                  margin={{ top: 0, right: 0, bottom: 0, left: 0 }}
                >
                  <XAxis type="number" hide domain={[0, providers.length || 8]} />
                  <YAxis type="category" hide />
                  <Bar
                    dataKey="byok"
                    stackId="a"
                    fill="#06B6D4"
                    radius={[4, 0, 0, 4]}
                  />
                  <Bar dataKey="server" stackId="a" fill="#22C55E" />
                  <Bar
                    dataKey="unconfigured"
                    stackId="a"
                    fill="#27272A"
                    radius={[0, 4, 4, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="flex items-center justify-between font-mono text-[11px] text-[#A1A1AA]">
              <span>BYOK: {byokCount}</span>
              <span>ENV: {envCount}</span>
              <span>NONE: {unconfiguredCount}</span>
            </div>
          </div>
        </TechCard>
      </div>

      {/* Row 2: Detail Area Chart (2 cols) + Provider Donut (1 col) */}
      <div className="grid gap-4 xl:grid-cols-3">
        <TechCard tag="TELEMETRY STREAM" className="flex flex-col gap-5 p-5 xl:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-medium text-[#FAFAFA]">
                Generation Latency &amp; Activity
              </h2>
              <p className="text-xs text-[#A1A1AA]">
                Live execution telemetry from PostgreSQL{" "}
                <code className="font-mono text-[#FAFAFA]">generation_runs</code>
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="rounded-lg bg-[#22C55E]/15 px-3 py-1 text-xs font-medium text-[#22C55E]">
                {totalRuns} runs tracked
              </span>
              <Link href="/workspace/analytics">
                <Button
                  variant="secondary"
                  size="sm"
                  rightIcon={<ArrowUpRight className="h-3.5 w-3.5" />}
                >
                  Full Analytics
                </Button>
              </Link>
            </div>
          </div>

          <div
            className="h-64 w-full rounded-lg border border-white/[0.06] bg-[#09090B]/80 p-3"
            style={{
              backgroundImage:
                "radial-gradient(rgba(255,255,255,0.08) 1px, transparent 1px)",
              backgroundSize: "18px 18px",
            }}
          >
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={activitySeries}
                margin={{ top: 10, right: 12, bottom: 0, left: 0 }}
              >
                <defs>
                  <linearGradient
                    id="detail-latency-fill"
                    x1="0"
                    x2="0"
                    y1="0"
                    y2="1"
                  >
                    <stop offset="0%" stopColor="#8B5CF6" stopOpacity={0.45} />
                    <stop offset="100%" stopColor="#8B5CF6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  stroke="rgba(255,255,255,0.06)"
                  strokeDasharray="3 3"
                  vertical={false}
                />
                <XAxis
                  dataKey="name"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#A1A1AA", fontSize: 11 }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#A1A1AA", fontSize: 11 }}
                  tickFormatter={(v) => `${v}ms`}
                  width={54}
                />
                <RechartsTooltip
                  cursor={false}
                  content={<DashboardChartTooltip unit=" ms" />}
                />
                <Area
                  type="monotone"
                  dataKey="latency"
                  name="Latency"
                  stroke="#8B5CF6"
                  strokeWidth={2.5}
                  fill="url(#detail-latency-fill)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-2 gap-4 border-t border-white/[0.06] pt-4 sm:grid-cols-4">
            <div>
              <div className="text-xs text-[#A1A1AA]">Total AI Runs</div>
              <div className="mt-1 text-xl font-semibold text-[#FAFAFA]">
                {totalRuns}
              </div>
            </div>
            <div>
              <div className="text-xs text-[#A1A1AA]">Input Tokens</div>
              <div className="mt-1 text-xl font-semibold text-[#FAFAFA]">
                {(analytics?.total_input_tokens ?? 0).toLocaleString()}
              </div>
            </div>
            <div>
              <div className="text-xs text-[#A1A1AA]">Output Tokens</div>
              <div className="mt-1 text-xl font-semibold text-[#FAFAFA]">
                {(analytics?.total_output_tokens ?? 0).toLocaleString()}
              </div>
            </div>
            <div>
              <div className="text-xs text-[#A1A1AA]">Avg Latency</div>
              <div className="mt-1 text-xl font-semibold text-[#06B6D4]">
                {avgLatency > 0 ? `${avgLatency} ms` : "—"}
              </div>
            </div>
          </div>
        </TechCard>

        {/* Donut Chart: Token Distribution by Provider */}
        <TechCard tag="MODEL SHARE" className="flex flex-col justify-between gap-4 p-5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-medium text-[#FAFAFA]">
                Provider Distribution
              </h2>
              <p className="text-xs text-[#A1A1AA]">Tokens by AI model</p>
            </div>
            <StatusBadge
              tone="info"
              label={`${analytics?.by_provider.length ?? 0} active`}
            />
          </div>

          <div className="relative mx-auto aspect-square w-full max-w-52">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={providerBreakdown}
                  dataKey="tokens"
                  nameKey="name"
                  innerRadius="66%"
                  outerRadius="88%"
                  paddingAngle={4}
                  cornerRadius={4}
                  stroke="none"
                >
                  {providerBreakdown.map((entry) => (
                    <Cell key={entry.name} fill={entry.fill} />
                  ))}
                </Pie>
                <RechartsTooltip
                  content={<DashboardChartTooltip unit=" tok" />}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-2xl font-bold text-[#FAFAFA]">
                {totalTokens.toLocaleString()}
              </span>
              <span className="text-xs text-[#A1A1AA]">total tokens</span>
            </div>
          </div>

          <div className="space-y-2 border-t border-white/[0.06] pt-3">
            {providerBreakdown.map((item) => (
              <div
                key={item.name}
                className="flex items-center justify-between text-xs"
              >
                <span className="flex items-center gap-2 capitalize text-[#FAFAFA]/85">
                  <span
                    className="h-2.5 w-2.5 rounded-xs"
                    style={{ backgroundColor: item.fill }}
                  />
                  {item.name}
                </span>
                <span className="font-mono text-[#A1A1AA]">
                  {item.tokens.toLocaleString()} tok
                </span>
              </div>
            ))}
          </div>
        </TechCard>
      </div>

      {/* Row 3: Recent Projects Table (2 cols) + Smart Workspace Insights (1 col) */}
      <div className="grid gap-4 lg:grid-cols-3">
        <TechCard tag="RECENT PROJECTS" className="flex flex-col gap-4 p-5 lg:col-span-2">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-medium text-[#FAFAFA]">
                Recent Projects
              </h2>
              <p className="text-xs text-[#A1A1AA]">
                Persisted PostgreSQL workspaces &amp; saved HTML files
              </p>
            </div>
            <Link href="/projects">
              <Button
                variant="secondary"
                size="sm"
                rightIcon={<ArrowUpRight className="h-3.5 w-3.5" />}
              >
                All Projects
              </Button>
            </Link>
          </div>

          {summary && summary.recent_projects.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-white/[0.08] text-[#A1A1AA]">
                    <th className="py-2.5 pr-4 font-medium">Project</th>
                    <th className="py-2.5 pr-4 font-medium">Stack</th>
                    <th className="py-2.5 pr-4 font-medium">Files</th>
                    <th className="py-2.5 pr-4 font-medium">Status</th>
                    <th className="py-2.5 text-right font-medium">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.06]">
                  {summary.recent_projects.map((project) => (
                    <tr key={project.id} className="hover:bg-white/[0.02]">
                      <td className="py-3 pr-4">
                        <div className="font-medium text-[#FAFAFA]">
                          {project.name}
                        </div>
                        <div className="max-w-xs truncate text-[11px] text-[#A1A1AA]">
                          {project.prompt}
                        </div>
                      </td>
                      <td className="py-3 pr-4 font-mono text-[#A1A1AA]">
                        {project.framework}
                      </td>
                      <td className="py-3 pr-4 font-mono text-[#FAFAFA]">
                        {project.files?.length ?? 0}
                      </td>
                      <td className="py-3 pr-4">
                        <StatusBadge
                          tone={
                            project.status === "generated" ? "success" : "accent"
                          }
                          label={project.status}
                        />
                      </td>
                      <td className="py-3 text-right">
                        <Link
                          href={`/studio?prompt=${encodeURIComponent(project.prompt)}`}
                        >
                          <Button variant="ghost" size="sm">
                            Open
                          </Button>
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="rounded-lg border border-dashed border-white/[0.1] p-6 text-center text-xs text-[#A1A1AA]">
              No projects saved yet. Generate a website in AI Studio and click{" "}
              <strong className="text-[#FAFAFA]">Save as Project</strong>.
            </div>
          )}
        </TechCard>

        {/* Smart Workspace Insights */}
        <TechCard tag="SYSTEM INSIGHTS" className="flex flex-col gap-4 p-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-lg font-medium text-[#FAFAFA]">
              Workspace Insights
            </h2>
            <StatusBadge tone="success" label="Live" />
          </div>

          <div className="divide-y divide-white/[0.06] text-xs">
            <div className="flex gap-3 py-3 first:pt-0">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-[#06B6D4]/30 bg-[#06B6D4]/15 text-[#06B6D4]">
                <KeyRound className="h-4 w-4" />
              </span>
              <div className="space-y-1">
                <div className="font-medium text-[#FAFAFA]">
                  BYOK Key Vault ({byokCount} personal keys)
                </div>
                <p className="text-[#A1A1AA]">
                  Add keys for Groq, NVIDIA NIM, Kimi, DeepSeek, or OpenRouter
                  encrypted with Fernet AES.
                </p>
                <Link
                  href="/workspace/settings"
                  className="inline-flex items-center gap-1 text-[#06B6D4] hover:underline"
                >
                  Configure Keys <ArrowUpRight className="h-3 w-3" />
                </Link>
              </div>
            </div>

            <div className="flex gap-3 py-3">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-[#22C55E]/30 bg-[#22C55E]/15 text-[#22C55E]">
                <ShieldCheck className="h-4 w-4" />
              </span>
              <div className="space-y-1">
                <div className="font-medium text-[#FAFAFA]">
                  Security &amp; MFA Controls
                </div>
                <p className="text-[#A1A1AA]">
                  Supabase JWT verification and PostgreSQL SSL pool are active.
                </p>
                <Link
                  href="/workspace/security"
                  className="inline-flex items-center gap-1 text-[#22C55E] hover:underline"
                >
                  Open Security Center <ArrowUpRight className="h-3 w-3" />
                </Link>
              </div>
            </div>

            <div className="flex gap-3 py-3 last:pb-0">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-[#8B5CF6]/30 bg-[#8B5CF6]/15 text-[#A78BFA]">
                <Layers className="h-4 w-4" />
              </span>
              <div className="space-y-1">
                <div className="font-medium text-[#FAFAFA]">
                  HTML/CSS/JS Live Studio
                </div>
                <p className="text-[#A1A1AA]">
                  Build websites with real-time side-by-side preview and save to
                  PostgreSQL.
                </p>
                <Link
                  href="/studio"
                  className="inline-flex items-center gap-1 text-[#A78BFA] hover:underline"
                >
                  Launch Studio <ArrowUpRight className="h-3 w-3" />
                </Link>
              </div>
            </div>
          </div>
        </TechCard>
      </div>
    </div>
  );
}
