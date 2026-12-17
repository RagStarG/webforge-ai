"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  BookmarkPlus,
  Code2,
  Copy,
  Cpu,
  ExternalLink,
  Eye,
  KeyRound,
  Monitor,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Tablet,
  Trash2,
  Wand2,
} from "lucide-react";
import {
  PageTransition,
  ScrollReveal,
  TextReveal,
} from "@/components/motion/MotionPrimitives";
import { Button } from "@/components/ui/Button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card";
import { ErrorState } from "@/components/ui/ErrorState";
import { Input, Select, Textarea } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { Skeleton } from "@/components/ui/Skeleton";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { TechKicker } from "@/components/ui/TechCard";
import { useToast } from "@/components/ui/Toast";
import { Tooltip } from "@/components/ui/Tooltip";
import {
  deleteUserApiKey,
  fetchAIProviders,
  generateWithAI,
  saveUserApiKey,
} from "@/lib/api/ai";
import { ApiClientError } from "@/lib/api/client";
import { createProject } from "@/lib/api/projects";
import type {
  AIGenerateResponse,
  AIProviderInfo,
  AIProviderName,
} from "@/types/ai";

/**
 * Extracts renderable HTML from AI output (fenced ```html blocks, raw HTML, or React/JSX/TSX).
 * When React/JSX/TSX is detected, builds a self-contained HTML5 document using React 18 + Babel
 * + Tailwind CSS + lightweight Framer Motion & Lucide shims so it previews live inside the iframe.
 */
function buildReactPreviewDocument(jsxSource: string): string {
  // Strip ES module imports and extract exported component name if present
  const cleaned = jsxSource
    .replace(/^\s*['"]use client['"];?\s*$/gm, "")
    .replace(/^\s*import\s+[\s\S]*?from\s+['"][^'"]+['"];?\s*$/gm, "")
    .replace(/^\s*import\s+['"][^'"]+['"];?\s*$/gm, "");

  let componentName = "App";
  const defaultFnMatch = cleaned.match(/export\s+default\s+function\s+([A-Za-z0-9_]+)/);
  let bodyCode = cleaned;
  if (defaultFnMatch?.[1]) {
    componentName = defaultFnMatch[1];
    bodyCode = bodyCode.replace(/export\s+default\s+function\s+/, "function ");
  } else {
    const defaultExprMatch = cleaned.match(/export\s+default\s+([A-Za-z0-9_]+)\s*;?/);
    if (defaultExprMatch?.[1]) {
      componentName = defaultExprMatch[1];
      bodyCode = bodyCode.replace(/export\s+default\s+[A-Za-z0-9_]+\s*;?/, "");
    }
  }
  bodyCode = bodyCode.replace(/\bexport\s+(?=(const|let|var|function|class)\b)/g, "");

  // Safely embed user/AI code via JSON.stringify inside script tag
  const serializedCode = JSON.stringify(bodyCode);

  return `<!DOCTYPE html>
<html lang="en" class="dark">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <script src="https://cdn.tailwindcss.com"></script>
  <script crossorigin src="https://unpkg.com/react@18/umd/react.production.min.js"></script>
  <script crossorigin src="https://unpkg.com/react-dom@18/umd/react-dom.production.min.js"></script>
  <script src="https://unpkg.com/@babel/standalone/babel.min.js"></script>
  <style>
    body { margin: 0; background: #09090b; color: #fafafa; font-family: system-ui, -apple-system, sans-serif; }
  </style>
</head>
<body>
  <div id="root"></div>
  <script>
    (function () {
      const { useState, useEffect, useRef, useMemo, useCallback, useId } = React;

      // Lightweight Framer Motion shim for live iframe preview
      const MOTION_STRIP = new Set([
        "variants", "initial", "animate", "exit", "transition",
        "whileHover", "whileTap", "whileInView", "viewport",
        "layout", "layoutId"
      ]);
      const motion = new Proxy({}, {
        get: function (_target, tag) {
          return React.forwardRef(function MotionShim(props, ref) {
            const clean = {};
            for (const key in props) {
              if (!MOTION_STRIP.has(key)) clean[key] = props[key];
            }
            clean.ref = ref;
            return React.createElement(String(tag), clean);
          });
        }
      });
      const AnimatePresence = function (props) { return props.children; };
      const useReducedMotion = function () { return false; };
      const useScroll = function () { return { scrollYProgress: { get: function () { return 0; } } }; };
      const useTransform = function () { return 0; };

      // Lightweight Lucide icon shim
      function GenericIcon(props) {
        return React.createElement("svg", {
          width: 16, height: 16, viewBox: "0 0 24 24", fill: "none",
          stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round",
          className: props.className || "inline-block h-4 w-4",
        }, React.createElement("circle", { cx: 12, cy: 12, r: 8 }));
      }
      const ArrowRight = GenericIcon;
      const ChevronDown = GenericIcon;
      const Sparkles = GenericIcon;
      const LogoIcon = GenericIcon;

      try {
        const rawSource = ${serializedCode};
        const wrapped = rawSource + "\\nconst __Target = typeof ${componentName} !== 'undefined' ? ${componentName} : (typeof Page !== 'undefined' ? Page : (typeof Demo !== 'undefined' ? Demo : function Fallback() { return React.createElement('div', { className: 'p-8 text-sm text-zinc-300' }, 'Preview compiled.'); }));\\nReactDOM.createRoot(document.getElementById('root')).render(React.createElement(__Target));";
        const transformed = Babel.transform(wrapped, {
          presets: ["react", "typescript"],
          filename: "preview.tsx"
        }).code;
        eval(transformed);
      } catch (err) {
        document.getElementById("root").innerHTML =
          '<div style="padding:24px;font-family:monospace;font-size:12px;color:#fca5a5;background:#18181b;border:1px solid rgba(239,68,68,0.4);margin:16px;border-radius:12px;">' +
          '<strong>React Preview Notice:</strong> ' + String(err && err.message ? err.message : err) +
          '</div>';
      }
    })();
  </script>
</body>
</html>`;
}

function extractPreviewHtml(raw: string): string | null {
  const fencedHtml = raw.match(/```html\s*([\s\S]*?)```/i);
  if (fencedHtml?.[1]) {
    return fencedHtml[1].trim();
  }
  const openFencedHtml = raw.match(/```html\s*([\s\S]*)$/i);
  if (openFencedHtml?.[1]) {
    const partial = openFencedHtml[1].replace(/```\s*$/, "").trim();
    if (partial.includes("<")) {
      return partial;
    }
  }
  const docMatch = raw.match(/(<!DOCTYPE html[\s\S]*<\/html>)/i);
  if (docMatch?.[1]) {
    return docMatch[1].trim();
  }
  const partialDocMatch = raw.match(/(<!DOCTYPE html[\s\S]*|<html[\s\S]*)/i);
  if (partialDocMatch?.[1]) {
    return partialDocMatch[1].replace(/```\s*$/, "").trim();
  }
  const anyFence = raw.match(/```\w*\s*([\s\S]*?)```/);
  const candidate = (anyFence?.[1]?.trim() ?? raw.trim()).replace(
    /```\s*$/,
    "",
  );

  const looksLikeReact =
    candidate.includes("className=") ||
    candidate.includes("export default") ||
    candidate.includes("import ") ||
    candidate.includes("<motion.");

  if (looksLikeReact) {
    return buildReactPreviewDocument(candidate);
  }

  if (candidate.includes("<") && candidate.includes(">")) {
    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
</head>
<body style="margin:0;background:#09090b;color:#fafafa;font-family:system-ui,-apple-system,sans-serif;">
  ${candidate}
</body>
</html>`;
  }
  return null;
}

export default function StudioPage(): React.JSX.Element {
  const toast = useToast();

  const [providers, setProviders] = useState<readonly AIProviderInfo[]>([]);
  const [selectedProvider, setSelectedProvider] =
    useState<AIProviderName>("gemini");
  const [selectedModel, setSelectedModel] = useState<string>("");
  const [loadingProviders, setLoadingProviders] = useState(true);
  const [providerError, setProviderError] = useState<{
    code?: string;
    message: string;
  } | null>(null);

  const [systemPrompt, setSystemPrompt] = useState(
    "You are an expert web designer and frontend engineer. By default, ALWAYS generate a complete, production-quality, self-contained website using pure HTML5, vanilla CSS inside <style> tags, and vanilla JavaScript inside <script> tags (do NOT use Tailwind CSS, Alpine.js, or external CSS frameworks unless requested). ONLY if the user explicitly asks for React in their prompt, generate a React component instead. Return the complete code inside a single fenced ```html block (or ```tsx if React was explicitly requested) so it renders immediately in Live Preview.",
  );
  const [prompt, setPrompt] = useState("");
  const [temperature, setTemperature] = useState("0.2");

  const [generating, setGenerating] = useState(false);
  const [genError, setGenError] = useState<{
    code?: string;
    message: string;
  } | null>(null);
  const [result, setResult] = useState<AIGenerateResponse | null>(null);
  const [viewMode, setViewMode] = useState<"preview" | "code">("preview");
  const [viewport, setViewport] = useState<"desktop" | "tablet" | "mobile">(
    "desktop",
  );
  const [showModelSettings, setShowModelSettings] = useState(false);

  // BYOK API Key modal state
  const [keyModalOpen, setKeyModalOpen] = useState(false);
  const [keyInput, setKeyInput] = useState("");
  const [savingKey, setSavingKey] = useState(false);

  // Save as Project modal state
  const [saveModalOpen, setSaveModalOpen] = useState(false);
  const [projectName, setProjectName] = useState("");
  const [projectDesc, setProjectDesc] = useState("");
  const [savingProject, setSavingProject] = useState(false);
  const [savedProjectId, setSavedProjectId] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }
    const params = new URLSearchParams(window.location.search);
    const initialPrompt = params.get("prompt");
    if (initialPrompt && !prompt) {
      setPrompt(initialPrompt);
    }
  }, [prompt]);

  const loadProviders = useCallback(async (signal?: AbortSignal) => {
    setLoadingProviders(true);
    setProviderError(null);
    try {
      const response = await fetchAIProviders(signal);
      setProviders(response.providers);
      setSelectedProvider((prev) => {
        const exists = response.providers.some((p) => p.provider === prev);
        return exists ? prev : response.default_provider;
      });
      setSelectedModel((prev) => {
        if (prev) return prev;
        const defaultInfo = response.providers.find(
          (item) => item.provider === response.default_provider,
        );
        return defaultInfo?.default_model ?? "";
      });
    } catch (err: unknown) {
      if (err instanceof DOMException && err.name === "AbortError") {
        return;
      }
      setProviderError(
        err instanceof ApiClientError
          ? { code: err.code, message: err.message }
          : { message: "Failed to load AI providers from FastAPI." },
      );
    } finally {
      setLoadingProviders(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void loadProviders(controller.signal);
    return () => controller.abort();
  }, [loadProviders]);

  const activeProviderInfo = useMemo(
    () => providers.find((item) => item.provider === selectedProvider),
    [providers, selectedProvider],
  );

  const previewHtml = useMemo(
    () => (result ? extractPreviewHtml(result.content) : null),
    [result],
  );

  function handleSelectProvider(providerName: AIProviderName): void {
    setSelectedProvider(providerName);
    const info = providers.find((item) => item.provider === providerName);
    setSelectedModel(info?.default_model ?? "");
  }

  async function handleGenerate(
    event: React.FormEvent<HTMLFormElement>,
  ): Promise<void> {
    event.preventDefault();
    setGenError(null);
    setSavedProjectId(null);

    if (!prompt.trim()) {
      setGenError({ message: "Please describe your company website first." });
      return;
    }

    const parsedTemp = Number.parseFloat(temperature);
    const safeTemp = Number.isFinite(parsedTemp)
      ? Math.min(2, Math.max(0, parsedTemp))
      : 0.2;

    setGenerating(true);
    try {
      const response = await generateWithAI({
        provider: selectedProvider,
        model: selectedModel || undefined,
        system_prompt: systemPrompt.trim() || undefined,
        prompt: prompt.trim(),
        temperature: safeTemp,
        max_tokens: 8192,
      });
      setResult(response);
      setViewMode(extractPreviewHtml(response.content) ? "preview" : "code");
      toast.success(
        "Website generated",
        `${response.provider} (${response.model}) responded in ${response.latency_ms} ms.`,
      );
    } catch (err: unknown) {
      const payload =
        err instanceof ApiClientError
          ? { code: err.code, message: err.message }
          : { message: "AI generation request failed." };
      setGenError(payload);
      toast.error("Generation failed", payload.message);
    } finally {
      setGenerating(false);
    }
  }

  async function handleSaveKey(
    event: React.FormEvent<HTMLFormElement>,
  ): Promise<void> {
    event.preventDefault();
    if (!keyInput.trim()) {
      toast.error("API key required", "Paste a valid API key to save.");
      return;
    }
    setSavingKey(true);
    try {
      const status = await saveUserApiKey(selectedProvider, keyInput.trim());
      toast.success(
        "API key encrypted & saved",
        `${activeProviderInfo?.display_name ?? selectedProvider} key (${status.masked_key ?? "saved"}) is ready.`,
      );
      setKeyInput("");
      setKeyModalOpen(false);
      await loadProviders();
    } catch (err: unknown) {
      toast.error(
        "Unable to save API key",
        err instanceof ApiClientError
          ? err.message
          : "Sign in first to store your personal API keys.",
      );
    } finally {
      setSavingKey(false);
    }
  }

  async function handleRemoveKey(): Promise<void> {
    setSavingKey(true);
    try {
      await deleteUserApiKey(selectedProvider);
      toast.info(
        "Personal API key removed",
        `Removed your stored ${activeProviderInfo?.display_name ?? selectedProvider} key.`,
      );
      setKeyModalOpen(false);
      await loadProviders();
    } catch (err: unknown) {
      toast.error(
        "Unable to remove API key",
        err instanceof ApiClientError ? err.message : "Action failed.",
      );
    } finally {
      setSavingKey(false);
    }
  }

  function openSaveProjectModal(): void {
    const suggested = prompt
      .trim()
      .split(/\s+/)
      .slice(0, 5)
      .join(" ")
      .replace(/[^\w\s-]/g, "");
    setProjectName(suggested || "AI Generated Website");
    setProjectDesc(
      `Generated with ${result?.provider ?? selectedProvider} (${result?.model ?? selectedModel})`,
    );
    setSaveModalOpen(true);
  }

  async function handleSaveProject(
    event: React.FormEvent<HTMLFormElement>,
  ): Promise<void> {
    event.preventDefault();
    if (!projectName.trim() || !result) {
      return;
    }
    setSavingProject(true);
    try {
      const htmlContent = previewHtml || result.content;
      const created = await createProject({
        name: projectName.trim(),
        description: projectDesc.trim() || undefined,
        prompt: prompt.trim(),
        framework: "html-tailwind",
        status: "generated",
        initial_files: [
          {
            path: "index.html",
            content: htmlContent,
            language: "html",
          },
        ],
      });
      setSavedProjectId(created.id);
      setSaveModalOpen(false);
      toast.success(
        "Project saved",
        `"${created.name}" is now in My Projects with live preview code.`,
      );
    } catch (err: unknown) {
      toast.error(
        "Could not save project",
        err instanceof ApiClientError
          ? err.message
          : "Sign in first to save generated projects.",
      );
    } finally {
      setSavingProject(false);
    }
  }

  async function handleCopyOutput(): Promise<void> {
    if (!result?.content) {
      return;
    }
    try {
      await navigator.clipboard.writeText(result.content);
      toast.info("Copied output", "Generated code copied to clipboard.");
    } catch {
      toast.error("Clipboard unavailable", "Could not copy output.");
    }
  }

  async function handleLoadSneakerTemplate(): Promise<void> {
    setGenError(null);
    setSavedProjectId(null);
    setPrompt(
      "Edit this Strade Sneaker Store HTML/CSS/JS template for my brand: update the shop name, city, current drop name, price, pair count, sizes, repair terms, two store addresses & hours, and Saturday run club time while preserving the pale green (#f4f7ec), near-black (#121411), lime (#c6ef4e) palette and CSS scroll-driven animations.",
    );
    try {
      const res = await fetch("/templates/sneaker-store.html");
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      const html = await res.text();
      setResult({
        provider: selectedProvider,
        model: "template:strade-sneaker-store",
        content: html,
        usage: {
          input_tokens: 0,
          output_tokens: 0,
          total_tokens: 0,
        },
        latency_ms: 0,
      });
      setViewMode("preview");
      toast.success(
        "Sneaker Store template loaded",
        "Previewing Strade Sneaker Store live. Edit prompt to customize with AI or Save as Project.",
      );
    } catch {
      toast.error(
        "Template load failed",
        "Could not fetch /templates/sneaker-store.html.",
      );
    }
  }

  function handleOpenInNewTab(): void {
    if (!previewHtml) {
      return;
    }
    const blob = new Blob([previewHtml], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    window.open(url, "_blank", "noopener,noreferrer");
  }

  return (
    <PageTransition>
      <div className="space-y-6 pb-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.08] pb-5">
          <div>
            <TechKicker label="LIVE BUILDER · BYOK READY" />
            <h1 className="mt-2 text-3xl font-semibold tracking-tight text-[#FAFAFA]">
              <TextReveal text="AI Website Studio & Live Preview" />
            </h1>
            <p className="mt-1.5 text-base text-[#A1A1AA]">
              Describe your website and preview the rendered site live beside
              it.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Button
              variant="secondary"
              size="md"
              leftIcon={<Cpu className="h-4 w-4 text-[#8B5CF6]" />}
              onClick={() => setShowModelSettings((prev) => !prev)}
            >
              {showModelSettings
                ? "Hide Model Settings"
                : `${activeProviderInfo?.display_name ?? selectedProvider} · Change`}
            </Button>
            <Button
              variant="secondary"
              size="md"
              leftIcon={<KeyRound className="h-4 w-4 text-[#06B6D4]" />}
              onClick={() => {
                setKeyInput("");
                setKeyModalOpen(true);
              }}
            >
              Add Your API Key
            </Button>
            <Tooltip content="Refresh provider configuration status">
              <Button
                variant="secondary"
                size="md"
                isLoading={loadingProviders}
                leftIcon={<RefreshCw className="h-4 w-4" />}
                onClick={() => void loadProviders()}
              >
                Sync
              </Button>
            </Tooltip>
          </div>
        </div>

        {/* Collapsible Provider Cards (hidden by default for cleaner UI) */}
        {providerError ? (
          <ErrorState
            title="Unable to inspect AI providers"
            code={providerError.code}
            message={providerError.message}
            isRetrying={loadingProviders}
            onRetry={() => void loadProviders()}
          />
        ) : showModelSettings ? (
          loadingProviders ? (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {[0, 1, 2, 3, 4, 5, 6, 7].map((index) => (
                <Skeleton key={index} className="h-24 w-full rounded-xl" />
              ))}
            </div>
          ) : (
            <div
              role="radiogroup"
              aria-label="Select AI provider"
              className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4"
            >
            {providers.map((item) => {
              const isSelected = item.provider === selectedProvider;
              const badgeTone =
                item.key_source === "user"
                  ? "info"
                  : item.configured
                    ? "success"
                    : "neutral";
              const badgeLabel =
                item.key_source === "user"
                  ? "Your key"
                  : item.configured
                    ? "Key ready"
                    : "Needs key";

              return (
                <button
                  key={item.provider}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => handleSelectProvider(item.provider)}
                  className={`rounded-xl border p-3.5 text-left transition-all cursor-pointer ${
                    isSelected
                      ? "border-[var(--accent-primary)] bg-[var(--bg-elevated)] shadow-[0_0_24px_-8px_var(--glow-primary)]"
                      : "border-white/[0.08] bg-[var(--bg-secondary)] hover:border-white/[0.16]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-2 text-xs font-semibold text-[#FAFAFA] truncate">
                      <Cpu className="h-3.5 w-3.5 shrink-0 text-[var(--accent-primary)]" />
                      <span className="truncate">{item.display_name}</span>
                    </span>
                    <StatusBadge tone={badgeTone} label={badgeLabel} />
                  </div>
                  <p className="mt-2 truncate font-mono text-[11px] text-[#A1A1AA]">
                    {item.masked_key
                      ? `BYOK: ${item.masked_key}`
                      : `Model: ${item.default_model}`}
                  </p>
                </button>
              );
            })}
          </div>
          )
        ) : null}

        {/* Split Builder: Left Prompt (4) | Right Live Preview & Code (8) */}
        <ScrollReveal>
          <div className="grid gap-6 lg:grid-cols-12">
          <Card variant="elevated" className="lg:col-span-4">
            <CardHeader>
              <div className="flex items-center justify-between gap-2">
                <CardTitle className="flex items-center gap-2">
                  <Wand2 className="h-4 w-4 text-[var(--accent-primary)]" />
                  Company Website Prompt
                </CardTitle>
                {activeProviderInfo && !activeProviderInfo.configured ? (
                  <button
                    type="button"
                    onClick={() => {
                      setKeyInput("");
                      setKeyModalOpen(true);
                    }}
                    className="text-xs font-medium text-[#06B6D4] hover:underline cursor-pointer"
                  >
                    + Add {activeProviderInfo.display_name} Key
                  </button>
                ) : null}
              </div>
              <CardDescription className="mt-0.5">
                Describe your company, brand colors, sections, and CTAs.
              </CardDescription>
            </CardHeader>

            <CardContent>
              <form
                onSubmit={(e) => void handleGenerate(e)}
                className="space-y-4"
              >
                {showModelSettings ? (
                  <div className="grid gap-3 sm:grid-cols-3">
                    <div className="sm:col-span-2">
                      <Select
                        label="Model"
                        value={selectedModel}
                        onChange={(e) => setSelectedModel(e.target.value)}
                        disabled={generating || !activeProviderInfo}
                        options={
                          activeProviderInfo?.available_models.map((model) => ({
                            value: model,
                            label: model,
                          })) ?? [{ value: "", label: "Loading..." }]
                        }
                      />
                    </div>

                    <Input
                      label="Temp (0 - 2)"
                      type="number"
                      min="0"
                      max="2"
                      step="0.1"
                      value={temperature}
                      onChange={(e) => setTemperature(e.target.value)}
                      disabled={generating}
                    />
                  </div>
                ) : null}

                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] uppercase tracking-wider text-[#A1A1AA]">
                      Template &amp; Prompt Starters
                    </span>
                    <button
                      type="button"
                      onClick={() => void handleLoadSneakerTemplate()}
                      className="inline-flex items-center gap-1 rounded-md border border-[#c6ef4e]/40 bg-[#c6ef4e]/10 px-2.5 py-1 font-mono text-[11px] font-medium text-[#c6ef4e] transition-colors hover:bg-[#c6ef4e]/20 cursor-pointer"
                    >
                      <Sparkles className="h-3 w-3" />
                      Load Sneaker Store
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      {
                        label: "Luxury Watch Site",
                        text: "Create a luxury watch selling company website in HTML, CSS & JS with a hero timepiece showcase, movement specs, collection cards, and boutique footer.",
                      },
                      {
                        label: "SaaS Analytics",
                        text: "Create a modern dark-mode SaaS analytics website in HTML, CSS & JS with a hero, interactive metrics preview, 3 pricing tiers, and FAQ accordion.",
                      },
                      {
                        label: "Developer Portfolio",
                        text: "Create a minimalist developer portfolio website in HTML, CSS & JS with selected projects, tech stack grid, and contact form.",
                      },
                    ].map((preset) => (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => setPrompt(preset.text)}
                        className="rounded-md border border-white/[0.08] bg-white/[0.03] px-2.5 py-1 text-[11px] text-[#A1A1AA] transition-colors hover:border-white/[0.2] hover:text-[#FAFAFA] cursor-pointer"
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                </div>

                <Textarea
                  label="Website prompt"
                  required
                  rows={8}
                  className="text-base leading-relaxed"
                  placeholder="Build a modern dark-mode website for Acme Robotics with a hero, product specs, pricing table, and contact footer..."
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  disabled={generating}
                />

                {showModelSettings ? (
                  <Textarea
                    label="System instruction"
                    rows={3}
                    value={systemPrompt}
                    onChange={(e) => setSystemPrompt(e.target.value)}
                    disabled={generating}
                  />
                ) : null}

                <Button
                  type="submit"
                  variant="accent"
                  size="lg"
                  className="w-full"
                  isLoading={generating}
                  leftIcon={<Sparkles className="h-4 w-4" />}
                >
                  Generate Company Website
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Right: Live Side-by-Side Preview & Code */}
          <Card className="lg:col-span-8 flex flex-col">
            <CardHeader className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-black/50 p-1">
                <button
                  type="button"
                  onClick={() => setViewMode("preview")}
                  className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
                    viewMode === "preview"
                      ? "bg-[#18181F] text-[#FAFAFA]"
                      : "text-[#A1A1AA] hover:text-[#FAFAFA]"
                  }`}
                >
                  <Eye className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
                  Live Preview
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("code")}
                  className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
                    viewMode === "code"
                      ? "bg-[#18181F] text-[#FAFAFA]"
                      : "text-[#A1A1AA] hover:text-[#FAFAFA]"
                  }`}
                >
                  <Code2 className="h-3.5 w-3.5 text-[var(--accent-secondary)]" />
                  Source Code
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {viewMode === "preview" ? (
                  <div className="flex items-center gap-1 rounded-lg border border-white/[0.08] bg-black/50 p-1">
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
                        aria-label={`${label} preview`}
                        onClick={() => setViewport(id)}
                        className={`rounded-md p-1.5 transition-colors cursor-pointer ${
                          viewport === id
                            ? "bg-[#18181F] text-[#FAFAFA]"
                            : "text-[#A1A1AA] hover:text-[#FAFAFA]"
                        }`}
                      >
                        <Icon className="h-3.5 w-3.5" />
                      </button>
                    ))}
                  </div>
                ) : null}

                {result ? (
                  <Button
                    variant="accent"
                    size="sm"
                    leftIcon={<BookmarkPlus className="h-3.5 w-3.5" />}
                    onClick={openSaveProjectModal}
                  >
                    {savedProjectId ? "Saved!" : "Save as Project"}
                  </Button>
                ) : null}

                {previewHtml ? (
                  <Tooltip content="Open live preview in new tab">
                    <Button
                      variant="secondary"
                      size="sm"
                      leftIcon={<ExternalLink className="h-3.5 w-3.5" />}
                      onClick={handleOpenInNewTab}
                    >
                      Open
                    </Button>
                  </Tooltip>
                ) : null}

                {result ? (
                  <Tooltip content="Copy generated source code">
                    <Button
                      variant="secondary"
                      size="sm"
                      leftIcon={<Copy className="h-3.5 w-3.5" />}
                      onClick={() => void handleCopyOutput()}
                    >
                      Copy
                    </Button>
                  </Tooltip>
                ) : null}
              </div>
            </CardHeader>

            <CardContent className="flex-1 space-y-4">
              {genError ? (
                <ErrorState
                  title="Generation blocked"
                  code={genError.code}
                  message={genError.message}
                  action={
                    genError.code === "AUTH_REQUIRED" ? (
                      <Link href="/auth">
                        <Button
                          variant="primary"
                          size="sm"
                          leftIcon={<KeyRound className="h-3.5 w-3.5" />}
                        >
                          Sign in
                        </Button>
                      </Link>
                    ) : (
                      <Button
                        variant="secondary"
                        size="sm"
                        leftIcon={<KeyRound className="h-3.5 w-3.5" />}
                        onClick={() => {
                          setKeyInput("");
                          setKeyModalOpen(true);
                        }}
                      >
                        Set Your Own API Key
                      </Button>
                    )
                  }
                />
              ) : null}

              {savedProjectId ? (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-xs text-emerald-200">
                  <span>
                    Saved to PostgreSQL! You can inspect, edit, or preview it
                    anytime in My Projects.
                  </span>
                  <Link
                    href="/projects"
                    className="font-semibold text-white underline underline-offset-4"
                  >
                    Open My Projects →
                  </Link>
                </div>
              ) : null}

              {result ? (
                viewMode === "preview" && previewHtml ? (
                  <div className="flex justify-center rounded-xl border border-white/[0.1] bg-[#050507] p-3">
                    <iframe
                      title="Generated Company Website Preview"
                      srcDoc={previewHtml}
                      sandbox="allow-scripts"
                      className={`h-[680px] rounded-lg border border-white/[0.08] bg-white transition-all duration-300 ${
                        viewport === "desktop"
                          ? "w-full"
                          : viewport === "tablet"
                            ? "w-[768px] max-w-full"
                            : "w-[390px] max-w-full"
                      }`}
                    />
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="flex flex-wrap gap-2">
                      <StatusBadge
                        tone="info"
                        label={`${result.provider} · ${result.model}`}
                      />
                      <StatusBadge
                        tone="accent"
                        label={`${result.latency_ms} ms`}
                      />
                      <StatusBadge
                        tone="success"
                        label={`Tokens: ${result.usage.total_tokens ?? "-"}`}
                      />
                    </div>
                    <pre className="max-h-[480px] overflow-auto rounded-xl border border-white/[0.08] bg-[#050507] p-4 font-mono text-xs leading-relaxed text-[#FAFAFA]">
                      <code>{result.content}</code>
                    </pre>
                  </div>
                )
              ) : (
                <div className="flex h-full min-h-[420px] flex-col items-center justify-center rounded-xl border border-dashed border-white/[0.1] bg-[#050507]/60 p-6 text-center">
                  <Sparkles className="h-7 w-7 text-[var(--accent-primary)]" />
                  <p className="mt-3 text-sm font-medium text-[#FAFAFA]">
                    Live Company Website Preview
                  </p>
                  <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-[#A1A1AA]">
                    Enter your company website prompt on the left and click{" "}
                    <strong className="text-[#FAFAFA]">
                      Generate Company Website
                    </strong>{" "}
                    to render your live site right here, then save it to{" "}
                    <strong className="text-[#FAFAFA]">My Projects</strong>.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
        </ScrollReveal>

        {/* BYOK API Key Modal */}
        <Modal
          open={keyModalOpen}
          onClose={() => setKeyModalOpen(false)}
          title={`Configure ${activeProviderInfo?.display_name ?? selectedProvider} API Key`}
          description="Your key is encrypted with Fernet AES before storage in PostgreSQL and is never returned in plaintext."
        >
          <form onSubmit={(e) => void handleSaveKey(e)} className="space-y-4">
            <div className="flex items-center justify-between rounded-xl border border-white/[0.08] bg-[#111116] p-3 text-xs">
              <div className="flex items-center gap-2 text-[#A1A1AA]">
                <ShieldCheck className="h-4 w-4 text-emerald-400" />
                <span>
                  Current status:{" "}
                  <strong className="text-[#FAFAFA]">
                    {activeProviderInfo?.key_source === "user"
                      ? `Your key (${activeProviderInfo.masked_key})`
                      : activeProviderInfo?.configured
                        ? "Server environment key"
                        : "Not configured"}
                  </strong>
                </span>
              </div>
              {activeProviderInfo?.docs_url ? (
                <a
                  href={activeProviderInfo.docs_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-[#06B6D4] hover:underline"
                >
                  Get key <ExternalLink className="h-3 w-3" />
                </a>
              ) : null}
            </div>

            <Input
              label="Paste your API key"
              type="password"
              required
              placeholder={`Enter your ${activeProviderInfo?.display_name ?? selectedProvider} API key...`}
              value={keyInput}
              onChange={(e) => setKeyInput(e.target.value)}
            />

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
              <div>
                {activeProviderInfo?.key_source === "user" ? (
                  <Button
                    type="button"
                    variant="danger"
                    size="sm"
                    isLoading={savingKey}
                    leftIcon={<Trash2 className="h-3.5 w-3.5" />}
                    onClick={() => void handleRemoveKey()}
                  >
                    Remove Saved Key
                  </Button>
                ) : (
                  <Link
                    href="/workspace/settings"
                    className="text-xs text-[#A1A1AA] hover:text-[#FAFAFA] underline underline-offset-4"
                  >
                    Manage all 8 keys in Settings →
                  </Link>
                )}
              </div>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => setKeyModalOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" variant="primary" isLoading={savingKey}>
                  Encrypt &amp; Save Key
                </Button>
              </div>
            </div>
          </form>
        </Modal>

        {/* Save Generated Website as Project Modal */}
        <Modal
          open={saveModalOpen}
          onClose={() => setSaveModalOpen(false)}
          title="Save Website to My Projects"
          description="Persist your generated HTML and prompt to PostgreSQL so you can preview or reopen it later."
        >
          <form
            onSubmit={(e) => void handleSaveProject(e)}
            className="space-y-4"
          >
            <Input
              label="Project name"
              required
              placeholder="Acme Robotics Launch Site"
              value={projectName}
              onChange={(e) => setProjectName(e.target.value)}
            />
            <Textarea
              label="Description"
              rows={2}
              value={projectDesc}
              onChange={(e) => setProjectDesc(e.target.value)}
            />
            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="ghost"
                onClick={() => setSaveModalOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="accent"
                isLoading={savingProject}
                leftIcon={<BookmarkPlus className="h-4 w-4" />}
              >
                Save Project
              </Button>
            </div>
          </form>
        </Modal>
      </div>
    </PageTransition>
  );
}
