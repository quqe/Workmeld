import { createApp } from "./app";
import { loadConfig } from "./config";
import { createContext } from "./context";
import { startScheduler } from "./services/scheduler";

const config = loadConfig();
const ctx = createContext({ config });
const app = createApp(ctx);

if (process.env.PROJAGENT_DISABLE_SCHEDULER !== "1") {
  startScheduler(ctx);
}

Bun.serve({
  port: config.port,
  fetch: app.fetch,
});

ctx.logger.info("ProjAgent server started", {
  port: config.port,
  data_dir: config.dataDir,
  version: config.version,
});
