# 🗺️ OffBeat — AI Travel Itinerary Planner

OffBeat turns a destination and a mood into a cultural itinerary in about ten seconds. Instead of one slow prompt trying to do everything, it dispatches three specialized prompts to Google's `gemini-2.5-flash` **concurrently** on Vertex AI — one for places, one for stories, one for events — then validates and merges the results.

The name is the product thesis: the goal isn't the top-ten list every other planner returns, it's the off-the-beaten-path find. Every attraction is explicitly flagged mainstream or hidden gem, and every event carries an authenticity score.

Built for the **PromptWars** hackathon (Build with AI, Google for Developers), with an emphasis on the things that survive a code review: input sanitization, validation at both trust boundaries, deterministic caching, and rate limiting.

**Repo:** https://github.com/Shaikh-Ahmed/OffBeat

---

## ✨ Features

- **⚡ Parallel fan-out** — three specialized prompts are dispatched concurrently to `gemini-2.5-flash` and their results merged into one itinerary, so total latency is the slowest single call rather than the sum of three. This is a fixed workflow, not an agent system: no tool use, no inter-step state, nothing choosing its own next move.
  - **🏛️ Attractions** — 3 points of interest, each flagged as mainstream or off-the-beaten-path
  - **🎭 Stories** — 2 narrative pieces on local heritage and historical significance
  - **📅 Events** — 3 local experiences, each with a 1-10 authenticity score
- **🔁 Deterministic Firestore cache** — the cache key is a SHA-256 of key-sorted, lowercased, whitespace-collapsed input, so `{Kyoto, Traditional}` and `{kyoto, traditional}` resolve to the same entry. Repeat queries skip the model entirely and return in milliseconds.
- **🛡️ Prompt-injection sanitization** — user text is stripped of control characters, triple-backtick fence breakouts, and `<script>` tags, then length-capped before it reaches any prompt.
- **✅ Validation on both boundaries** — Zod checks the incoming request *and* the model's response, on the assumption that a language model is an untrusted input source.
- **🚦 Edge rate limiting** — sliding-window limiter at 10 requests/minute per IP, running in Next.js middleware.
- **🔗 Zero-auth deep links** — Google Maps search URLs per attraction and Google Calendar `TEMPLATE` URLs per event. No API key, no OAuth.
- **💅 Accessible dark UI** — skip link, labelled inputs, `aria-live` results region, `role="alert"` errors, and semantic sectioning.

---

## 🛠️ Tech Stack

| Layer | Choice |
|---|---|
| Framework | Next.js 16.2 (App Router, Turbopack) |
| UI | React 19.2, Tailwind CSS v4 |
| AI | `@google/genai` SDK → Vertex AI, `gemini-2.5-flash` |
| Cache / DB | Firebase Firestore via `firebase-admin` |
| Validation | Zod 4 |
| Testing | Jest 30 + ts-jest, jsdom environment |
| Hosting | Firebase App Hosting (`us-central1`) |

Authentication to Vertex AI uses Application Default Credentials — no API key is stored or transmitted.

---

## 🏗️ How a request flows

```
POST /api/discover  { destination, vibe }
  │
  ├─ middleware.ts ─── sliding-window rate limit (10/min/IP) ──► 429 if exceeded
  │
  ├─ 1. Zod validates the request body ─────────────────────────► 400 on failure
  │
  ├─ 2. SHA-256 the normalized input → look up Firestore
  │        └─ HIT (and < 7 days old) ──► return immediately, X-Cache: HIT
  │
  ├─ 3. MISS → sanitize input, build 3 prompts
  │        └─ Promise.all ─┬─ Attraction prompt  ─┐
  │                        ├─ Storyteller prompt ─┼─► gemini-2.5-flash
  │                        └─ Events prompt      ─┘
  │
  ├─ 4. Parse each JSON response, merge into one itinerary
  │
  ├─ 5. Zod validates the merged model output ──────────────────► 502 on failure
  │
  ├─ 6. Write to Firestore cache with timestamp
  │
  └─ 7. Respond with X-Cache: MISS, X-Request-ID, X-Response-Time
```

Errors carry their own status codes: `ValidationError` → 400, `GenerationError` → 502, `RateLimitError` → 429, anything unrecognized → 500.

---

## 📁 Project structure

```
src/
├── app/
│   ├── api/discover/route.ts    # main endpoint — the 7 steps above
│   ├── api/health/route.ts      # service status for uptime checks
│   ├── layout.tsx               # fonts, metadata
│   ├── page.tsx                 # hero + form + results composition
│   └── globals.css              # theme tokens, blob animation
├── components/
│   ├── DestinationForm.tsx      # controlled inputs, loading state
│   └── ItineraryResults.tsx     # attractions / stories / events sections
├── lib/
│   ├── agents/orchestrator.ts   # parallel Vertex AI dispatch + merge
│   ├── agents/prompts.ts        # 3 prompt builders + sanitizeForPrompt
│   ├── cache.ts                 # hashInput, getCache, setCache
│   ├── errors.ts                # AppError hierarchy + isAppError guard
│   └── logger.ts                # structured JSON logs
├── types/index.ts               # Zod schemas + inferred TS types
└── __tests__/                   # cache + sanitization unit tests
middleware.ts                    # rate limiter
next.config.ts                   # 8 security headers incl. CSP
```

---

## 🚀 Getting started

### Prerequisites

- Node.js >= 20
- A Google Cloud project with the **Vertex AI** and **Firestore** APIs enabled
- A service account key with access to both

### Setup

Create `.env.local`:

```env
GOOGLE_CLOUD_PROJECT=your-project-id
GOOGLE_CLOUD_LOCATION=us-central1
GOOGLE_APPLICATION_CREDENTIALS=./gcp-key.json
```

Place your service account key at `./gcp-key.json`. Both `.env*` and `gcp-key.json` are gitignored — no credential has ever been committed to this repository.

```bash
npm install
npm run dev          # http://localhost:3000
```

### Testing

```bash
npm test
```

7 unit tests covering the two pieces of logic where a silent regression would be most expensive:

- **Cache key determinism** (3 tests) — same input yields the same 20-char hash; casing and key order normalize to one entry; different inputs diverge.
- **Prompt sanitization** (4 tests) — control characters stripped, triple-backtick injection neutralized, `<script>` tags removed, input truncated at 200 characters.

### Other commands

```bash
npm run build        # production build
npm run start        # serve the production build
npm run lint         # eslint
```

---

## 🔌 API

**`POST /api/discover`**

```json
{ "destination": "Kyoto, Japan", "vibe": "traditional" }
```

Returns `{ data: { attractions[], stories[], events[] }, cached: boolean }` with `X-Cache`, `X-Request-ID`, and `X-Response-Time` headers.

**`GET /api/health`** — reports Vertex AI and Firestore status, the active model, and process uptime.

---

## 📸 Screenshots

<!-- Add a hero screenshot here: docs/screenshot-hero.png -->
_Coming soon._

---

## ⚠️ Known limitations

- The rate limiter holds state in process memory, so its budget is per-instance and won't hold across horizontally scaled deployments. A shared store (Firestore or Redis) would be the fix.
- Model calls have no retry or backoff — a transient Vertex AI failure surfaces as a 502.
- Responses are not streamed; the client waits for all three prompts to finish.

---

*Built for PromptWars — Build with AI, Google for Developers.*
