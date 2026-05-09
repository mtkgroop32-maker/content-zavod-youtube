# PROJECT: US Content Factory Pipeline 2026

## Vision
Automated full-cycle pipeline for producing Long-form (10–15 min) and Short-form video content targeting the US market. The system autonomously analyzes trends, writes localized scripts, generates 2D assets, and programmatically assembles the final MP4 — built for a 5–7 year content lifespan (Lindy Effect).

## Tech Stack
| Layer | Tool |
|---|---|
| Agent Framework | GSD-2 (atomic commits, slice-by-slice) |
| Video Engine | Remotion (React-based programmatic render) |
| Intelligence / OSINT | Firecrawl (YouTube transcript parsing, gap analysis) |
| Brain / Strategy | Vercel AI SDK + marketing skills (US localization, retention engineering) |
| Audio / TTS | ElevenLabs API / OpenAI TTS |
| Visual Assets | GPT-Image-2 / ComfyUI / LTX Studio (Character Consistency 2.0) |
| State Machine | SQLite (local) via Prisma |

## GSD-2 Directives (Agent Rules)
1. **Never guess the API** — read official docs via web search before writing integration code.
2. **Atomic Work** — every task fits in one context window.
3. **No Blind Commits** — all Node.js / React code must pass tests before marking a Task complete.
4. **US Cultural Code** — all script text must bypass generic AI tone; use high-retention hooks and native US phrasing.
5. **Memory Graph** — successful niche data and prompts saved to SQLite for cross-episode memory.

## Directory Structure (target)
```
/
├── src/
│   ├── pipeline/       # Node.js pipeline steps (extract, script, assets, render)
│   ├── remotion/       # React/Remotion compositions
│   └── db/             # Prisma schema + SQLite migrations
├── public/
│   └── assets/         # Generated .mp3, .png outputs
├── tests/
├── .env.example
└── package.json
```
