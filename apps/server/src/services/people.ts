import type { Person } from "@projagent/shared";
import { eq } from "drizzle-orm";
import type { AppContext } from "../context";
import { mapPerson } from "../db/mappers";
import { people, personAliases } from "../db/schema";
import { newId, nowIso } from "../lib/ids";

export function listPeople(ctx: AppContext): Person[] {
  return ctx.db.select().from(people).all().map(mapPerson);
}

export function findPersonByName(ctx: AppContext, name: string): Person | null {
  const needle = name.trim().toLowerCase();
  if (!needle) return null;
  const all = ctx.db.select().from(people).all();
  for (const row of all) {
    if (row.full_name.trim().toLowerCase() === needle) return mapPerson(row);
    const aliases = ctx.db
      .select()
      .from(personAliases)
      .where(eq(personAliases.person_id, row.id))
      .all();
    if (aliases.some((a) => a.alias.trim().toLowerCase() === needle)) {
      return mapPerson(row);
    }
  }
  return null;
}

export function findOrCreatePersonByName(
  ctx: AppContext,
  name: string,
): Person | null {
  const clean = name.trim();
  if (!clean) return null;
  const existing = findPersonByName(ctx, clean);
  if (existing) return existing;
  const now = nowIso();
  const row = {
    id: newId(),
    full_name: clean,
    email: null,
    organization: null,
    notes: null,
    created_at: now,
    updated_at: now,
  };
  ctx.db.insert(people).values(row).run();
  return mapPerson(row as typeof people.$inferSelect);
}

export function addPersonAlias(ctx: AppContext, personId: string, alias: string): void {
  const clean = alias.trim();
  if (!clean) return;
  ctx.db
    .insert(personAliases)
    .values({
      id: newId(),
      person_id: personId,
      alias: clean,
      created_at: nowIso(),
    })
    .run();
}
