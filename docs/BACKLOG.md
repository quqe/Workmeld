# ProjAgent — Task Backlog

**Updated:** 2026-12-18
**Source of truth for tasks.** Priorities: P0 — before public alpha, P1 — alpha/launch, P2 — later.

---

## P0 — before public alpha

- [ ] **v0.4 concept refinement (personal work assistant / work harness; concept phase, no code yet):**
  - [x] Concept v0.4 draft recorded (`docs/CONCEPT_V0.4_DRAFT.md`); decisions in `AGENT.MD`; ADR-0002 (graph on SQLite), ADR-0003 (integrations/learned connectors), ADR-0004 (agent rules/skills + function-to-tool delegation), ADR-0005 (ready-made work agent + standard harness contract/context manifest); one-page roadmap (`docs/ROADMAP.md`).
  - [x] Work goals + continuous role discovery recorded (concept §2.2; manifest fields in ADR-0005).
  - [x] Continuous work-context awareness as first-class permanent agent responsibility (D11; concept, ADR-0005, AGENT.MD).
  - [x] Agent self-identity + harness-environment assessment + universal tool control (D12; concept §3.6, ADR-0003/0005, AGENT.MD).
  - [x] Users/business model first (D13: employees, free open-source local; enterprise later), dialogue/risk classes/responsibility (D14: "tractor principle").
  - [x] Not-a-clicker collaborative task-solving (D16), use existing harness first / OpenCode candidate (D17), new-employee adaptation accelerator future idea (D18).
  - [ ] Resolve contested question: merged employee-profile analytics for management vs privacy/consent boundaries.
  - [ ] Define action risk register v0 (safe / risky / extremely dangerous) and confirmation UX/safeguards per action/skill (D14).
  - [x] Work rules concept + ADR-0006 written (`docs/WORK_RULES.md`, `docs/ADR-0006-WORK-RULES.md`): visible editable rules, why-explanations, rule-cited safety fuse, hard vs soft rules.
  - [ ] Rules schema/pack v0: hard-rule list, default PM/onboarding rules, "как я работаю" UX copy, "почему ты так сделал" answer format, eval scenarios.
  - [ ] OpenCode base experiments plan: what to test, gaps/limitations list, harness detection/warnings (D20).
  - [ ] Critique/prototype plan for external plugins catalog (D21/D23): scope now = transcription only; sandbox abstraction (native ASR sidecar v1 vs container/on-prem), permissions/egress/data guarantees, manifest; marketplace later.
  - [x] Composable rule blocks + draft PM starter pack recorded (`docs/WORK_RULES.md` §8–§9, D22).
  - [ ] Turn draft PM starter blocks into plain-language employee rules sample (Russian) for author review/correction.
  - [x] Company regulations as first-class knowledge source recorded (D24; concept §3.8, WORK_RULES §10, ADR-0006).
  - [ ] Define regulation ingestion concept v0: source/version/effective date/owner, clause citations, company rule blocks, stale/conflict handling, access/privacy (start with PM regulations set).
  - [x] Trusted-model paradigm + red-letter data-flow notice/consent recorded (D25; `docs/TRUST_AND_RESPONSIBILITY.md`).
  - [ ] Draft "red letters" notice wording/screens (RU/EN), consent record format, model-change re-consent flow, company-approved model flag.
  - [x] Market/strategy assessment recorded: regulations+onboarding category exists (Yandex 360/GigaChat/Glean/Sana/Guru/etc.); killer features = combination; personal pilot now, monetization later after pilot proof.
  - [ ] Define pilot metrics v0 (regulation answer time, meeting-prep time, time-to-first-independent-task, errors prevented, weekly use) for the personal/company pilot.
  - [ ] Stage 0 artifacts: work-profile/goal model, Harness Context Manifest v0, agent rulebook/skills + capability catalog v0 (functions, schemas, approval classes), onboarding interview script, tool-binding map (Outlook desktop, Planograph).
  - [ ] Define Slice A scope and go/no-go criteria (`docs/CONCEPT_V0.4_DRAFT.md` §10, `docs/ROADMAP.md` Stage 1).
  - [ ] Collect Planograph/Outlook integration details from the author at implementation time (not needed for concept).
  - [ ] Update existing walking-skeleton backlog/roadmap to align with v0.4 after Slice A scope is agreed.
- [ ] **PUBLIC ALPHA LAUNCH — make the repository public at the first working vertical slice** (do not wait for the full MVP!).
  - Trigger: the end-to-end scenario works — meeting upload/recording → minutes + commitments + Project Vector → chat with citations → Telegram reminder.
  - Pre-public checklist:
    - [x] LICENSE (Apache-2.0) + NOTICE
    - [ ] README with a demo GIF/video and a clear description
    - [ ] CONTRIBUTING.md, SECURITY.md, CODE_OF_CONDUCT.md (optional)
    - [ ] Git history scan for secrets/PII/real transcripts
    - [ ] Reserve the name: domain (`projagent.dev/.ai/.pm/.io/.app/.org`), npm/PyPI, social handles
    - [ ] Verify repository description and topics
    - [ ] Announcement plan (HN, Product Hunt, LinkedIn, PMI communities, Habr)
- [x] Monorepo scaffold: `apps/server` (API, services, SQLite/Drizzle, migrations), `apps/web` (React/Tailwind UI shell), `packages/shared` (zod contracts), `workers/asr` (stub), `docker-compose.yml`, CI.
- [x] Storage schema and workspace layout implemented (`apps/server/migrations/0001_init.sql`, workspace dirs, views/artifacts mirrored to files).
- [x] Skill framework (`SKILL.md` docs, skill runner, `skill_runs`, audit) and two built-in skills: `meeting-minutes`, `project-vector`.
- [x] Walking-skeleton vertical slice: transcript ingestion → `meeting-minutes` → commitments + Project Vector → chat with citations → scheduler reminder/brief job → notifications (mock provider + meet-scribe fixture; real-provider verification and Telegram delivery still to test live).
- [x] Demo scenario and demo data (`bun run seed` — project "Alpha launch", mock provider).
- [ ] End-to-end validation with a real provider (OpenAI/DeepSeek/Ollama) and live Telegram bot; demo video/GIF for README.
- [ ] Decide the data source for PM-Bench (synthetic / anonymized real transcripts).

## P1 — alpha / launch

- [ ] Tauri 2 desktop: per-user installer for Windows (no admin) + portable zip, macOS `.dmg` (Apple Silicon).
- [ ] Portable ASR sidecar spike for macOS/Windows (self-contained Python vs ONNX/sherpa-onnx/whisper.cpp).
- [ ] Reminder scheduler: autostart/tray, deliver missed reminders on the next launch.
- [ ] MCP server (project memory exposed) and basic MCP connectors.
- [ ] PM-Bench: first reference transcripts, metrics, report.
- [ ] Connectors: calendar, import of Teams/Zoom/Meet transcripts, email.
- [ ] Alpha announcement: demo video, articles, community posts.

## P2 — later

- [ ] Optional always-on mode (mini-server/VPS) for 24/7 reminders.
- [ ] Team collaboration and on-prem container server accessed through the standard ProjAgent app (see `CONCEPT.MD` chapter 10): SSO/OIDC, roles, shared project memory, shared artifacts/reviews, portfolio chat, admin/audit/compliance.
- [ ] Tracker connectors: Jira / Kaiten / Yandex Tracker / Bitrix24 / Plane / OpenProject.
- [ ] Skill SDK and community skills.
- [ ] Global chat across the project portfolio.
- [ ] Localization (RU/EN and others), docx/email report templates.
- [ ] PM interviews (15–20) and a concierge test on a real project week.

## Done

- [x] 2026-12-18 — Name ProjAgent, document structure, git repository `quqe/projagent` (private), description and topics.
- [x] 2026-12-18 — Stack fixed in `docs/STACK.md`; Macs — Apple Silicon only; Docker — dev/CI/self-host; target package — Tauri; Telegram — first reminder channel.
- [x] 2026-12-18 — Apache-2.0 license (`LICENSE`, `NOTICE`); all repository docs and commits switched to English.
- [x] 2026-12-18 — CONCEPT.MD expanded into a full product/system concept (v0.2) with the four-question overview; reviewed and accepted by author; chapter 10 added for future team/on-prem mode.
- [x] 2026-12-18 — Walking Skeleton v1 implemented: shared zod contracts, SQLite/Drizzle schema + migrations, services (projects, events, vector, ingestion, meet-scribe adapter, providers, chat, skills, scheduler, notifications), `/api/v1` routes + SSE, React UI shell, seed + tests + Docker + CI.
