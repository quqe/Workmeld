# ADR-0002 — Graph-shaped knowledge model on SQLite (local-first)

**Status:** accepted (architect decision, delegated by the author), 2026-12-25
**Related:** [`docs/STACK.md`](./STACK.md) (ADR-0001),
[`docs/CONCEPT_V0.4_DRAFT.md`](./CONCEPT_V0.4_DRAFT.md)

---

## 1. Context

- The author asked for a data model that connects entities and describes
  relationships: project activities, employees, artifacts (documents, meeting
  videos, transcripts), decisions, commitments, risks, meetings, calendar
  items, messages.
- The product is **local-first, open source (Apache-2.0), single-user in the
  MVP**, with a future team/on-prem server mode. The target package is a
  portable app; the existing core is Bun + Hono + zod + Drizzle + SQLite (WAL,
  FTS5) with plain files in a workspace.
- The author uses Microsoft Outlook and other information systems connected
  through API skills or MCP servers; the product is a **project harness**, so
  new integrations must be pluggable without storing integration-specific
  structures in the core.
- Requirements for the store: entities + typed directed relations + temporal
  validity + provenance + status/confidence; append-only event history; hybrid
  retrieval (graph traversal, FTS, later vectors); backup/export; crash-safe
  local writes; low operational overhead; Apache-2.0-compatible.

## 2. Options considered

| Option | Assessment |
|---|---|
| **SQLite with a graph-shaped schema** (entities/relations/temporal facts, or domain tables + typed edge tables; recursive CTEs; FTS5; `sqlite-vec` later) | Keeps the existing stack and single-file portability; transactions, backup/export, offline, permissive license; sufficient for single-user graph sizes; graph queries are SQL/CTE, no native Cypher |
| **SurrealDB embedded** (`@surrealdb/node` on Node/Bun) | Multi-model (document + graph + vector + time-series), embedded, native graph traversal; BSL license (not OSI open source, needs review for an Apache-2.0 project), newer operational risk, Bun support requires a spike |
| **Server graph DBs** (Neo4j, Memgraph, FalkorDB, Postgres + Apache AGE) | Strong graph query/scale, multi-user; require a service and ops for a desktop app — fits team/on-prem server mode later, not the local-first MVP |
| **Kùzu** | Embedded property graph with Cypher/vector/FTS, but the repository was archived in October 2025 and is unmaintained — avoid as a new dependency |

## 3. Decision

1. **Model:** adopt a **graph-shaped domain model** — typed entities (nodes)
   and typed directed relations (edges) with temporal validity
   (`valid_from` / `valid_to`), provenance links to raw sources, confidence and
   lifecycle status (`proposed` / `confirmed` / `superseded`). Raw evidence is
   stored verbatim; projections/views are derived from the graph.
2. **Storage for local-first MVP:** implement on **SQLite** (WAL, FTS5, JSON
   attributes; `sqlite-vec` later). Use explicit entity/relation tables (or
   domain tables plus a unified relations table) with indexes on
   `(from_id, type)`, `(to_id, type)` and validity; traverse with recursive
   CTEs. Keep the append-only event log and existing domain projections.
3. **Abstraction:** expose graph operations (neighbors, subgraph, traversal,
   path/impact queries, retrieval) through a repository/service layer so the
   engine can be replaced or moved without rewriting skills/UI. Skills and MCP
   tools use this layer, not raw SQL.
4. **No separate graph DB engine in the MVP.** Do not add SurrealDB/Neo4j/etc.
   now.
5. **Team/on-prem server mode (later):** PostgreSQL (recursive CTEs, optionally
   Apache AGE if native graph queries are needed) plus a job queue; revisit the
   engine choice then.
6. **Revisit triggers:** p95 graph query above target latency, common traversal
   depth beyond 4–5 hops with poor performance, dataset beyond local single-user
   targets, concurrent multi-user writes, or a concrete need for Cypher/GraphRAG
   tooling that SQLite cannot satisfy within budget.

## 4. Consequences

- Positive: preserves the existing Bun/Drizzle/SQLite stack, single-file
  workspace, backup/export, offline mode and Apache-2.0 licensing; avoids an
  exotic database dependency and its maintenance/migration risk; skills and
  connectors stay storage-agnostic.
- Negative: graph queries are written in SQL/CTEs, no native Cypher; graph
  visualization/analysis tooling must be built or adapted; schema discipline and
  indexing are important; very deep traversals at large scale would need an
  engine change (mitigated by the repository abstraction and revisit triggers).
- Migration path: existing relational tables remain domain projections; new
  graph entities/relations are added incrementally by migrations; team server
  can move the same logical model to PostgreSQL.

## 5. Implementation notes

- Core tables (indicative): `entities` (id, type, project_id?, attributes
  JSON, created/updated, archived_at), `relations` (id, from_id, to_id, type,
  attributes JSON, valid_from, valid_to, status, confidence, created_by),
  `evidence_links` (fact/relation → source/segment/quote/timestamp), plus
  existing `events`, `sources`, `transcript_segments`, `artifacts`.
- Indexes: `(from_id, type)`, `(to_id, type)`, `(type)`, validity/status;
  FTS5 virtual tables for searchable text; vector table later.
- All graph writes go through services that enforce provenance, validation and
  audit; corrections append new versions with `supersedes` links.
- Tests: graph traversal/impact queries, temporal filtering, provenance joins,
  idempotent writes, migration from the current schema.
