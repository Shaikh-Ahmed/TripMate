# 🗺️ TripMate: Multi-Agent AI Travel Itinerary Planner

TripMate is a cutting-edge travel planning application powered by Google's Vertex AI (`gemini-2.5-flash`) and a multi-agent orchestration architecture. It generates highly personalized, hyper-detailed travel itineraries by coordinating three specialized AI agents simultaneously.

Built for **PromptWars**, this project strictly adheres to robust security, prompt injection defenses, deterministic server-side caching (Firestore), and high-performance React patterns.

---

## ✨ Features

- **🧠 Multi-Agent AI Architecture:** Uses Google's `gemini-2.5-flash` model via the new `@google/genai` SDK.
  - **🏛️ Attraction Agent:** Curates exact geographic locations and points of interest.
  - **🎭 Storyteller Agent:** Weaves local lore, history, and cultural vibe.
  - **📅 Events Agent:** Matches seasonal events and temporary pop-ups to your travel dates.
- **⚡ Real-Time Caching & Determinism:** Avoids duplicate LLM calls and API billing overhead by storing hashed query footprints in **Firebase Firestore**.
- **🛡️ Enterprise Security:** Includes strict request sanitization (`sanitizeForPrompt`) to prevent Prompt Injection and XSS, with CSP (Content Security Policy) headers.
- **🔗 Deep Integrations:** Automatically generates dynamic deep links for **Google Maps** (search directions) and **Google Calendar** (event scheduling).
- **💅 Premium UI/UX:** Built with Next.js 16, React 19, and TailwindCSS v4 featuring glassmorphism, gradient text, and fluid micro-animations.

---

## 🛠️ Tech Stack

- **Framework:** [Next.js 16](https://nextjs.org/) (App Router)
- **UI/Styling:** React 19, TailwindCSS v4, Lucide React
- **AI Integration:** `@google/genai` SDK targeting Vertex AI (`gemini-2.5-flash`)
- **Backend/Database:** `firebase-admin` (Firestore for Caching)
- **Validation:** Zod for structured JSON validation
- **Testing:** Jest + jsdom (100% test coverage on critical caching and sanitization paths)

---

## 🚀 Getting Started

### 1. Prerequisites

- Node.js >= 20.x
- A Google Cloud Project with the **Vertex AI API** and **Firestore API** enabled.
- A GCP Service Account Key (`gcp-key.json`) with permissions for Vertex AI and Firestore.

### 2. Environment Setup

Create a `.env.local` file in the root directory:

```env
GOOGLE_CLOUD_PROJECT=your-project-id
GOOGLE_CLOUD_LOCATION=us-central1
GOOGLE_APPLICATION_CREDENTIALS=./gcp-key.json
```

Place your downloaded service account key in the root directory and rename it to `gcp-key.json`. *(Note: This file is heavily ignored by git to prevent credential leaks).*

### 3. Installation & Running

Install all dependencies:
```bash
npm install
```

Start the development server:
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

### 4. Testing

Run the deterministic test suite to verify prompt sanitization and caching stability:
```bash
npm run test
```

---

## 🏗️ Architecture & Multi-Agent Flow

1. **User Input:** Destination and Vibe parameters are sanitized to remove control characters, scripts, and injection attempts.
2. **Deterministic Hash:** A SHA-256 hash of the normalized input is generated.
3. **Cache Layer (Firestore):** The app checks Firestore for an existing itinerary matching the hash. If found, it instantly returns the cached result.
4. **Agent Orchestration (`Promise.all`):** If no cache exists, the Orchestrator simultaneously dispatches three parallel Prompts to Vertex AI (`gemini-2.5-flash`).
5. **Aggregation:** The JSON outputs from all three agents are parsed, validated, aggregated into a unified structure, and written back to Firestore.
6. **Delivery:** The combined itinerary is served to the frontend UI.

---

## ⚖️ Hackathon Compliance (PromptWars)

- ✅ **No Mock Data:** Live connection to Vertex AI and Firestore verified.
- ✅ **Secure:** Zero credentials in source code (Gitignored `.env.local` & `gcp-key.json`).
- ✅ **Testable:** Jest suite included to prove code determinism.
- ✅ **Diagnostics:** `/api/health` endpoint implemented for uptime monitoring.

*Designed & Built for PromptWars Hackathon Excellence.*
