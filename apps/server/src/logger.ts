type LogLevel = "debug" | "info" | "warn" | "error";

const LEVELS: Record<LogLevel, number> = {
  debug: 10,
  info: 20,
  warn: 30,
  error: 40,
};

export interface Logger {
  debug(message: string, fields?: Record<string, unknown>): void;
  info(message: string, fields?: Record<string, unknown>): void;
  warn(message: string, fields?: Record<string, unknown>): void;
  error(message: string, fields?: Record<string, unknown>): void;
  child(fields: Record<string, unknown>): Logger;
}

function write(level: LogLevel, minLevel: LogLevel, base: Record<string, unknown>, message: string, fields?: Record<string, unknown>) {
  if (LEVELS[level] < LEVELS[minLevel]) return;
  const entry = {
    ts: new Date().toISOString(),
    level,
    msg: message,
    ...base,
    ...(fields ?? {}),
  };
  const line = JSON.stringify(entry);
  if (level === "error" || level === "warn") {
    console.error(line);
  } else {
    console.log(line);
  }
}

export function createLogger(minLevel: LogLevel = "info", base: Record<string, unknown> = {}): Logger {
  return {
    debug: (message, fields) => write("debug", minLevel, base, message, fields),
    info: (message, fields) => write("info", minLevel, base, message, fields),
    warn: (message, fields) => write("warn", minLevel, base, message, fields),
    error: (message, fields) => write("error", minLevel, base, message, fields),
    child: (fields) => createLogger(minLevel, { ...base, ...fields }),
  };
}

export const silentLogger: Logger = {
  debug: () => undefined,
  info: () => undefined,
  warn: () => undefined,
  error: () => undefined,
  child: () => silentLogger,
};
