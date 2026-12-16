"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowUpRight,
  ExternalLink,
  LayoutTemplate,
  RefreshCw,
  Search,
  Sparkles,
} from "lucide-react";
import { PageTransition } from "@/components/motion/MotionPrimitives";
import { TiltCard } from "@/components/motion/TiltCard";
import { Button } from "@/components/ui/Button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { Input } from "@/components/ui/Input";
import { ProjectCardSkeleton } from "@/components/ui/Skeleton";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { useToast } from "@/components/ui/Toast";
import { ApiClientError } from "@/lib/api/client";
import { createProjectFromTemplate, fetchTemplates } from "@/lib/api/catalog";
import type { TemplateItem } from "@/types/catalog";

const CATEGORIES = [
  "All",
  "SaaS",
  "Dashboard",
  "AI",
  "Portfolio",
  "Business",
  "E-commerce",
  "Creative",
] as const;

export default function TemplatesPage(): React.JSX.Element {
  const router = useRouter();
  const toast = useToast();

  const [templates, setTemplates] = useState<readonly TemplateItem[]>([]);
  const [category, setCategory] = useState<string>("All");
  const [search, setSearch] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<{ code?: string; message: string } | null>(
    null,
  );
  const [usingId, setUsingId] = useState<string | null>(null);

  const loadTemplates = useCallback(
    async (signal?: AbortSignal) => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetchTemplates({ category, q: search }, signal);
        setTemplates(res.items);
      } catch (err: unknown) {
        if (err instanceof DOMException && err.name === "AbortError") {
          return;
        }
        setError(
          err instanceof ApiClientError
            ? { code: err.code, message: err.message }
            : { message: "Failed to load templates catalog." },
        );
      } finally {
        setLoading(false);
      }
    },
    [category, search],
  );

  useEffect(() => {
    const controller = new AbortController();
    void loadTemplates(controller.signal);
    return () => controller.abort();
  }, [loadTemplates]);

  async function handleUseTemplate(item: TemplateItem): Promise<void> {
    setUsingId(item.id);
    try {
      const project = await createProjectFromTemplate(item.id);
      toast.success(
        "Project created from template",
        `"${project.name}" added to My Projects.`,
      );
      router.push("/projects");
    } catch (err: unknown) {
      const msg =
        err instanceof ApiClientError
          ? `[${err.code}] ${err.message}`
          : "Sign in first to create a project from a template.";
      toast.error("Unable to use template", msg);
      if (err instanceof ApiClientError && err.code === "AUTH_REQUIRED") {
        router.push("/auth");
      }
    } finally {
      setUsingId(null);
    }
  }

  return (
    <PageTransition>
      <div className="space-y-6 pb-8">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/[0.08] pb-5">
          <div>
            <span className="font-mono text-[11px] uppercase tracking-widest text-[#8B5CF6]">
              Starter Catalog
            </span>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[#FAFAFA] sm:text-3xl">
              Free Templates Gallery
            </h1>
            <p className="mt-1 text-xs text-[#A1A1AA] sm:text-sm">
              Curated open-source Next.js &amp; Tailwind starters from 21st.dev,
              shadcn/ui, and GitHub MIT repositories.
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <a
              href="https://21st.dev/community/templates"
              target="_blank"
              rel="noopener noreferrer"
            >
              <Button
                variant="outline"
                size="sm"
                rightIcon={<ExternalLink className="h-3.5 w-3.5" />}
              >
                Browse 21st.dev
              </Button>
            </a>
            <Button
              variant="secondary"
              size="sm"
              isLoading={loading}
              leftIcon={<RefreshCw className="h-3.5 w-3.5" />}
              onClick={() => void loadTemplates()}
            >
              Refresh
            </Button>
          </div>
        </div>

        {/* Search & Category Filters */}
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-1.5">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  category === cat
                    ? "border-[#8B5CF6]/50 bg-[#8B5CF6]/15 text-[#FAFAFA]"
                    : "border-white/[0.08] bg-[#111116] text-[#A1A1AA] hover:text-[#FAFAFA]"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="w-full lg:max-w-xs">
            <Input
              aria-label="Search templates"
              placeholder="Search templates..."
              leftSlot={<Search className="h-4 w-4" />}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {error ? (
          <ErrorState
            title="Unable to load templates"
            code={error.code}
            message={error.message}
            isRetrying={loading}
            onRetry={() => void loadTemplates()}
          />
        ) : null}

        {loading ? (
          <ProjectCardSkeleton />
        ) : templates.length === 0 ? (
          <EmptyState
            icon={<LayoutTemplate className="h-5 w-5" />}
            title="No matching templates"
            description="Try selecting a different category or clearing your search."
            action={
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  setCategory("All");
                  setSearch("");
                }}
              >
                Reset Filters
              </Button>
            }
          />
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {templates.map((item) => (
              <TiltCard key={item.id} maxTilt={3.5}>
                <Card variant="interactive" className="flex h-full flex-col">
                <CardHeader className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <CardTitle>{item.name}</CardTitle>
                      <StatusBadge tone="accent" label={item.category} />
                      {item.is_free ? (
                        <StatusBadge tone="success" label="Free" />
                      ) : null}
                    </div>
                    <CardDescription className="font-mono text-[11px]">
                      {item.source} · {item.framework}
                    </CardDescription>
                  </div>

                  <a
                    href={item.source_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Open ${item.name} source`}
                    className="rounded-lg border border-white/[0.08] bg-[#18181F] p-2 text-[#A1A1AA] hover:text-[#FAFAFA]"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </CardHeader>

                <CardContent className="flex-1 space-y-3">
                  <p className="text-xs leading-relaxed text-[#A1A1AA]">
                    {item.description}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {item.tech_stack.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-md border border-white/[0.08] bg-[#09090B] px-2 py-0.5 font-mono text-[11px] text-[#FAFAFA]/85"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </CardContent>

                <CardFooter>
                  <Button
                    variant="accent"
                    size="sm"
                    isLoading={usingId === item.id}
                    leftIcon={<Sparkles className="h-3.5 w-3.5" />}
                    rightIcon={<ArrowUpRight className="h-3.5 w-3.5" />}
                    onClick={() => void handleUseTemplate(item)}
                  >
                    Use Template
                  </Button>
                </CardFooter>
                </Card>
              </TiltCard>
            ))}
          </div>
        )}
      </div>
    </PageTransition>
  );
}
