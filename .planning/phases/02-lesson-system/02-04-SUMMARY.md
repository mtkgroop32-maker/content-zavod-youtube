---
phase: 02-lesson-system
plan: 04
completed: 2026-04-30
---

# Plan 02-04 Summary — CourseTree + LessonViewer + Root Layout

## Artifacts Created

- `packages/ui/src/components/CourseTree.tsx` — sidebar with locked/unlocked/completed states
- `packages/ui/src/components/LessonViewer.tsx` — MDX renderer with error boundary
- `packages/ui/src/routes/__root.tsx` — two-column layout (240px sidebar + main Outlet)
- `packages/ui/src/vite-env.d.ts` — added for `import.meta.glob` type support

## Verification

- `pnpm -r typecheck` — exits 0 across all packages (shared, bridge, ui)
- `pnpm vite build` (in packages/ui) — exits 0; bundle includes `lesson-B76dR928.js` MDX chunk (6.58 kB)

## Visual Description (Two-Column Layout)

- Top: sticky header bar ("GSD Learning Platform", white background, bottom border)
- Left: 240px sidebar with light gray background (`#f9fafb`), "LESSONS" uppercase label, lesson rows
  - Locked lessons: padlock icon (gray), gray muted text, `cursor: not-allowed`, `aria-disabled="true"`, no `<a>` tag
  - Unlocked lessons: open padlock icon (blue), dark text, TanStack Router `Link` to `/lesson/$lessonId`
  - Completed lessons: checkmark icon (green), green text, TanStack Router `Link`
- Right: main content area (`flex: 1`, 32px 40px padding), renders `<Outlet />`

## Locked Lesson DOM Verification

Locked lesson rows render as `<div role="listitem" aria-disabled="true">` with no `<a>` tag — confirmed by code inspection (the `isLocked` branch returns a `div`, not a `Link`).

## Deviations from Plan

1. **`import.meta.glob` missing types** — Vite client types weren't in tsconfig. Added `vite-env.d.ts` with `/// <reference types="vite/client" />` rather than modifying tsconfig, which is the standard Vite pattern.

2. **`override` modifier rules** — With `noImplicitOverride: true` in root tsconfig:
   - `getDerivedStateFromError` is NOT declared on `Component` base class in `@types/react` typings (it's on a static interface), so `override` is invalid there
   - `componentDidCatch` and `render()` ARE declared on the base class and require `override`
   - Added `override` to `componentDidCatch` and `render()`; removed it from `getDerivedStateFromError`

3. **Router wired early** — `router.ts` was updated to include `/lesson/$lessonId` and `routes/lesson.tsx` was created during 02-04 execution (rather than 02-05) because TanStack Router's type-safe `Link` component rejects unknown route paths at compile time. Advancing 02-05's router changes unblocked CourseTree's type errors.
