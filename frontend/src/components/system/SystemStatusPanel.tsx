"use client";

import React, { useCallback, useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Cpu, Database, RefreshCw, Server, Sparkles } from "lucide-react";
import { ApiClientError } from "@/lib/api/client";
import { fetchSystemHealth } from "@/lib/api/health";
import { env } from "@/lib/env";
import { fadeSlideUpVariants } from "@/lib/motion";
import type { SystemHealthResponse } from "@/types/api";
import { Button } from "@/components/ui/Button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card";
import { ErrorState } from "@/components/ui/ErrorState";
import { DiagnosticsSkeleton } from "@/components/ui/Skeleton";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { useToast } from "@/components/ui/Toast";
import { Tooltip } from "@/components/ui/Tooltip";

export function SystemStatusPanel(): React.JSX.Element {
  const [health, setHealth] = useState<SystemHealthResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<{ code?: string; message: string } | null>(
    null,
  );
  const toast = useToast();
  const prefersReducedMotion = useReducedMotion();

  const loadHealth = useCallback(
    async (options?: { signal?: AbortSignal; notifyOnComplete?: boolean }) => {
      setLoading(true);
      setError(null);
      try {
        const data = await fetchSystemHealth(options?.signal);
        setHealth(data);
        if (options?.notifyOnComplete) {
          toast.success(
            "Diagnostics refreshed",
            `Backend responded (${data.status.toUpperCase()}).`,
          );
        }
      } catch (err: unknown) {
        if (err instanceof DOMException && err.name === "AbortError") {
          return;
        }
        const errPayload =
          err instanceof ApiClientError
            ? {
                code: err.code,
                message: `${err.message} (API target: ${env.apiBaseUrl})`,
              }
            : { message: "Failed to inspect backend health status." };
        setError(errPayload);
        setHealth(null);
        if (options?.notifyOnComplete) {
          toast.error("Health check failed", errPayload.message);
        }
      } finally {
        setLoading(false);
      }
    },
    [toast],
  );

  useEffect(() => {
    const controller = new AbortController();
    void loadHealth({ signal: controller.signal });
    return () => controller.abort();
  }, [loadHealth]);

  const dbTone =
    health?.database.status === "connected"
      ? "success"
      : health?.database.status === "disconnected"
        ? "error"
        : "warning";

  return (
    <motion.section
      aria-labelledby="diagnostics-heading"
      variants={prefersReducedMotion ? undefined : fadeSlideUpVariants}
      initial={prefersReducedMotion ? false : "hidden"}
      animate={prefersReducedMotion ? undefined : "visible"}
    >
      <Card variant="elevated">
        <CardHeader className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <CardTitle id="diagnostics-heading">
              Live Platform Diagnostics
            </CardTitle>
            <CardDescription className="mt-0.5">
              Real-time status from FastAPI, PostgreSQL, Supabase Auth, and AI
              provider adapters.
            </CardDescription>
          </div>

          <Tooltip content="Re-probe FastAPI health & database latency">
            <Button
              variant="secondary"
              size="sm"
              isLoading={loading}
              leftIcon={<RefreshCw className="h-3.5 w-3.5" />}
              onClick={() => void loadHealth({ notifyOnComplete: true })}
            >
              Refresh check
            </Button>
          </Tooltip>
        </CardHeader>

        <CardContent className="space-y-4">
          {error ? (
            <ErrorState
              title="Backend API unreachable"
              code={error.code}
              message={error.message}
              isRetrying={loading}
              onRetry={() => void loadHealth({ notifyOnComplete: true })}
            />
          ) : loading && !health ? (
            <DiagnosticsSkeleton />
          ) : (
            <>
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="rounded-xl border border-white/[0.08] bg-[#09090B]/70 p-4 transition-colors hover:border-white/[0.14]">
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-2 text-xs font-medium text-[#FAFAFA]">
                      <Server className="h-3.5 w-3.5 text-[#8B5CF6]" />
                      FastAPI Backend
                    </span>
                    {loading ? (
                      <StatusBadge tone="neutral" label="Checking" pulse />
                    ) : health ? (
                      <StatusBadge
                        tone={health.status === "ok" ? "success" : "warning"}
                        label={health.status === "ok" ? "Healthy" : "Degraded"}
                        pulse={health.status === "ok"}
                      />
                    ) : (
                      <StatusBadge tone="error" label="Offline" />
                    )}
                  </div>
                  <p className="mt-2.5 truncate font-mono text-[11px] text-[#A1A1AA]">
                    {env.apiBaseUrl}
                  </p>
                </div>

                <div className="rounded-xl border border-white/[0.08] bg-[#09090B]/70 p-4 transition-colors hover:border-white/[0.14]">
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-2 text-xs font-medium text-[#FAFAFA]">
                      <Database className="h-3.5 w-3.5 text-[#06B6D4]" />
                      PostgreSQL
                    </span>
                    {loading ? (
                      <StatusBadge tone="neutral" label="Checking" pulse />
                    ) : health ? (
                      <StatusBadge tone={dbTone} label={health.database.status} />
                    ) : (
                      <StatusBadge tone="neutral" label="Unknown" />
                    )}
                  </div>
                  <p className="mt-2.5 truncate text-[11px] text-[#A1A1AA]">
                    {health?.database.latency_ms !== null &&
                    health?.database.latency_ms !== undefined
                      ? `Latency: ${health.database.latency_ms.toFixed(1)} ms (${health.database.dialect})`
                      : (health?.database.detail ?? "Awaiting backend response")}
                  </p>
                </div>

                <div className="rounded-xl border border-white/[0.08] bg-[#09090B]/70 p-4 transition-colors hover:border-white/[0.14]">
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-2 text-xs font-medium text-[#FAFAFA]">
                      <Cpu className="h-3.5 w-3.5 text-[#8B5CF6]" />
                      Supabase Auth
                    </span>
                    <StatusBadge
                      tone={env.isSupabaseConfigured ? "success" : "warning"}
                      label={
                        env.isSupabaseConfigured ? "Configured" : "Needs env keys"
                      }
                    />
                  </div>
                  <p className="mt-2.5 truncate text-[11px] text-[#A1A1AA]">
                    {env.isSupabaseConfigured
                      ? env.supabaseUrl
                      : "Set NEXT_PUBLIC_SUPABASE_URL & ANON_KEY"}
                  </p>
                </div>
              </div>

              {health ? (
                <div className="rounded-xl border border-white/[0.08] bg-[#09090B]/70 p-4">
                  <div className="mb-3 flex items-center gap-2">
                    <Sparkles className="h-3.5 w-3.5 text-[#06B6D4]" />
                    <p className="text-xs font-medium text-[#FAFAFA]">
                      AI Provider Abstraction Layer
                    </p>
                  </div>
                  <div className="grid gap-2.5 sm:grid-cols-3">
                    {health.ai_providers.map((item) => (
                      <div
                        key={item.provider}
                        className="flex items-center justify-between gap-2 rounded-lg border border-white/[0.07] bg-[#111116] px-3.5 py-2.5"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-xs font-medium text-[#FAFAFA]">
                            {item.display_name}
                          </p>
                          <p className="truncate font-mono text-[11px] text-[#A1A1AA]">
                            {item.default_model}
                          </p>
                        </div>
                        <StatusBadge
                          tone={item.configured ? "success" : "neutral"}
                          label={item.configured ? "Key ready" : "No key"}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}
            </>
          )}
        </CardContent>
      </Card>
    </motion.section>
  );
}
