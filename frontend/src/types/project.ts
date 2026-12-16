export type ProjectStatus = "draft" | "generated" | "archived";

export interface ProjectFile {
  readonly id: string;
  readonly project_id: string;
  readonly path: string;
  readonly content: string;
  readonly language: string;
  readonly updated_at: string;
}

export interface Project {
  readonly id: string;
  readonly owner_id: string;
  readonly name: string;
  readonly description: string | null;
  readonly prompt: string;
  readonly framework: string;
  readonly status: ProjectStatus;
  readonly created_at: string;
  readonly updated_at: string;
  readonly files?: readonly ProjectFile[];
}

export interface ProjectFileInput {
  readonly path: string;
  readonly content: string;
  readonly language?: string;
}

export interface ProjectCreateInput {
  readonly name: string;
  readonly description?: string;
  readonly prompt: string;
  readonly framework?: string;
  readonly status?: ProjectStatus;
  readonly initial_files?: readonly ProjectFileInput[];
}

export interface ProjectUpdateInput {
  readonly name?: string;
  readonly description?: string;
  readonly prompt?: string;
  readonly status?: ProjectStatus;
}

export interface ProjectListResponse {
  readonly items: readonly Project[];
  readonly total: number;
}
