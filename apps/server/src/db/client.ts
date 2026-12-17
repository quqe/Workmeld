import { Database } from "bun:sqlite";
import { drizzle, type BunSQLiteDatabase } from "drizzle-orm/bun-sqlite";
import { ensureWorkspace, type WorkspacePaths } from "../workspace";
import { runMigrations } from "./migrate";
import { schema } from "./schema";

export type AppDatabase = BunSQLiteDatabase<typeof schema>;

export interface DatabaseContext {
  sqlite: Database;
  db: AppDatabase;
  paths: WorkspacePaths;
}

export function openWorkspaceDb(dataDir: string): DatabaseContext {
  const paths = ensureWorkspace(dataDir);
  const sqlite = new Database(paths.dbPath, { create: true });
  runMigrations(sqlite);
  const db = drizzle(sqlite, { schema });
  return { sqlite, db, paths };
}

export function closeWorkspaceDb(ctx: DatabaseContext): void {
  ctx.sqlite.close();
}
