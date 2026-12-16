"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  FolderPlus,
  KeyRound,
  RefreshCw,
  Wand2,
} from "lucide-react";
import {
  PageTransition,
  ScrollReveal,
  TextReveal,
} from "@/components/motion/MotionPrimitives";
import { SystemStatusPanel } from "@/components/system/SystemStatusPanel";
import { Button } from "@/components/ui/Button";
import { CapitalioWorkspaceDashboard } from "@/components/ui/capitalio-dashboard";
import { TechKicker } from "@/components/ui/TechCard";
import { ErrorState } from "@/components/ui/ErrorState";
import { Skeleton } from "@/components/ui/Skeleton";
import { useToast } from "@/components/ui/Toast";
import { fetchAIProviders } from "@/lib/api/ai";
import { fetchUsageAnalytics } from "@/lib/api/catalog";
import { ApiClientError } from "@/lib/api/client";
import { fetchDashboardSummary } from "@/lib/api/dashboard";
import type { AIProviderInfo } from "@/types/ai";
import type { UsageAnalyticsResponse } from "@/types/catalog";
import type { DashboardSummaryResponse } from "@/types/dashboard";

export default function DashboardPage(): React.JSX.Element {
  const toast = useToast();
  const [summary, setSummary] = useState<DashboardSummaryResponse | null>(null);
  const [analytics, setAnalytics] = useState<UsageAnalyticsResponse | null>(
    null,
  );
  const [providers, setProviders] = useState<readonly AIProviderInfo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<{ code?: string; message: string } | null>(
    null,
  );

  const loadDashboard = useCallback(
    async (options?: { signal?: AbortSignal; notify?: boolean }) => {
      setLoading(true);
      setError(null);
      try {
        const [summaryRes, analyticsRes, providersRes] = await Promise.all([
          fetchDashboardSummary(options?.signal),
          fetchUsageAnalytics(options?.signal).catch(() => null),
          fetchAIProviders(options?.signal).catch(() => null),
        ]);
        setSummary(summaryRes);
        setAnalytics(analyticsRes);
        setProviders(providersRes?.providers ?? []);
        if (options?.notify) {
          toast.success(
            "Dashboard refreshed",
            "Charts & metrics synced from PostgreSQL.",
          );
        }
      } catch (err: unknown) {
        if (err instanceof DOMException && err.name === "AbortError") {
          return;
        }
        const payload =
          err instanceof ApiClientError
            ? { code: err.code, message: err.message }
            : { message: "Failed to load dashboard metrics." };
        setError(payload);
      } finally {
        setLoading(false);
      }
    },
    [toast],
  );

  useEffect(() => {
    const controller = new AbortController();
    void loadDashboard({ signal: controller.signal });
    return () => controller.abort();
  }, [loadDashboard]);

  return (
    <PageTransition>
      <div className="relative space-y-6 pb-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:24px_24px]"
        />
        {/* Top Header */}
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/[0.08] pb-5">
          <div>
            <TechKicker label="WORKSPACE TELEMETRY · LIVE" />
            <h1 className="mt-2 text-2xl font-semibold tracking-tight text-[#FAFAFA] sm:text-3xl">
              <TextReveal text="Developer Overview" />
            </h1>
            <p className="mt-1 text-xs text-[#A1A1AA] sm:text-sm">
              Real-time project counts, AI generation latency, provider token
              share, and workspace insights from PostgreSQL.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Button
              variant="secondary"
              size="sm"
              isLoading={loading}
              leftIcon={<RefreshCw className="h-3.5 w-3.5" />}
              onClick={() => void loadDashboard({ notify: true })}
            >
              Refresh
            </Button>
            <Link href="/projects">
              <Button
                variant="secondary"
                size="sm"
                leftIcon={<FolderPlus className="h-3.5 w-3.5" />}
              >
                New Project
              </Button>
            </Link>
            <Link href="/studio">
              <Button
                variant="accent"
                size="sm"
                leftIcon={<Wand2 className="h-3.5 w-3.5" />}
              >
                Create Website
              </Button>
            </Link>
          </div>
        </div>

        {/* Auth / Backend Error Banner */}
        {error ? (
          <ErrorState
            title="Workspace metrics require authentication"
            code={error.code}
            message={error.message}
            isRetrying={loading}
            onRetry={() => void loadDashboard({ notify: true })}
            action={
              error.code === "AUTH_REQUIRED" ||
              error.code === "AUTH_NOT_CONFIGURED" ? (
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

        {loading && !summary ? (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {[0, 1, 2, 3].map((idx) => (
              <Skeleton key={idx} className="h-48 w-full rounded-xl" />
            ))}
          </div>
        ) : (
          <CapitalioWorkspaceDashboard
            summary={summary}
            analytics={analytics}
            providers={providers}
          />
        )}

        <ScrollReveal delay={0.08}>
          <SystemStatusPanel />
        </ScrollReveal>
      </div>
    </PageTransition>
  );
}
