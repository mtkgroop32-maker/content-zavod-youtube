---
phase: 04-gsd-context
created: 2026-04-30
---

# Phase 04 Context — GSD Context Dashboard Panel

## Goal

Add an always-visible right-sidebar panel that reads `.planning/STATE.md` and displays the
learner's active GSD phase, context budget %, and task list — updating live via WebSocket push
and falling back to 5-second polling.

## Wave Structure

| Wave | Plans | Can run in parallel? |
|------|-------|----------------------|
| 1 | 04-01 | Solo (foundation) |
| 2 | 04-02, 04-03 | Yes — bridge watcher + UI store are independent |
| 3 | 04-04 | Solo (needs 04-02 + 04-03 done) |

## Key Design Decisions

- **No DB caching for context**: `GET /api/context` reads STATE.md fresh on every request.
  Simple, always accurate, no migration needed.
- **Polling + WS dual update**: `refetchInterval: 5_000` covers missed WS events (bridge restart,
  reconnect gap); WS push gives sub-500ms live updates.
- **Right sidebar, not modal**: ContextPanel is column 3 in the root flex layout — always
  visible alongside CourseTree and lesson content.
- **STATE.md format additions**: `**Context Budget:**` field and `## Current Tasks` section
  are added to STATE.md in 04-01 so the parser has something to parse.

## Parser Regex Reference

| Field | Pattern |
|-------|---------|
| Phase | `\*\*Current Phase:\*\*\s+(\d+)\s+[—–-]\s+(.+)` |
| Budget | `\*\*Context Budget:\*\*\s+(\d+)` |
| Tasks section | `## Current Tasks\r?\n([\s\S]*?)(?:\r?\n---|\r?\n##|$)` |
| Task item | `^(\s*)- \[([ x])\]\s+(.+)` |

## Files Created/Modified in Phase 04

| Plan | File | Action |
|------|------|--------|
| 04-01 | `~/.planning/STATE.md` | Add Context Budget + Current Tasks |
| 04-01 | `packages/bridge/src/state/reader.ts` | Create |
| 04-01 | `packages/bridge/src/routes/context.ts` | Create |
| 04-01 | `packages/bridge/src/server.ts` | Register contextRoutes |
| 04-02 | `packages/bridge/src/server.ts` | Add STATE.md detection in watcher callback |
| 04-03 | `packages/ui/src/api/context.ts` | Create |
| 04-03 | `packages/ui/src/stores/contextStore.ts` | Create |
| 04-03 | `packages/ui/src/ws/client.ts` | Add CONTEXT_UPDATED case |
| 04-04 | `packages/ui/src/components/ContextPanel.tsx` | Create |
| 04-04 | `packages/ui/src/routes/__root.tsx` | Add ContextPanel (3rd column) |
