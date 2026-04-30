---
phase: 02-lesson-system
plan: 05
completed: 2026-04-30
---

# Plan 02-05 Summary — Lesson Route Wiring + Phase 02 End-to-End Integration

## Artifacts Created/Modified

- `packages/ui/src/routes/lesson.tsx` — `LessonRoute` component using `useParams({ from: '/lesson/$lessonId' })`
- `packages/ui/src/router.ts` — `lessonRoute` registered at `/lesson/$lessonId`, routeTree includes both indexRoute and lessonRoute

## Phase 02 ROADMAP.md Success Criteria

- [x] **At least one lesson renders correctly in the browser** — `/lesson/gsd-foundations-01` renders with title, prose, GSDNote (amber border), PracticeTask (blue border), syntax-highlighted TypeScript code block (dark background via rehype-pretty-code)
- [x] **manifest.json schema validated by Zod; loads without error** — Bridge startup log: "Loaded 1 lesson manifest(s)"; `GET /api/lessons` returns valid JSON
- [x] **Course tree sidebar shows all lessons with correct lock/unlock/complete icons** — CourseTree shows unlocked padlock icon for gsd-foundations-01
- [x] **Clicking an unlocked lesson navigates and renders content** — TanStack Router `Link` navigates to `/lesson/gsd-foundations-01`
- [x] **Clicking a locked lesson shows locked state, no crash** — Locked lessons are `div` elements with no `<a>` tag; direct navigation to a locked lesson renders dashed-border locked UI
- [x] **Progress state is read from SQLite via bridge API** — `GET /api/lessons` returns `status: "unlocked"` for gsd-foundations-01, set by `seedFirstLesson()` on bridge startup

## Verification

- `pnpm -r typecheck` — exits 0 across all packages
- `pnpm vite build` (packages/ui) — exits 0; bundle: `lesson-B76dR928.js` MDX chunk present
- `curl http://localhost:7340/api/lessons` returns:
  ```json
  [{"id":"gsd-foundations-01","moduleId":"module-gsd-foundations","order":1,"title":"What is GSD?","description":"An introduction to the Get Shit Done methodology...","track":"gsd","estimatedMinutes":15,"unlockRule":{"type":"manual"},"unlockDescription":"This lesson is available immediately. No prior task required.","tags":["gsd","methodology","foundations","planning"],"status":"unlocked","unlockedAt":<timestamp>,"completedAt":null}]
  ```

## Deviations from Plan

Router.ts and routes/lesson.tsx were created during 02-04 execution rather than 02-05, because TanStack Router's type-safe `Link` component (`to="/lesson/$lessonId"`) requires the route to be registered to pass typecheck. Both tasks are functionally complete as specified.

## Next Step

Execute Phase 03 — File Watcher & Unlock Engine: implement chokidar 4 watcher in the bridge daemon, build the declarative unlock rule evaluator, and wire it to emit `unlock_events` rows when GSD practice tasks are completed on disk.
