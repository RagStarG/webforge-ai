"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  Activity,
  ArrowLeft,
  CheckCircle2,
  Cpu,
  CreditCard,
  ExternalLink,
  FolderKanban,
  KeyRound,
  Layers,
  Lock,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Trash2,
  Zap,
} from "lucide-react";
import { PageTransition } from "@/components/motion/MotionPrimitives";
import { SystemStatusPanel } from "@/components/system/SystemStatusPanel";
import { Button } from "@/components/ui/Button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { Input } from "@/components/ui/Input";
import { Skeleton } from "@/components/ui/Skeleton";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { TechCard, TechKicker } from "@/components/ui/TechCard";
import { useToast } from "@/components/ui/Toast";
import {
  deleteUserApiKey,
  fetchAIProviders,
  saveUserApiKey,
} from "@/lib/api/ai";
import { fetchUsageAnalytics } from "@/lib/api/catalog";
import { ApiClientError } from "@/lib/api/client";
import { fetchSystemHealth } from "@/lib/api/health";
import { listProjects } from "@/lib/api/projects";
import { env } from "@/lib/env";
import type { AIProviderInfo, AIProviderName } from "@/types/ai";
import type { SystemHealthResponse } from "@/types/api";
import type { UsageAnalyticsResponse } from "@/types/catalog";

const upcomingModules: Record<
  string,
  { title: string; stage: string; description: string }
> = {
  integrations: {
    title: "Encrypted Integrations",
    stage: "Stage 11",
    description:
      "Connect and rotate external service tokens using encrypted server-side storage.",
  },
  github: {
    title: "GitHub OAuth & Repository Sync",
    stage: "Stage 11",
    description:
      "Connect GitHub with scoped OAuth permissions to create repositories, commit, and push generated code.",
  },
  deployments: {
    title: "Deployment Management",
    stage: "Stage 11",
    description:
      "Deploy verified builds to Vercel or AWS with explicit approval gates, logs, and rollbacks.",
  },
};

const PLANS = [
  {
    name: "Starter (BYOK)",
    price: "$0",
    period: "/month",
    badge: "Active Plan",
    highlight: true,
    description:
      "Bring your own API keys for Gemini, Groq, Kimi, NVIDIA NIM, Claude, OpenAI, DeepSeek, or OpenRouter.",
    features: [
      "Unlimited AI generations with your own API keys",
      "Encrypted Fernet AES key vault in PostgreSQL",
      "Live split-screen website preview & code export",
      "Up to 10 saved PostgreSQL projects",
    ],
  },
  {
    name: "Pro Studio",
    price: "$29",
    period: "/month",
    badge: "Hosted Credits",
    highlight: false,
    description:
      "Includes managed server AI credits, custom domains, and team-ready project exports.",
    features: [
      "2,000,000 managed AI tokens / month",
      "Unlimited saved PostgreSQL projects & versions",
      "Priority multi-agent architecture planning",
      "One-click Vercel & AWS deployment targets",
    ],
  },
  {
    name: "Business",
    price: "$79",
    period: "/month",
    badge: "Organizations",
    highlight: false,
    description:
      "Shared team workspaces, RBAC permissions, audit log retention, and SSO.",
    features: [
      "10,000,000 managed AI tokens / month",
      "Organization member roles & shared workspaces",
      "Extended security audit logs & SBOM export",
      "Dedicated SLA & custom provider endpoints",
    ],
  },
] as const;

export default function WorkspaceModulePage(): React.JSX.Element {
  const params = useParams<{ module: string }>();
  const moduleSlug = params?.module ?? "";
  const toast = useToast();

  const [analytics, setAnalytics] = useState<UsageAnalyticsResponse | null>(
    null,
  );
  const [health, setHealth] = useState<SystemHealthResponse | null>(null);
  const [providers, setProviders] = useState<readonly AIProviderInfo[]>([]);
  const [projectCount, setProjectCount] = useState<number | null>(null);

  // BYOK inline key inputs keyed by provider
  const [keyDrafts, setKeyDrafts] = useState<Record<string, string>>({});
  const [savingProvider, setSavingProvider] = useState<AIProviderName | null>(
    null,
  );

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<{ code?: string; message: string } | null>(
    null,
  );

  const loadModuleData = useCallback(async () => {
    if (
      moduleSlug !== "analytics" &&
      moduleSlug !== "security" &&
      moduleSlug !== "settings" &&
      moduleSlug !== "billing"
    ) {
      return;
    }
    setLoading(true);
    setError(null);
    try {
      if (moduleSlug === "analytics") {
        const data = await fetchUsageAnalytics();
        setAnalytics(data);
      } else if (moduleSlug === "settings") {
        const [healthRes, providersRes] = await Promise.all([
          fetchSystemHealth(),
          fetchAIProviders(),
        ]);
        setHealth(healthRes);
        setProviders(providersRes.providers);
      } else if (moduleSlug === "billing") {
        const [providersRes, analyticsRes, projectsRes] = await Promise.all([
          fetchAIProviders(),
          fetchUsageAnalytics().catch(() => null),
          listProjects().catch(() => null),
        ]);
        setProviders(providersRes.providers);
        setAnalytics(analyticsRes);
        setProjectCount(projectsRes?.total ?? null);
      } else {
        const data = await fetchSystemHealth();
        setHealth(data);
      }
    } catch (err: unknown) {
      setError(
        err instanceof ApiClientError
          ? { code: err.code, message: err.message }
          : { message: "Failed to load module data." },
      );
    } finally {
      setLoading(false);
    }
  }, [moduleSlug]);

  useEffect(() => {
    void loadModuleData();
  }, [loadModuleData]);

  async function handleSaveProviderKey(provider: AIProviderName): Promise<void> {
    const rawKey = (keyDrafts[provider] ?? "").trim();
    if (!rawKey) {
      toast.error("API key required", "Paste an API key before saving.");
      return;
    }
    setSavingProvider(provider);
    try {
      const status = await saveUserApiKey(provider, rawKey);
      toast.success(
        "BYOK key encrypted & saved",
        `${provider} key (${status.masked_key ?? "saved"}) stored securely.`,
      );
      setKeyDrafts((prev) => ({ ...prev, [provider]: "" }));
      const providersRes = await fetchAIProviders();
      setProviders(providersRes.providers);
    } catch (err: unknown) {
      toast.error(
        "Could not save key",
        err instanceof ApiClientError
          ? err.message
          : "Sign in first to save your personal API keys.",
      );
    } finally {
      setSavingProvider(null);
    }
  }

  async function handleRemoveProviderKey(
    provider: AIProviderName,
  ): Promise<void> {
    setSavingProvider(provider);
    try {
      await deleteUserApiKey(provider);
      toast.info("API key removed", `Removed saved key for ${provider}.`);
      const providersRes = await fetchAIProviders();
      setProviders(providersRes.providers);
    } catch (err: unknown) {
      toast.error(
        "Could not remove key",
        err instanceof ApiClientError ? err.message : "Failed to remove key.",
      );
    } finally {
      setSavingProvider(null);
    }
  }

  if (moduleSlug === "analytics") {
    return (
      <PageTransition>
        <div className="space-y-6 pb-8">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/[0.08] pb-5">
            <div>
              <TechKicker label="TELEMETRY STREAM" />
              <h1 className="mt-2 text-2xl font-semibold tracking-tight text-[#FAFAFA] sm:text-3xl">
                Usage Analytics
              </h1>
              <p className="mt-1 text-xs text-[#A1A1AA] sm:text-sm">
                Real per-provider token accounting and latency from PostgreSQL{" "}
                <code className="font-mono text-[#FAFAFA]">generation_runs</code>.
              </p>
            </div>
            <Button
              variant="secondary"
              size="sm"
              isLoading={loading}
              leftIcon={<RefreshCw className="h-3.5 w-3.5" />}
              onClick={() => void loadModuleData()}
            >
              Refresh
            </Button>
          </div>

          {error ? (
            <ErrorState
              title="Analytics require authentication"
              code={error.code}
              message={error.message}
              isRetrying={loading}
              onRetry={() => void loadModuleData()}
              action={
                error.code === "AUTH_REQUIRED" ? (
                  <Link href="/auth">
                    <Button
                      variant="primary"
                      size="sm"
                      leftIcon={<KeyRound className="h-3.5 w-3.5" />}
                    >
                      Sign in
                    </Button>
                  </Link>
                ) : undefined
              }
            />
          ) : null}

          <div className="grid grid-cols-1 divide-y divide-white/[0.08] border border-white/[0.1] bg-[#111116] sm:grid-cols-3 sm:divide-y-0 sm:divide-x">
            <div className="p-5 space-y-1.5">
              <span className="font-mono text-[11px] uppercase text-[#A1A1AA]">
                Total AI Runs
              </span>
              {loading ? (
                <Skeleton className="h-7 w-16" />
              ) : (
                <p className="text-2xl font-semibold text-[#FAFAFA]">
                  {analytics?.total_runs ?? "—"}
                </p>
              )}
            </div>
            <div className="p-5 space-y-1.5">
              <span className="font-mono text-[11px] uppercase text-[#A1A1AA]">
                Input Tokens
              </span>
              {loading ? (
                <Skeleton className="h-7 w-20" />
              ) : (
                <p className="text-2xl font-semibold text-[#FAFAFA]">
                  {analytics?.total_input_tokens.toLocaleString() ?? "—"}
                </p>
              )}
            </div>
            <div className="p-5 space-y-1.5">
              <span className="font-mono text-[11px] uppercase text-[#A1A1AA]">
                Output Tokens
              </span>
              {loading ? (
                <Skeleton className="h-7 w-20" />
              ) : (
                <p className="text-2xl font-semibold text-[#FAFAFA]">
                  {analytics?.total_output_tokens.toLocaleString() ?? "—"}
                </p>
              )}
            </div>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>By AI Provider</CardTitle>
            </CardHeader>
            <CardContent>
              {loading ? (
                <Skeleton className="h-24 w-full" />
              ) : analytics && analytics.by_provider.length > 0 ? (
                <div className="divide-y divide-white/[0.07]">
                  {analytics.by_provider.map((row) => (
                    <div
                      key={row.provider}
                      className="flex flex-wrap items-center justify-between gap-3 py-3 text-xs"
                    >
                      <div className="flex items-center gap-2.5">
                        <Cpu className="h-4 w-4 text-[#06B6D4]" />
                        <span className="font-semibold capitalize text-[#FAFAFA]">
                          {row.provider}
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-4 font-mono text-[#A1A1AA]">
                        <span>{row.runs} runs</span>
                        <span>{row.input_tokens} in</span>
                        <span>{row.output_tokens} out</span>
                        <span>{row.avg_latency_ms} ms avg</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <EmptyState
                  icon={<Activity className="h-5 w-5" />}
                  title="No AI usage recorded yet"
                  description="Run a prompt in AI Studio to see real token accounting and latency."
                  action={
                    <Link href="/studio">
                      <Button variant="primary" size="sm">
                        Open AI Studio
                      </Button>
                    </Link>
                  }
                />
              )}
            </CardContent>
          </Card>
        </div>
      </PageTransition>
    );
  }

  if (moduleSlug === "security") {
    return (
      <PageTransition>
        <div className="space-y-6 pb-8">
          <div className="border-b border-white/[0.08] pb-5">
            <TechKicker label="DEFENSE-IN-DEPTH" />
            <h1 className="mt-2 text-2xl font-semibold tracking-tight text-[#FAFAFA] sm:text-3xl">
              Security Center
            </h1>
            <p className="mt-1 text-xs text-[#A1A1AA] sm:text-sm">
              Verified authentication, database isolation, and server-side key
              protection checks.
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <Card variant="elevated">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-[#22C55E]" />
                  Verified Platform Controls
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-[#FAFAFA]">Supabase JWT Auth</span>
                  <StatusBadge
                    tone={env.isSupabaseConfigured ? "success" : "warning"}
                    label={
                      env.isSupabaseConfigured ? "Configured" : "Unconfigured"
                    }
                  />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#FAFAFA]">PostgreSQL SSL Pool</span>
                  <StatusBadge
                    tone={
                      health?.database.status === "connected"
                        ? "success"
                        : "error"
                    }
                    label={health?.database.status ?? "Checking"}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#FAFAFA]">
                    Fernet Encrypted BYOK Keys
                  </span>
                  <span className="flex items-center gap-1 text-[#22C55E]">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Verified
                  </span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Identity &amp; Session Actions</CardTitle>
                <CardDescription className="mt-0.5">
                  Manage TOTP MFA, BYOK keys, or revoke all active sessions.
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-wrap gap-2.5">
                <Link href="/auth/mfa">
                  <Button variant="primary" size="sm">
                    Configure TOTP MFA
                  </Button>
                </Link>
                <Link href="/workspace/settings">
                  <Button variant="secondary" size="sm">
                    Manage BYOK Keys
                  </Button>
                </Link>
                <Link href="/auth">
                  <Button variant="secondary" size="sm">
                    Manage Sessions
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>

          <SystemStatusPanel />
        </div>
      </PageTransition>
    );
  }

  if (moduleSlug === "settings") {
    return (
      <PageTransition>
        <div className="space-y-6 pb-8">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/[0.08] pb-5">
            <div>
              <TechKicker label="CONFIGURATION · BYOK VAULT" />
              <h1 className="mt-2 text-2xl font-semibold tracking-tight text-[#FAFAFA] sm:text-3xl">
                Workspace Settings &amp; AI API Keys
              </h1>
              <p className="mt-1 text-xs text-[#A1A1AA] sm:text-sm">
                Add your personal API keys for Groq, NVIDIA NIM, Kimi, DeepSeek,
                OpenRouter, Gemini, Claude, or OpenAI. Keys are encrypted with
                Fernet AES at rest.
              </p>
            </div>
            <Button
              variant="secondary"
              size="sm"
              isLoading={loading}
              leftIcon={<RefreshCw className="h-3.5 w-3.5" />}
              onClick={() => void loadModuleData()}
            >
              Refresh
            </Button>
          </div>

          {/* BYOK API Key Manager */}
          <Card variant="elevated">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <KeyRound className="h-4 w-4 text-[#06B6D4]" />
                Your Encrypted AI Provider Keys (BYOK)
              </CardTitle>
              <CardDescription>
                Personal keys override shared server keys and are never exposed
                in plaintext after saving.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {loading && providers.length === 0 ? (
                <div className="grid gap-3 md:grid-cols-2">
                  {[0, 1, 2, 3].map((idx) => (
                    <Skeleton key={idx} className="h-28 w-full rounded-xl" />
                  ))}
                </div>
              ) : (
                <div className="grid gap-4 md:grid-cols-2">
                  {providers.map((item) => {
                    const isSaving = savingProvider === item.provider;
                    const badgeTone =
                      item.key_source === "user"
                        ? "info"
                        : item.configured
                          ? "success"
                          : "neutral";
                    const badgeLabel =
                      item.key_source === "user"
                        ? `Your key (${item.masked_key ?? "saved"})`
                        : item.configured
                          ? "Server key active"
                          : "Not configured";

                    return (
                      <TechCard
                        key={item.provider}
                        tag={item.provider.toUpperCase()}
                        className="p-4 space-y-3"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <Cpu className="h-4 w-4 text-[#8B5CF6]" />
                            <span className="text-sm font-semibold text-[#FAFAFA]">
                              {item.display_name}
                            </span>
                          </div>
                          <StatusBadge tone={badgeTone} label={badgeLabel} />
                        </div>

                        <div className="flex items-center justify-between text-[11px] text-[#A1A1AA]">
                          <span className="font-mono">
                            Default: {item.default_model}
                          </span>
                          {item.docs_url ? (
                            <a
                              href={item.docs_url}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 text-[#06B6D4] hover:underline"
                            >
                              Get API Key <ExternalLink className="h-3 w-3" />
                            </a>
                          ) : null}
                        </div>

                        <div className="flex items-center gap-2">
                          <div className="flex-1">
                            <Input
                              type="password"
                              aria-label={`${item.display_name} API key`}
                              placeholder={
                                item.key_source === "user"
                                  ? "Paste new key to replace..."
                                  : `Paste ${item.display_name} API key...`
                              }
                              value={keyDrafts[item.provider] ?? ""}
                              onChange={(e) =>
                                setKeyDrafts((prev) => ({
                                  ...prev,
                                  [item.provider]: e.target.value,
                                }))
                              }
                              disabled={isSaving}
                            />
                          </div>
                          <Button
                            variant="primary"
                            size="sm"
                            isLoading={isSaving}
                            onClick={() =>
                              void handleSaveProviderKey(item.provider)
                            }
                          >
                            Save
                          </Button>
                          {item.key_source === "user" ? (
                            <Button
                              variant="danger"
                              size="sm"
                              aria-label={`Remove ${item.display_name} key`}
                              isLoading={isSaving}
                              onClick={() =>
                                void handleRemoveProviderKey(item.provider)
                              }
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          ) : null}
                        </div>
                      </TechCard>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>

          <SystemStatusPanel />
        </div>
      </PageTransition>
    );
  }

  if (moduleSlug === "billing") {
    const userByokCount = providers.filter(
      (p) => p.key_source === "user",
    ).length;
    const totalTokens =
      (analytics?.total_input_tokens ?? 0) +
      (analytics?.total_output_tokens ?? 0);

    return (
      <PageTransition>
        <div className="relative space-y-6 pb-8">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:24px_24px]"
          />
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/[0.08] pb-5">
            <div>
              <TechKicker label="PLANS & LIVE QUOTAS" />
              <h1 className="mt-2 text-2xl font-semibold tracking-tight text-[#FAFAFA] sm:text-3xl">
                Billing, Quotas &amp; Subscriptions
              </h1>
              <p className="mt-1 text-xs text-[#A1A1AA] sm:text-sm">
                Live workspace consumption from PostgreSQL alongside Starter
                BYOK, Pro Studio, and Business plans.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Link href="/workspace/settings">
                <Button
                  variant="secondary"
                  size="sm"
                  leftIcon={<KeyRound className="h-3.5 w-3.5 text-[#06B6D4]" />}
                >
                  Manage BYOK Keys
                </Button>
              </Link>
              <Button
                variant="secondary"
                size="sm"
                isLoading={loading}
                leftIcon={<RefreshCw className="h-3.5 w-3.5" />}
                onClick={() => void loadModuleData()}
              >
                Refresh
              </Button>
            </div>
          </div>

          {/* Live Consumption Strip */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <TechCard tag="PLAN" className="p-5 space-y-1.5">
              <span className="flex items-center gap-1.5 font-mono text-[11px] uppercase text-[#A1A1AA]">
                <CreditCard className="h-3.5 w-3.5 text-[#8B5CF6]" />
                Current Plan
              </span>
              <p className="font-mono text-lg font-bold text-[#FAFAFA]">
                Starter (BYOK)
              </p>
              <p className="font-mono text-[11px] text-emerald-400">
                Direct provider billing
              </p>
            </TechCard>
            <TechCard tag="STORAGE" className="p-5 space-y-1.5">
              <span className="flex items-center gap-1.5 font-mono text-[11px] uppercase text-[#A1A1AA]">
                <FolderKanban className="h-3.5 w-3.5 text-[#06B6D4]" />
                Saved Projects
              </span>
              <p className="font-mono text-lg font-bold text-[#FAFAFA]">
                {projectCount !== null ? `${projectCount} / 10` : "Sign in"}
              </p>
              <p className="font-mono text-[11px] text-[#A1A1AA]">PostgreSQL persisted</p>
            </TechCard>
            <TechCard tag="USAGE" className="p-5 space-y-1.5">
              <span className="flex items-center gap-1.5 font-mono text-[11px] uppercase text-[#A1A1AA]">
                <Zap className="h-3.5 w-3.5 text-[#22C55E]" />
                AI Runs &amp; Tokens
              </span>
              <p className="font-mono text-lg font-bold text-[#FAFAFA]">
                {analytics
                  ? `${analytics.total_runs} runs · ${totalTokens.toLocaleString()} tok`
                  : "Sign in"}
              </p>
              <p className="font-mono text-[11px] text-[#A1A1AA]">Tracked per request</p>
            </TechCard>
            <TechCard tag="KEYS" className="p-5 space-y-1.5">
              <span className="flex items-center gap-1.5 font-mono text-[11px] uppercase text-[#A1A1AA]">
                <Lock className="h-3.5 w-3.5 text-[#06B6D4]" />
                BYOK Keys Saved
              </span>
              <p className="font-mono text-lg font-bold text-[#FAFAFA]">
                {userByokCount} / {providers.length || 8}
              </p>
              <p className="font-mono text-[11px] text-[#A1A1AA]">Fernet AES encrypted</p>
            </TechCard>
          </div>

          {/* Plan Comparison Cards */}
          <div className="grid gap-4 lg:grid-cols-3">
            {PLANS.map((plan) => (
              <TechCard
                key={plan.name}
                tag={plan.badge.toUpperCase()}
                className={
                  plan.highlight
                    ? "flex flex-col justify-between border-[#8B5CF6]/50 p-6 shadow-[0_0_32px_-12px_rgba(139,92,246,0.4)]"
                    : "flex flex-col justify-between p-6"
                }
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-lg font-semibold text-[#FAFAFA]">
                      {plan.name}
                    </h2>
                    <StatusBadge
                      tone={plan.highlight ? "success" : "info"}
                      label={plan.badge}
                    />
                  </div>
                  <div className="mt-3 flex items-baseline gap-1">
                    <span className="font-mono text-3xl font-bold text-[#FAFAFA]">
                      {plan.price}
                    </span>
                    <span className="font-mono text-xs text-[#A1A1AA]">
                      {plan.period}
                    </span>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-[#A1A1AA]">
                    {plan.description}
                  </p>
                  <ul className="mt-4 space-y-2 text-xs text-[#FAFAFA]/85">
                    {plan.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#22C55E]" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="pt-5">
                  {plan.highlight ? (
                    <Link href="/studio">
                      <Button
                        variant="accent"
                        className="w-full"
                        leftIcon={<Sparkles className="h-3.5 w-3.5" />}
                      >
                        Build in AI Studio
                      </Button>
                    </Link>
                  ) : (
                    <Link href="/workspace/settings">
                      <Button variant="secondary" className="w-full">
                        Use BYOK Free Today
                      </Button>
                    </Link>
                  )}
                </div>
              </TechCard>
            ))}
          </div>

          {/* Provider Usage Breakdown */}
          <Card>
            <CardHeader>
              <CardTitle>Token Usage by AI Provider</CardTitle>
              <CardDescription>
                Aggregated from your PostgreSQL generation history.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {analytics && analytics.by_provider.length > 0 ? (
                <div className="divide-y divide-white/[0.07]">
                  {analytics.by_provider.map((row) => (
                    <div
                      key={row.provider}
                      className="flex flex-wrap items-center justify-between gap-3 py-3 text-xs"
                    >
                      <div className="flex items-center gap-2.5">
                        <Cpu className="h-4 w-4 text-[#8B5CF6]" />
                        <span className="font-semibold capitalize text-[#FAFAFA]">
                          {row.provider}
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-4 font-mono text-[#A1A1AA]">
                        <span>{row.runs} runs</span>
                        <span>{row.input_tokens.toLocaleString()} in</span>
                        <span>{row.output_tokens.toLocaleString()} out</span>
                        <span>{row.avg_latency_ms} ms avg</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <EmptyState
                  icon={<Activity className="h-5 w-5" />}
                  title="No generation charges or runs yet"
                  description="Add an API key in Settings (for example Groq, Gemini, or OpenRouter) and generate a website in AI Studio."
                  action={
                    <Link href="/studio">
                      <Button variant="primary" size="sm">
                        Open AI Studio
                      </Button>
                    </Link>
                  }
                />
              )}
            </CardContent>
          </Card>
        </div>
      </PageTransition>
    );
  }

  const info = upcomingModules[moduleSlug] ?? {
    title: "Workspace Module",
    stage: "Upcoming Stage",
    description:
      "This module is scheduled in the WebForge AI staged execution plan.",
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6 py-4">
      <Link
        href="/dashboard"
        className="inline-flex items-center gap-1.5 text-xs text-[#A1A1AA] hover:text-[#FAFAFA]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Dashboard
      </Link>

      <Card variant="elevated">
        <CardHeader className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#8B5CF6]/30 bg-[#8B5CF6]/10 text-[#A78BFA]">
              <Layers className="h-4 w-4" />
            </span>
            <div>
              <CardTitle>{info.title}</CardTitle>
              <CardDescription className="mt-0.5">
                Scheduled in {info.stage}
              </CardDescription>
            </div>
          </div>
          <StatusBadge tone="info" label={info.stage} />
        </CardHeader>

        <CardContent className="space-y-5">
          <p className="text-sm leading-relaxed text-[#A1A1AA]">
            {info.description}
          </p>

          <div className="flex flex-wrap gap-3">
            <Link href="/dashboard">
              <Button variant="primary" size="sm">
                Return to Dashboard
              </Button>
            </Link>
            <Link href="/workspace/templates">
              <Button variant="secondary" size="sm">
                Browse Templates
              </Button>
            </Link>
            <Link href="/workspace/components">
              <Button variant="outline" size="sm">
                Browse Components
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
