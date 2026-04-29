# Architecture Analysis

**Analysis Date:** 2026-04-29

---

## Pattern Overview

The GSD Learning Platform follows a **local-first, two-process SPA + daemon** architecture. There is no cloud, no auth layer, and no remote database. The system is composed of two independently runnable processes that communicate over localhost:

1. **Bridge Daemon** (`apps/bridge`) — a persistent Fastify 5 server on `localhost:7340`. It owns all filesystem access, SQLite reads/writes, git queries, and file-watching. It is the only process allowed to touch the local filesystem or spawn git commands.

2. **UI SPA** (`apps/ui`) — a Vite + React 19 single-page application. It has no direct filesystem access. All data arrives via REST calls or a WebSocket connection to the bridge daemon.

The primary data contract between these two processes is defined in `packages/shared` — a TypeScript-only package containing all shared types (`LessonManifest`, `WatchEvent`, `UnlockRule`, `ProgressRecord`, `GSDContextState`, etc.). Neither the UI nor the bridge imports from the other's source — only from `@gsd/shared`.

**Architectural style:** Event-driven on the server side (chokidar emits → bridge evaluates → pushes via WebSocket), query-driven on the client side (TanStack Query polls/subscribes → Zustand stores update → React re-renders).

---

## Layers

### Layer 1 — Content (on-disk, static)

**Responsibility:** Source of truth for curriculum structure and lesson content.

**Paths:**
```
apps/ui/src/content/
  lessons/
    gsd-01/
      lesson.mdx       # Lesson prose, code examples, React component drops
      manifest.json    # Lesson metadata + unlock rule (see Key Abstractions)
    gsd-02/
      ...
  modules/
    module-01.json     # Module metadata: ordered list of lesson IDs, title, description
```

**Dependencies:** None. These are flat files on disk. The Vite build pipeline compiles `.mdx` files at build time via `@mdx-js/rollup`. `manifest.json` files are imported as static JSON by the bridge at startup.

**Key rule:** Each lesson directory is self-contained. Adding a new lesson means adding one directory with `lesson.mdx` + `manifest.json`. No other file needs to change.

---

### Layer 2 — Bridge Daemon (`apps/bridge`)

**Responsibility:** Filesystem access, git queries, SQLite persistence, file-watching, and unlock evaluation. Exposes a REST + WebSocket API on `localhost:7340`.

**Paths:**
```
apps/bridge/src/
  server.ts            # Fastify app factory — registers plugins and routes
  watcher.ts           # chokidar instance watching ~/.planning/ + learner's git repo
  unlock-engine.ts     # Evaluates UnlockRule[] against current FS/git state
  git-reader.ts        # simple-git wrapper — log queries, commit parsing
  state-reader.ts      # Parses .planning/STATE.md → GSDContextState
  db/
    schema.ts          # Drizzle schema definition (lessons, progress, events tables)
    queries.ts         # All DB read/write functions (no raw SQL outside this file)
    migrations/        # drizzle-kit generated migration files
  routes/
    lessons.ts         # GET /lessons, GET /lessons/:id
    progress.ts        # GET /progress, POST /progress/:lessonId/complete
    context.ts         # GET /context (GSD dashboard state)
    events.ts          # WebSocket upgrade — pushes WatchEvent to connected clients
  manifests/           # Loaded at startup from apps/ui/src/content/lessons/*/manifest.json
    loader.ts          # Reads and validates all manifests, caches in memory
```

**Dependencies:** `better-sqlite3`, `drizzle-orm`, `chokidar`, `simple-git`, `fastify`, `@fastify/websocket`, `@fastify/cors`, `@fastify/static`, `zod` (manifest/config validation), `packages/shared`.

**Startup sequence:**
1. Load and validate all lesson manifests into memory.
2. Open (or create) SQLite DB at `~/.gsd-learning/progress.db` and run pending migrations.
3. Start chokidar watcher on `~/.planning/` and the learner's configured git repo path.
4. Start Fastify HTTP server on port `7340`.

---

### Layer 3 — Shared Types (`packages/shared`)

**Responsibility:** Single source of truth for all cross-process TypeScript types. No runtime code — types only, plus Zod schemas that mirror them for runtime validation.

**Paths:**
```
packages/shared/src/
  types/
    lesson.ts          # LessonManifest, LessonStatus, ModuleManifest
    progress.ts        # ProgressRecord, CompletionEvent
    unlock.ts          # UnlockRule (discriminated union), UnlockRuleType
    events.ts          # WatchEvent, GitCommitEvent, FileChangeEvent
    context.ts         # GSDContextState, Phase, TaskItem
  schemas/             # Zod schemas matching each type (for bridge-side validation)
  index.ts             # Re-exports everything
```

**Dependencies:** `zod` only.

---

### Layer 4 — UI SPA (`apps/ui`)

**Responsibility:** Render the learning interface. Fetch data from the bridge via REST (TanStack Query) and receive real-time events via WebSocket. Never reads files directly.

**Paths:**
```
apps/ui/src/
  routes/              # TanStack Router route tree (generated + manual)
    __root.tsx         # Root layout — sidebar, GSD context panel, header
    index.tsx          # Dashboard route (/)
    lessons/
      $lessonId.tsx    # Lesson viewer route (/lessons/:lessonId)
    modules/
      $moduleId.tsx    # Module overview route (/modules/:moduleId)
  components/
    layout/
      Sidebar.tsx      # Module/lesson tree with lock states
      GSDContextPanel.tsx  # Always-visible GSD dashboard panel
    lesson/
      LessonViewer.tsx     # Renders compiled MDX + lesson shell
      UnlockGate.tsx       # Overlay shown on locked lessons
      ProgressBar.tsx
    dashboard/
      ModuleCard.tsx
      ActivityHeatmap.tsx  # Recharts-based streak/activity visualization
    shared/              # shadcn/ui re-exports + custom wrappers
  stores/
    lessonStore.ts       # Zustand: current lesson, nav state
    progressStore.ts     # Zustand: lesson completion map (hydrated from bridge on mount)
    contextStore.ts      # Zustand: GSD context state (phase, budget, tasks)
    wsStore.ts           # Zustand: WebSocket connection status + incoming events
  hooks/
    useLessons.ts        # TanStack Query: GET /lessons
    useProgress.ts       # TanStack Query: GET /progress
    useGSDContext.ts     # TanStack Query: GET /context (polls every 5s as fallback)
    useWatchEvents.ts    # Custom hook: subscribes to WebSocket, dispatches to stores
  content/
    lessons/             # .mdx + manifest.json files (described in Layer 1)
    modules/             # module-*.json files
```

**Dependencies:** React 19, Vite, TanStack Router, Zustand, TanStack Query, `@mdx-js/rollup`, Recharts, Tailwind CSS 4, shadcn/ui, `packages/shared`.

---

## Data Flow

### Flow 1: File Change → Lesson Unlock

```
User edits .planning/STATE.md (or makes a git commit)
  │
  ▼
chokidar (watcher.ts) detects fs event
  │  path: ~/.planning/STATE.md, event: "change"
  ▼
unlock-engine.ts evaluates all locked lessons' UnlockRules
  │  Calls: git-reader.ts (if rule.type === "git_commit_exists")
  │  Calls: fs.existsSync / fs.readFileSync (if rule.type === "file_exists" | "file_matches_pattern")
  │  Calls: state-reader.ts (if rule.type === "context_state")
  ▼
For each newly-satisfied rule:
  │  db/queries.ts → INSERT into progress table (lessonId, unlockedAt, evidence)
  │  Build WatchEvent { type: "LESSON_UNLOCKED", lessonId, evidence, timestamp }
  ▼
Fastify WebSocket plugin (routes/events.ts)
  │  Broadcasts WatchEvent to all connected clients (typically 1)
  ▼
useWatchEvents.ts (browser) receives WebSocket message
  │  Parses WatchEvent via shared Zod schema
  ▼
progressStore.ts (Zustand) updates lessonId status to "unlocked"
  │
  ▼
React re-renders:
  - Sidebar: lock icon → unlocked icon
  - UnlockGate overlay removed from lesson route
  - Dashboard module card progress % increments
```

**Latency budget:** chokidar debounce 300ms → unlock eval ~50ms → WS push ~1ms → React re-render ~16ms. Total: < 500ms from file save to visual unlock.

---

### Flow 2: STATE.md → GSD Context Dashboard

```
User (or Claude agent) writes .planning/STATE.md
  │
  ▼
chokidar "change" event for ~/.planning/STATE.md
  │
  ▼
state-reader.ts parses STATE.md
  │  Extracts: active phase name, phase number, context budget (0–100),
  │            task list items ([ ] incomplete, [x] complete)
  │  Returns: GSDContextState
  ▼
db/queries.ts → UPSERT context_snapshot table (latest state only)
  │
  ▼
WatchEvent { type: "CONTEXT_UPDATED", payload: GSDContextState } pushed via WebSocket
  │
  ▼
useWatchEvents.ts (browser) receives event
  │
  ▼
contextStore.ts (Zustand) sets new GSDContextState
  │
  ▼
GSDContextPanel.tsx re-renders:
  - Phase name + number badge
  - Context budget progress bar (0–100%)
  - Task list with checkboxes (read-only in UI — source of truth is the file)
```

**Polling fallback:** `useGSDContext` (TanStack Query) also polls `GET /context` every 5 seconds in case the WebSocket drops. This ensures eventual consistency even if a WS event is missed.

---

### Flow 3: Initial Page Load

```
Browser opens localhost:5173
  │
  ▼
React app mounts, TanStack Router resolves route
  │
  ▼
Parallel fetch (TanStack Query):
  GET /lessons   → all LessonManifest[] (curriculum structure)
  GET /progress  → ProgressRecord[] (completion/unlock state per lesson)
  GET /context   → GSDContextState (current phase, budget, tasks)
  │
  ▼
progressStore.ts hydrated from /progress response
contextStore.ts hydrated from /context response
  │
  ▼
Sidebar renders module tree with correct lock/unlock/complete states
GSDContextPanel renders current phase and context budget
Dashboard renders module cards with progress percentages
  │
  ▼
useWatchEvents.ts opens WebSocket to ws://localhost:7340/events
  WebSocket connection maintained for real-time updates
```

---

## Key Abstractions

### UnlockRule (discriminated union)

Defined in `packages/shared/src/types/unlock.ts`. Every lesson manifest includes exactly one `UnlockRule`. The bridge's `unlock-engine.ts` evaluates rules — the UI only displays them.

```typescript
type UnlockRule =
  | { type: "manual" }                          // No auto-detection; user marks done
  | {
      type: "file_exists";
      path: string;                             // Supports {active_project} interpolation
    }
  | {
      type: "file_matches_pattern";
      path: string;
      contains?: string;                        // Substring match
      matches?: string;                         // Regex string
    }
  | {
      type: "git_commit_exists";
      messagePattern: string;                   // Regex against commit message
      sinceLesson?: string;                     // Only commits after lesson X was started
    }
  | {
      type: "context_state";
      field: "phase" | "budget" | "task_complete";
      value: string | number;
    }
  | {
      type: "composite";
      operator: "AND" | "OR";
      rules: UnlockRule[];                      // Recursive for multi-condition gates
    };
```

**Design rationale:** Discriminated unions let `unlock-engine.ts` handle each rule type with exhaustive type-checked `switch` statements. New rule types are added by extending the union — the TypeScript compiler flags every `switch` that needs updating.

---

### LessonManifest

Defined in `packages/shared/src/types/lesson.ts`. The `manifest.json` file in each lesson directory.

```typescript
interface LessonManifest {
  id: string;                   // e.g., "gsd-03" — globally unique, stable across renames
  moduleId: string;             // e.g., "module-01"
  order: number;                // Position within module (1-based)
  title: string;
  description: string;
  track: "gsd" | "coding" | "combined";
  estimatedMinutes: number;
  unlockRule: UnlockRule;
  unlockDescription: string;    // Human-readable: "Commit a file matching .planning/sprints/sprint-01.md"
  tags: string[];
}
```

---

### GSDContextState

Defined in `packages/shared/src/types/context.ts`. The parsed output of `.planning/STATE.md`.

```typescript
interface GSDContextState {
  activePhase: string;          // Phase name, e.g., "Build"
  phaseNumber: number;          // e.g., 2
  contextBudget: number;        // 0–100 integer (percentage)
  tasks: TaskItem[];
  lastUpdated: string;          // ISO timestamp of last STATE.md modification
  rawPath: string;              // Absolute path to the STATE.md file read
}

interface TaskItem {
  id: string;                   // Stable hash of task text (for React key)
  text: string;
  completed: boolean;
  indent: number;               // Nesting level (0 = top-level)
}
```

**STATE.md parsing contract:** `state-reader.ts` expects a specific section format in `.planning/STATE.md`. The curriculum should teach this format in the first GSD lesson so learners' files conform to it. The format is defined once in `state-reader.ts` and documented in the Lesson 1 content.

---

### SQLite Schema (Drizzle)

Three tables, defined in `apps/bridge/src/db/schema.ts`:

```typescript
// lesson_progress — one row per lesson, updated in place
const lessonProgress = sqliteTable("lesson_progress", {
  lessonId:      text("lesson_id").primaryKey(),
  status:        text("status").notNull(),  // "locked" | "unlocked" | "completed"
  unlockedAt:    integer("unlocked_at"),    // Unix ms
  completedAt:   integer("completed_at"),   // Unix ms
  evidence:      text("evidence"),          // JSON blob: what triggered the unlock
});

// unlock_events — append-only audit log
const unlockEvents = sqliteTable("unlock_events", {
  id:            integer("id").primaryKey({ autoIncrement: true }),
  lessonId:      text("lesson_id").notNull(),
  ruleType:      text("rule_type").notNull(),
  evidence:      text("evidence").notNull(),  // JSON
  detectedAt:    integer("detected_at").notNull(),
});

// context_snapshot — single-row upsert, current GSD state
const contextSnapshot = sqliteTable("context_snapshot", {
  id:            integer("id").primaryKey(),  // Always 1
  state:         text("state").notNull(),     // JSON of GSDContextState
  updatedAt:     integer("updated_at").notNull(),
});
```

---

### WatchEvent (WebSocket message)

The envelope type for all real-time messages pushed from bridge to browser.

```typescript
type WatchEvent =
  | { type: "LESSON_UNLOCKED";  lessonId: string; evidence: string; timestamp: number }
  | { type: "LESSON_COMPLETED"; lessonId: string; timestamp: number }
  | { type: "CONTEXT_UPDATED";  payload: GSDContextState; timestamp: number }
  | { type: "FILE_CHANGED";     path: string; event: "add" | "change" | "unlink"; timestamp: number }
  | { type: "GIT_COMMIT";       hash: string; message: string; timestamp: number }
  | { type: "PING" };           // Keepalive from server every 30s
```

All messages are JSON. The browser side validates incoming messages with the shared Zod schema before dispatching to stores.

---

## Entry Points

### Bridge Daemon

**Dev:** `tsx watch apps/bridge/src/server.ts`
**Prod:** `node apps/bridge/dist/server.js` (built by `tsup`)

`server.ts` is the sole entry point. It:
1. Reads `~/.gsd-learning/config.json` (or creates with defaults) — contains `planningDir`, `projectDir`, `dbPath`.
2. Calls `db/queries.ts` to open the SQLite connection and run migrations.
3. Calls `manifests/loader.ts` to load and cache all lesson manifests.
4. Creates the chokidar watcher via `watcher.ts`.
5. Creates and starts the Fastify app.

**Port:** `7340`. Configurable via `GSD_BRIDGE_PORT` env var only. Not user-configurable in the UI.

### UI SPA

**Dev:** `vite` (from `apps/ui/`)
**Prod:** `dist/index.html` served by `@fastify/static` from the bridge daemon

`apps/ui/src/main.tsx` is the sole entry. It mounts `<RouterProvider>` with TanStack Router's generated route tree. The root route (`__root.tsx`) renders the two-column shell: sidebar + main content area + floating GSD context panel.

### CLI / Startup Script

In the repo root, `package.json` scripts:
- `"dev"`: runs `concurrently "npm run dev:bridge" "npm run dev:ui"` — starts both processes.
- `"bridge"`: starts only the daemon (for production use).
- `"build"`: builds the UI to `apps/ui/dist/` then copies to `apps/bridge/public/` for static serving.

A `start.bat` (Windows) / `start.sh` script in the repo root launches the bridge daemon and opens `http://localhost:7340` in the default browser for production distribution.

---

## Error Handling Strategy

### Bridge Daemon

| Failure | Strategy |
|---|---|
| SQLite open fails (permissions, corrupt file) | Log fatal + process.exit(1). Cannot operate without DB. |
| Manifest JSON invalid (Zod parse fails) | Log error per-file, skip that lesson, continue. Bad lesson ≠ crashed platform. |
| chokidar watcher fails to start | Log error + emit `WatchEvent { type: "FILE_CHANGED" }` health event with `status: "watcher_down"` to connected clients so the UI can show a warning banner. |
| simple-git command fails (git not installed, not a repo) | Return empty commit list. Log a warning. Do not crash — non-git projects should still load. |
| Fastify route handler throws | Fastify's built-in error handler returns `{ error: string, statusCode: number }`. UI treats 5xx as a toast error, not a crash. |
| WebSocket client disconnects | Fastify WebSocket handles cleanup. No state stored per-connection (stateless push). |

### UI SPA

| Failure | Strategy |
|---|---|
| Bridge daemon not running (fetch fails) | TanStack Query retries 3× with exponential backoff. After failure, renders a full-page "Bridge not running" screen with instructions to run `npm run bridge`. |
| WebSocket connection lost | `useWatchEvents` hook attempts reconnect every 5s with jitter. Displays a subtle "Reconnecting..." badge in the header. TanStack Query polling (5s interval) acts as the fallback data source. |
| MDX lesson fails to render (runtime component error) | React error boundary wraps each `<LessonViewer>`. Shows "This lesson failed to load" with a reload button. Does not crash the entire SPA. |
| Zustand store hydration fails (unexpected API shape) | Zod parse the API responses in each TanStack Query `select` function. On parse failure, log the error and return a safe empty/default state. |

---

## Cross-Cutting Concerns

### Shared Types Discipline

All API request/response shapes, event payloads, and DB record shapes are defined **only** in `packages/shared`. The bridge imports from `@gsd/shared`, the UI imports from `@gsd/shared`, and neither imports from the other. This is enforced by ESLint's `import/no-restricted-paths` rule.

### Path Portability

All file paths that originate from the bridge and are sent to the UI are expressed as **forward-slash, relative-to-home** strings (e.g., `.planning/STATE.md`). The bridge normalizes paths to forward slashes before serializing to JSON. This prevents Windows backslash paths from appearing in the UI and breaking pattern matching.

### Config File (`~/.gsd-learning/config.json`)

The bridge reads one config file at startup. Fields:
```json
{
  "planningDir": "C:/Users/Zaurbek/.planning",
  "projectDir":  "C:/Users/Zaurbek/projects/my-project",
  "dbPath":      "C:/Users/Zaurbek/.gsd-learning/progress.db"
}
```

`planningDir` defaults to `~/.planning`. `projectDir` defaults to the directory where the bridge process was launched. A `POST /config` endpoint lets the UI update these paths (rare — first-run setup only).

### Logging

The bridge uses Fastify's built-in `pino` logger. In dev, `pino-pretty` formats logs to the terminal. In production, JSON to stdout (redirectable to a file by the startup script). Log levels: `fatal` for process-ending errors, `error` for per-request/handler errors, `warn` for degraded states (watcher down, git missing), `info` for startup events, `debug` for individual file-change events (disabled by default).

### CORS

`@fastify/cors` is configured to allow:
- `http://localhost:5173` (Vite dev server origin)
- `null` (for `file://` origin when loading from `dist/index.html` directly in a browser)

No wildcard `*`. Only these two origins.

### MDX Component Registry

The MDX lesson files use custom React components (`<CodeBlock>`, `<GSDNote>`, `<PracticeTask>`, `<ContextHint>`). These are registered globally in `apps/ui/src/components/mdx-components.tsx` and passed to the MDX renderer as a `components` map. New lesson authors add components here; the MDX files reference them by name without importing.

---

## Recommended Build Order

Build in strict dependency order. Do not start a layer before its dependency is stable.

| Step | What to Build | Why This Order |
|------|--------------|----------------|
| 1 | `packages/shared` — core types and Zod schemas | Every other module depends on these types. Define `UnlockRule`, `LessonManifest`, `GSDContextState`, `WatchEvent`, `ProgressRecord` here first. |
| 2 | `apps/bridge` DB layer — Drizzle schema + `db/queries.ts` | The DB schema is the bridge's internal contract. Migrations can be generated now. Required by all bridge routes. |
| 3 | `apps/bridge` manifest loader — `manifests/loader.ts` | Needed before any lesson routes can respond. Write 2–3 fixture manifests for testing. |
| 4 | `apps/bridge` REST routes — `/lessons`, `/progress` | Enables the UI to render static curriculum and progress data. No real-time needed yet. |
| 5 | `apps/ui` scaffold — Vite + TanStack Router shell + root layout | Unblocks all UI work. At this point the app loads, routes work, and the sidebar/layout skeleton exists. |
| 6 | `apps/ui` lesson viewer — `LessonViewer.tsx` + MDX pipeline | Core product experience. Write 2–3 real `.mdx` lesson files simultaneously to validate the pipeline. |
| 7 | `apps/ui` progress hooks + stores — `useProgress`, `progressStore` | Adds read/write of completion state. Unlocks the dashboard module. |
| 8 | `apps/ui` dashboard + navigation — `ModuleCard`, `Sidebar` with lock states | First time the full locked/unlocked UI is visible end-to-end with real data. |
| 9 | `apps/bridge` `state-reader.ts` + `GET /context` | Standalone — reads STATE.md and returns GSDContextState. No dependency on unlock engine. |
| 10 | `apps/ui` GSD Context Panel — `GSDContextPanel.tsx` + `useGSDContext` hook | Completes the GSD dashboard feature with REST-only polling first. |
| 11 | `apps/bridge` `watcher.ts` — chokidar + git-reader, emits internal events | File watching isolated to one module. Test it independently with unit tests before wiring to unlock engine. |
| 12 | `apps/bridge` `unlock-engine.ts` — rule evaluator | Consumes watcher events. Write one rule type at a time: `file_exists` first, then `git_commit_exists`, then `file_matches_pattern`, then `composite`. |
| 13 | `apps/bridge` WebSocket route — `routes/events.ts` | Wires unlock-engine output and context updates to connected browser clients. |
| 14 | `apps/ui` WebSocket hook — `useWatchEvents.ts` | Wires browser to real-time bridge events. Replace polling fallback with event-driven updates. |
| 15 | End-to-end integration — full unlock loop | Write a lesson manifest with a real `file_exists` rule. Manually create the file. Verify the UI unlocks without page refresh. This is the "The One Thing That Must Work" validation. |
| 16 | `apps/ui` `ActivityHeatmap.tsx` + streak visualization | Recharts component using the `unlock_events` audit log. Non-blocking — can be deferred to v1.1. |
| 17 | Production build + startup script | `tsup` build of bridge + Vite build of UI + `start.bat` / `start.sh`. |

**Critical path:** Steps 1 → 4 → 5 → 6 → 11 → 12 → 13 → 14 → 15 form the end-to-end unlock loop. All other steps are either enabling infrastructure (2, 3) or UI polish (7, 8, 9, 10, 16) that can proceed in parallel once the critical path is established.

---

## Lesson Content Organization on Disk

```
apps/ui/src/content/
  modules/
    module-01.json      # { id, title, description, track, lessonIds: [...] }
    module-02.json
  lessons/
    gsd-01/
      lesson.mdx        # Prose + embedded components
      manifest.json     # LessonManifest (id, moduleId, order, unlockRule, etc.)
    gsd-02/
      lesson.mdx
      manifest.json
    coding-01/
      lesson.mdx
      manifest.json
```

**Naming convention:** `{track}-{zero-padded-number}` for lesson directories. Track prefixes: `gsd-`, `coding-`, `combined-`. This keeps filesystem order aligned with curriculum order and makes track-level filtering trivial.

**MDX authoring contract:**
- Each `lesson.mdx` receives `lessonId` and `lessonStatus` as props injected by `LessonViewer.tsx`.
- MDX files do not import anything directly — all components come from the global MDX registry.
- Code examples use fenced code blocks with language tags (`\`\`\`typescript`), rendered by the `<CodeBlock>` component in the registry.
- Every GSD lesson ends with a `<PracticeTask>` component block that renders the unlock requirement in a highlighted callout.

**Vite build note:** `@mdx-js/rollup` compiles all `.mdx` files in `src/content/` at build time. In dev, Vite's HMR recompiles a changed `.mdx` file on save — instant lesson content updates without a full page reload.
