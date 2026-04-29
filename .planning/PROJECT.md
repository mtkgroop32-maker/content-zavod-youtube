# Project: GSD Learning Platform

## Vision

A personal, self-paced, modular web-based educational platform for learning coding
*and* the GSD methodology simultaneously. Progress is real — the platform detects
actual GSD activity on the learner's local machine (`.planning/` files, git commits)
before unlocking the next lesson. No fake checkboxes.

## The One Thing That Must Work

A learner completes a GSD practice task on their local machine, and the platform
automatically detects that activity and unlocks the next lesson — no manual reporting.

## Target Learner

Dual audience:
- **Beginners learning to code** — HTML, CSS, JavaScript, Python fundamentals
- **Developers adopting GSD** — phases, planning, execution, verification workflow

Both tracks converge: you learn to code *while* using GSD as your workflow tool.

## Core Features

### 1. Learning Dashboard
- Skillbox-style progress overview
- Module and lesson map with locked/unlocked/completed states
- Streak and activity visualization
- Personal (single-user, no auth)

### 2. Gated Progress System
- Each lesson has a GSD practice requirement
- Platform watches learner's local machine for:
  - `.planning/` directory changes
  - Git commits with GSD-style messages
  - Phase and plan file creation
- Lesson unlocks automatically on verified activity
- Local file watcher / agent bridges local FS to the web UI

### 3. Embedded GSD Context Dashboard
- Always-visible panel showing:
  - Active phase name and number
  - Context budget meter (0–100%)
  - Current task list with completion status
- Reads live from learner's local `.planning/STATE.md` and phase files

### 4. Curriculum Structure
- Modular: independent tracks (Coding Basics, GSD Workflow, combined path)
- Self-paced: no deadlines, no timers
- Lessons contain: concept explanation, embedded code example, GSD practice task

## What This Is NOT

- Not a multi-user SaaS platform
- Not a graded/certified course
- Not an in-browser IDE or sandbox
- No backend auth or user database

## Personal Constraints

- Single user — hardcoded learner context, no login
- Local-first — progress detection reads from local filesystem
- No external API dependencies for core gating logic

## Success State (v1)

A learner sits down, opens the platform in their browser, sees their current
GSD phase and context budget, works through a coding lesson, runs GSD commands
on their local machine, and the platform automatically advances them to the next
lesson without any manual action.

## Open Questions

- What is the bridge mechanism? (local server/daemon, VS Code extension, polling?)
- Which coding track ships first — coding basics or GSD workflow?
- What is the lesson content format? (Markdown, MDX, JSON?)
