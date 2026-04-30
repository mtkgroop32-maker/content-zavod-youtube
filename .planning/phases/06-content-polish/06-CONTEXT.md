---
phase: 06-content-polish
created: 2026-04-30
---

# Phase 06 Context — Seed Content & Production Polish

## Goal

Ship the platform as a usable daily tool: 3 complete lessons with working unlock
chains, a live daemon health indicator, and a README that lets anyone clone and
start in under 2 minutes.

## Wave Structure

| Wave | Plans | Can run in parallel? |
|------|-------|----------------------|
| 1 | 06-01, 06-02 | Yes — lesson content + health indicator are independent |
| 2 | 06-03 | Solo — needs both done for E2E verification |

## Key Design Decisions

- **Lesson 3 unlock rule**: `file_exists` on `phases/01-foundation/01-01-PLAN.md`
  (relative to `~/.planning/`) — the exact artifact the Lesson 2 PracticeTask asks
  the learner to create. Tight coupling between lesson content and unlock rule.
- **Health indicator polling**: 10s interval (not 5s) — health check is lightweight
  but the ROADMAP says "detected within 10s", so 10s is the right cadence.
- **`retry: false`**: TanStack Query defaults to 3 retries before marking a query
  as error. With retry:false, the dot goes red on the first failed request.
  Combined with 10s refetchInterval, recovery is also fast.
- **README approach**: Repo root `README.md` only — no per-package READMEs, no
  architecture decision records. The ROADMAP says "documents how to start the daemon
  and the UI for daily use", so scope is: install, start, golden path, structure.

## Files Modified in Phase 06

| Plan | File | Action |
|------|------|--------|
| 06-01 | `packages/ui/src/lessons/gsd-foundations-03/manifest.json` | Create |
| 06-01 | `packages/ui/src/lessons/gsd-foundations-03/lesson.mdx` | Create |
| 06-02 | `packages/ui/src/components/DaemonStatus.tsx` | Create |
| 06-02 | `packages/ui/src/routes/__root.tsx` | Add DaemonStatus to header |
| 06-03 | `README.md` | Create (repo root) |
