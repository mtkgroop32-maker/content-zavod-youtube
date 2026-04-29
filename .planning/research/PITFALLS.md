# Common Pitfalls

**Analysis Date:** 2026-04-29

## Critical Pitfalls

**1. Daemon Lifecycle Instability (Local-First / Daemon Architecture)**
   - **Warning Signs:** The Fastify bridge daemon crashes silently on startup errors or port conflicts; the frontend has no reliable way to detect whether the daemon is alive; the UI renders stale state because no heartbeat or reconnection logic exists; users see "connected" even when the daemon has exited; dev/test teardown leaves zombie processes on the port.
   - **Prevention Strategy:** Implement a `/health` endpoint on the Fastify daemon that the frontend polls on a short interval (e.g. 3 s) with exponential back-off. Gate all lesson-unlock logic on a confirmed "daemon alive" signal. Use a PID file or a named mutex so only one daemon instance runs at a time. Add a process-exit handler that cleans up the port and PID file. Surface daemon status prominently in the UI (a persistent status indicator, not just a toast) so the user always knows the system state. Write a startup-check script that is invoked before the Vite dev server boots.
   - **Which Phase Should Address:** Phase 1 (foundation / infrastructure setup)

---

**2. File-Watcher Event Storms Corrupting UI State (File-Watching Systems)**
   - **Warning Signs:** Rapid file saves (e.g. an editor auto-saves every 300 ms) trigger dozens of chokidar events per second; the SQLite database receives concurrent writes and throws SQLITE_BUSY; React state updates fire on every raw FS event rather than on debounced, deduplicated changes; the UI flickers or shows intermediate unlock states; CPU spikes to 100% during active coding sessions.
   - **Prevention Strategy:** Debounce chokidar events at the daemon layer (300–500 ms window) before emitting any state change to the frontend. Batch DB writes: accumulate events in memory and flush to SQLite in a single transaction per debounce window. Use Drizzle transactions with a retry wrapper for SQLITE_BUSY. On the React side, keep a single "watcher state" atom/context so multiple components do not independently subscribe to raw SSE/WebSocket events. Add integration tests that simulate burst writes and assert the DB ends up in a consistent state.
   - **Which Phase Should Address:** Phase 1–2 (daemon build and lesson-unlock logic)

---

**3. Scope Creep via "Just One More Feature" (Educational / LMS Platform)**
   - **Warning Signs:** The backlog grows faster than it shrinks; new lesson types, gamification elements, or analytics dashboards are added before a single learner has completed the first lesson; the definition of "done" for Phase 1 keeps expanding; MDX files are written for lessons that do not yet have unlock conditions coded; the UI is designed for a multi-user admin panel when the product is explicitly single-user.
   - **Prevention Strategy:** Lock each phase with a written, binary acceptance criterion before coding begins (e.g. "Phase 1 is done when a user can complete Lesson 1 end-to-end with filesystem verification"). Keep a "parking lot" list for deferred ideas and review it only at phase boundaries. Apply a strict single-user, local-first constraint as a filter: reject any feature that only makes sense for multi-user or cloud deployments. Timebox phases (e.g. 2-week sprints) and do a retrospective before opening the next phase's scope.
   - **Which Phase Should Address:** Phase 0 (planning) and at every phase boundary thereafter

---

**4. Content-Before-Foundation Trap (Educational / LMS Platform)**
   - **Warning Signs:** MDX lesson files are being written before the MDX rendering pipeline, lesson-unlock logic, and filesystem-detection heuristics are proven to work end-to-end; placeholder lessons are committed as "good enough for now" but accumulate technical debt (broken frontmatter schemas, missing metadata fields); the first real user session reveals that the content model does not match what the unlock engine actually checks; changing a lesson's structure requires touching both content files and DB schema simultaneously.
   - **Prevention Strategy:** Build and validate one complete "golden path" lesson (from filesystem event through DB write through unlock signal through rendered MDX) before writing any additional content. Define and freeze the MDX frontmatter schema (title, slug, prerequisites, unlock criteria) in a Zod or Drizzle schema first. Use that schema to lint all MDX files in CI. Treat lesson content as a separate workstream that begins only after the platform shell is green end-to-end.
   - **Which Phase Should Address:** Phase 1 (platform shell must be complete before Phase 2 content authoring begins)

---

**5. MDX Rendering Complexity Underestimated (MDX-Based Lesson System)**
   - **Warning Signs:** Custom MDX components (code sandboxes, interactive quizzes, progress checkpoints) are added incrementally without a component registry plan, leading to import sprawl in every lesson file; MDX compilation errors produce cryptic stack traces that are hard to surface in the UI; hot-module replacement breaks during MDX edits because the Vite MDX plugin and React Fast Refresh conflict; large lessons with embedded assets cause slow compilation; the MDX component API changes between lessons because there is no shared design system for lesson primitives.
   - **Prevention Strategy:** Set up the `@mdx-js/rollup` (or equivalent Vite plugin) with remark/rehype plugins in a single, tested configuration file before writing any content. Define a `components` prop object (MDXProvider) with a fixed set of primitives (Callout, CodeBlock, Quiz, Checkpoint) and document their props as a schema. Keep custom components small and stateless where possible; lift interactive state to the lesson shell, not into MDX. Add an MDX lint step (e.g. remark-lint) that runs on every MDX file to catch broken syntax before runtime. Test HMR explicitly during development setup and document the known Vite + MDX + React 19 quirks in the project CLAUDE.md.
   - **Which Phase Should Address:** Phase 1 (Vite + MDX pipeline) and Phase 2 (component library for lesson authoring)
