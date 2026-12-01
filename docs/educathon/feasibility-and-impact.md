# EdMonitor (Middle School Edition) — Feasibility & Potential Impact Analysis

> **Event:** AI Educathon 2026 · **Team:** Cherry · **Institution:** Alamein International University (AIU)  
> **Contributors:** Abdulrahman Hani *(Business Aspects & Research)* · Omar Mokhtar *(Technical & Software Development)*  
> **Target Audience:** Middle School students (**Grades 7–9 / Egyptian Preparatory 1–3, ages 12–14**), their **Parents** (primary decision-makers & B2C payers), and **Private / Language / International Preparatory Schools** (B2B institutional sponsors).  
> **Rubric Coverage:** Feasibility & Potential Impact (20% weight), with supporting evidence for Digital Sobriety, Child Safety & Ethics (15% weight).  
> **Companion Sources:** `docs/educathon/edmonitor_middle_school_idea_specification.md` (Stage 1 Single Source of Truth) · `aiEducation_Feasibility_Model_v2.xlsx` & `aiEducation_Feasibility_Study_v2.docx` *(Track 2 B2C financial projections, reconciled below against EdMonitor's Middle School architecture)*.  
> **Last Verified:** November 28, 2026

### Evidence Labeling Standard
Every statistic, price, benchmark, and projection in this document is explicitly tagged for judge auditability:
- **`[Team Data]`** — Measured engineering benchmarks, repository verification outputs, or team business/market research collected by Team Cherry.
- **`[Verified Web Source]`** — Independently verified 2026 vendor pricing, official CAPMAS 2024/2025 Pre-University Bulletin data, or peer-reviewed academic study with a direct citation in [Section 7: References](#7-references).
- **`[Modeled Assumption]`** — Transparent formula-driven estimate whose exact inputs and math are shown inline so judges can audit or adjust any lever.

---

## 1. Technical Feasibility (Proven Working Architecture)

EdMonitor is **not a slideware concept**—the full end-to-end Middle School platform is built, verified, and production-tested across six gated engineering sprints plus our Middle School (Prep 1–3) pivot `[Team Data]`.

### 1.1 Verified Built Stack & Test Coverage `[Team Data]`

| Subsystem | Implemented Technology & Exact Version | Verified Production Status |
| :--- | :--- | :--- |
| **Web App & API Layer** | Next.js `16.4.6` (App Router), React `19.3.0`, TypeScript (strict), Tailwind CSS `4.3.3`, Zod `4.6.7` | Clean `tsc --noEmit` (`0` errors), `eslint` (`0` errors/`0` warnings), `next build`, and **115/115 passing Vitest unit, UI & route tests across 24 test files**. |
| **Auth, DB & Realtime** | Supabase (`@supabase/supabase-js` `2.119.2`, `@supabase/ssr` `0.12.7`) on PostgreSQL with RLS & `btree_gist` | Verified-email auth enforced across routes/APIs (`401` unauthenticated); RLS active on all 9 `public` tables; zero Supabase security advisor lints; `campus:lobby`, `room:{slug}`, `table:{slug}:{id}`, and optional `parent-monitor:{userId}` Realtime broadcast channels active (with instant cross-tab `BroadcastChannel`/`localStorage` sync + Browser Notification API today, and native push planned for Phase 1). |
| **Parent Portal & Live Monitor (`/parent-profile`)** | React 19 `useSyncExternalStore`, `localStorage`, `BroadcastChannel`, optional Supabase Realtime & Browser Notification API | Parents configure Student Name, Grade (**Prep 1 / Grade 7**, **Prep 2 / Grade 8**, **Prep 3 / Grade 9**), Focus Style (**Standard 25m** vs. **ADHD / Gentle 15m**), Daily Study Goal (`60`/`90`/`120 min`), Core Subjects, Outside Lessons (*doroos*), Extracurriculars, and Child-Safety toggles (opt-in CV, Parent Distraction Alerts, Solo vs. Peer Table access, Leaderboard mode). Includes 2 live one-click demo personas (**Youssef · Prep 3 Standard** & **Laila · Prep 1 ADHD-Friendly**). |
| **3D Virtual Study Rooms & Ethical Gamification** | Three.js `0.187.0`, `@react-three/fiber` `9.8.2`, `@react-three/drei` `10.7.9` | **Zero external `.glb`/`.gltf` model downloads**—100% procedural primitives across 2 wings (Silent Focus Halls `G-101`–`G-102` and Prep 1–3 Math Rooms `M-101`–`M-103`) with constrained `OrbitControls` (`fov: 40`) and automatic GPU pause (`frameloop="never"`). Includes collapsible positive-only **Room Focus Leaderboard** (focused minutes, streak, focus %—zero distraction counts shown to peers) with a parent-controlled **Personal Progress Mode** toggle. |
| **On-Device Focus Guard (CV) & Zero-Surveillance Parent Alerts** | TensorFlow.js `4.22.0` + `coco-ssd` `2.2.3` (`lite_mobilenet_v2`), MediaPipe `tasks-vision` `1.2.3` (`Face Landmarker`) | **100% client-side execution** at 4 FPS (`250 ms` interval) with 3,000 ms gentle grace window and break exemption. Models (~35.9 MB) are self-hosted in `public/models/`—verified **0 external CDN fetches** and **0 video frames or screenshots uploaded**. Distraction pauses emit **numeric/text metadata only** (pause reason, session focused seconds, total focused today vs. goal) to the Parent Live Monitor and display a transparent, dismissible **"Parent Alert Sent" toast** to the student. |
| **Parent-Gated Table Voice/Video** | LiveKit Cloud (`livekit-client` `2.25.0`, `@livekit/components-react` `2.9.26`, `livekit-server-sdk` `2.20.1`) | Strictly scoped to Math Wing tables (max 4 seats/table) with **audio-first default (`50 kbps` Opus)** and optional low-bitrate peer video via `useSharedMedia` + `baseVideoTrack.clone()`. Silent halls hard-block tokens (`403 FORBIDDEN`), and Parent Solo Focus Mode disables peer A/V & chat instantaneously. |
| **Prep 1–3 Socratic Math Whiteboard** | `@google/genai` `3.6.1`, `mathjs` `15.3.0`, `isomorphic-dompurify` `4.9.0` | Private solo `1200 × 800` HTML5 `<canvas>` (`0` whiteboard broadcast leaks); Phase 1 `diagnose` MCQ gap-check (`SOLID` vs. `GAP`, `maxOutputTokens: 900`) + Phase 2 `explain_topic` / `enhance_sketch` (`maxOutputTokens: 3200`, `ThinkingLevel.LOW`) adapting tone to `gradeLevel` and `focusStyle`; deterministic AST-validated `mathjs` SVG plotting for Prep 1 (`y = 2x - 3`), Prep 2 (`y = 2x + 1` & `y = -x + 4`), and Prep 3 (`y = x^2 - 4`) with **derivative-free Prep 3 guardrails** ($x = -b/(2a)$ or factoring only) and **double SVG sanitization**. |
| **Student Time Management Planner (`/planner`)** | Standalone `/planner` route (`/ta-scheduler` cleanly redirects to `/planner`) reusing `rangesOverlap` conflict engine | Verified **0 WebGL, Three.js, LiveKit, or CV imports**. Color-codes 4 weekly categories (**School Classes** blue, **Outside Lessons** amber, **Extracurricular Activities** green, **EdMonitor Study Blocks** purple), hard-blocks overlapping slots, and surfaces **one-click conflict-free study slot suggestions** in the student's actual free gaps synced to the active Parent Profile. |
| **Security & Bundle Isolation** | Server-only secrets & rate limiter (`10 req/min/user`, `2 MB` PNG cap) | Static source & production bundle audit confirmed **0 secret leaks** (`GEMINI_API_KEY`, `LIVEKIT_API_SECRET`, `SUPABASE_SERVICE_ROLE_KEY`, `@google/genai`, `livekit-server-sdk`, and `createAdminClient` stay strictly server-side). |

### 1.2 Zero-Hardware Browser Architecture
- **No special devices or GPU servers:** Every Middle School student runs EdMonitor inside a standard Chrome/Edge/Firefox browser on a family laptop. Moving `coco-ssd` + `Face Landmarker` completely onto the client device eliminates cloud GPU inference servers, video-frame streaming bandwidth, and native desktop installers—solving the exact stability failure documented in earlier browser prototypes like FocusFlow that struggled with unthrottled TF.js `[Team Data]`.
- **Graceful hardware degradation & child-safe inclusion:** Both TF.js (`webgl` → `cpu`) and MediaPipe (`GPU` → `CPU`) include automatic backend fallbacks in `useFocusGuard.ts`, while families who turn off camera CV (or use a laptop without a webcam) retain full access to study rooms, timers (`15m` ADHD-friendly or `25m` Standard), the Time Planner, the Parent Portal, and the Socratic AI whiteboard `[Team Data]`.

### 1.3 Architectural Resilience & Child-Safety Guardrails
1. **Primary/Fallback Gemini Routing:** `POST /api/ai/whiteboard` configures `GEMINI_MODEL` (`gemini-3.5-flash-lite` primary) and `GEMINI_FALLBACK_MODEL` (`gemini-3.8-flash` fallback) via environment variables—matching `.env.local`, `docs/educathon/ai-use-declaration.md`, and our production economics—with independent `AbortController` timeouts (`7s` primary → `18s` fallback) and automatic failover on timeout or transient HTTP `429`/`503` errors `[Team Data]`.
2. **Zero-A/V Silent Halls & Parent Solo Gating:** Silent rooms (`G-101`, `G-102`) carry **0 LiveKit load** (enforced server-side via `403 FORBIDDEN`), and switching **Collaborative Peer Tables** OFF in the Parent Portal immediately converts Math rooms into Solo Focus Mode with zero peer voice/video `[Team Data]`.
3. **Middle School Syllabus-Locked Pedagogical Guardrails:** `src/lib/ai/math-syllabus.ts` injects explicit `allowedFormulas`, `forbiddenMethods` (e.g., blocking high-school calculus derivatives $f'(x) = 0$ when finding a parabola's vertex in Prep 3—requiring $x = -b/(2a)$ or factoring; blocking matrices/determinants in Prep 2 linear systems), and `requiredStepOrder` into every prompt, while `mathjs` AST validation prevents arbitrary expression execution and hallucinated curve geometry `[Team Data]`.
4. **Zero-Surveillance Parent Monitoring & Ethical Gamification:** Distraction alerts send **only numeric/text metadata** (`studentName`, `reason`, `sessionFocusedSeconds`, `totalFocusedTodaySeconds`, `dailyGoalMinutes`, `timestamp`, `videoFramesUploaded: 0`) and transparently notify the student via a dismissible **"Parent Alert Sent" toast**. Peer leaderboards display positive metrics only (never distraction counts or parent alerts) and support **Personal Progress Mode** for learners who prefer private tracking `[Team Data]`.

---

## 2. Economic Feasibility (Unit Economics & Dual-Track Sustainability)

### 2.1 Verified 2026 Vendor Pricing Baseline

| Provider / Component | Verified 2026 Tier & Quota | Overages / Self-Host Option | Evidence Tag |
| :--- | :--- | :--- | :--- |
| **Google Gemini API — `gemini-3.5-flash-lite`** *(Primary)* | Standard Paid: **$0.30 / 1M input**, **$2.50 / 1M output** (incl. thinking); Cached input `$0.03 / 1M` | Free tier exists for prototyping; Paid tier guarantees data is not used to train Google models | `[Verified Web Source]` (Google Gemini API Pricing) |
| **Google Gemini API — `gemini-3.8-flash`** *(Fallback)* | Standard Paid: **$0.75 / $3.75** per 1M tokens through Dec 31, 2026; **$1.50 / $7.50** starting Jan 1, 2027 | High-reasoning automatic failover (`GEMINI_FALLBACK_MODEL`) | `[Verified Web Source]` (Google Gemini API Pricing) |
| **Supabase** | **Free ($0/mo):** 50k MAUs, 500 MB DB, 5 GB egress, 200 peak Realtime conns, 2M msgs/mo (auto-pauses after 7d idle). **Pro ($25/mo):** 100k MAUs, 8 GB DB, 250 GB egress, Micro compute (`$10` credit incl.), 500 peak conns, 5M Realtime msgs/mo, daily backups | Realtime overage: `$2.50 / 1M` extra msgs; `$10 / 1,000` extra peak conns; self-hostable via Docker | `[Verified Web Source]` (Supabase Pricing & Realtime Limits) |
| **LiveKit Cloud** | **Build ($0/mo):** 5,000 WebRTC min, 100 conns, 50 GB egress. **Ship ($50/mo):** 150,000 WebRTC min, 1,000 conns, 250 GB downstream (upstream free) | Ship overage: **`$0.0005 / min`** & **`$0.12 / GB`** downstream. Core server is **Apache-2.0 open source** (`livekit/livekit`)—self-hostable for `$0` software fee | `[Verified Web Source]` (LiveKit Pricing & GitHub) |
| **Vercel / Next.js Hosting** | **Hobby ($0/mo):** non-commercial only. **Pro ($20/mo/seat):** includes `$20/mo` compute credit + 1 TB Flat Rate CDN & 1M CDN requests | Next.js supports `output: 'standalone'` Docker self-hosting on school/partner VMs for `$0` SaaS fee | `[Verified Web Source]` (Vercel Pricing & Next.js Docs) |
| **Egypt Payment & FX Anchors** | **54.8136 EGP / USD** (Nov 26, 2026 CBE / Al-Balad); **Paymob / Kashier** `2.75% + 3 EGP + 14% VAT` on fees (Track 2 B2C) | Egyptian Corporate Income Tax `22.5%`; Vodafone Cash + local Egyptian bank cards supported | `[Team Data]` (Feasibility Study v2) |

### 2.2 Transparent Gemini API Token & Session Math

1. **Measured Production Baseline `[Team Data]`:** Across 10 production whiteboard calls (5 text + 5 multimodal `1200×800` PNG sketches), `gemini-3.5-flash-lite` achieved **10/10 valid JSON+SVG schema compliance**, `0` retries, `2,992 ms` average latency, **`1,551.9` avg input tokens**, **`1,079.7` avg output tokens**, and `0` thinking tokens = **`$0.003165 / request`** (`0.1735 EGP / request`; `(1,551.9 × $0.30 + 1,079.7 × $2.50) / 1,000,000`).
2. **Full 2-Phase Socratic Tutoring Cycle `[Modeled Assumption]`** (anchored to the measured benchmark above + Phase 1 `diagnose` cap of `900` output tokens):
   - **Phase 1 (`diagnose`):** `1,200` input tokens + `400` output tokens
   - **Phase 2 (`explain_topic` / `enhance_sketch` with diagnostic answers, Parent Profile context & `MathPlotSpec`):** `1,800` input tokens + `1,200` output tokens
   - **Combined 2-Phase Cycle Total:** **`3,000` input tokens + `1,600` output tokens**
   - Cost on `gemini-3.5-flash-lite` (primary): `(3,000 × $0.30 + 1,600 × $2.50) / 1,000,000 = ($0.90 + $4.00) / 1,000` = **`$0.00490 / cycle`**
   - Cost on `gemini-3.8-flash` (fallback, Jan 2027 standard `$1.50/$7.50`): `(3,000 × $1.50 + 1,600 × $7.50) / 1,000,000 = ($4.50 + $12.00) / 1,000` = **`$0.01650 / cycle`** *(through Dec 31, 2026 intro rate `$0.75/$3.75`: `$0.00825 / cycle`)*
   - **Production Blended Routing (`90%` `gemini-3.5-flash-lite` primary + `10%` `gemini-3.8-flash` Jan 2027 fallback):**  
     `0.90 × $0.00490 + 0.10 × $0.01650 = $0.00441 + $0.00165` = **`$0.00606 / 2-phase cycle`** (**63.3% cheaper** than running 100% on `gemini-3.8-flash` standard pricing).
3. **Monthly Student Usage Assumption `[Modeled Assumption]`:**
   - **12 complete 2-phase cycles / active student / month** (~3 deep Prep 1–3 math sessions/week = 48 cycles per 4-month semester).
   - **AI Cost per Active Student:** `12 × $0.00606` = **`$0.0727 / student / month`** → **`$0.29 / student / 4-month semester`** (`~15.94 EGP / semester`).

### 2.3 Transparent LiveKit & Supabase Capacity Math

- **LiveKit Table Calls `[Modeled Assumption]`:** Silent rooms (`G-101`, `G-102`) and Parent Solo Focus Mode use **0 WebRTC minutes**. In Math rooms (`M-101`–`M-103`) when Peer Tables are enabled by the parent, assume **240 participant-minutes / student / month** (4 hours/month of active peer study) using an **audio-first default (`50 kbps` Opus) with optional low-bitrate peer video** (`4` students/table = `3` downstream audio streams = `150 kbps = 1.125 MB/min`) `[Team Data]`:
  - **Tier A (200 Prep 1–3 students):** `200 × 240 = 48,000 min/mo` and `48,000 × 1.125 MB = 54.0 GB/mo` downstream → comfortably inside LiveKit **Ship (`$50/mo`)** (32% of 150k min quota, 22% of 250 GB quota).
  - **Tier B (1,000 Prep 1–3 students):** `1,000 × 240 = 240,000 min/mo` and `240,000 × 1.125 MB = 270.0 GB/mo` downstream → Ship base `$50.00` + minute overage `(90,000 × $0.0005 = $45.00)` + bandwidth overage `(20 GB × $0.12 = $2.40)` = **`$97.40 / month`**. Deploying the **Apache-2.0 open-source LiveKit server** on a school/partner VM eliminates cloud egress spikes completely `[Verified Web Source]`.
- **Supabase Footprint `[Team Data]` + `[Modeled Assumption]`:** Measured schema uses ~`120–150 KB` DB/student/mo, `3–5 MB` egress/mo, and `3,000–4,500` Realtime msgs/student/mo (including lightweight metadata-only parent alerts; zero video frames or whiteboard broadcast traffic; parents check the Live Monitor on alert/demand rather than holding idle 24/7 connections):
  - **Tier A (200 active students):** ~`900,000` msgs/mo, ~`124 MB`/sem DB, ~`50` peak conns → fits inside Supabase Pro (`$25/mo`, chosen over Free for daily backups and zero 7-day auto-pause).
  - **Tier B (1,000 active students):** ~`4,500,000` msgs/mo (< 5M Pro quota; exam-week overages cost `$2.50 / 1M` msgs), ~`612 MB`/sem DB (< 8 GB), ~`255–306` peak conns (< 500 Pro quota) → **`$25.00 / month`**.
- **Vercel Static CV Model Caching `[Team Data]` + `[Modeled Assumption]`:** Self-hosted `public/models/` (~35.9 MB on disk) caches in the browser on first load. Even if 1,000 students re-download models twice monthly, transfer is `72 GB/mo` — only **7.2%** of Vercel Pro's included **1 TB** CDN allowance.

### 2.4 Side-by-Side Infrastructure Cost Breakdown (1 Semester = 4 Active Months)

*Tier A models the upper bound of **200 Prep 1–3 students + parents** (150-student pilot lower bound in audit notes); Tier B models **1,000 active Prep 1–3 students** across partner schools.*

| Cost Line | Tier A: School Pilot (200 Students) — Monthly | Tier A — 1 Semester (4 Months) | Tier B: School Network Scale (1,000 Students) — Monthly | Tier B — 1 Semester (4 Months) | Basis & Tag |
| :--- | :---: | :---: | :---: | :---: | :--- |
| **On-Device CV Focus Guard** (`TF.js` + `MediaPipe`) | `$0.00` | `$0.00` | `$0.00` | `$0.00` | 100% browser-local; `$0` cloud GPU `[Team Data]` |
| **Gemini API Tutoring** (90% `3.5-Flash-Lite` primary / 10% `3.8-Flash` fallback, 12 cycles/stud/mo @ `$0.00606`) | `$14.54` | `$58.16` | `$72.72` | `$290.88` | `[Verified Web Source]` + `[Team Data]` + `[Modeled Assumption]` |
| **Supabase Pro** (Postgres, Verified Auth, Realtime, Daily Backups) | `$25.00` | `$100.00` | `$25.00` | `$100.00` | `[Verified Web Source]` (5M msgs, 500 peak conns) |
| **LiveKit Cloud Ship** (Parent-gated Math tables; audio-first `50 kbps` + optional peer video) | `$50.00` | `$200.00` | `$97.40` | `$389.60` | `[Verified Web Source]` + `[Modeled Assumption]` (Tier B incl. `$47.40` overages) |
| **Web Hosting (Vercel Pro)** (1 deploying seat + 1 TB CDN) | `$20.00` | `$80.00` | `$20.00` | `$80.00` | `[Verified Web Source]` (1 TB CDN covers CV model cache) |
| **TOTAL — Managed Cloud (USD)** | **`$109.54 / mo`** | **`$438.16 / sem`** | **`$215.12 / mo`** | **`$860.48 / sem`** | Turnkey SaaS; zero school IT ops |
| **TOTAL — Managed Cloud (EGP @ 54.8136)** | **`6,004 EGP / mo`** | **`24,017 EGP / sem`** | **`11,792 EGP / mo`** | **`47,166 EGP / sem`** | `[Team Data]` FX rate |
| **Cost per Active Student (Managed Cloud)** | **`$0.55 / mo`** (`30.0 EGP`) | **`$2.19 / sem`** (`120.1 EGP`) | **`$0.22 / mo`** (`11.8 EGP`) | **`$0.86 / sem`** (`47.2 EGP`) | Drops **60.7%** from pilot to 1,000-student scale |
| **TOTAL — Hybrid Self-Hosted Alternative** *(School/Partner Docker VM hosts Next.js + Apache-2.0 LiveKit; Managed Supabase Pro + Gemini API)* | **`$39.54 / mo`** (`2,167 EGP`) | **`$158.16 / sem`** (`8,669 EGP`) | **`$97.72 / mo`** (`5,356 EGP`) | **`$390.88 / sem`** (`21,426 EGP`) | **`$0.79 / student / sem`** (Tier A) · **`$0.39 / student / sem`** (`21 EGP`, Tier B) `[Modeled Assumption]` |

> **Audit Notes & Sensitivity Checks:**
> - **150-Student Pilot Lower Bound `[Modeled Assumption]`:** At 150 students, Gemini drops to `$10.91/mo` (`$43.64/sem`), yielding **`$105.91/mo`** (`$423.64/sem` = `$2.82/student/semester`).
> - **Worst-Case 100% Fallback (`gemini-3.8-flash`) Stress Test `[Modeled Assumption]`:** Even if 100% of requests failed over to `gemini-3.8-flash` at Jan 2027 standard rates (`$1.50/$7.50` = `$0.01650/cycle`), AI spend would be `$39.60/mo` (Tier A) and `$198.00/mo` (Tier B), bringing Tier B Managed Cloud to `$340.40/mo` (`$1.36/student/semester`)—confirming strong budget resilience even under full fallback.
> - **Zero-Budget Pilot Mode:** A non-commercial 1-month school proof-of-concept with ≤100 students and ≤5,000 LiveKit minutes runs on **Vercel Hobby (`$0`) + Supabase Free (`$0`) + LiveKit Build (`$0`) + Gemini API (~`$7`)** for under **`$10/month`** `[Verified Web Source]` + `[Modeled Assumption]`.

### 2.5 Dual-Track Business Model (Middle School) & Competitor Benchmark

EdMonitor scales through **two complementary Middle School monetization tracks**—delivering `$0` family access at partner preparatory schools while proving immediate standalone commercial viability with Egyptian parents.

#### Track 1 (Primary — B2B School Sponsorship · `$0` to Families)
- **How it works:** Private, language, and international preparatory schools license EdMonitor as a campus-wide study, parent-engagement, and math-mastery companion so **100% of enrolled Prep 1–3 families pay `$0`**.
- **School Unit Cost:** **`$2.19 / student / semester`** (`120 EGP`) at a 200-student pilot → **`$0.86 / student / semester`** (**`47 EGP`**) at 1,000-student scale on turnkey Managed Cloud, or **`$0.39 / student / semester`** (**`21 EGP`**) on Hybrid Self-Hosted infrastructure `[Modeled Assumption]`.
- **Annual School Budget (1,000 Prep Students, 2 Semesters) `[Modeled Assumption]`:** **`$1,721 / year`** (`~94,332 EGP/yr`) on Managed Cloud, or **`$782 / year`** (`~42,852 EGP/yr`) self-hosted—far below the cost of a single additional math teacher while improving parent satisfaction and closed-book exam outcomes.

#### Track 2 (Direct B2C — Egyptian Parents via Vodafone Cash & Local Cards) `[Team Data]`
*Source: Team Cherry's companion financial workbook (`aiEducation_Feasibility_Model_v2.xlsx`, launching Feb 2027 pilot → Mar 2027 commercial).*
- **Localized Family Pricing & Payment Access:** Parents subscribe at **`400 EGP / semester`** (6-month term: 4 active study months + 2 break months; Paymob/Kashier gateway fee `2.75% + 3 EGP + 14% VAT on fees` = `15.96 EGP` / `4.0%`), anchored against a **`150 EGP / month`** flexible exam plan (`8.12 EGP` / `5.4%` fee), payable via **Vodafone Cash and local Egyptian bank cards**—less than **2–3 private tutoring (*doroos*) sessions per semester** while removing Egypt's international credit-card barrier.
- **Capital-Efficient Acquisition & Operating Structure:** `25%` of gross revenue reinvested into parent communities, school PTA demos, and referral loops (`100 EGP` implied CAC per Semester Pass); `0 EGP` Year-1 founder salaries (sweat equity, with Year 2–3 EBITDA surpluses funding hires); free standalone `/planner` and Parent Profile setup serve as a high-trust organic wedge for parents.

| Track 2 Commercial Viability Metric (`aiEducation_Feasibility_Model_v2.xlsx`) | Verified Result `[Team Data]` | Economic Interpretation (Middle School Families) |
| :--- | :---: | :--- |
| **Break-Even Point (Semester Pass @ `400 EGP`)** | **`115 paying families / semester`** (`45,694 EGP`) | `277.10 EGP` (`69.3%`) contribution margin covers fixed 6-mo cloud infra; Monthly plan breaks even at **`52 families / active month`** (`7,710 EGP`). |
| **Revenue Trajectory (Y1 → Y3)** | **`423,500 EGP` (Y1) → `2,690,000 EGP` (Y3)** | **`66.9%` Y1 gross margin** (`63.5%` 3-yr avg); 3-Year cumulative revenue = `4,283,500 EGP`. |
| **3-Year Net Income (After `22.5%` CIT)** | **`1,277,321 EGP`** | Generated from `1,648,156 EGP` 3-Year EBITDA with `822 EGP` initial domain CapEx. |
| **3-Year NPV (`25%` Hurdle) & Operating ROI** | **`736k EGP` NPV** (`736,397 EGP`) · **`48.5%` ROI** | Strongly value-creating above Egypt's 25% early-stage hurdle rate; **Payback `< 1 month` of paid launch** (Month 2). |
| **Unit Economics (`LTV : CAC`)** | **`5.35×`** (`535 EGP` 2-sem LTV / `100 EGP` CAC) | Exceeds the `3.0×` EdTech benchmark assuming 2-semester (1 academic year) retention across Prep 1–3. |
| **Downside Stress Test (`-30%` Volume)** | **`803k EGP` 3-Year Net Profit** (`802,903 EGP`) | **Zero external cash deficit** even at 70% volume (`2,998,450 EGP` rev) because marketing (`25%`) and cloud tiers scale dynamically. |

> **Modeling Reconciliation Note (Track 1 vs. Track 2 AI Assumptions):** Track 1 (Section 2.4) conservatively models **12 full 2-phase Socratic cycles/month** (`3,000 in / 1,600 out`, 90/10 blended = `~15.94 EGP/semester`), whereas Track 2's companion workbook anchored on Omar's measured **10 single-call benchmark requests/month** (`1,551.9 in / 1,079.7 out` on `gemini-3.5-flash-lite` = `6.94 EGP/semester`) `[Team Data]`. Upgrading Track 2 to the heavier 2-phase AI workload adds only **`~9.00 EGP/semester`** (`~2.2%` of the `400 EGP` Semester Pass), keeping gross margins above `64%` `[Modeled Assumption]`.

#### Competitor Pricing & Egypt Family Payment-Barrier Benchmark (`54.8136 EGP/USD`) `[Team Data]` `[Verified Web Source]`

| Platform | Published Price | Annualized EGP | EdMonitor Track 2 (`800 EGP`) % | Egypt Payment Barrier & Middle School Gap |
| :--- | :---: | :---: | :---: | :--- |
| **EdMonitor — Track 1 (B2B School)** | **`$0` to families** | **`0 EGP`** | — | **School-sponsored** (`47 EGP/sem` cloud; `21 EGP/sem` self-hosted); zero family card barrier. |
| **EdMonitor — Track 2 (B2C Parent)** | **`400 EGP / sem`** | **`800 EGP`** | **`100.0%`** | **Vodafone Cash + local Egyptian cards**; unifies Parent Portal, Time Planner, CV Focus Guard, Leaderboard & Prep 1–3 Socratic Math AI. |
| **ChatGPT Go (Egypt)** | `220 EGP / mo` | `2,640 EGP` | `30.3%` | Requires **international bank card**; unconstrained chat (homework shortcut risk), zero parent controls, no focus guard or planner. |
| **Photomath Plus** | `$69.99 / yr` | `3,836 EGP` | `20.9%` | **USD card / App Store** required; direct answer solver with no Socratic `SOLID`/`GAP` check or focus tracking. |
| **Focusmate Plus (Annual)** | `$8.00 / mo` | `5,262 EGP` | `15.2%` | **USD card** required; adult 1:1 stranger video (unsuitable for 12–14 year olds); no math tutor or parent controls. |
| **Gauth Plus (US Store)** | `$99.99 / yr` | `5,481 EGP` | `14.6%` | **USD card / App Store** required; direct-answer homework solver; no syllabus lock or time management. |
| **ChatGPT Plus (Egypt)** | `999.99 EGP / mo` | `12,000 EGP` | `6.7%` | Requires **international bank card**; `15×` Track 2's annual family price. |

*(Note: **Khanmigo** (`$4/mo` or `$44/yr`) is excluded from direct Egypt comparison because paid learner subscriptions are **US-only** `[Team Data]` `[Verified Web Source]`.)*

### 2.6 Seasonality, Automated Tier Stepping & Digital Sobriety

- **Egyptian School-Calendar Seasonality & Auto Tier Stepping `[Team Data]`:** Cloud costs align dynamically with Egypt's Preparatory school calendar (Oct–Jan Term 1, Feb–May Term 2, Jun–Sep summer break)—starting on **`$0` Free tiers** during initial school PoCs (`≤100` students on Vercel Hobby + Supabase Free + LiveKit Build), stepping up to **LiveKit Ship (`$50`) + Vercel Pro (`$20`) + Supabase Pro (`$25`)** above 150 students, idling at minimal base burn during summer recess, and scaling cleanly through Jan/May Prep 3 (*Thaletha E'dady*) final exam peaks.
- **Digital Sobriety & Energy Footprint (Supporting the 15% Ethics & Sobriety Criterion):**
  1. **Right-Sized Model Routing (`63.3%` AI Compute Reduction):** Routing 90% of tutoring traffic to lightweight `gemini-3.5-flash-lite` primary with `ThinkingLevel.LOW` and strict output token caps (`900` diagnose / `3,200` explain) avoids heavy frontier reasoning models for middle school algebra and geometry `[Team Data]`.
  2. **Deterministic Math Rendering Over Generative Images:** Outputs compact JSON (`MathPlotSpec`) rendered locally into exact SVG vectors via `mathjs` instead of calling energy-intensive image-generation GPUs `[Team Data]`.
  3. **Zero-GLB Procedural 3D + GPU Auto-Pause:** Eliminates multi-megabyte 3D meshes and enforces `<Canvas frameloop="never">` whenever the whiteboard opens or a browser tab hides `[Team Data]`.
  4. **Edge-Local CV & Silent-Hall A/V Blocking:** Quantized 4 FPS local inference avoids cloud GPU video streaming, while `403`-blocked Silent halls and Parent Solo Mode cut media relay traffic to zero `[Team Data]`.

---

## 3. Operational & Adoption Feasibility (Phased Rollout & Verified Market Scale)

### 3.1 Low-Friction School & Family Onboarding
- **Zero school IT bottleneck:** EdMonitor runs in any browser via verified family/school email—no LMS rewrite, no native app store review delays, and no special firewall rules beyond HTTPS/WebRTC `[Team Data]`.
- **Two-minute Parent Onboarding (`Youssef` / `Laila` pattern):** Parents open `/parent-profile`, pick their child's grade (`Prep 1–3`), focus style (`Standard 25m` vs. `ADHD / Gentle 15m`), daily goal (`60`/`90`/`120 min`), outside lessons (*doroos*), extracurriculars, and safety toggles—immediately tailoring the study rooms, weekly planner, leaderboard mode, and AI tutor tone `[Team Data]`.
- **Non-coercive child-safe trust:** Camera CV is strictly opt-in with **0 uploaded video frames**, distraction alerts notify both parent and student transparently (`"Parent Alert Sent"` toast), and parents can lock anxious or younger learners into **Solo Silent Focus** and **Personal Progress Mode** `[Team Data]`.

### 3.2 Curriculum Maintainability (Zero Model Retraining)
Updating Prep 1–3 math syllabi requires **zero ML retraining**—educators edit concise, human-readable rule objects in `src/lib/ai/math-syllabus.ts` (`allowedFormulas`, `forbiddenMethods`, `requiredStepOrder`, `defaultDomain`, `examplePrompts`) `[Team Data]`:
- **Active Prep 1–3 Math Packs Today:**
  1. `prep1-linear-equations` (**Prep 1 / Grade 7**): Linear Equations & Coordinate Line (`y = 2x - 3`)
  2. `prep2-linear-systems` (**Prep 2 / Grade 8**): Slope, Intercepts & Simultaneous Linear Systems (`y = 2x + 1` & `y = -x + 4`)
  3. `prep3-quadratics-parabola` (**Prep 3 / Grade 9**): Quadratic Functions & Parabola Vertex/Roots (`y = x^2 - 4` — strictly blocking calculus derivatives; requiring $x = -b/(2a)$ or factoring)
- **Estimated authoring effort per new middle school topic pack (e.g., Geometry Proofs, Ratios, Science Graphs):** `2–4 hours` of open-curriculum specification + automated Zod/plot verification tests `[Modeled Assumption]`.

### 3.3 Three-Phase Deployment Roadmap

| Phase & Timeline | Target Scope & Cohort | Key Deliverables & Onboarding Actions | Gate / Exit Criteria |
| :--- | :--- | :--- | :--- |
| **Phase 1: Partner Prep School Pilot** *(Months 1–2 / Half Semester)* | **1–2 partner Private / Language Preparatory schools in Alexandria & Cairo** (**150–200 Prep 1–3 students + their parents**) | Launch on turnkey Managed Cloud (`~$110/mo`, or `<$10/mo` Free-tier PoC for ≤100 students); onboard parents onto `/parent-profile` & `/planner`; run baseline pre-launch parent/student validation survey (`n ≥ 30` families); track verified study minutes, distraction frequency, `GAP` resolution, and parent satisfaction. | ≥60% weekly active student retention; ≥80% parent privacy & trust satisfaction; verified laptop stability (`10-min` Chrome Task Manager test); 0 schedule clashes in `/planner`. |
| **Phase 2: Multi-School Network Expansion** *(Months 3–6 / Next Full Semester)* | **Up to 1,000 active Prep 1–3 students** across 5–8 partner Private / Language / International Prep schools + direct B2C parent signups | Expand Prep 1–3 syllabus packs (Coordinate Geometry, Similarity/Trigonometry basics, Science graphs); offer Hybrid Self-Hosted school VM option (`$0.39/student/sem` / `21 EGP`); launch Track 2 Vodafone Cash & local card parent passes (`400 EGP/sem`). | `<$1.00`/student/semester operating cost; ≥115 paying B2C families (Track 2 BEP) or ≥2 paid B2B school contracts; measurable Prep 1–3 math quiz lift vs. baseline. |
| **Phase 3: National Scale & Arabic/Bilingual Packs** *(Year 2+ / 12–24 Months)* | **Egyptian Private, Language & National Preparatory Networks** (targeting 1–3% of the ~500k Private/Language SAM = **5,000–15,000 students**) | Add Arabic-interface toggle & bilingual MoETE Prep 1–3 math/science packs; school-level aggregate anonymized focus insights for academic coordinators (zero individual camera data); scale Track 1 B2B + Track 2 B2C parent referrals nationwide. | ≥10 contracting partner school groups or ≥5,000 active students; standardized open-curriculum syllabus pack library maintained with partner math department heads. |

### 3.4 Verified National Market Sizing (Official CAPMAS 2024/2025 Pre-University Bulletin — Zero Fabrication)

- **Egypt EdTech Macro Context `[Verified Web Source]`:** Egypt's EdTech market is valued at **`$978M` (`10.85%` CAGR, IMARC Group)**—driven by intense family investment in exam preparation and after-school tutoring (*doroos*).
- **Middle School / Preparatory TAM (`[Verified Web Source]` — Official CAPMAS 2024/2025 Pre-University Bulletin):**
  - Total Egyptian pre-university enrollment: **`28.9 million` pupils**.
  - **Middle School / Preparatory TAM: `7.1 million` students (`24.6%` of all Egyptian pre-university pupils)** — composed of **`6.5 million`** students in general MoETE preparatory schools + **`623.1k`** students in Al-Azhar preparatory institutes.
  - **School Infrastructure Footprint:** **`18,000` preparatory schools** nationwide (`14.3k` general MoETE + `3.7k` Al-Azhar), with **`92.9%` of general preparatory schools internet-connected**.
- **Structural Classroom Pain Metric (`[Verified Web Source]` — CAPMAS 2024/2025):** Preparatory classrooms average **`41 students per class`**—the **highest classroom density of any Egyptian K–12 stage**—severely limiting individual teacher attention and pushing middle-school families toward expensive outside tutoring (*doroos*).
- **Beachhead SAM (Private, Language & International Preparatory Schools) `[Modeled Assumption]`:** Conservative **`~500,000` middle school students** whose families already have home laptops/broadband internet and active monthly tutoring budgets.
  - At Track 2's `800 EGP/year` (`400 EGP/semester`) family anchor, the ~`500,000`-student beachhead SAM represents a **`400M EGP/year` addressable family market**—meaning capturing just **0.023% of SAM (`115` families/semester)** achieves break-even, and capturing **1% of SAM (`5,000` families)** generates **`4.0M EGP/year`** `[Modeled Assumption]`.

| Egyptian Preparatory Market Layer | Verified Volume / Figure | Source & Evidence Tag |
| :--- | :---: | :--- |
| **Egypt EdTech Market Context** | **`$978M`** (`10.85%` CAGR) | IMARC Group `[Verified Web Source]` |
| **Egypt Pre-University Total Enrollment** | **`28.9M` pupils** | CAPMAS 2024/2025 Pre-University Bulletin `[Verified Web Source]` |
| **Preparatory (Middle School) TAM** | **`7.1M` students** (`24.6%` share: `6.5M` MoETE + `623.1k` Al-Azhar) | CAPMAS 2024/2025 Pre-University Bulletin `[Verified Web Source]` |
| **Preparatory Schools & Connectivity** | **`18,000` schools** (`14.3k` general + `3.7k` Al-Azhar; **`92.9%`** general connected) | CAPMAS 2024/2025 Pre-University Bulletin `[Verified Web Source]` |
| **Structural Density Pain Metric** | **`41 students / class`** *(highest of any K–12 stage)* | CAPMAS 2024/2025 Pre-University Bulletin `[Verified Web Source]` |
| **Beachhead SAM (Private, Language & International Prep)** | **`~500,000` students** (`400M EGP/yr` @ `800 EGP/yr`) | Conservative home-laptop + tutoring-budget segment `[Modeled Assumption]` |
| **Phase 1 Pilot Target (Alexandria / Cairo)** | **`150–200` Prep 1–3 students** + parents (1–2 partner schools) | Team Cherry Phase 1 rollout gate `[Team Data]` |

### 3.5 Pre-Launch Parent & Student Validation Plan (Zero-Fabrication Discipline) `[Team Data]`

Because primary parent/student polling has not yet been fielded, zero survey data is fabricated. During Phase 1 onboarding in Alexandria/Cairo, Team Cherry will administer a concise **10-question family validation survey (`n ≥ 30` Prep 1–3 parents & students)** measuring home laptop readiness, current monthly *doroos* spend, Vodafone Cash preference, Van Westendorp WTP, and privacy comfort—with pre-committed strategic triggers:

| Survey Outcome Scenario | Home Laptop Readiness | Validated WTP / Sem | Pre-Committed Product / Pricing Action |
| :--- | :---: | :---: | :--- |
| **Bear Outcome** *(Higher mobile share / lower WTP)* | `70%` | `300 EGP` | Prioritize tablet/mobile-web Time Planner + Parent Live Monitor; add `100 EGP` Exam-Sprint Pass |
| **Base Outcome** *(Model anchor)* | `90–100%` | `400 EGP` | Execute Track 1 B2B school sponsorship + Track 2 `400 EGP/Sem` (`150 EGP/Mo`) via Vodafone Cash |
| **Bull Outcome** *(High WTP + multi-subject demand)* | `95%+` | `500 EGP` | Launch `500 EGP` multi-subject Prep 1–3 Math + Science + English semester bundle |

---

## 4. Key Risks, Child Safety & Mitigations

| # | Risk Category | Concrete Failure Mode | Built-In EdMonitor Mitigation (Implemented & Operational) |
| :-: | :--- | :--- | :--- |
| **1** | **Child Privacy & Webcam Surveillance Fears** | Parents and schools reject camera-based monitoring due to minor privacy concerns and anti-proctoring backlash (*Ogletree v. Cleveland State Univ.* `[Verified Web Source]`). | **Implemented:** 100% browser-local CV (`public/models/*`); **0 video frames or screenshots ever leave the student's device** (auditable in DevTools); camera is **strictly opt-in** with manual timer fallback; Parent Distraction Alerts transmit **numeric/text metadata only** (pause reason + studied minutes) and show a transparent **"Parent Alert Sent" toast** to the student `[Team Data]`. |
| **2** | **Peer Social Pressure & Child Online Safety** | Unsupervised stranger video/chat or public shaming of distracted children creates anxiety, bullying, or child-safety hazards. | **Implemented:** Parents control **Collaborative Peer Tables** (can lock into **Solo Silent Focus Mode** like Laila's preset); Room Focus Leaderboard displays **positive metrics only** (focused minutes, streak, focus % — never distraction counts or parent alerts) and offers a parent-controlled **Personal Progress Mode** hiding all peer comparisons `[Team Data]`. |
| **3** | **AI Homework Shortcuts & Off-Syllabus Methods** | Unconstrained chatbots spoil homework (cutting closed-book math exam scores by `-17%` in Bastani et al. 2025 `[Verified Web Source]`), use high-school calculus shortcuts in Prep 3, or draw wrong graphs. | **Implemented:** 2-phase Socratic `diagnose` flow (`SOLID`/`GAP`) forces thinking before hints; `math-syllabus.ts` enforces Prep 1–3 `allowedFormulas` & `forbiddenMethods` (blocking derivatives in Prep 3 quadratics—requiring $x = -b/(2a)$ or factoring); `mathjs` AST-validated deterministic plotter guarantees exact curves; double `DOMPurify` sanitization blocks SVG XSS `[Team Data]`. |
| **4** | **Home Wi-Fi Instability & API Timeouts** | Home internet drops or Gemini `429`/`503` spikes interrupt study blocks or hang AI whiteboard requests. | **Implemented:** Self-hosted CV models cache locally in the browser and keep running offline; `POST /api/ai/whiteboard` enforces `7s` primary timeout (`gemini-3.5-flash-lite`) + `18s` fallback failover (`gemini-3.8-flash`); audio-first LiveKit default (`50 kbps` Opus) handles low-bandwidth home connections `[Team Data]`. |
| **5** | **Exam-Week Cost Spikes (LiveKit / Gemini)** | Term-end cramming triggers runaway API bills or video-heavy WebRTC overages. | **Implemented + Policy:** Per-user sliding-window AI rate limit (`10 req/min/user`) + `2 MB` PNG cap + `maxOutputTokens` ceilings (`900`/`3,200`); Silent halls hard-block LiveKit (`403`); audio-first default + Apache-2.0 self-hosted LiveKit eliminates cloud egress spikes `[Team Data]` `[Verified Web Source]`. |
| **6** | **Mid-Range Family Laptop CPU / Battery Strain** | Running 3D WebGL + TF.js + WebRTC simultaneously on older home laptops causes lag (the failure reported by FocusFlow `[Team Data]`). | **Implemented:** Zero-`.glb` procedural R3F primitives; `<Canvas frameloop="never">` pauses 3D rendering when whiteboard opens or tab hides; CV throttled to 4 FPS (`250 ms`); single shared camera stream (`track.clone()`); standalone `/planner` has zero WebGL/CV imports `[Team Data]`. |
| **7** | **Curriculum IP & Copyright Compliance** | Uploading copyrighted school textbooks or private tutoring handouts into an AI tutor risks copyright violations. | **Implemented:** Prep 1–3 syllabus rules in `src/lib/ai/math-syllabus.ts` are authored strictly from open, standard mathematical principles and public grade-level learning outcomes—zero copyrighted school textbooks or teacher slides `[Team Data]`. |

---

## 5. Potential Impact & Measurable Pilot KPIs

### 5.1 Evidence Base for Middle School Learner Need & Pedagogical Impact `[Verified Web Source]`

1. **Severe Structural Classroom Crowding (CAPMAS 2024/2025):** Egyptian preparatory schools average **41 students per classroom** (the highest density in K–12), leaving teachers little bandwidth for individualized algebra gap diagnosis and forcing families to spend heavily on fragmented private lessons (*doroos*).
2. **Smartphone Distraction & Cognitive "Brain Drain":** Research shows students lose **>25% of effective study/class time** to phone interruptions occurring every 3–4 minutes while underestimating their own usage (Kim et al., 2019, *Computers & Education*), and **Ward et al. (2017, *JACR*, `N = 520`)** proved that even an untouched phone on the desk measurably drains working memory (`p = 0.002`). Middle school (ages 12–14) is the exact moment students receive their first smartphones before independent focus habits have matured.
3. **Structured Support for ADHD & Short-Focus Learners:** Clinical education studies (DuPaul et al., 2009; Sedgwick-Müller et al., 2022) show that learners with ADHD or executive-function challenges experience sharp drops in routine adherence without shorter sprint intervals, structured schedules, and non-punitive feedback—directly motivating EdMonitor's parent-configured **ADHD / Gentle 15m** mode, visual Time Planner, and **Personal Progress Mode**.
4. **Why Guardrailed Socratic AI Outperforms Generic Chatbots:** In a landmark randomized controlled field experiment with nearly 1,000 math students, **Bastani et al. (2025, *PNAS*)** proved that unconstrained chatbot access (`GPT Base`) boosted homework practice (`+48%`) **but harmed closed-book exam performance by `-17%`**—whereas a teacher-guardrailed hint tutor (`GPT Tutor`) raised practice performance (`+127%`) and eliminated the unassisted exam penalty. Similarly, **Kestin et al. (2025, *Scientific Reports*, `N = 194`)** showed that pedagogically scaffolded AI tutoring achieved **over 2× median learning gains** (`0.73–1.3 SD`, `p < 10^-8`) in less study time.

### 5.2 Auditable Phase 1 Pilot KPI Framework (Alexandria/Cairo Prep 1–3 Cohort)

| Impact Dimension | KPI Metric | Baseline (Pre-Pilot / Control) | Phase 1 Pilot Target (8 Weeks) `[Modeled Assumption]` | How EdMonitor Measures It |
| :--- | :--- | :--- | :--- | :--- |
| **Focus & ADHD / Gentle Support** | **Verified Daily Focus Time & Focus Score** | Week-1 manual timer baseline without CV alerts + parent pre-survey | **+15 percentage points** in average `focus_score_pct` (target **≥80%**) and **≥75%** daily study goal completion (`60`/`90` min) | Logged in `study_sessions` + synced live to the Parent Live Monitor (`totalFocusedTodaySeconds`, `focusScorePct`) `[Team Data]`. |
| **Phone Habit Improvement** | **Phone-Triggered Distraction Frequency** | Week-1 `distraction_logs` per focused hour | **≥30% reduction** in `cell_phone` pause events per focused hour by Week 6 vs. Week 1 | Local CV `distraction_logs` + metadata-only Parent Notification Feed (`0` video frames stored) `[Team Data]`. |
| **Prep 1–3 Math Mastery** | **Socratic `GAP` Resolution & Zero Off-Syllabus Shortcuts** | Unconstrained chatbot use (`-17%` closed-book exam risk, Bastani et al. 2025 `[Verified Web Source]`) | **≥70%** of Phase 1 `GAP` concepts resolved on follow-up checks; **0%** off-syllabus violations (e.g., 0 calculus derivatives in Prep 3 quadratics) | Phase 1 `conceptGaps` telemetry + periodic math teacher audit of Prep 1–3 transcripts `[Team Data]`. |
| **Weekly Routine Balance** | **Schedule Conflict Elimination** | Ad-hoc WhatsApp/paper schedules causing clashes between school, *doroos*, and sports | **0 double-booked study/lesson blocks**; **≥80%** of students keep ≥3 weekly EdMonitor study blocks inside conflict-free free gaps | Hard conflict guard + 1-click free-gap recovery logs in standalone `/planner` `[Team Data]`. |
| **Parent Peace of Mind** | **Parent Trust & Privacy Satisfaction** | Pre-pilot parent anxiety over unmonitored screen time and opaque homework help | **≥80%** parent satisfaction on privacy ("0 video frames") and clarity of daily studied-time updates | Post-pilot parent survey (`n ≥ 30`) + Parent Live Monitor engagement `[Team Data]`. |

---

## 6. Slide-Ready Extraction (For Pitch Deck Construction)

Use the three compact slides below to cover the **20% Feasibility & Potential Impact** rubric cleanly in ~2–3 minutes of pitch time.

---

### Slide A: Proven Middle School Architecture & Dual-Track Unit Economics
*(Target: Technical + Economic Feasibility)*

**Slide Bullets:**
- **Built & verified today:** **115/115 passing Vitest tests (24/24 files)**, 0 TS/lint errors, 0 secret leaks across all 5 pillars.
- **Zero GPU servers:** Browser-local `coco-ssd` + MediaPipe CV costs **`$0`**; `gemini-3.5-flash-lite` primary cuts AI cost **63%**.
- **Track 1 — B2B School Sponsorship (`$0` to families):** **`$2.19/student/sem`** pilot → **`$0.86/student/sem`** (`47 EGP`) cloud or **`$0.39`** (`21 EGP`) self-hosted at 1,000 students.
- **Track 2 — Direct B2C Egyptian Parents:** **`400 EGP/sem`** (`150 EGP/mo` anchor) via Vodafone Cash breaks even at **115 families/sem** (`66.9%` Y1 gross margin, `5.35×` LTV:CAC, `736k EGP` NPV, `803k EGP` 3-yr profit even at `-30%` volume).

**Compact Dual-Track Proof Callout:**

| Sustainability Track | Scale / Pricing Basis | Key Economics | Family Pays |
| :--- | :--- | :--- | :---: |
| **Track 1: Prep School Pilot (Cloud)** | 200 Prep 1–3 students (4 mos) | `$109.54/mo` · **`$2.19/student/sem`** (`120 EGP`) | **`$0`** |
| **Track 1: School Scale (Cloud / VM)** | 1,000 students (4 mos) | **`$0.86/student/sem`** (`47 EGP`) cloud · **`$0.39`** (`21 EGP`) self-hosted | **`$0`** |
| **Track 2: Direct B2C Parent Pass** | `400 EGP/sem` (Vodafone Cash) | **115-family BEP** · **`736k EGP` NPV** · **`5.35×` LTV:CAC** | `400 EGP/sem` |

---

### Slide B: Verified CAPMAS Middle School Market & Built-In Child Safety
*(Target: Market Scale, Operational Feasibility & Child-Safe Ethics)*

**Slide Bullets:**
- **Official CAPMAS 2024/2025 TAM:** **`7.1M` Egyptian Prep 1–3 students** (`24.6%` of `28.9M` K–12 pupils) across **`18,000` schools** (`92.9%` of general schools connected) in Egypt's **`$978M`** (`10.85%` CAGR) EdTech market.
- **Acute classroom pain:** Prep classrooms average **`41 students/class`** (densest in K–12), driving heavy *doroos* spending; conservative **~500k** Private/Language Prep SAM.
- **Zero-surveillance child safety:** Browser-local CV uploads **0 video frames**; parent alerts send **metadata only** + transparent student toast; parents gate Solo vs. Peer Tables & **Personal Progress Mode**.
- **Phase 1 Pilot:** 1–2 Private/Language Prep schools in Alexandria/Cairo (**150–200 Prep 1–3 students** + parents).

---

### Slide C: Research-Backed Need & Auditable 8-Week Pilot Impact
*(Target: Potential Impact & Measurable KPIs)*

**Slide Bullets:**
- **Guardrails protect learning:** Unconstrained AI cuts closed-book math scores **-17%** (Bastani 2025, *PNAS*); scaffolded tutors double learning gains (Kestin 2025).
- **Prep 1–3 syllabus lock:** Deterministic `mathjs` plots + derivative-free Prep 3 guardrails ($x = -b/(2a)$ or factoring only).
- **Inclusion by design:** Parent-tailored **ADHD / Gentle 15m** sprints, positive-only Focus Leaderboard (or Personal Progress Mode), and conflict-free Time Planner across school, *doroos*, sports, and study blocks.
- **Auditable 8-week pilot KPIs:** `≥80%` focus score (`+15 pp`), `-30%` phone pickups/hr, `≥70%` `GAP` concepts resolved, `0` schedule overlaps, and `≥80%` parent privacy trust.

---

## 7. References

### Verified Web Sources (Official Egypt Statistics, Pricing & Infrastructure)
1. **CAPMAS (2024/2025) — Annual Bulletin of Pre-University Education in Egypt:** `28.9M` total pre-university pupils; `7.1M` preparatory (middle school) students (`24.6%` share: `6.5M` general MoETE + `623.1k` Al-Azhar); `18,000` preparatory schools (`14.3k` general + `3.7k` Al-Azhar; `92.9%` general schools internet-connected); `41 students/class` average preparatory classroom density.
2. **IMARC Group (2025) — Egypt EdTech Market Report:** `$978M` market size, `10.85%` CAGR.
3. **Google Gemini Developer API Pricing** (`gemini-3.5-flash-lite` `$0.30/$2.50`; `gemini-3.8-flash` `$0.75/$3.75` through Dec 31, 2026 and `$1.50/$7.50` from Jan 1, 2027): https://ai.google.dev/gemini-api/docs/pricing
4. **Supabase Pricing & Realtime Limits** (Free `$0` vs. Pro `$25/mo`, 5M msgs, 500 peak conns): https://supabase.com/pricing and https://supabase.com/docs/guides/realtime/pricing
5. **LiveKit Cloud Pricing & Open-Source Media Server (Apache-2.0):** https://livekit.com/pricing and https://github.com/livekit/livekit
6. **Vercel Pricing & Next.js Standalone Self-Hosting:** https://vercel.com/pricing and https://nextjs.org/docs/app/guides/self-hosting

### Verified Web Sources (Peer-Reviewed Research & Privacy Precedent)
7. **Bastani, H., Bastani, O., Sungu, A., Ge, H., & Kabakcı, Ö. (2025).** *Generative AI without guardrails can harm learning: Evidence from high school mathematics.* PNAS, 122(26), e2422633122: https://www.pnas.org/doi/10.1073/pnas.2422633122
8. **Kestin, G., Miller, K., Klales, A., Milbourne, T., & Ponti, G. (2025).** *AI tutoring outperforms in-class active learning: an RCT introducing a novel research-based design in an authentic educational setting.* Scientific Reports, 15: https://www.nature.com/articles/s41598-025-97652-6
9. **Kim, I., et al. (2019).** *Understanding smartphone usage in college classrooms: A long-term measurement study.* Computers & Education, 141, 103611: https://dl.acm.org/doi/10.1016/j.compedu.2019.103611
10. **Ward, A. F., Duke, K., Gneezy, A., & Bos, M. W. (2017).** *Brain Drain: The Mere Presence of One's Own Smartphone Reduces Available Cognitive Capacity.* JACR, 2(2), 140–154: https://www.journals.uchicago.edu/doi/full/10.1086/691462
11. **DuPaul, G. J., et al. (2009)** & **Sedgwick-Müller, J. A., et al. (2022):** ADHD executive-function scaffolding evidence (*Journal of Attention Disorders* / *BMC Psychiatry* PMC9027028).
12. **Webcam Proctoring Privacy Precedent (*Ogletree v. Cleveland State Univ.*):** NPR (Aug 25, 2022): https://www.npr.org/2022/08/25/1119337956/test-proctoring-room-scans-unconstitutional-cleveland-state-university

### Team Cherry Internal Research & Codebase Verification (`[Team Data]`)
13. **EdMonitor Middle School Specification & QA Audit:** `docs/educathon/edmonitor_middle_school_idea_specification.md`, `docs/educathon/ai-use-declaration.md`, and automated test verification (**115/115 passing Vitest tests across 24 test files**, `0` TypeScript/ESLint errors, clean `next build`, `0` secret leaks).
14. **EdMonitor Codebase Verification:** `src/lib/parent-profile.ts`, `src/components/parent/ParentPortalClient.tsx`, `src/lib/student-planner.ts`, `src/components/planner/StudentPlannerShell.tsx`, `src/components/room3d/RoomLeaderboardCard.tsx`, `src/components/room3d/StudyRoomClient.tsx`, `src/lib/ai/math-syllabus.ts`, `src/app/api/ai/whiteboard/route.ts`, `src/hooks/useFocusGuard.ts`, and `public/models/`.
15. **Team Cherry Business & Financial Feasibility Study v2 (`aiEducation_Feasibility_Study_v2.docx` & `aiEducation_Feasibility_Model_v2.xlsx`, Nov 2026 — Abdulrahman Hani & Omar Mokhtar):** Central Bank of Egypt / Al-Balad FX (`54.8136 EGP/USD`), Paymob/Kashier gateway rates (`2.75% + 3 EGP + 14% VAT on fees`), Egyptian Corporate Income Tax (`22.5%`), 10-request `gemini-3.5-flash-lite` benchmark (`$0.003165/req`, `2,992 ms` avg latency, `10/10` schema compliance), and 2026 Egypt competitor pricing anchors.
