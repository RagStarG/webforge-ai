"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import {
  Archive,
  CheckCircle2,
  Code2,
  Copy,
  Edit3,
  Eye,
  FileCode2,
  FolderKanban,
  FolderPlus,
  KeyRound,
  MoreVertical,
  RefreshCw,
  Search,
  Sparkles,
  Trash2,
} from "lucide-react";
import {
  PageTransition,
  TextReveal,
} from "@/components/motion/MotionPrimitives";
import { TiltCard } from "@/components/motion/TiltCard";
import { Button } from "@/components/ui/Button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { DropdownMenu } from "@/components/ui/DropdownMenu";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { Input, Select, Textarea } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { ProjectCardSkeleton } from "@/components/ui/Skeleton";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { useToast } from "@/components/ui/Toast";
import { Tooltip } from "@/components/ui/Tooltip";
import { ApiClientError } from "@/lib/api/client";
import {
  createProject,
  deleteProject,
  listProjects,
  updateProject,
} from "@/lib/api/projects";
import { fadeSlideUpVariants, staggerContainerVariants } from "@/lib/motion";
import type { Project, ProjectStatus } from "@/types/project";

const frameworkOptions = [
  { value: "nextjs", label: "Next.js (App Router + TypeScript)" },
  { value: "react-vite", label: "React + Vite + TypeScript" },
  { value: "fastapi-fullstack", label: "Next.js + FastAPI Full-Stack" },
] as const;

function getStatusTone(
  status: ProjectStatus,
): "neutral" | "success" | "accent" {
  if (status === "generated") {
    return "success";
  }
  if (status === "archived") {
    return "neutral";
  }
  return "accent";
}

export default function ProjectsPage(): React.JSX.Element {
  const toast = useToast();
  const prefersReducedMotion = useReducedMotion();

  const [projects, setProjects] = useState<readonly Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<{ code?: string; message: string } | null>(
    null,
  );
  const [searchQuery, setSearchQuery] = useState("");

  // Create Modal State
  const [createOpen, setCreateOpen] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [prompt, setPrompt] = useState("");
  const [framework, setFramework] = useState("nextjs");
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);

  // Edit Modal State
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [editName, setEditName] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editPrompt, setEditPrompt] = useState("");
  const [savingEdit, setSavingEdit] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);

  // Delete Confirmation State
  const [deleteTarget, setDeleteTarget] = useState<Project | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Preview / Code Modal State
  const [previewProject, setPreviewProject] = useState<Project | null>(null);
  const [previewTab, setPreviewTab] = useState<"preview" | "code">("preview");

  const loadProjects = useCallback(
    async (options?: { signal?: AbortSignal; notifyOnComplete?: boolean }) => {
      setLoading(true);
      setError(null);
      try {
        const response = await listProjects(options?.signal);
        setProjects(response.items);
        if (options?.notifyOnComplete) {
          toast.success(
            "Projects synced",
            `Loaded ${response.total} project(s) from PostgreSQL.`,
          );
        }
      } catch (err: unknown) {
        if (err instanceof DOMException && err.name === "AbortError") {
          return;
        }
        const errPayload =
          err instanceof ApiClientError
            ? { code: err.code, message: err.message }
            : { message: "Failed to load projects from the backend API." };
        setError(errPayload);
        if (options?.notifyOnComplete) {
          toast.error("Failed to sync projects", errPayload.message);
        }
      } finally {
        setLoading(false);
      }
    },
    [toast],
  );

  useEffect(() => {
    const controller = new AbortController();
    void loadProjects({ signal: controller.signal });
    return () => controller.abort();
  }, [loadProjects]);

  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) {
      return projects;
    }
    return projects.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        item.prompt.toLowerCase().includes(q) ||
        (item.description ?? "").toLowerCase().includes(q),
    );
  }, [projects, searchQuery]);

  async function handleCreateProject(
    event: React.FormEvent<HTMLFormElement>,
  ): Promise<void> {
    event.preventDefault();
    setCreateError(null);

    if (!name.trim() || !prompt.trim()) {
      setCreateError("Project name and prompt are required.");
      return;
    }

    setCreating(true);
    try {
      const created = await createProject({
        name: name.trim(),
        description: description.trim() || undefined,
        prompt: prompt.trim(),
        framework,
      });
      setProjects((prev) => [created, ...prev]);
      setName("");
      setDescription("");
      setPrompt("");
      setCreateOpen(false);
      toast.success("Project created", `"${created.name}" saved to PostgreSQL.`);
    } catch (err: unknown) {
      const msg =
        err instanceof ApiClientError
          ? `[${err.code}] ${err.message}`
          : "Failed to create project.";
      setCreateError(msg);
      toast.error("Create project failed", msg);
    } finally {
      setCreating(false);
    }
  }

  function openEditModal(project: Project): void {
    setEditingProject(project);
    setEditName(project.name);
    setEditDescription(project.description ?? "");
    setEditPrompt(project.prompt);
    setEditError(null);
  }

  async function handleSaveEdit(
    event: React.FormEvent<HTMLFormElement>,
  ): Promise<void> {
    event.preventDefault();
    if (!editingProject) {
      return;
    }
    setEditError(null);

    if (!editName.trim() || !editPrompt.trim()) {
      setEditError("Project name and prompt are required.");
      return;
    }

    setSavingEdit(true);
    try {
      const updated = await updateProject(editingProject.id, {
        name: editName.trim(),
        description: editDescription.trim() || undefined,
        prompt: editPrompt.trim(),
      });
      setProjects((prev) =>
        prev.map((item) => (item.id === updated.id ? updated : item)),
      );
      setEditingProject(null);
      toast.success("Project updated", `"${updated.name}" changes saved.`);
    } catch (err: unknown) {
      const msg =
        err instanceof ApiClientError
          ? `[${err.code}] ${err.message}`
          : "Failed to update project.";
      setEditError(msg);
      toast.error("Update failed", msg);
    } finally {
      setSavingEdit(false);
    }
  }

  async function handleStatusChange(
    project: Project,
    status: ProjectStatus,
  ): Promise<void> {
    try {
      const updated = await updateProject(project.id, { status });
      setProjects((prev) =>
        prev.map((item) => (item.id === updated.id ? updated : item)),
      );
      toast.success("Status updated", `"${updated.name}" marked as ${status}.`);
    } catch (err: unknown) {
      const msg =
        err instanceof ApiClientError
          ? `[${err.code}] ${err.message}`
          : "Failed to update project status.";
      toast.error("Status update failed", msg);
    }
  }

  async function handleConfirmDelete(): Promise<void> {
    if (!deleteTarget) {
      return;
    }
    setDeleting(true);
    try {
      await deleteProject(deleteTarget.id);
      setProjects((prev) => prev.filter((item) => item.id !== deleteTarget.id));
      toast.success(
        "Project deleted",
        `"${deleteTarget.name}" removed from PostgreSQL.`,
      );
      setDeleteTarget(null);
    } catch (err: unknown) {
      const msg =
        err instanceof ApiClientError
          ? `[${err.code}] ${err.message}`
          : "Failed to delete project.";
      toast.error("Delete failed", msg);
    } finally {
      setDeleting(false);
    }
  }

  async function handleCopyId(projectId: string): Promise<void> {
    try {
      await navigator.clipboard.writeText(projectId);
      toast.info("Copied Project ID", projectId);
    } catch {
      toast.error("Clipboard unavailable", "Could not copy project ID.");
    }
  }

  return (
    <PageTransition>
      <div className="space-y-6 pb-8">
        {/* Header Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-[#FAFAFA]">
              <TextReveal text="Projects Workspace" />
            </h1>
            <p className="mt-1 text-sm text-[#A1A1AA]">
              Manage WebForge AI application specs persisted in PostgreSQL.
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <Tooltip content="Reload projects from FastAPI">
              <Button
                variant="secondary"
                size="sm"
                isLoading={loading}
                leftIcon={<RefreshCw className="h-3.5 w-3.5" />}
                onClick={() => void loadProjects({ notifyOnComplete: true })}
              >
                Refresh
              </Button>
            </Tooltip>

            <Button
              variant="primary"
              size="sm"
              leftIcon={<FolderPlus className="h-4 w-4" />}
              onClick={() => {
                setCreateError(null);
                setCreateOpen(true);
              }}
            >
              New Project
            </Button>
          </div>
        </div>

        {/* Search & Filter Toolbar */}
        <Card>
          <CardContent className="flex flex-col gap-3 py-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="w-full sm:max-w-sm">
              <Input
                aria-label="Filter projects"
                placeholder="Filter projects by name or prompt..."
                leftSlot={<Search className="h-4 w-4" />}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <div className="flex items-center gap-2 text-xs text-[#A1A1AA]">
              <span>
                Showing {filteredProjects.length} of {projects.length} project(s)
              </span>
            </div>
          </CardContent>
        </Card>

        {/* Error Banner */}
        {error ? (
          <ErrorState
            title="Unable to load projects"
            code={error.code}
            message={error.message}
            isRetrying={loading}
            onRetry={() => void loadProjects({ notifyOnComplete: true })}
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

        {/* Content Area */}
        {loading ? (
          <ProjectCardSkeleton />
        ) : filteredProjects.length === 0 ? (
          <EmptyState
            icon={<FolderKanban className="h-5 w-5" />}
            title={
              projects.length === 0
                ? "No projects created yet"
                : "No matching projects"
            }
            description={
              projects.length === 0
                ? "Create a new application workspace to store your prompt, target framework, and generated source files in PostgreSQL."
                : "Try adjusting your search query or clearing the filter."
            }
            action={
              projects.length === 0 ? (
                <Button
                  variant="accent"
                  size="sm"
                  leftIcon={<FolderPlus className="h-4 w-4" />}
                  onClick={() => setCreateOpen(true)}
                >
                  Create First Project
                </Button>
              ) : (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setSearchQuery("")}
                >
                  Clear Filter
                </Button>
              )
            }
          />
        ) : (
          <motion.div
            variants={prefersReducedMotion ? undefined : staggerContainerVariants}
            initial={prefersReducedMotion ? false : "hidden"}
            animate={prefersReducedMotion ? undefined : "visible"}
            className="grid gap-4 md:grid-cols-2"
          >
            {filteredProjects.map((project) => (
              <motion.div
                key={project.id}
                variants={prefersReducedMotion ? undefined : fadeSlideUpVariants}
              >
                <TiltCard maxTilt={3}>
                  <Card variant="interactive" className="h-full">
                  <CardHeader className="flex items-start justify-between gap-3">
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <CardTitle className="truncate">{project.name}</CardTitle>
                        <StatusBadge
                          tone={getStatusTone(project.status)}
                          label={project.status}
                        />
                      </div>
                      <CardDescription className="font-mono text-[11px]">
                        {project.framework}
                      </CardDescription>
                    </div>

                    <DropdownMenu
                      ariaLabel={`Actions for ${project.name}`}
                      trigger={
                        <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/[0.08] bg-[#18181F] text-[#A1A1AA] hover:text-[#FAFAFA]">
                          <MoreVertical className="h-4 w-4" />
                        </span>
                      }
                      items={[
                        {
                          id: "edit",
                          label: "Edit project",
                          icon: <Edit3 className="h-3.5 w-3.5 text-[#06B6D4]" />,
                          onSelect: () => openEditModal(project),
                        },
                        {
                          id: "mark-generated",
                          label: "Mark as generated",
                          icon: (
                            <CheckCircle2 className="h-3.5 w-3.5 text-[#22C55E]" />
                          ),
                          disabled: project.status === "generated",
                          onSelect: () =>
                            void handleStatusChange(project, "generated"),
                        },
                        {
                          id: "archive",
                          label: "Archive project",
                          icon: <Archive className="h-3.5 w-3.5 text-[#A1A1AA]" />,
                          disabled: project.status === "archived",
                          onSelect: () =>
                            void handleStatusChange(project, "archived"),
                        },
                        {
                          id: "copy-id",
                          label: "Copy project ID",
                          icon: <Copy className="h-3.5 w-3.5" />,
                          onSelect: () => void handleCopyId(project.id),
                        },
                        {
                          id: "delete",
                          label: "Delete project",
                          icon: <Trash2 className="h-3.5 w-3.5" />,
                          danger: true,
                          onSelect: () => setDeleteTarget(project),
                        },
                      ]}
                    />
                  </CardHeader>

                  <CardContent className="space-y-3">
                    {project.description ? (
                      <p className="text-xs text-[#FAFAFA]/85">
                        {project.description}
                      </p>
                    ) : null}
                    <p className="line-clamp-3 rounded-lg border border-white/[0.06] bg-[#09090B]/70 p-3 text-xs leading-relaxed text-[#A1A1AA]">
                      {project.prompt}
                    </p>
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-white/[0.06]">
                      <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#A1A1AA]">
                        <FileCode2 className="h-3.5 w-3.5 text-[#06B6D4]" />
                        {project.files?.length ?? 0} saved file
                        {(project.files?.length ?? 0) === 1 ? "" : "s"}
                      </span>
                      <div className="flex items-center gap-2">
                        {project.files && project.files.length > 0 ? (
                          <Button
                            variant="secondary"
                            size="sm"
                            leftIcon={<Eye className="h-3.5 w-3.5" />}
                            onClick={() => {
                              setPreviewTab("preview");
                              setPreviewProject(project);
                            }}
                          >
                            Preview Code
                          </Button>
                        ) : null}
                        <Link
                          href={`/studio?prompt=${encodeURIComponent(project.prompt)}`}
                        >
                          <Button
                            variant="accent"
                            size="sm"
                            leftIcon={<Sparkles className="h-3.5 w-3.5" />}
                          >
                            Open in Studio
                          </Button>
                        </Link>
                      </div>
                    </div>
                  </CardContent>
                </Card>
                </TiltCard>
              </motion.div>
            ))}
          </motion.div>
        )}

        {/* Create Project Modal */}
        <Modal
          open={createOpen}
          onClose={() => {
            if (!creating) {
              setCreateOpen(false);
            }
          }}
          title="Create New Project"
          description="Define your target stack and initial natural-language prompt."
        >
          <form
            onSubmit={(e) => void handleCreateProject(e)}
            className="space-y-4"
          >
            {createError ? (
              <ErrorState title="Creation error" message={createError} />
            ) : null}

            <Input
              label="Project name"
              required
              placeholder="Acme Analytics SaaS"
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={creating}
            />

            <Select
              label="Target framework"
              value={framework}
              onChange={(e) => setFramework(e.target.value)}
              options={[...frameworkOptions]}
              disabled={creating}
            />

            <Input
              label="Short description (optional)"
              placeholder="Subscription billing, dashboard, and auth"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              disabled={creating}
            />

            <Textarea
              label="Application prompt"
              required
              rows={4}
              placeholder="Describe the pages, components, data models, and behavior..."
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              disabled={creating}
            />

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <Button
                variant="secondary"
                size="sm"
                disabled={creating}
                onClick={() => setCreateOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="accent"
                size="sm"
                isLoading={creating}
              >
                Create Project
              </Button>
            </div>
          </form>
        </Modal>

        {/* Edit Project Modal */}
        <Modal
          open={Boolean(editingProject)}
          onClose={() => {
            if (!savingEdit) {
              setEditingProject(null);
            }
          }}
          title="Edit Project"
          description="Update project metadata or refine the specification prompt."
        >
          <form onSubmit={(e) => void handleSaveEdit(e)} className="space-y-4">
            {editError ? (
              <ErrorState title="Update error" message={editError} />
            ) : null}

            <Input
              label="Project name"
              required
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              disabled={savingEdit}
            />

            <Input
              label="Description (optional)"
              value={editDescription}
              onChange={(e) => setEditDescription(e.target.value)}
              disabled={savingEdit}
            />

            <Textarea
              label="Application prompt"
              required
              rows={4}
              value={editPrompt}
              onChange={(e) => setEditPrompt(e.target.value)}
              disabled={savingEdit}
            />

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <Button
                variant="secondary"
                size="sm"
                disabled={savingEdit}
                onClick={() => setEditingProject(null)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="primary"
                size="sm"
                isLoading={savingEdit}
              >
                Save Changes
              </Button>
            </div>
          </form>
        </Modal>

        {/* Delete Confirmation Dialog */}
        <ConfirmDialog
          open={Boolean(deleteTarget)}
          onClose={() => setDeleteTarget(null)}
          onConfirm={handleConfirmDelete}
          title="Delete Project"
          description={`Are you sure you want to permanently delete "${deleteTarget?.name ?? ""}" and all associated files? This action cannot be undone.`}
          confirmLabel="Delete Project"
          isDestructive
          isConfirming={deleting}
        />

        {/* Saved Project Preview & Source Modal */}
        <Modal
          open={Boolean(previewProject)}
          onClose={() => setPreviewProject(null)}
          size="lg"
          title={previewProject?.name ?? "Project Preview"}
          description={
            previewProject?.files?.[0]
              ? `Viewing ${previewProject.files[0].path} (${previewProject.files[0].language})`
              : "Saved project source"
          }
        >
          {previewProject?.files && previewProject.files.length > 0 ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1 rounded-lg border border-white/[0.08] bg-black/50 p-1">
                  <button
                    type="button"
                    onClick={() => setPreviewTab("preview")}
                    className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
                      previewTab === "preview"
                        ? "bg-[#18181F] text-[#FAFAFA]"
                        : "text-[#A1A1AA] hover:text-[#FAFAFA]"
                    }`}
                  >
                    <Eye className="h-3.5 w-3.5 text-[#8B5CF6]" />
                    Live Preview
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewTab("code")}
                    className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
                      previewTab === "code"
                        ? "bg-[#18181F] text-[#FAFAFA]"
                        : "text-[#A1A1AA] hover:text-[#FAFAFA]"
                    }`}
                  >
                    <Code2 className="h-3.5 w-3.5 text-[#06B6D4]" />
                    Source Code
                  </button>
                </div>

                <Link
                  href={`/studio?prompt=${encodeURIComponent(previewProject.prompt)}`}
                >
                  <Button
                    variant="accent"
                    size="sm"
                    leftIcon={<Sparkles className="h-3.5 w-3.5" />}
                  >
                    Edit in Studio
                  </Button>
                </Link>
              </div>

              {previewTab === "preview" ? (
                <iframe
                  title={`${previewProject.name} Preview`}
                  srcDoc={previewProject.files[0]?.content ?? ""}
                  sandbox="allow-scripts"
                  className="h-[460px] w-full rounded-xl border border-white/[0.08] bg-white"
                />
              ) : (
                <pre className="max-h-[460px] overflow-auto rounded-xl border border-white/[0.08] bg-[#050507] p-4 font-mono text-xs leading-relaxed text-[#FAFAFA]">
                  <code>{previewProject.files[0]?.content ?? ""}</code>
                </pre>
              )}
            </div>
          ) : (
            <p className="text-xs text-[#A1A1AA]">
              No files saved in this project yet. Open it in Studio to generate
              and save HTML code.
            </p>
          )}
        </Modal>
      </div>
    </PageTransition>
  );
}
