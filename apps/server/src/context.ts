import { loadConfig, type AppConfig } from "./config";
import { closeWorkspaceDb, openWorkspaceDb, type DatabaseContext } from "./db/client";
import { createLogger, silentLogger, type Logger } from "./logger";

export interface AppContext extends DatabaseContext {
  config: AppConfig;
  logger: Logger;
}

export interface CreateContextOptions {
  config?: AppConfig;
  dataDir?: string;
  logger?: Logger;
  silent?: boolean;
}

export function createContext(options: CreateContextOptions = {}): AppContext {
  const baseConfig = options.config ?? loadConfig();
  const config: AppConfig = options.dataDir
    ? { ...baseConfig, dataDir: options.dataDir }
    : baseConfig;
  const dbCtx = openWorkspaceDb(config.dataDir);
  const logger =
    options.logger ?? (options.silent ? silentLogger : createLogger(config.logLevel));
  return { ...dbCtx, config, logger };
}

export function closeContext(ctx: AppContext): void {
  closeWorkspaceDb(ctx);
}
