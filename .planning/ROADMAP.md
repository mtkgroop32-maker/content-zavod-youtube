# Roadmap

**Project:** GSD Learning Platform
**Depth:** Standard (5-8 phases)
**Mode:** Interactive | Sequential

---

## Phase 01 — Foundation

**Goal:** Monorepo scaffold with a working Fastify bridge daemon and a Vite React app that can talk to it.

**Success Criteria:**
- [ ] `pnpm dev` starts both the bridge daemon (port 7340) and the Vite UI simultaneously
- [ ] Browser at `localhost:5173` can fetch `/api/health` from the bridge and display "OK"
- [ ] `packages/shared` TypeScript types compile without error and are importable from both `packages/bridge` and `packages/ui`
- [ ] SQLite database file is created at first startup with Drizzle-managed schema
- [ ] All TypeScript strict mode, ESLint, and Prettier checks pass

**Phases this unblocks:** All subsequent phases

---

## Phase 02 — Lesson System

**Goal:** A working lesson viewer that renders MDX content, with course tree navigation showing locked/unlocked/completed states driven by SQLite progress data.

**Success Criteria:**
- [ ] At least one lesson renders correctly in the browser (MDX → React, syntax-highlighted code blocks)
- [ ] `manifest.json` schema is defined and validated by Zod; lesson manifest loads without error
- [ ] Course tree sidebar shows all lessons with correct lock/unlock/complete icons
- [ ] Clicking an unlocked lesson navigates to and renders its content
- [ ] Clicking a locked lesson shows a "locked" state (no crash, no navigation)
- [ ] Progress state (which lessons are unlocked) is read from SQLite via bridge API

**Phases this unblocks:** Phase 03, Phase 05

---

## Phase 03 — File Watcher & Unlock Engine

**Goal:** The bridge daemon watches the learner's `.planning/` directory; when the unlock rule for a lesson is satisfied, the lesson unlocks automatically in the UI without any page refresh.

**Success Criteria:**
- [ ] chokidar watcher starts when the bridge daemon starts and monitors `~/.planning/` (or configured path)
- [ ] `UnlockRule` discriminated union covers: `file_exists`, `file_matches_pattern`, `composite`
- [ ] Unlock engine evaluates rules and writes result to SQLite when a file change event fires
- [ ] WebSocket event is pushed to the browser within 500ms of the filesystem change
- [ ] UI updates lesson lock state in real time without page reload
- [ ] Golden path end-to-end test: create a `.planning/PROJECT.md` file → lesson 1 unlocks in the browser

**Phases this unblocks:** Phase 04, Phase 06

---

## Phase 04 — GSD Context Dashboard Panel

**Goal:** An always-visible panel that reads `.planning/STATE.md` from the learner's local machine and displays active phase, context budget, and task list — updating live.

**Success Criteria:**
- [ ] `state-reader.ts` parses `.planning/STATE.md` and returns structured `GSDContextState`
- [ ] GSD Context Panel renders: phase name, phase number, context budget % bar, task list
- [ ] Panel polls every 5s as baseline; WebSocket events trigger immediate update
- [ ] Panel gracefully handles missing or malformed `STATE.md` (shows "No active GSD session")
- [ ] Panel is visible on both the dashboard and lesson viewer pages

**Phases this unblocks:** Phase 06

---

## Phase 05 — Learning Dashboard

**Goal:** A Skillbox-style dashboard home screen with module progress overview and a "Continue Learning" resume button.

**Success Criteria:**
- [ ] Dashboard shows each module as a card with completion percentage
- [ ] Overall course completion percentage is displayed
- [ ] "Continue Learning" button navigates to the last unlocked incomplete lesson
- [ ] If no lessons are unlocked yet, dashboard shows a "Get Started" prompt
- [ ] Dashboard data comes from SQLite via bridge API (no hardcoded state)

**Phases this unblocks:** Phase 06

---

## Phase 06 — Seed Content & Production Polish

**Goal:** First real lesson module exists (covering GSD Phase 1 + coding basics), daemon lifecycle is stable, and the app is ready to use as a daily tool.

**Success Criteria:**
- [ ] At least 3 complete lessons exist in the "GSD Foundations" module with working unlock rules
- [ ] Daemon health is polled by the UI; a visible indicator shows daemon connected/disconnected
- [ ] Daemon crash is detected within 10s; UI shows a reconnect message
- [ ] `pnpm build` produces a production-ready UI bundle
- [ ] README documents how to start the daemon and the UI for daily use
- [ ] Full golden-path walkthrough: start app → view dashboard → open lesson → create `.planning/PROJECT.md` → lesson auto-unlocks → navigate to next lesson

---

## Phase Order

```
01-foundation → 02-lesson-system → 03-file-watcher → 04-gsd-context → 05-dashboard → 06-content-polish
                                                    ↗
                                    02-lesson-system
```

Phases 04 and 05 depend on Phase 03, but can be planned in parallel.
Phase 06 depends on all prior phases.

---

## Next Step

Run `/gsd:plan-phase 1` to create the detailed execution plan for Phase 01.
