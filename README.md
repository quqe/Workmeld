# Workmeld

**An assistant that learns how you work.**

**An open-source Agent Pack that helps a general agent become an adaptive
assistant for a specific employee's real work.**

## The idea

Load Workmeld into an existing agent on your work computer. The agent then:

1. asks what you actually do, which outcomes you deliver and which tools and
   information sources you use;
2. builds structured, correctable **work memory**;
3. decomposes your work into functions and tasks;
4. finds and evaluates relevant skills, knowledge and tools;
5. forms user-specific workflows;
6. keeps learning as your duties and working practices change.

A formal job title is only a starting hint. Mixed duties, local practices and
confirmed actual work always matter more. Workmeld is not a PM assistant or a
fixed occupation skill library.

## Two layers

| Layer | Role | Developed by Workmeld? |
|---|---|---|
| **Agent Pack** | Discovery, work memory, function decomposition, resource evaluation, workflow formation and adaptation | **Yes — the product** |
| **Existing harness / host / cell** | Agent execution, persistence, resource retrieval, tools, controls, approvals and interaction | **No — use an existing harness** |

**OpenCode is the first reference harness.** Another suitable existing harness
may be used when it supplies the required capabilities.

Workmeld defines work-memory content and update behavior. The agent inspects
the existing memory environment itself. Markdown files in `nest/` plus
command-line search are the canonical work memory and guaranteed fallback; an
existing authorized provider may be used as an index/search layer after a brief
consent question, but is not the source of truth and is not compared in
experiments. There is no proprietary memory engine.

## External resources

**Workmeld Catalog** is a separate curated repository maintained by the author
with the agent. It records resource references, functions, source versions,
licenses, requirements, review status and evaluation results. The agent checks it
before public discovery. Automatic activation, if enabled, is limited to entries
approved for that level.

The agent may also discover public skills, knowledge packs, connectors, templates
and workflow examples. These remain candidates until the required review and are
resources for adaptation, not Workmeld's product boundary.

Searching and reading a resource is different from activating it. Candidates are
reviewed for relevance, source, license, permissions, side effects, compatibility,
testability and rollback. Unknown code is not executed with the user's general
authority merely because it was found online.

## Current scope

The first pilot tests the complete sequence with the author:

> interview → confirmed work memory → one actual task → evaluated resources →
> one useful workflow → measured adaptation.

The first pilot runs on **Windows 11**, and the user selects the first task from
the discovered real work. Regulations are used only when that work requires them.
Execution starts with authorized reads and drafts.

The project does **not** develop:

- a proprietary harness, runtime or memory engine;
- a fixed profession-specific assistant or comprehensive role library;
- replacement work applications;
- uncontrolled external-code execution;
- autonomous consequential actions without real controls and user decisions;
- manager analytics, a company platform or marketplace.

A custom harness is not planned. It requires repeated proof of a high-value gap
across suitable existing harnesses, failed reasonable workarounds and a new
explicit author decision.

## Current documents

- [`CONCEPT.MD`](./CONCEPT.MD) — canonical product concept.
- [`AGENT.MD`](./AGENT.MD) — current invariants and contributor instructions.
- [`AGENT_WORKFLOW.md`](./AGENT_WORKFLOW.md) — shared author–agent working process.
- [`docs/ROADMAP.md`](./docs/ROADMAP.md) — stages and exit gates.
- [`docs/BACKLOG.md`](./docs/BACKLOG.md) — current tasks.

## License

Licensed under the [Apache License, Version 2.0](./LICENSE). See [`NOTICE`](./NOTICE).
