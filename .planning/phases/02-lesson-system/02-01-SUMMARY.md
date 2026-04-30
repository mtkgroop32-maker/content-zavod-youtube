# Phase 02 Plan 01: MDX Pipeline Summary

**Completed:** 2026-04-30
**Tasks:** 2/2

## What Was Built

MDX Vite pipeline with rehype-pretty-code syntax highlighting. First lesson
(gsd-foundations-01) with manifest.json validated against LessonManifestSchema.
Global MDX component registry with PracticeTask and GSDNote.

## Installed Versions

- @mdx-js/rollup: 3.1.1
- @mdx-js/react: 3.1.1
- rehype-pretty-code: 0.14.3
- shiki: 1.29.2

## Verification

- manifest.json VALID: yes
- vite build: pass
- pnpm typecheck: pass

## Commits

- 333f593 chore(02-01): install MDX pipeline dependencies
- 9cddf33 feat(02-01): wire MDX rollup plugin into Vite config
- 99d6351 feat(02-01): add MDX component registry and first lesson

## Deviations

- @types/mdx was in package.json but not yet installed; ran pnpm install to resolve
  TS2307 error (Cannot find module 'mdx/types'). Fixed before commit.
