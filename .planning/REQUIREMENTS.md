# Requirements

**Project:** GSD Learning Platform
**Date:** 2026-04-29

---

## v1 Requirements

### Core Learning UX

**REQ-01** — Lesson Viewer
The platform renders MDX lesson files with full syntax-highlighted code blocks.
Learner can read lesson content, see code examples, and navigate within a lesson.

**REQ-02** — Course Tree Navigation
A sidebar shows all modules and lessons with locked / unlocked / completed states.
Locked lessons show a lock icon; completed lessons show a checkmark.

### GSD Integration

**REQ-03** — Automatic Unlock via File Watcher
The local bridge daemon watches the learner's `.planning/` directory using chokidar.
When the required artifact for a lesson appears (file created, pattern matched),
the lesson unlocks automatically without any manual action from the learner.

**REQ-04** — GSD Context Dashboard Panel
An always-visible side panel reads `.planning/STATE.md` (polled every 5s + WebSocket events)
and displays:
- Active phase name and number
- Context budget percentage (0–100%)
- Current task list with completion states

### Dashboard & Progress

**REQ-05** — Skillbox-Style Progress Overview
The main dashboard shows:
- Per-module completion percentage
- Overall course completion percentage
- Module cards with visual progress indicators

**REQ-06** — Resume Button
A prominent "Continue Learning" button on the dashboard that takes the learner
directly to their last unlocked, incomplete lesson.

---

## Infrastructure Requirements (implicit, all v1)

**REQ-07** — Local Bridge Daemon
A Fastify 5 server running on `localhost:7340` that:
- Serves all filesystem data to the browser UI
- Hosts the unlock engine
- Manages the SQLite progress database
- Emits WebSocket events on unlock state changes

**REQ-08** — Progress Persistence
All progress stored in a local SQLite database (better-sqlite3 + Drizzle ORM).
No cloud sync. No remote database. Single `.db` file in user home directory.

**REQ-09** — Lesson Manifest Schema
Each lesson has a `manifest.json` defining:
- Lesson metadata (id, title, module, order)
- Unlock rules (declarative JSON: `file_exists`, `file_matches_pattern`, `composite`)
- Unlock description (human-readable explanation shown in UI)

---

## v2 Requirements (deferred)

- Git commit detection as unlock proof (REQ-03 extension)
- Inline code execution with pass/fail feedback
- Transparent unlock rules UI (show learner exactly what's required)
- Lesson content search
- Activity streak tracker
- Progress charts over time (Recharts)

---

## Out of Scope

- User authentication / accounts
- Cloud sync or remote database
- Multi-user / cohort features
- Video hosting
- AI tutoring / hints
- Certificates / badges / gamification
- Mobile app
- Third-party course marketplace
- Billing

---

## Core Value Check

Every v1 requirement directly supports the one thing that must work:
> A learner completes a GSD practice task, the platform detects it, and unlocks the next lesson automatically.

REQ-03 (file watcher) + REQ-09 (unlock rules) are the skeleton. Everything else is the body around it.
