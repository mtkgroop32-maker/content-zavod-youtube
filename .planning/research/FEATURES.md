# Features Analysis

**Analysis Date:** 2026-04-29

## Table Stakes
(Must-have — users leave without these)

### Lesson Viewer
- Render structured lesson content (text, code blocks, embedded video or iframe)
- Syntax-highlighted, copy-able code examples
- Clear sequential lesson numbering and titles
- Without this, the product is not a learning platform at all

### Course / Module Navigation
- Sidebar or top-nav showing course tree: modules → lessons
- Visual indicator of current position ("you are here")
- Locked vs. unlocked state visible at a glance
- Users from Skillbox, Codecademy, freeCodeCamp all expect this affordance immediately

### Progress Tracking
- Per-lesson completion state (not started / in progress / complete)
- Module-level completion percentage
- Overall course completion percentage shown on dashboard
- Users abandon platforms that cannot answer "where was I?"

### Dashboard / Home Screen
- Skillbox-style grid or list of courses/modules
- Resume button that deep-links to last-visited lesson
- High-level progress summary (X of Y lessons done)
- First screen the user sees; must communicate value instantly

### Code Execution / Sandbox (for coding lessons)
- Inline code editor (Monaco or CodeMirror) for coding exercises
- Run button that executes code against expected output or test cases
- Pass/fail feedback with actionable error messages
- Codecademy set the expectation; users will not complete exercises without trying code in-place

### Basic Search
- Search across lesson titles and module names at minimum
- Allows quick navigation in a large curriculum
- Even minimal fuzzy search is better than none

### Persistent State
- All progress stored locally (SQLite or flat JSON)
- Survives browser refresh and machine restart
- Non-negotiable for a local-first app; without it, every session starts from zero

---

## Differentiators
(Competitive advantages — what makes this worth building)

### Automatic GSD Progress Gating — Core Differentiator
- Platform reads the learner's local `.planning/` directory and git history to detect real GSD activity
- Lesson N+1 is locked until evidence of completion is detected: e.g., `.planning/projects/<name>/STATUS.md` updated, a commit exists with the right message pattern, or a sprint file has been written
- Detection runs on a file-watcher (chokidar / fs.watch) polling `.planning/` and the git log of the project directory
- No manual "mark complete" button for gated lessons — completion is proven by artifact, not self-report
- This collapses two separate learning tracks (coding + GSD methodology) into one feedback loop; no other LMS does this

### Dual-Track Curriculum (Coding + GSD interleaved)
- Lessons explicitly alternate between "code this" and "do this GSD step"
- The curriculum is not just about coding; GSD practice is a first-class learning objective
- Users learn project management by doing it, on a real project, while the platform watches

### Local File Context Awareness
- Platform can read the learner's actual project files to give context-sensitive hints
- e.g., "Your current `.planning/STATUS.md` says X — update it to reflect Y before continuing"
- Turns the platform into an active coach, not just a passive content host

### Git Commit Pattern Recognition
- Parses git log from the learner's working directory
- Can validate commit message conventions taught in the curriculum (e.g., Conventional Commits)
- Can detect whether the learner has committed code that was written as part of an exercise

### Zero-Friction Local Setup
- No account creation, no OAuth, no email verification
- Launches instantly: `npm start` or a single executable
- Contrasts sharply with every major LMS that requires signup before showing content
- Strong appeal to developers who distrust cloud-based edtech

### Offline-First by Design
- All content bundled locally; no CDN dependency
- Progress sync is irrelevant (single user, single machine)
- Can be used on a plane, in a cabin, with no internet

### Curriculum is a Living Document
- Lessons are markdown or JSON files in the repo; learner can fork, annotate, add notes
- Encourages ownership of the learning material, not just consumption
- Aligns with the GSD philosophy of treating your own learning as a project

### Transparent Unlock Logic
- The platform shows the learner exactly what artifact or action is required to unlock the next lesson
- "To unlock Lesson 4, commit a file matching `.planning/sprints/sprint-01.md`"
- Removes mysticism; teaches the methodology by making its rules explicit

---

## Anti-features
(Deliberately NOT building in v1 — and why)

### User Authentication / Accounts
- **Why not:** Single-user, local-first. Auth adds a login wall, password management, session tokens, and password-reset flows. Zero educational value for the target user. Scope: weeks of work for no gain.

### Cloud Sync / Remote Storage
- **Why not:** Contradicts local-first principle. Introduces backend infrastructure, data residency concerns, conflict resolution, and ongoing hosting cost. The user's progress is on their machine by design.

### Multi-User / Cohort Features
- **Why not:** Leaderboards, peer review, cohort dashboards, instructor views — all require a server, a data model for users, and social UX. This is a personal tool, not a school.

### Video Hosting / Streaming Infrastructure
- **Why not:** Embed YouTube/Vimeo iframes if video is needed. Building or self-hosting a video CDN is a multi-month infrastructure project that adds no pedagogical value.

### AI Tutoring / LLM Integration (in v1)
- **Why not:** Tempting, but adds API costs, latency, prompt engineering, and content moderation concerns. The gating mechanism already provides machine feedback. Add AI in v2 after core loop is validated.

### Certificates / Badges / Gamification Points
- **Why not:** Vanity features. A single-user platform has no audience for a certificate. Points systems require careful balance to avoid undermining intrinsic motivation. Revisit in v2 only if user feedback demands it.

### Mobile App
- **Why not:** Coding exercises and file-watching require a desktop environment. A mobile app cannot read `.planning/` files or git history. Wrong form factor entirely.

### Marketplace / Third-Party Courses
- **Why not:** Content curation, licensing, revenue sharing, and author tooling are each a product in themselves. v1 ships one opinionated curriculum.

### Discussion Forums / Comments
- **Why not:** Requires moderation, persistence per lesson, and social identity. Single-user has no one to discuss with. A link to a Discord or forum is sufficient.

### Payment / Subscription Billing
- **Why not:** This is a personal, local tool. Billing infrastructure (Stripe integration, invoice generation, trial management) is orthogonal to learning. If monetization is needed, handle it outside the app (Gumroad, etc.).

### A/B Testing / Analytics Pipeline
- **Why not:** No multi-user base to test against. Telemetry on a single local user is noise, not signal. Privacy-respecting usage analytics can be added in v2 if the platform ever goes multi-user.

---

## Feature Complexity Notes
(Implementation effort and dependencies)

### Dependency Graph

```
Persistent State (SQLite/JSON)
  └─► Lesson Viewer
        └─► Progress Tracking
              └─► Dashboard / Home Screen
                    └─► Course / Module Navigation
                          └─► GSD Progress Gating  ◄─ File Watcher (chokidar)
                                                    ◄─ Git Log Parser
```

### Ordered Build Sequence

| Priority | Feature | Effort | Blocks |
|----------|---------|--------|--------|
| 1 | Persistent State (local DB schema) | Low-Med | Everything |
| 2 | Lesson Viewer (render markdown/code) | Low | Progress tracking |
| 3 | Course Navigation + Lock/Unlock State | Med | Dashboard, gating |
| 4 | Progress Tracking (read/write state) | Low | Dashboard |
| 5 | Dashboard / Home Screen | Med | Resume flow |
| 6 | File Watcher (`.planning/` monitor) | Med | GSD gating |
| 7 | Git Log Parser | Med | GSD gating |
| 8 | GSD Progress Gating Logic | Med-High | Core differentiator |
| 9 | Transparent Unlock UI | Low | Depends on gating |
| 10 | Inline Code Editor + Runner | High | Coding exercises |
| 11 | Basic Search | Low | Nice-to-have |

### Effort Notes

- **Persistent State:** SQLite via `better-sqlite3` (Node) or a flat JSON store is 1–2 days. Choose SQLite early; migrating from JSON later is painful.
- **GSD File Watcher:** `chokidar` makes this ~1 day of implementation, but the unlock rule definitions (what counts as "done"?) are the real design work — budget a day for rule specification per lesson type.
- **Git Log Parser:** `simple-git` npm package wraps this well. Parsing commit messages for patterns is straightforward regex work (~1 day), but edge cases (rebases, force pushes, detached HEAD) add complexity.
- **Inline Code Runner:** The hardest single feature. Options range from client-side (Pyodide for Python, in-browser Node via WebContainers) to spawning a child process server-side. WebContainers (StackBlitz) are powerful but add a heavy dependency. Sandboxed child processes are simpler but require careful security scoping. Budget 1–2 weeks.
- **GSD Gating Logic:** The rule engine that maps "lesson X is unlocked when artifact Y exists with content matching Z" is architecturally central. A declarative JSON schema for unlock rules (written once per lesson, versioned with the curriculum) is cleaner than imperative code. Design this before building lesson content.

### Key Architectural Decision: Unlock Rule Schema
Define a standard unlock rule format early, e.g.:
```json
{
  "lesson_id": "gsd-03",
  "unlock_when": {
    "type": "file_exists",
    "path": ".planning/projects/{active_project}/STATUS.md",
    "contains": "In Progress"
  }
}
```
Other rule types needed: `git_commit_exists`, `file_matches_pattern`, `manual` (fallback for lessons with no automatable artifact). This schema is the skeleton on which the entire differentiator is built — get it right in v1.
