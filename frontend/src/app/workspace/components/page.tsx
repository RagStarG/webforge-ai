"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  Blocks,
  Copy,
  Eye,
  Plus,
  RefreshCw,
  Search,
  Trash2,
} from "lucide-react";
import { HeroWorkspaceStage } from "@/components/marketing/HeroWorkspaceStage";
import { PageTransition } from "@/components/motion/MotionPrimitives";
import { TiltCard } from "@/components/motion/TiltCard";
import LoginPage from "@/components/ui/auth-4";
import { Button } from "@/components/ui/Button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card";
import CTASection from "@/components/ui/cta-section";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import Hero35 from "@/components/ui/hero-35";
import Hero38 from "@/components/ui/hero-38";
import { Input, Select, Textarea } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { RevenueWidget } from "@/components/ui/revenue-widget";
import { ProjectCardSkeleton } from "@/components/ui/Skeleton";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { useToast } from "@/components/ui/Toast";
import {
  createComponent,
  deleteComponent,
  fetchComponents,
} from "@/lib/api/catalog";
import { ApiClientError } from "@/lib/api/client";
import type { ReusableComponentItem } from "@/types/catalog";

const CATEGORIES = [
  "All",
  "Hero",
  "CTA",
  "Data Viz",
  "Authentication",
  "Navigation",
  "Layout",
] as const;

function renderLivePreview(slug: string): React.ReactNode {
  switch (slug) {
    case "revenue-widget":
      return (
        <div className="flex justify-center py-4">
          <RevenueWidget />
        </div>
      );
    case "cta-section":
      return (
        <CTASection
          badge="WebForge Component"
          headingLine1="Design better."
          headingHighlight="ship faster."
          subtext="Reusable CTA section wired to WebForge AI semantic tokens."
          primaryCTA={{ label: "Start building", href: "/dashboard" }}
          secondaryCTA={{ label: "Open Studio", href: "/studio" }}
        />
      );
    case "hero-35":
      return (
        <div className="max-h-[420px] overflow-auto rounded-xl border border-white/[0.1]">
          <Hero35 />
        </div>
      );
    case "hero-38":
      return (
        <div className="max-h-[420px] overflow-auto rounded-xl border border-white/[0.1]">
          <Hero38 />
        </div>
      );
    case "auth-4-login":
      return (
        <div className="max-h-[440px] overflow-auto rounded-xl border border-white/[0.1]">
          <LoginPage brandName="WebForge AI" />
        </div>
      );
    case "hero-workspace-stage":
      return <HeroWorkspaceStage />;
    default:
      return null;
  }
}

export default function ComponentsPage(): React.JSX.Element {
  const toast = useToast();

  const [components, setComponents] = useState<readonly ReusableComponentItem[]>(
    [],
  );
  const [category, setCategory] = useState<string>("All");
  const [search, setSearch] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<{ code?: string; message: string } | null>(
    null,
  );

  const [previewItem, setPreviewItem] = useState<ReusableComponentItem | null>(
    null,
  );
  const [createOpen, setCreateOpen] = useState(false);
  const [name, setName] = useState("");
  const [newCategory, setNewCategory] = useState("Layout");
  const [description, setDescription] = useState("");
  const [codePreview, setCodePreview] = useState("");
  const [saving, setSaving] = useState(false);

  const loadComponents = useCallback(
    async (signal?: AbortSignal) => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetchComponents({ category, q: search }, signal);
        setComponents(res.items);
      } catch (err: unknown) {
        if (err instanceof DOMException && err.name === "AbortError") {
          return;
        }
        setError(
          err instanceof ApiClientError
            ? { code: err.code, message: err.message }
            : { message: "Failed to load reusable components." },
        );
      } finally {
        setLoading(false);
      }
    },
    [category, search],
  );

  useEffect(() => {
    const controller = new AbortController();
    void loadComponents(controller.signal);
    return () => controller.abort();
  }, [loadComponents]);

  async function handleCopyCode(code: string): Promise<void> {
    try {
      await navigator.clipboard.writeText(code);
      toast.info("Snippet copied", "Component import snippet copied.");
    } catch {
      toast.error("Clipboard unavailable");
    }
  }

  async function handleSaveComponent(
    event: React.FormEvent<HTMLFormElement>,
  ): Promise<void> {
    event.preventDefault();
    if (!name.trim() || !description.trim() || !codePreview.trim()) {
      return;
    }
    setSaving(true);
    try {
      const created = await createComponent({
        name: name.trim(),
        category: newCategory,
        description: description.trim(),
        code_preview: codePreview.trim(),
        dependencies: [],
      });
      setComponents((prev) => [...prev, created]);
      setCreateOpen(false);
      setName("");
      setDescription("");
      setCodePreview("");
      toast.success("Component saved", `"${created.name}" stored in PostgreSQL.`);
    } catch (err: unknown) {
      const msg =
        err instanceof ApiClientError
          ? `[${err.code}] ${err.message}`
          : "Sign in first to save custom components.";
      toast.error("Save failed", msg);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(item: ReusableComponentItem): Promise<void> {
    try {
      await deleteComponent(item.id);
      setComponents((prev) => prev.filter((c) => c.id !== item.id));
      toast.success("Component deleted", `"${item.name}" removed.`);
    } catch (err: unknown) {
      const msg =
        err instanceof ApiClientError ? err.message : "Failed to delete.";
      toast.error("Delete failed", msg);
    }
  }

  return (
    <PageTransition>
      <div className="space-y-6 pb-8">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/[0.08] pb-5">
          <div>
            <span className="font-mono text-[11px] uppercase tracking-widest text-[#06B6D4]">
              UI Registry
            </span>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[#FAFAFA] sm:text-3xl">
              Reusable Components Library
            </h1>
            <p className="mt-1 text-xs text-[#A1A1AA] sm:text-sm">
              Preview installed WebForge UI blocks live, copy imports, or save
              custom components to PostgreSQL.
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <Button
              variant="secondary"
              size="sm"
              isLoading={loading}
              leftIcon={<RefreshCw className="h-3.5 w-3.5" />}
              onClick={() => void loadComponents()}
            >
              Refresh
            </Button>
            <Button
              variant="accent"
              size="sm"
              leftIcon={<Plus className="h-4 w-4" />}
              onClick={() => setCreateOpen(true)}
            >
              Save Component
            </Button>
          </div>
        </div>

        {/* Filters */}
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
              aria-label="Search components"
              placeholder="Search components..."
              leftSlot={<Search className="h-4 w-4" />}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {error ? (
          <ErrorState
            title="Unable to load components"
            code={error.code}
            message={error.message}
            isRetrying={loading}
            onRetry={() => void loadComponents()}
          />
        ) : null}

        {loading ? (
          <ProjectCardSkeleton />
        ) : components.length === 0 ? (
          <EmptyState
            icon={<Blocks className="h-5 w-5" />}
            title="No components found"
            description="Try clearing filters or save a new custom component."
          />
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {components.map((item) => {
              const hasLive = [
                "revenue-widget",
                "cta-section",
                "hero-35",
                "hero-38",
                "auth-4-login",
                "hero-workspace-stage",
              ].includes(item.slug);

              return (
                <TiltCard key={item.id} maxTilt={3.5}>
                  <Card
                    variant="interactive"
                    className="flex h-full flex-col"
                  >
                  <CardHeader className="flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <CardTitle>{item.name}</CardTitle>
                        <StatusBadge tone="info" label={item.category} />
                      </div>
                      <CardDescription className="font-mono text-[11px]">
                        {item.source}
                      </CardDescription>
                    </div>
                    {item.owner_id ? (
                      <button
                        type="button"
                        aria-label={`Delete ${item.name}`}
                        onClick={() => void handleDelete(item)}
                        className="rounded-lg p-1.5 text-[#A1A1AA] hover:bg-[#EF4444]/15 hover:text-[#EF4444] cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    ) : null}
                  </CardHeader>

                  <CardContent className="flex-1 space-y-3">
                    <p className="text-xs leading-relaxed text-[#A1A1AA]">
                      {item.description}
                    </p>
                    <pre className="max-h-32 overflow-auto rounded-lg border border-white/[0.07] bg-[#09090B] p-3 font-mono text-[11px] text-[#FAFAFA]/90">
                      <code>{item.code_preview}</code>
                    </pre>
                  </CardContent>

                  <CardFooter>
                    <div className="flex items-center gap-2">
                      {hasLive ? (
                        <Button
                          variant="primary"
                          size="sm"
                          leftIcon={<Eye className="h-3.5 w-3.5" />}
                          onClick={() => setPreviewItem(item)}
                        >
                          Live Preview
                        </Button>
                      ) : null}
                      <Button
                        variant="secondary"
                        size="sm"
                        leftIcon={<Copy className="h-3.5 w-3.5" />}
                        onClick={() => void handleCopyCode(item.code_preview)}
                      >
                        Copy Code
                      </Button>
                    </div>
                  </CardFooter>
                  </Card>
                </TiltCard>
              );
            })}
          </div>
        )}

        {/* Live Component Preview Modal */}
        <Modal
          open={Boolean(previewItem)}
          onClose={() => setPreviewItem(null)}
          title={previewItem?.name ?? "Component Preview"}
          description={previewItem?.description}
          size="lg"
        >
          {previewItem ? renderLivePreview(previewItem.slug) : null}
        </Modal>

        {/* Save Custom Component Modal */}
        <Modal
          open={createOpen}
          onClose={() => {
            if (!saving) {
              setCreateOpen(false);
            }
          }}
          title="Save Reusable Component"
          description="Persist a custom TSX component snippet to your PostgreSQL library."
        >
          <form
            onSubmit={(e) => void handleSaveComponent(e)}
            className="space-y-4"
          >
            <Input
              label="Component name"
              required
              placeholder="PricingCard"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <Select
              label="Category"
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
              options={[
                { value: "Hero", label: "Hero" },
                { value: "CTA", label: "CTA" },
                { value: "Data Viz", label: "Data Viz" },
                { value: "Authentication", label: "Authentication" },
                { value: "Navigation", label: "Navigation" },
                { value: "Layout", label: "Layout" },
              ]}
            />
            <Input
              label="Description"
              required
              placeholder="Responsive SaaS pricing tier card"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
            <Textarea
              label="TSX Code / Usage Snippet"
              required
              rows={5}
              placeholder="export function PricingCard() { ... }"
              value={codePreview}
              onChange={(e) => setCodePreview(e.target.value)}
            />
            <div className="flex justify-end gap-2">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setCreateOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="accent"
                size="sm"
                isLoading={saving}
              >
                Save Component
              </Button>
            </div>
          </form>
        </Modal>
      </div>
    </PageTransition>
  );
}
