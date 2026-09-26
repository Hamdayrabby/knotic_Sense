# Knotic Sense — Product & Engineering Roadmap

> Personal job-search platform evolving into an **agent-powered application pipeline**.
> Stack: MERN · MongoDB Atlas · Gemini/HuggingFace · Resend · Vercel (client) · Node/Express (API)

Last updated: 2026-08-25

---

## Where we are today

**Done / in place:**
- Auth (register/login/logout, JWT httpOnly cookie), password reset flow (tokenized, single-use, 15-min expiry) with branded email templates
- Job pipeline CRUD, status timeline, follow-up reminders, notes
- Resume upload → parse (pdf-parse + HF/Gemini) → structured profile, ATS scoring engine (deterministic + semantic), CV history with per-CV viewing
- CV ↔ JD match analysis (keyword gaps, improvement plan), AI cover letters
- Admin panel: stats, users, jobs, activity logs, email users
- Security basics: helmet, hpp, mongo-sanitize, CORS allowlist, global + auth + AI rate limits
- Minimal design system (light/dark), collapsible sidebar

**Known gaps (tracked in phases below):**
- Old JWT sessions stay valid after password change/reset
- Zero tests, no CI, no error tracking, no Docker
- AI rate limit is per-IP, not per-user; scheduler runs in every instance
- Billing routes exist but incomplete; no email verification
- Manual job entry only; reminders scheduler doesn't send emails yet

---

## Phase 1 — Security hardening *(~1 week · blocks everything)*

**Goal:** trust in auth before any automation touches user accounts.

- [x] **Session invalidation on credential change**
  - Add `tokenVersion: Number` to User schema; include in JWT payload
  - `authMiddleware` rejects tokens whose `tokenVersion` ≠ user's current
  - Bump on: password change, password reset, email change, "log out everywhere"
- [x] **Per-user AI rate limiting** — key `aiLimiter` on `req.user.id` (fallback IP for public routes); move limits to per-tier values
- [x] **Scheduler single-instance guard** — `LEADER_INSTANCE=true` env flag (or Mongo lock) so only one instance sends reminders
- [x] **Email verification on signup**
  - `isVerified` flag + verify token (reuse reset-token pattern)
  - Soft gate: allow login, show "verify your email" banner; hard gate later
- [x] **Account lockout** — 5 failed logins → 15-min lock (reuse ActivityLog for audit)
- [ ] **Security review pass** — cookie `sameSite` strategy for prod, file-upload validation recheck, admin route audit

**Exit criteria:** stolen session dies on password change; AI costs capped per user; safe to run 2+ server instances.

---

## Phase 2 — Reliability & CI *(~2 weeks)*

**Goal:** every future change is verified by machines, not hope.

- [x] **Test foundation** — Vitest + Supertest + `mongodb-memory-server`
  - Priority order: `scoringEngine` (pure functions) → auth controller → job CRUD → resume upload mocks
  - Target: 60%+ coverage on `server/Utils` and `server/Controllers/AuthController`
- [x] **GitHub Actions CI** — lint + tests + client build on every PR; block merge on failure
- [x] **Structured logging** — pino shipped: 74 console.* call sites migrated across 18 files, credential redaction (passwords/auth headers), pretty dev output / JSON in production, `LOG_LEVEL` env. *Sentry still pending account setup*
- [x] **Docker** — multi-stage Dockerfile (server), docker-compose (server + Mongo + Redis) for one-command local dev
- [x] **Bundle diet** — `React.lazy` the `@react-pdf/renderer` modal (1.3MB chunk → on-demand); audit other heavy chunks
- [x] **API pagination** — `/api/jobs` list (currently returns everything); cursor-based, 25/page

**Exit criteria:** green CI badge, <500KB initial chunks, one-command local setup.

---

## Phase 3 — Daily-driver product value *(~1 month)*

**Goal:** make people open Knotic daily, not just when they remember.

- [ ] **Job URL auto-import** — paste any job URL → server fetches page → extract title/company/JD
  - Start with structured sources: Greenhouse / Lever / Ashby public boards (JSON, no scraping)
  - Generic HTML fallback with readability extraction + Gemini cleanup
- [ ] **Reminders that actually email** — wire existing `scheduler` follow-up detection to the branded email templates (digest format: due follow-ups + new matches later)
- [ ] **Per-job resume linking** — attach a specific CV-history entry to each application ("which CV did I send here?"); show on JobDetails
- [ ] **ICS calendar export** — interviews & next-actions → one-click add to Google/Outlook
- [ ] **Finish Stripe billing**
  - Free: 10 jobs, 5 AI analyses/mo · Pro: unlimited + higher AI credits
  - Webhooks (checkout.session.completed, customer.subscription.updated/deleted), customer portal, grace period on payment failure
  - Enforce limits in controllers (402-style responses with upgrade hint)
- [ ] **PWA** — manifest + service worker (Vite plugin), installable, offline shell
- [ ] **Onboarding** — demo data seeding option on first login

**Exit criteria:** a user can go from "paste URL" → "tailored application sent" → "status updated" without a spreadsheet.

---

## Phase 4 — Multi-agent pipeline *(2–3 months, phased internally)*

**Goal:** evolve from tracker → agents that find, match, tailor, apply, and track.

### Architecture

```
                      ┌─────────────────┐
   sources ──────────▶│  Scout Agent    │  boards/APIs/RSS → normalize → dedupe
                      └────────┬────────┘
                               ▼
                      ┌─────────────────┐
   user profile ─────▶│  Matcher Agent  │  HF embedding pre-filter → Gemini
   + feedback loop    │                 │  semantic score → shortlist
                      └────────┬────────┘
                               ▼
                      ┌─────────────────┐
   CV history ───────▶│  Tailor Agent   │  per-job CV variant + cover letter
                      └────────┬────────┘
                               ▼
                      ┌─────────────────┐
   approval queue ───▶│  Applier Agent  │  email-apply / ATS deep links /
   (guardrails)       │                 │  browser-extension fill
                      └────────┬────────┘
                               ▼
                      ┌─────────────────┐
   inbox ────────────▶│  Tracker Agent  │  parse replies → auto status,
                      └─────────────────┘  follow-ups, interview detect

        Orchestrator: BullMQ queues · agent_runs audit log · cost meters
```

### New infrastructure (build once, used by all agents)

- [ ] **Redis + BullMQ** — async job queues (scrape/score/send), retries, backoff, scheduled digests
- [ ] **`agent_runs` collection** — every agent action logged: input hash, decision, LLM cost, output, user-visible explanation ("why did I get this match?")
- [ ] **Credit metering** — per-user monthly LLM budget, enforced in queue workers; ties into Stripe credits
- [ ] **Match-quality eval set** — 50–100 labeled (CV, JD, good/bad match) pairs; regression-test prompts and thresholds against it

### 4.1 Scout + Matcher + Daily Digest *(first milestone, ~3 weeks)*

- [ ] Greenhouse + Lever board ingestion (company list per user, curated defaults)
- [ ] Two-stage matching: embedding pre-filter → Gemini semantic score (reuse analyze pipeline)
- [ ] Daily branded digest email: top N matches with score + gap summary + one-click "add to pipeline"
- [ ] Feedback loop UI: 👍/👎 on matches → adjusts user's threshold
- [ ] **No ToS risk** — official public boards only

### 4.2 Tailor + Application Queue *(~4 weeks)*

- [ ] Per-application tailored CV variant (stored in CV history, linked to job) + cover letter
- [ ] Application queue UI: pre-filled, one-click approve/edit/discard, batch approve
- [ ] **Email-apply channel first** (Resend): apply-to emails with attachments, from user's verified sender
- [ ] ATS deep-link prefill (Greenhouse/Lever URL params where supported)
- [ ] Guardrails config: weekly cap, salary floor, company blacklist, channels allowed

### 4.3 Tracker Agent *(~3 weeks)*

- [ ] Inbound email parsing (Resend inbound webhook or IMAP poll): acknowledgment / rejection / interview invite
- [ ] Auto-update job status timeline with source email attached; confidence-based (auto vs suggest)
- [ ] Smart follow-up suggestions (no reply in X days → draft nudge)

### 4.4 Browser extension *(~4 weeks, optional but high-impact)*

- [ ] Manifest V3 extension: "Save to Knotic" on any job page; autofill assist running in the **user's own logged-in session** (no ToS issues, human present)
- [ ] Shares auth via secure token pairing with the web app

### 4.5 Autopilot *(last — only after queue model is proven)*

- [ ] Fully-automatic sending within strict guardrails; default OFF, per-channel opt-in
- [ ] Full audit trail + instant pause switch; weekly summary email of everything sent

### Autonomy levels (product principle)

| Level | Name | Behavior | Tier |
|---|---|---|---|
| 1 | Digest | daily match email, manual add | Free |
| 2 | Queue | tailored, one-click approve & send | Pro |
| 3 | Autopilot | auto-send within guardrails, audit log | Pro+ / credits |

**Hard rules:** never build on LinkedIn/Indeed scraping or session-automation (ToS bans kill the product); never default to Autopilot; every agent action must be explainable to the user.

---

## Phase 5 — Growth & polish *(ongoing, parallel with Phase 4)*

- [ ] **Google OAuth** sign-in (conversion win; manual OAuth flow or passport)
- [ ] **Analytics for users** — pipeline funnel, time-in-stage, response rate by company/source
- [ ] **GDPR kit** — full account export (JSON + CSV), hard delete cascade, data-retention policy page
- [ ] **TypeScript migration** — `server/` first (models → controllers → utils); `strict` mode
- [ ] **OpenAPI spec** — generate from routes, publish docs; SDK for the extension
- [ ] **Marketing site polish** — SEO landing pages per feature (ATS checker, CV score, job tracker)
- [ ] **Community feedback loop** — in-app feedback widget → triage into roadmap

---

## Suggested sequencing

```
Now ──▶ Phase 1 (1w) ──▶ Phase 2 (2w) ──▶ Phase 3 (1mo) ──▶ Phase 4.1 (3w) ──▶ 4.2 ──▶ 4.3 ──▶ 4.4 ──▶ 4.5
                            │                                            ▲
                            └── Phase 5 items slot in continuously ──────┘
```

**Rule of thumb:** no new capability ships before the phase that secures it — agents wait for tests + per-user limits; billing waits for value worth paying for.


