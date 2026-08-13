# OffBeat — Project Dossier

A reference for writing resume bullets and answering interview questions about this project. **Every number here is traceable to a file in the repo.** Nothing is rounded up, and the limitations section is deliberate — being the person who already knows their system's weak points is worth more in an interview than a longer feature list.

**Repo:** https://github.com/Shaikh-Ahmed/OffBeat
**Role:** Sole developer — architecture, implementation, and deployment
**Context:** PromptWars hackathon (Build with AI, Google for Developers)

---

## The one-liner

> A full-stack AI travel planner that dispatches three specialized Gemini prompts in parallel on Vertex AI and returns a validated, cached cultural itinerary in roughly ten seconds.

## The problem

Planning culturally authentic travel means cross-referencing attraction lists, local history, and event calendars across a dozen tabs — an hours-long task. Generic AI chat helps a bit but returns unstructured prose you can't render, click, or trust. OffBeat takes two inputs (a destination and a mood, e.g. "Kyoto" + "traditional") and returns structured, schema-validated, immediately actionable output: places with map links, stories with historical context, and events with calendar links.

The name states the thesis: the target isn't the top-ten list, it's the find you'd otherwise miss. That intent is encoded in the data model, not just the branding — `isOffTheBeatenPath` on every attraction, `authenticityScore` on every event.

---

## Architecture

**Be precise about what this is: a workflow, not an agent system.** There are no agents here — nothing uses tools, carries state between steps, or decides its own next move. The control flow is fixed in TypeScript at compile time. What it does is fan out three independent prompts and merge the results, which is the *parallelization* pattern.

The decision worth defending is the fan-out itself. Because none of the three prompts depends on another's output, there is nothing to serialize on, so all three are issued in a single `Promise.all` — total latency is the slowest single call rather than the sum of three. A sequential implementation would be roughly 3x slower for identical output.

```
Client (React 19)
   │  POST /api/discover { destination, vibe }
   ▼
middleware.ts ─ sliding-window rate limit, 10 req/min/IP ──► 429
   │
   ▼
/api/discover  (Next.js App Router route handler)
   │
   ├─ Zod: validate request ─────────────────────────────► 400
   │
   ├─ SHA-256(normalized input) → Firestore lookup
   │     └─ fresh hit (< 7 days) ──► return, X-Cache: HIT
   │
   ├─ sanitizeForPrompt() on every user-supplied field
   │
   ├─ Promise.all ─┬─ Attraction prompt ─┐
   │               ├─ Storyteller prompt ─┼──► gemini-2.5-flash (Vertex AI)
   │               └─ Events prompt      ─┘
   │
   ├─ parse + merge three JSON payloads
   ├─ Zod: validate model output ────────────────────────► 502
   ├─ write-through to Firestore
   └─ respond + X-Cache / X-Request-ID / X-Response-Time
```

---

## Tech stack

Next.js 16.2 (App Router) · React 19.2 · Tailwind CSS v4 · TypeScript (strict) · Zod 4 · `@google/genai` → Vertex AI (`gemini-2.5-flash`) · Firebase Firestore via `firebase-admin` · Jest 30 + ts-jest · Firebase App Hosting

Vertex AI is reached through **Application Default Credentials**, so no API key exists in the codebase or in transit.

---

## Engineering decisions worth defending

These are the answers to "why did you do it that way?" — the questions that actually get asked.

**1. Parallel fan-out instead of a sequential chain**
The three prompts share an input but not each other's output, so there's no dependency to serialize on. `Promise.all` makes wall-clock latency `max(t₁,t₂,t₃)` instead of `t₁+t₂+t₃`.
→ `src/lib/agents/orchestrator.ts:32-36`

**2. The cache key is normalized before hashing, not after**
`hashInput` serializes with sorted keys, lowercases, and collapses whitespace *before* the SHA-256. Without that step `{destination:"Kyoto", vibe:"Traditional"}` and `{vibe:"traditional", destination:"kyoto"}` would be two cache entries for one semantic query. Truncating to 20 hex chars keeps document IDs short while leaving collisions negligible at this scale.
→ `src/lib/cache.ts:29-44`

**3. Zod validates the model's output, not just the user's input**
An LLM is an untrusted input source. It can return valid JSON with a missing field, a string where a number belongs, or an enum value that doesn't exist. Validating only the request would let malformed model output reach React and crash the render. A failed output check raises `GenerationError` → 502, which correctly signals "upstream dependency misbehaved," not "you sent something bad."
→ `src/app/api/discover/route.ts:17` and `:35`

**4. Sanitization happens before interpolation**
`sanitizeForPrompt` strips control characters, triple-backtick fences (the standard way to break out of a prompt's code block), and `<script>` tags, then caps length at 200 characters. It runs on every user field in all three prompt builders. Length capping is a cost control as much as a safety one — it bounds the input tokens an attacker can force.
→ `src/lib/agents/prompts.ts:3-10`

**5. The cache fails open, not closed**
Every Firestore path returns `null` or no-ops on error rather than throwing. A cache outage degrades the app to "always call the model" — slower, still correct. A cache that throws would take a working feature down with it.
→ `src/lib/cache.ts:47`, `:63-66`, `:75-78`

**6. Errors carry their own HTTP status**
`AppError` subclasses each own their status code, so the route's catch block is a single `isAppError` guard and a spread — no error-to-status mapping table to drift out of sync as new error types get added.
→ `src/lib/errors.ts`

**7. Logs are structured for the platform**
Every log line is JSON with a `severity` field, which is precisely the shape Cloud Logging auto-parses into queryable structured entries. Same effort as `console.log`, dramatically better observability.
→ `src/lib/logger.ts`

**8. Rate limiting at the edge**
The limiter runs in Next.js middleware scoped to `/api/:path*`, so abusive traffic is rejected before it can reach a route handler and spend money on a model call.
→ `middleware.ts`

**9. Accessibility built in, not retrofitted**
Skip link, `htmlFor`-bound labels on every input, `aria-live="polite"` + `aria-atomic="true"` on the results region so screen readers announce async output, `role="alert"` on errors, and `<section>`/`<article>` sectioning with `aria-labelledby`.
→ `src/app/page.tsx`, `src/components/ItineraryResults.tsx`

---

## Numbers (all verifiable in the repo)

| Metric | Value | Source |
|---|---|---|
| Concurrent model calls per request | 3 | `orchestrator.ts:32-36` |
| Items returned | 3 attractions, 2 stories, 3 events | `prompts.ts` |
| Unit tests | 7 (3 cache, 4 sanitization) | `src/__tests__/` |
| Security headers | 8, including a Google-scoped CSP | `next.config.ts:3-26` |
| Rate limit | 10 requests / 60s per IP | `middleware.ts:5` |
| Cache TTL | 7 days | `cache.ts:55` |
| Cache key | SHA-256, truncated to 20 hex chars | `cache.ts:38-39` |
| Diagnostic headers | 3 (`X-Cache`, `X-Request-ID`, `X-Response-Time`) | `route.ts:47-51` |
| Tracked source files | ~28 | `git ls-files` |

---

## Resume bullets — copy-paste ready

Pick two or three. The first is the strongest if you only use one.

> **OffBeat — AI Travel Itinerary Planner** · Next.js 16, React 19, TypeScript, Vertex AI, Firestore
> - Built a full-stack AI planner that dispatches **3 specialized Gemini 2.5 Flash prompts concurrently** via `Promise.all`, cutting response latency to the slowest single call instead of the sum of three sequential calls.
> - Designed a **deterministic Firestore cache** keyed on a SHA-256 of normalized input (sorted keys, case- and whitespace-insensitive), collapsing semantically identical queries to one entry and eliminating repeat model spend; cache failures degrade gracefully instead of failing the request.
> - Hardened the AI boundary with **prompt-injection sanitization**, **Zod schema validation on both the request and the model's response**, an edge rate limiter (10 req/min/IP), and **8 security headers including a scoped CSP**.
> - Shipped to **Firebase App Hosting** with Application Default Credentials (zero API keys in source), structured JSON logging for Cloud Logging, a `/api/health` service-status endpoint, and WCAG-oriented accessibility (skip link, `aria-live` regions, semantic sectioning).

**Short version** (one line, for a dense resume):

> Built an AI travel planner (Next.js 16, React 19, Vertex AI, Firestore) that runs 3 Gemini prompts in parallel behind a deterministic SHA-256 cache, with prompt-injection sanitization, dual-boundary Zod validation, and edge rate limiting.

---

## Interview prep

**"Is this multi-agent?"**
No, and it's worth saying so plainly. These are three prompts, not agents — no tool use, no memory across turns, no step deciding what happens next. It's a parallelized workflow with hardcoded control flow. The distinction that matters is workflow (LLM calls arranged by predefined code) versus agent (an LLM directing its own process); this is firmly the former.

**"Then why three prompts rather than one?"**
Three narrow prompts, each with a small strict output schema, produce more reliable structured JSON than one prompt juggling three schemas at once. And because they're independent, that specialization is free in latency — they run concurrently. What it does *not* currently buy is failure isolation: `Promise.all` is all-or-nothing, so a malformed events payload discards the successful attractions and stories too. `Promise.allSettled` would fix that and is the first change I'd make.

**"How does the caching work?"** *(answer in two sentences — the doc this was built from flags this as a question judges ask)*
I hash the user's normalized input with SHA-256 and use that as a Firestore document ID. On a request I check for that document, return it if it's under seven days old, and otherwise call the model and write the result back.

**"What happens when the model returns garbage?"**
Two layers. Each response is `JSON.parse`d inside a try/catch that raises `GenerationError` on malformed JSON. Then the merged object goes through a Zod schema — so structurally valid JSON with the wrong shape is caught too. Both surface as a 502, because the failure is upstream, not the client's fault.

**"What would you do differently?"**
Move the rate limiter's state out of process memory — it's per-instance today, so it doesn't hold under horizontal scaling. Add retry with exponential backoff on model calls. Stream results so attractions render while stories are still generating.

**"Is this using an agent framework like Google ADK?"**
No — and worth being precise about it. It's direct `@google/genai` SDK calls orchestrated with `Promise.all`. For three independent, single-turn, structured-output prompts, a framework would add a dependency and a runtime without buying anything: there's no tool use, no multi-turn state, and no inter-agent handoff. ADK's `ParallelAgent` would be the natural migration if the workflow ever needed shared session state or tool calling.

---

## Known limitations

Stated plainly, because being asked about a weakness you've already named reads as engineering maturity.

- **Rate limiter is per-instance.** `middleware.ts` keeps counters in a module-level `Map`, so each server instance enforces its own budget. Correct for single-instance deployment; needs a shared store to hold under autoscaling.
- **No retry or backoff on model calls.** A transient Vertex AI error becomes a 502 rather than being retried.
- **Fan-out is all-or-nothing.** `Promise.all` rejects as soon as any one of the three calls fails, so two successful sections are thrown away along with the failed one. `Promise.allSettled` would let the response degrade to whatever succeeded instead of failing outright.
- **No streaming.** The client waits for all three prompts. Streaming attractions first would make the perceived wait much shorter.
- **Dependency CVEs.** `npm audit` currently reports 13 advisories (7 high, 6 moderate), all transitive through `firebase-admin → @google-cloud/storage → retry-request → teeny-request`. Not exploitable through this app's code paths, but worth resolving before calling the project production-ready.
- **Test coverage is narrow by design.** 7 tests cover the two pure functions where a silent regression would be most costly. Route handlers, components, and the orchestrator are untested — an honest next step, not a claim of thoroughness.
