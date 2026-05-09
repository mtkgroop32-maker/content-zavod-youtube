# ROADMAP: Content Factory Construction

## Status Legend
- [ ] Not started
- [~] In progress
- [x] Complete

---

## Milestone 1: Core Infrastructure & Tooling Setup
> Goal: Runnable Next.js/Node.js project with TypeScript, Remotion, and API key scaffolding.

- [x] **Slice 1.1: Project Initialization** ✓ 2026-05-09
  - [x] Task 1.1.1 — Init Next.js 16 + TypeScript scaffold (manual, space in dir name)
  - [x] Task 1.1.2 — Install Remotion 4.0.459 + placeholder composition
  - [x] Task 1.1.3 — Set up ESLint (typescript-eslint flat config) + Prettier
  - [x] Task 1.1.4 — Configure .env.example for ElevenLabs, OpenAI, Firecrawl
  - [x] Task 1.1.5 — Configure Prisma 7 + SQLite schema (Episode + Asset models)
  - [x] Task 1.1.6 — Run initial migration + generate Prisma client
  - **Must-Haves:** ALL PASSED
    - ✓ `package.json` has `remotion:studio` and `remotion:render` scripts
    - ✓ `npm run build` exits 0 (Next.js 16, Turbopack)
    - ✓ `.env.example` documents all 3 API key placeholders + DATABASE_URL
    - ✓ `prisma/schema.prisma` defines `Episode` and `Asset` models
    - ✓ `npm run lint` passes (0 errors)

---

## Milestone 2: Niche Intelligence Module (NIM)
> Goal: Extract structured content intelligence from YouTube URLs.

- [x] **Slice 2.1: YouTube Transcript Extractor** ✓ 2026-05-09
  - [x] Task 2.1.1 — `extractTranscript(url)` via Firecrawl scrapeUrl + markdown format
  - [x] Task 2.1.2 — `analyzeContent(transcript)` via Vercel AI SDK generateObject + Zod schema
  - [x] Task 2.1.3 — `getNicheIntelligence(url)` public API with YouTube URL validation
  - **Must-Haves:** ALL PASSED
    - ✓ Module returns `{ hook, core_concept, pacing_metrics }` (NimResult interface)
    - ✓ 9/9 unit tests green with mocked Firecrawl + AI SDK
    - ✓ TranscriptError thrown for empty/missing transcript
    - ✓ `npm run lint` passes

---

## Milestone 3: Creative Writing & US Localization Engine
> Goal: Prompt chain that transforms raw ideas into scene-split Markdown scripts for US audiences.

- [x] **Slice 3.1: US Script Synthesizer** ✓ 2026-05-09
  - [x] Task 3.1.1 — ScriptSchema Zod (Scene + ScriptOutput types)
  - [x] Task 3.1.2 — prompt-chain.ts: gpt-4o + US retention system prompt
  - [x] Task 3.1.3 — synthesizeScript(idea, options?) public API
  - **Must-Haves:** ALL PASSED
    - ✓ Returns `{ title, hook, scenes, total_duration_estimate, cta }`
    - ✓ TDD test verifies `hook.split(' ').length <= 25`
    - ✓ TDD test verifies `scenes.length >= 3`
    - ✓ TDD test verifies banned opener phrases absent from hook
    - ✓ 10/10 tests green | `npm run lint` passes

---

## Milestone 4: Visual Asset & TTS Pipeline
> Goal: Generate and persist audio + image assets for each scene.

- [x] **Slice 4.1: Audio Generation (ElevenLabs)** ✓ 2026-05-09
  - [x] Task 4.1.1 — `generateAudio(text, sceneId)` via `@elevenlabs/elevenlabs-js` eleven_turbo_v2_5
  - Note: Used ElevenLabs SDK directly (not Vercel AI SDK) — most reliable path
- [x] **Slice 4.2: Asset Generator (Characters & Backgrounds)** ✓ 2026-05-09
  - [x] Task 4.2.1 — `generateImage(prompt, sceneId)` via openai gpt-image-1 + b64_json decode
  - Note: gpt-image-1 has NO seed param; consistency via deterministic prompt storage
  - **Must-Haves:** ALL PASSED
    - ✓ `.mp3` files saved to `public/assets/audio/`
    - ✓ `.png` files saved to `public/assets/images/`
    - ✓ 32/32 tests green | `npm run lint` passes

---

## Milestone 5: Remotion Assembly Engine
> Goal: Programmatically assemble final MP4 from script JSON + assets.

- [ ] **Slice 5.1: Scene Components**
  - [ ] Task 5.1.1 — Remotion React components: `SpeakerVoice`, `KineticText`, `BGSplitScreen`
- [ ] **Slice 5.2: Timeline Orchestrator**
  - [ ] Task 5.2.1 — Logic to map scene JSON + assets → Remotion `Sequence`/`Composition`
  - **Must-Haves:**
    - `npx remotion render` produces test `.mp4` ≥ 15 seconds
