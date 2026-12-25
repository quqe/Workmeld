# Workmeld Catalog Schema

> **Last verified:** 2026-12-25.
> Part of the Workmeld Agent Pack. The Catalog itself is a separate curated
> repository maintained by the Author with the agent; this document defines the
> entry schema and activation levels.

## Purpose

The Catalog is a reviewed reference of resources: text instructions, knowledge
packs, templates, tools and connectors. The agent checks the Catalog before
public discovery. Being listed is not proof of safety, relevance or permission.

## Entry fields

- `id` — stable identifier;
- `name` — short title;
- `description` — what it is and what it does;
- `type` — `text-instruction / knowledge-pack / template / tool / connector`;
- `functions` — which work functions/tasks it can cover;
- `source` — origin link/repository and author;
- `version` — source version or release;
- `maintenance` — active / stale / unknown;
- `license` — license and whether adaptation/redistribution is allowed;
- `harnesses` — supported harnesses (e.g. OpenCode and others);
- `requirements` — needed access, credentials, data disclosure;
- `side_effects` — scripts, network, file/system access, other permissions;
- `review_status` — `candidate / in-review / approved / rejected / deprecated`;
- `review` — who reviewed, when, evidence and evaluation results;
- `limits` — known limitations and conflicts;
- `activation` — allowed level for text and for executable content separately;
- `rollback` — how to disable or roll back;
- `updated` — date of the last change.

## Review statuses

- `candidate` — found or proposed, not yet reviewed;
- `in-review` — under review;
- `approved` — reviewed and allowed within its activation level;
- `rejected` — reviewed and not accepted;
- `deprecated` — was useful, no longer recommended.

## Activation levels

- `reference-only` — may be read and used as reference/examples only.
- `adapt` — may be adapted into a user-specific workflow (text instructions).
- `install` — may be installed/enabled where the harness supports it. For
  executable content: requires employee approval policy, stronger review,
  adequate isolation/control, recorded permissions and rollback; otherwise only
  `reference-only` or a safer alternative.

Automatic activation, if enabled, is limited to entries explicitly approved for
that level by the Author. Review status and permitted level must be explicit in
every entry.

## Entry template

```markdown
# <id> — <name>

- Type:
- Description:
- Functions:
- Source / author:
- Version / maintenance:
- License:
- Supported harnesses:
- Requirements (access, credentials, data):
- Side effects:
- Review status:
- Review: <who, when, evidence>
- Limitations:
- Activation (text / executable):
- Rollback / disable:
- Updated:
```

## Example (generic)

`transcribe-audio` — a skill for turning authorized audio recordings into text.
If it is a text instruction: `approved`, activation `adapt`. If it contains a
script with network access: `approved` only for `install` when license, permissions,
isolation and employee approval are satisfied; otherwise `reference-only`.
