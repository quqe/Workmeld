# ProjAgent — Task Backlog

**Updated:** 2026-12-18
**Source of truth for tasks.** Priorities: P0 — before public alpha, P1 — alpha/launch, P2 — later.

---

## P0 — before public alpha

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
- [x] Monorepo scaffold: `apps/server` (health check, provider config), `apps/web` (chat stub), `workers/asr` (audio → transcript stub), `docker-compose.yml`, CI.
- [ ] Storage specification: `raw/`, `events/`, `views/`, event schema, indexes.
- [ ] Skill specification (`SKILL.md` + schema + scripts + `evals/`) and the MVP skill list.
- [ ] MVP vertical slice: meeting upload → minutes + commitments + Project Vector → chat with citations → Telegram reminder.
- [ ] Demo scenario and demo data (a fictional project).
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
- [x] 2026-12-18 — CONCEPT.MD expanded into a full product/system concept (v0.2) with the four-question overview; awaiting author review.
