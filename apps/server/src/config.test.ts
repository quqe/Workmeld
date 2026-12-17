import { describe, expect, it } from "bun:test";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { loadDotEnvFile, parseDotEnv } from "./config";

describe("dotenv loader", () => {
  it("parses comments, export prefix, quotes and inline comments", () => {
    const parsed = parseDotEnv(
      [
        "# comment",
        "PORT=8787",
        "export TELEGRAM_CHAT_ID=12345",
        'OPENAI_API_KEY="sk-test"',
        "MEETSCRIBE_URL=https://example.test/ # inline comment",
        "EMPTY=",
        "INVALID-KEY=ignored",
      ].join("\n"),
    );
    expect(parsed.PORT).toBe("8787");
    expect(parsed.TELEGRAM_CHAT_ID).toBe("12345");
    expect(parsed.OPENAI_API_KEY).toBe("sk-test");
    expect(parsed.MEETSCRIBE_URL).toBe("https://example.test/");
    expect(parsed.EMPTY).toBe("");
    expect(parsed["INVALID-KEY"]).toBeUndefined();
  });

  it("does not override variables that are already set", () => {
    const dir = mkdtempSync(path.join(tmpdir(), "projagent-env-"));
    try {
      const file = path.join(dir, ".env");
      writeFileSync(file, "PORT=9999\nOPENAI_API_KEY=from-file\n", "utf8");
      const target: Record<string, string | undefined> = { PORT: "8787" };
      expect(loadDotEnvFile(file, target)).toBe(true);
      expect(target.PORT).toBe("8787");
      expect(target.OPENAI_API_KEY).toBe("from-file");
      expect(loadDotEnvFile(path.join(dir, "missing.env"), target)).toBe(false);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
