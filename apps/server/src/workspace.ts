import { mkdirSync } from "node:fs";
import path from "node:path";

export interface WorkspacePaths {
  dataDir: string;
  dbPath: string;
  projectsDir: string;
  backupsDir: string;
  logsDir: string;
}

export function resolveWorkspacePaths(dataDir: string): WorkspacePaths {
  const root = path.resolve(dataDir);
  return {
    dataDir: root,
    dbPath: path.join(root, "projagent.db"),
    projectsDir: path.join(root, "projects"),
    backupsDir: path.join(root, "backups"),
    logsDir: path.join(root, "logs"),
  };
}

export function ensureWorkspace(dataDir: string): WorkspacePaths {
  const paths = resolveWorkspacePaths(dataDir);
  mkdirSync(paths.dataDir, { recursive: true });
  mkdirSync(paths.projectsDir, { recursive: true });
  mkdirSync(paths.backupsDir, { recursive: true });
  mkdirSync(paths.logsDir, { recursive: true });
  return paths;
}

export function ensureProjectDirs(paths: WorkspacePaths, projectId: string): void {
  const base = path.join(paths.projectsDir, projectId);
  mkdirSync(path.join(base, "raw", "meetings"), { recursive: true });
  mkdirSync(path.join(base, "raw", "transcripts"), { recursive: true });
  mkdirSync(path.join(base, "raw", "sources"), { recursive: true });
  mkdirSync(path.join(base, "views", "snapshots"), { recursive: true });
  mkdirSync(path.join(base, "artifacts", "meeting-minutes"), { recursive: true });
  mkdirSync(path.join(base, "artifacts", "briefs"), { recursive: true });
  mkdirSync(path.join(base, "artifacts", "reports"), { recursive: true });
}

export function projectArtifactRelativePath(projectId: string, artifactType: string, fileName: string): string {
  const folder =
    artifactType === "meeting_minutes"
      ? "meeting-minutes"
      : artifactType === "morning_brief" || artifactType === "pre_meeting_brief"
        ? "briefs"
        : artifactType === "status_report"
          ? "reports"
          : artifactType;
  return path.join("projects", projectId, "artifacts", folder, fileName);
}

export function vectorViewRelativePath(projectId: string): string {
  return path.join("projects", projectId, "views", "project-vector.md");
}

export function vectorSnapshotRelativePath(projectId: string, version: number): string {
  return path.join("projects", projectId, "views", "snapshots", `v${version}.md`);
}
