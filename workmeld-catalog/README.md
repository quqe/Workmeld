# Workmeld Catalog

> **Status:** initial skeleton, 2026-12-25. Schema version: `0.1.0`.
> Canonical schema: [`agent-pack/catalog-schema.md`](../agent-pack/catalog-schema.md).
> For alpha this skeleton lives inside the Workmeld repository; it can be split
> into a separate `workmeld-catalog` repository once content is added.

## Purpose

Curated, reviewed reference of resources for Workmeld: text instructions,
knowledge packs, templates, tools and connectors. The agent checks this Catalog
before public discovery. Being listed is not proof of safety or relevance.

## Structure

```text
workmeld-catalog/
  README.md          — this file: purpose and rules
  schema.md          — schema version and link to the canonical schema
  entries/           — one card per resource: entries/<type>/<id>.md
  templates/entry.md — card template
  index.md           — list of resources: id, type, status, activation level
  evidence/          — review notes and evaluation results by id (later)
```

## Rules

- No resource is added without review status and permitted activation level.
- Text and executable content use separate activation allowances.
- Every entry records source, version, license, requirements, side effects,
  review evidence, limitations and rollback.
- Do not add whole role packs by default; select only what serves confirmed work.
