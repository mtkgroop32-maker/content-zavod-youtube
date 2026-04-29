# Technology Stack

**Analysis Date:** 2026-04-29

---

## Languages

| Language | Role |
|---|---|
| **TypeScript 5.x** | All code — UI, bridge server, and watcher. Strict mode (`"strict": true`). No plain JS. |

TypeScript is non-negotiable for a project with this many moving parts. The bridge server, file watcher, and React UI need to share types (e.g., `WatchEvent`, `LessonProgress`, `GitCommit`). Plain JavaScript makes that coordination error-prone and fragile.

---

## Runtime

| Runtime | Version | Role |
|---|---|---|
| **Node.js** | 22 LTS (current LTS as of 2026-04) | Bridge server daemon + file watcher |
| **Browser** | Chromium-based (modern) | React UI — served by Vite dev server or from `dist/` |

Node 22 is the active LTS. `better-sqlite3 ^12.x` ships prebuilt binaries for it. Do **not** use Node 24/25 — `better-sqlite3` has known build failures on non-LTS versions (see [GitHub issue #1411](https://github.com/WiseLibs/better-sqlite3/issues/1411)).

---

## Frameworks

### Core

| Library | Version | Role |
|---|---|---|
| **React** | ^19.0.0 | UI component tree |
| **Vite** | ^6.x | Dev server + production bundler for the React SPA |
| **TanStack Router** | ^1.x | Client-side routing (fully type-safe, no server required) |
| **Zustand** | ^5.x | Global client state (active lesson, unlock status, sidebar) |
| **TanStack Query** | ^5.x | Async data fetching from the local bridge server REST/WS API |
| **Fastify** | ^5.x | Local bridge server HTTP + WebSocket — handles FS reads and git queries |

**Why Vite over Next.js:** This is a single-user, local-first SPA behind no auth wall. There is no SEO requirement, no server-side rendering, and no Vercel deployment. Next.js would add RSC complexity, a Node server process, and file-based routing conventions that add zero value here. Vite builds a static `dist/` the bridge server can serve as a fallback, is the #1 most-loved build tool in the 2024 State of JavaScript survey, and starts in milliseconds.

**Why TanStack Router over React Router v7:** React Router v7's type safety (typed params, loaders) only kicks in when used in full "framework mode" — which requires a server and collocated loaders. In a plain Vite SPA, React Router v7 behaves like React Router v6 with no improvements. TanStack Router delivers 100% type-safe search params, path params, and loader data in a pure SPA with zero server dependency.

**Why Zustand over Jotai/Redux:** Zustand is a single-store, top-down model — ideal for this project because state is not highly independent (lesson unlock events ripple across the whole UI). Jotai's atom-per-thing model fits form editors and isolated widgets, not a lesson-unlock pipeline. Redux is engineering overkill for a single-user app.

**Why Fastify over Express/Hono:** The bridge daemon is a local HTTP + WebSocket server. Fastify delivers 2–3x the throughput of Express, ships with built-in JSON schema validation, structured logging (via pino), and a plugin system (`@fastify/websocket`, `@fastify/cors`, `@fastify/static`) that covers every requirement here. Hono is optimized for edge/serverless cold-starts — irrelevant for a persistent local daemon. Express is unmaintained in spirit; its middleware model has no type safety and no schema validation.

### Testing

| Library | Version | Role |
|---|---|---|
| **Vitest** | ^3.x | Unit + integration tests (UI and server) |
| **@testing-library/react** | ^16.x | Component rendering and interaction tests |
| **@testing-library/user-event** | ^14.x | Simulated user interactions |
| **Supertest** | ^7.x | HTTP integration tests against the Fastify server |

**Why Vitest over Jest:** Vitest re-uses the Vite config, natively supports ESM (chokidar 4+ is ESM-only), runs in watch mode in ~380ms vs Jest's ~3.4s, and ships a built-in visual test dashboard. Jest has no native ESM support and would require `babel-jest` transforms to handle the ESM dependencies in this stack.

### Build / Dev

| Tool | Version | Role |
|---|---|---|
| **TypeScript** | ^5.x | Type checking (shared across UI and server) |
| **tsx** | ^4.x | Execute TypeScript server files directly without a build step during dev (`tsx watch`) |
| **tsup** | ^8.x | Bundle the bridge daemon for production (ESM output, no unnecessary polyfills) |
| **ESLint** | ^9.x (flat config) | Linting |
| **Prettier** | ^3.x | Formatting |

---

## Key Dependencies

### Critical

| Library | Version | Role |
|---|---|---|
| **chokidar** | ^4.0.0 | Watch the `.planning/` directory for file changes |
| **simple-git** | ^3.x | Query git log from the learner's repository (commits, dates, branch) |
| **better-sqlite3** | ^12.x | Local SQLite DB for lesson progress — synchronous, zero-config, file-based |
| **Drizzle ORM** | ^0.40.x | Type-safe schema definition and migrations over `better-sqlite3` |
| **drizzle-kit** | ^0.29.x | Generate and apply SQLite schema migrations |
| **@mdx-js/rollup** | ^3.x | Compile `.mdx` lesson files through Vite's build pipeline |
| **next-mdx-remote** | *not used* | — |
| **ws** | ^8.x | WebSocket client in bridge server (Fastify handles server-side via `@fastify/websocket`) |
| **@fastify/websocket** | ^10.x | WebSocket plugin for Fastify |
| **@fastify/cors** | ^9.x | CORS plugin — allow the Vite dev server origin to call the local bridge |
| **@fastify/static** | ^7.x | Serve the built React `dist/` from the bridge daemon in production |
| **Recharts** | ^2.x | Progress visualization charts (lesson completion, streaks, activity heatmap) |
| **Tailwind CSS** | ^4.x | Utility-first styling |
| **shadcn/ui** | latest | Accessible, unstyled-base component library (Dialog, Progress, Badge, etc.) |

**Why chokidar 4 over raw `fs.watch`:** Node's `fs.watch` is unreliable across platforms — it misses events on Windows network drives, emits `rename` for every modification, and cannot recursively watch a tree without fragile workarounds. Chokidar 4 (Sept 2024) uses native OS events, has one dependency (down from 13 in v3), is ESM-only (matching this stack), and is used in ~30 million repositories including Vite itself.

**Why simple-git over child_process + git:** `simple-git` wraps git as a lightweight async/await TypeScript API. It supports `log()` with field selection (commit hash, author, date, message), respects `baseDir`, and is actively maintained (v3.36.0 as of April 2026). Using raw `child_process.exec('git log ...')` requires string parsing and is brittle against locale/encoding differences on Windows.

**Why better-sqlite3 + Drizzle over JSON files or localStorage:** Progress data (completed lessons, unlock timestamps, git-commit hashes seen) has relational structure. JSON files require full-read/full-write on every mutation and have no query capability. `localStorage` is browser-only and limited to ~5MB. `better-sqlite3` is synchronous (no Promise overhead), fastest SQLite library for Node, ships prebuilt binaries, and its file is a single `.db` file the user can inspect or back up. Drizzle adds type-safe schema, zero-overhead queries, and `drizzle-kit push` for migrations without a separate migration server.

**Why MDX over plain Markdown or JSON:** Lessons need interactive elements — embedded code playgrounds, progress-check components, callout boxes, and quiz widgets. Plain `.md` cannot render React components. A JSON-based lesson format (e.g., `{ "type": "codeBlock", "content": "..." }`) requires a custom renderer for every element type and becomes a bespoke CMS reinvention. MDX is the standard answer: write lessons in Markdown, drop in React components where interactivity is needed, and compile via `@mdx-js/rollup` through Vite. Lesson authors need no build tooling knowledge.

**Why Recharts over Chart.js or Victory:** Recharts is React-first (no imperative canvas API), integrates naturally with Tailwind color tokens via standard React props, ships TypeScript types in-package, and is the recommended charting layer for shadcn/ui's chart primitives. Chart.js wraps a canvas imperative API in a React component — unnecessarily complex for SVG-based progress bars and activity heatmaps.

### Infrastructure

| Library | Version | Role |
|---|---|---|
| **pino** | ^9.x | Structured JSON logging in the Fastify daemon (built into Fastify) |
| **zod** | ^3.x | Runtime validation of config files and API request bodies |
| **@types/better-sqlite3** | ^7.x | TypeScript types for `better-sqlite3` |
| **@types/ws** | ^8.x | TypeScript types for `ws` |

---

## Configuration

### Project Structure

```
gsd-learning-platform/
├── apps/
│   ├── ui/                  # Vite + React SPA
│   │   ├── src/
│   │   │   ├── routes/      # TanStack Router route tree
│   │   │   ├── components/  # shadcn/ui + custom
│   │   │   ├── stores/      # Zustand stores
│   │   │   ├── hooks/       # TanStack Query hooks (call bridge API)
│   │   │   └── content/     # .mdx lesson files
│   │   ├── vite.config.ts
│   │   └── tsconfig.json
│   └── bridge/              # Fastify daemon (Node.js)
│       ├── src/
│       │   ├── server.ts    # Fastify app entry
│       │   ├── watcher.ts   # chokidar + simple-git logic
│       │   ├── db/          # Drizzle schema + queries
│       │   └── routes/      # Fastify route handlers
│       ├── tsconfig.json
│       └── tsup.config.ts
├── packages/
│   └── shared/              # Shared TypeScript types (WatchEvent, LessonProgress, etc.)
├── package.json             # npm workspaces root
└── tsconfig.base.json
```

### Key Config Notes

- Use **npm workspaces** (or pnpm workspaces) — monorepo keeps shared types in `packages/shared/`.
- Bridge daemon listens on `http://localhost:7340` (arbitrary, avoid common ports like 3000/8080).
- Bridge CORS: allow `http://localhost:5173` (Vite dev) and `null` origin (loaded from `dist/` as `file://`).
- SQLite DB path: `~/.gsd-learning/progress.db` (user home dir, survives project reinstalls).
- Lesson unlock rules are defined in `apps/bridge/src/unlock-rules.ts` — pure TypeScript, not in the DB schema.

---

## Platform Requirements

| Requirement | Value |
|---|---|
| **OS** | Windows 11 (primary), macOS, Linux (all supported by chokidar 4 + Node 22) |
| **Node.js** | 22 LTS minimum |
| **Git** | Any version ≥ 2.x installed and on `PATH` (required for `simple-git`) |
| **Browser** | Chrome 120+ / Edge 120+ / Firefox 121+ (ES2022 target, no IE/legacy support) |
| **Startup** | User runs `npm run bridge` once per session; the Vite UI opens in browser at `localhost:5173` |

The bridge daemon must be running for the UI to receive file-watch events and read progress. In production, distribute a `start.bat` / shell script that launches the daemon and opens the browser. Optionally register as a Windows Startup task using `node-windows` or a Task Scheduler `.xml` export — but that is an operational concern, not a stack decision.

---

## What NOT to Use (and why)

### Next.js
Adds a Node server, React Server Components, file-based routing, and a Vercel deployment model. None of these apply to a local SPA. SSR is harmful here — the app reads from a local daemon, so server-rendering on a cloud host would fail entirely. Use Vite.

### Electron / Tauri
Electron bundles 180MB of Chromium and idles at 450MB RAM. Tauri is Rust-based and requires a cross-compilation toolchain — significant setup overhead for a personal tool. A plain browser SPA + local Fastify daemon achieves the same filesystem access with zero binary distribution, zero Rust, and a codebase that is 100% TypeScript. The "local bridge" pattern (daemon on localhost) is the correct architecture for a web app needing local filesystem access without becoming a desktop app.

### React Router v7 (in SPA mode)
React Router v7's type-safety features only activate in "framework mode" (server + collocated loaders). In a Vite SPA, it behaves like v6. TanStack Router delivers superior type-safety for pure SPAs without a server dependency.

### Redux / Redux Toolkit
Massive boilerplate for a single-user app with no need for time-travel debugging or strict action-log auditing. Zustand achieves the same result in a fraction of the code.

### Jest
Does not natively support ESM. Chokidar 4 is ESM-only. Making Jest work requires `babel-jest`, `experimental-vm-modules`, and a non-trivial transform config. Vitest supports ESM natively and shares the Vite config — zero additional config needed.

### socket.io
Adds a custom protocol layer on top of WebSocket with auto-reconnect, rooms, namespaces, and binary encoding. For a single browser tab talking to a single local daemon, raw WebSocket via `@fastify/websocket` is sufficient and has no extra bundle weight.

### Prisma
Prisma requires a separate migration engine binary and has poor support for `better-sqlite3` in non-Electron Node environments. Drizzle has zero runtime overhead, smaller install footprint, and native `better-sqlite3` integration with fully typed queries.

### PouchDB / CouchDB / RxDB
Designed for browser-based local storage with cloud sync. Overkill for this use case — there is no sync, no offline-first constraint, and no need for a document store. SQLite is simpler and more queryable.

### Tamagui / MUI / Ant Design
Full component library distributions ship too much CSS and theming logic. `shadcn/ui` copies only the components you use into your codebase (you own the code), integrates with Tailwind CSS v4 natively, and uses Radix UI primitives for accessibility. MUI requires a CSS-in-JS runtime; Ant Design is designed for enterprise dashboards with heavy bundle implications.

### Cloud databases (Supabase, PlanetScale, Firebase, Turso remote)
The hard constraint is local-first with no cloud DB. Any remote database introduces a network dependency, auth complexity, and data leaving the user's machine. `better-sqlite3` writing to `~/.gsd-learning/progress.db` is the complete answer.

### Python-based watcher (watchdog)
Would require a second runtime and IPC from Python to Node. The entire stack is TypeScript/Node — keeping the watcher in the same runtime means shared types, one `package.json`, and one process tree to manage.
