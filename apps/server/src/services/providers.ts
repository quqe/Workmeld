import { createOpenAI } from "@ai-sdk/openai";
import {
  PROVIDER_PRESETS,
  SaveProviderInputSchema,
  type ModelProvider,
  type ModelRole,
  type ProviderTestResult,
  type SaveProviderInput,
} from "@projagent/shared";
import { generateObject, generateText, type LanguageModel } from "ai";
import { eq } from "drizzle-orm";
import type { z } from "zod";
import type { AppContext } from "../context";
import { mapModelProvider, mapModelRole } from "../db/mappers";
import { modelProviders, modelRoles } from "../db/schema";
import { newId, nowIso } from "../lib/ids";
import { recordAudit } from "./audit";

export interface ProviderWithRoles {
  providers: ModelProvider[];
  roles: ModelRole[];
}

export function listProviders(ctx: AppContext): ProviderWithRoles {
  const providers = ctx.db
    .select()
    .from(modelProviders)
    .orderBy(modelProviders.created_at)
    .all()
    .map(mapModelProvider);
  const roles = ctx.db.select().from(modelRoles).all().map(mapModelRole);
  return { providers, roles };
}

export function getProvider(ctx: AppContext, providerId: string): ModelProvider | null {
  const row = ctx.db
    .select()
    .from(modelProviders)
    .where(eq(modelProviders.id, providerId))
    .get();
  return row ? mapModelProvider(row) : null;
}

function upsertRole(
  ctx: AppContext,
  role: ModelRole["role"],
  providerId: string,
  model: string,
  now: string,
): void {
  const existing = ctx.db
    .select()
    .from(modelRoles)
    .where(eq(modelRoles.role, role))
    .get();
  if (existing) {
    ctx.db
      .update(modelRoles)
      .set({ provider_id: providerId, model, updated_at: now })
      .where(eq(modelRoles.role, role))
      .run();
  } else {
    ctx.db
      .insert(modelRoles)
      .values({ role, provider_id: providerId, model, updated_at: now })
      .run();
  }
}

export function saveProvider(ctx: AppContext, rawInput: SaveProviderInput): ModelProvider {
  const input = SaveProviderInputSchema.parse(rawInput);
  const now = nowIso();
  const presetInfo = PROVIDER_PRESETS[input.preset];
  const existing = input.id ? getProvider(ctx, input.id) : null;
  const id = existing?.id ?? input.id ?? newId();
  const baseUrl = input.base_url?.trim() || presetInfo.base_url || null;
  const apiKeyRef =
    input.api_key_ref?.trim() || presetInfo.api_key_env || null;
  const existingCount = ctx.db.select().from(modelProviders).all().length;
  const isDefault = existing ? existing.is_default : existingCount === 0;
  const row = {
    id,
    name: input.name.trim(),
    preset: input.preset,
    base_url: baseUrl,
    api_key_ref: apiKeyRef,
    is_default: isDefault ? 1 : 0,
    created_at: existing?.created_at ?? now,
    updated_at: now,
  };
  if (existing) {
    ctx.db
      .update(modelProviders)
      .set({
        name: row.name,
        preset: row.preset,
        base_url: row.base_url,
        api_key_ref: row.api_key_ref,
        updated_at: now,
      })
      .where(eq(modelProviders.id, id))
      .run();
  } else {
    ctx.db.insert(modelProviders).values(row).run();
  }

  const defaultModel = presetInfo.default_model;
  const chatModel = input.chat_model?.trim() || (existing ? undefined : defaultModel);
  if (chatModel) {
    upsertRole(ctx, "chat", id, chatModel, now);
  }
  const extractionModel =
    input.extraction_model?.trim() || (existing ? undefined : chatModel);
  if (extractionModel) {
    upsertRole(ctx, "extraction", id, extractionModel, now);
  }
  const embeddingModel = input.embedding_model?.trim();
  if (embeddingModel) {
    upsertRole(ctx, "embedding", id, embeddingModel, now);
  }

  recordAudit(ctx, {
    actor: "human",
    action: existing ? "provider.updated" : "provider.created",
    entity_refs: [id],
    summary: `Model provider saved: ${row.name} (${row.preset})`,
  });
  return getProvider(ctx, id)!;
}

export interface ResolvedRole {
  provider: ModelProvider;
  role: ModelRole["role"];
  model: string;
  baseUrl: string | null;
  apiKey: string | null;
  modelLabel: string;
}

function resolveApiKey(provider: ModelProvider): string | null {
  const preset = PROVIDER_PRESETS[provider.preset];
  const ref = provider.api_key_ref || preset.api_key_env;
  if (!ref) return null;
  const value = process.env[ref]?.trim();
  return value || null;
}

export function resolveRole(
  ctx: AppContext,
  role: ModelRole["role"],
): ResolvedRole | null {
  let roleRow = ctx.db.select().from(modelRoles).where(eq(modelRoles.role, role)).get();
  if (!roleRow && role === "extraction") {
    roleRow = ctx.db.select().from(modelRoles).where(eq(modelRoles.role, "chat")).get();
  }
  if (!roleRow) return null;
  const providerRow = ctx.db
    .select()
    .from(modelProviders)
    .where(eq(modelProviders.id, roleRow.provider_id))
    .get();
  if (!providerRow) return null;
  const provider = mapModelProvider(providerRow);
  const preset = PROVIDER_PRESETS[provider.preset];
  const baseUrl = provider.base_url || preset.base_url || null;
  const apiKey = resolveApiKey(provider);
  return {
    provider,
    role,
    model: roleRow.model,
    baseUrl,
    apiKey,
    modelLabel: `${provider.name}/${roleRow.model}`,
  };
}

export function createLanguageModel(resolved: ResolvedRole): LanguageModel {
  if (!resolved.baseUrl && resolved.provider.preset !== "mock") {
    throw new Error(`Provider ${resolved.provider.name} has no base URL configured`);
  }
  if (
    (resolved.provider.preset === "openai" || resolved.provider.preset === "deepseek") &&
    !resolved.apiKey
  ) {
    const ref = resolved.provider.api_key_ref || PROVIDER_PRESETS[resolved.provider.preset].api_key_env;
    throw new Error(
      `Missing API key for ${resolved.provider.name}: set environment variable ${ref}`,
    );
  }
  const openai = createOpenAI({
    name: resolved.provider.preset,
    baseURL: resolved.baseUrl ?? undefined,
    apiKey: resolved.apiKey ?? "not-needed",
  });
  // Always use the Chat Completions-compatible endpoint: DeepSeek, Ollama and
  // most custom gateways implement /chat/completions, not the Responses API.
  return openai.chat(resolved.model);
}

export interface StructuredResult<T> {
  object: T;
  modelLabel: string;
}

export async function generateStructured<T>(
  ctx: AppContext,
  options: {
    schema: z.ZodType<T>;
    system: string;
    prompt: string;
    mockValue: T;
  },
): Promise<StructuredResult<T>> {
  const resolved = resolveRole(ctx, "extraction");
  if (!resolved) {
    throw new Error(
      "No extraction model configured. Add a model provider in Settings first.",
    );
  }
  if (resolved.provider.preset === "mock") {
    return { object: options.mockValue, modelLabel: resolved.modelLabel };
  }
  const model = createLanguageModel(resolved);
  const result = await generateObject({
    model,
    schema: options.schema,
    system: options.system,
    prompt: options.prompt,
  });
  return { object: result.object as T, modelLabel: resolved.modelLabel };
}

export async function testProvider(
  ctx: AppContext,
  providerId?: string,
): Promise<ProviderTestResult> {
  let resolved: ResolvedRole | null = null;
  if (providerId) {
    const role = ctx.db.select().from(modelRoles).where(eq(modelRoles.role, "chat")).get();
    const provider = getProvider(ctx, providerId);
    if (!provider) {
      return { ok: false, message: `Provider not found: ${providerId}` };
    }
    const modelRow =
      role && role.provider_id === providerId
        ? role
        : ctx.db
            .select()
            .from(modelRoles)
            .all()
            .find((r) => r.provider_id === providerId);
    const preset = PROVIDER_PRESETS[provider.preset];
    resolved = {
      provider,
      role: "chat",
      model: modelRow?.model || preset.default_model,
      baseUrl: provider.base_url || preset.base_url || null,
      apiKey: resolveApiKey(provider),
      modelLabel: `${provider.name}/${modelRow?.model || preset.default_model}`,
    };
    if (!provider.base_url && provider.preset === "custom") {
      return { ok: false, provider_id: providerId, message: "Base URL is required for custom providers" };
    }
  } else {
    resolved = resolveRole(ctx, "chat");
  }
  if (!resolved) {
    return { ok: false, message: "No model provider configured" };
  }
  if (resolved.provider.preset === "mock") {
    return {
      ok: true,
      provider_id: resolved.provider.id,
      model: resolved.model,
      message: "Mock provider is always ready",
      latency_ms: 0,
    };
  }
  const started = Date.now();
  try {
    const model = createLanguageModel(resolved);
    await generateText({
      model,
      prompt: "Reply with the single word: OK",
    });
    return {
      ok: true,
      provider_id: resolved.provider.id,
      model: resolved.model,
      message: "Connection successful",
      latency_ms: Date.now() - started,
    };
  } catch (error) {
    return {
      ok: false,
      provider_id: resolved.provider.id,
      model: resolved.model,
      message: (error as Error).message || "Connection failed",
      latency_ms: Date.now() - started,
    };
  }
}

export function resolveProviderEnvKeyHint(provider: ModelProvider): string | null {
  return provider.api_key_ref || PROVIDER_PRESETS[provider.preset].api_key_env || null;
}
