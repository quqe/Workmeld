# Harness Capability Checklist

> **Last verified:** 2026-12-25.
> Part of the Workmeld Agent Pack. Template: `templates/capability-checklist.md`.

## Purpose

Before relying on a capability, the agent checks whether the current harness and
authorized configuration actually provide it. Do not assume.

For each required function record one status with observed evidence:

- `available` — works and was observed;
- `partial` — works with limits, noted explicitly;
- `missing` — not available;
- `untested` — not yet checked.

## Checklist

- instruction/skill loading;
- model access and data authorization;
- work-memory persistence;
- document and source access;
- web/resource search and retrieval;
- resource installation/enablement;
- required tools and connectors;
- access control and approval behavior;
- scheduling/events if needed;
- logs, result visibility and correction handling.

## Missing capability protocol

When a function is missing:

1. simplify the workflow or documentation;
2. use an existing host function or resource;
3. use a safe manual/read-only fallback;
4. test another suitable existing harness if the function is essential;
5. record the precise observed gap and its impact in the blocker register.

A custom harness is not planned; it requires the contingency in `AGENT.MD` §3.
