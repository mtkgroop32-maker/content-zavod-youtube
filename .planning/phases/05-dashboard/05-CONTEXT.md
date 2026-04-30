---
phase: 05-dashboard
created: 2026-04-30
---

# Phase 05 Context — Learning Dashboard

## Goal

Replace the `/` placeholder with a Skillbox-style dashboard: module progress cards,
overall completion bar, and a "Continue Learning" button that resumes from the last
unlocked incomplete lesson.

## Wave Structure

| Wave | Plans | Parallel? |
|------|-------|-----------|
| 1 | 05-01 | Solo (shared + bridge foundation) |
| 2 | 05-02 | Solo (UI component, depends on 05-01 types) |
| 3 | 05-03 | Solo (route wiring + E2E) |

## Key Design Decisions

- **No module manifest files**: Module title is derived from `moduleId` via string transform
  (`"module-gsd-foundations"` → `"GSD Foundations"`). Avoids adding a new manifest loader
  for Phase 05 with only one module.
- **GET /api/dashboard is pure compute**: Reads from the in-memory manifest cache + SQLite
  progress table — no DB writes, no caching.
- **`continueLessonId` is the first unlocked (not completed) lesson**: sorted by
  `moduleId + order` (i.e., `getAllManifests()` natural order). Simple and correct for
  a linear curriculum.
- **`IndexComponent` becomes a thin wrapper**: `router.ts` doesn't need updating; only
  `routes/index.tsx` body changes.
- **`useDashboard()` polls every 30s**: Lesson completions are rare events; no WS push
  needed for Phase 05 (completions aren't fired yet — that's Phase 06).

## Files Created/Modified in Phase 05

| Plan | File | Action |
|------|------|--------|
| 05-01 | `packages/shared/src/types/dashboard.ts` | Create |
| 05-01 | `packages/shared/src/schemas/index.ts` | Append ModuleStatSchema + DashboardDataSchema |
| 05-01 | `packages/shared/src/index.ts` | Export new types + schemas |
| 05-01 | `packages/bridge/src/routes/dashboard.ts` | Create |
| 05-01 | `packages/bridge/src/server.ts` | Register dashboardRoutes |
| 05-02 | `packages/ui/src/api/dashboard.ts` | Create |
| 05-02 | `packages/ui/src/stores/dashboardStore.ts` | Create |
| 05-02 | `packages/ui/src/components/DashboardPage.tsx` | Create |
| 05-03 | `packages/ui/src/routes/index.tsx` | Replace with DashboardPage wrapper |
