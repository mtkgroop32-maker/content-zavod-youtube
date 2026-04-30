# GSD Learning Platform

A local-first learning platform that teaches the **Get Shit Done** methodology by
watching your `.planning/` directory and unlocking lessons as you complete real
practice tasks.

No cloud. No accounts. Everything runs on your machine.

---

## Prerequisites

- Node.js ≥ 22
- pnpm ≥ 9 (`npm install -g pnpm`)

## Install

```bash
pnpm install
```

## Start

```bash
pnpm dev
```

Starts both the bridge daemon (port 7340) and the Vite UI (port 5173) concurrently.
Open [http://localhost:5173](http://localhost:5173).

To start them separately:

```bash
# Terminal 1 — bridge daemon
pnpm --filter @gsd/bridge dev

# Terminal 2 — UI
pnpm --filter @gsd/ui dev
```

## Build (production bundle)

```bash
pnpm build
```

## Daily Use

1. Start the platform: `pnpm dev`
2. Keep it open in a browser tab while you work on your GSD project.
3. The **ContextPanel** (right sidebar) reads your `.planning/STATE.md` live —
   update `**Context Budget:**` as your AI session progresses.
4. Lessons unlock automatically when you complete their practice tasks.
5. The **Continue Learning** button on the dashboard always points to your
   next unlocked lesson.

## Golden-Path Walkthrough

Follow these steps to verify everything works end-to-end:

1. **Start the app**: `pnpm dev` → open `http://localhost:5173`
2. **Dashboard**: You see the "GSD Foundations" module card + "Continue Learning" button.
3. **Lesson 1**: Click "Continue Learning" → opens "What is GSD?"
4. **Practice**: Create `.planning/PROJECT.md` in any project on your machine.
5. **Auto-unlock**: Lesson 2 ("Your First GSD Plan") unlocks in the sidebar within
   500ms — no page reload.
6. **Lesson 2**: Read it, then create `.planning/phases/01-foundation/01-01-PLAN.md`
   with a real GSD plan.
7. **Auto-unlock**: Lesson 3 ("The Wave Execution Model") unlocks.
8. **Context panel**: Edit `**Context Budget:** 25` in `~/.planning/STATE.md` —
   the right panel updates within 5 seconds.

## Project Structure

```
packages/
  bridge/   — Fastify 5 daemon (port 7340): lessons API, unlock engine, WebSocket
  shared/   — TypeScript types + Zod schemas shared between bridge and UI
  ui/       — Vite + React 19 SPA (port 5173): dashboard, lesson viewer, context panel
.planning/  — Your GSD project state (watched by bridge daemon)
```

## Architecture

Two processes, no cloud:

- **Bridge daemon** — local Fastify server that reads your filesystem, evaluates
  unlock rules against your `.planning/` directory, persists progress to SQLite,
  and pushes WebSocket events to the browser.
- **UI** — Vite React SPA that fetches data from the bridge and renders lesson
  content from compiled MDX files.
