# ROADMAP: Content Factory Construction

## Status Legend
- [ ] Not started
- [~] In progress
- [x] Complete

---

## Milestone 1: Core Infrastructure & Tooling Setup
> Goal: Runnable Next.js/Node.js project with TypeScript, Remotion, and API key scaffolding.

- [ ] **Slice 1.1: Project Initialization**
  - [ ] Task 1.1.1 — Init Next.js/Node.js project with TypeScript + Remotion
  - [ ] Task 1.1.2 — Configure `.env.example` for ElevenLabs, OpenAI, Firecrawl keys
  - [ ] Task 1.1.3 — Set up ESLint + Prettier
  - [ ] Task 1.1.4 — Configure Prisma + SQLite schema (state machine DB)
  - **Must-Haves:**
    - `package.json` contains scripts for Remotion player and render
    - `npm run build` passes without errors

---

## Milestone 2: Niche Intelligence Module (NIM)
> Goal: Extract structured content intelligence from YouTube URLs.

- [ ] **Slice 2.1: YouTube Transcript Extractor**
  - [ ] Task 2.1.1 — Node.js service using Firecrawl to extract transcripts by URL
  - [ ] Task 2.1.2 — `extract` integration to pull hooks and structure from transcript text
  - **Must-Haves:**
    - Module returns JSON: `{ hook, core_concept, pacing_metrics }`

---

## Milestone 3: Creative Writing & US Localization Engine
> Goal: Prompt chain that transforms raw ideas into scene-split Markdown scripts for US audiences.

- [ ] **Slice 3.1: US Script Synthesizer**
  - [ ] Task 3.1.1 — Prompt chain with marketing-psychology + content-strategy skills
  - [ ] Task 3.1.2 — Script generator: raw idea → scene-split Markdown
  - **Must-Haves:**
    - Modular TDD test verifying presence of a 3-second hook in output

---

## Milestone 4: Visual Asset & TTS Pipeline
> Goal: Generate and persist audio + image assets for each scene.

- [ ] **Slice 4.1: Audio Generation (ElevenLabs)**
  - [ ] Task 4.1.1 — TTS service via Vercel AI SDK, saves `.mp3` + duration
- [ ] **Slice 4.2: Asset Generator (Characters & Backgrounds)**
  - [ ] Task 4.2.1 — GPT-Image-2 module with seed parameter for character consistency
  - **Must-Haves:**
    - Scripts save `.mp3` and `.png` to `public/assets/`

---

## Milestone 5: Remotion Assembly Engine
> Goal: Programmatically assemble final MP4 from script JSON + assets.

- [ ] **Slice 5.1: Scene Components**
  - [ ] Task 5.1.1 — Remotion React components: `SpeakerVoice`, `KineticText`, `BGSplitScreen`
- [ ] **Slice 5.2: Timeline Orchestrator**
  - [ ] Task 5.2.1 — Logic to map scene JSON + assets → Remotion `Sequence`/`Composition`
  - **Must-Haves:**
    - `npx remotion render` produces test `.mp4` ≥ 15 seconds
