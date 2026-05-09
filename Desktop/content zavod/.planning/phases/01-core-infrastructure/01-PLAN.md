# PLAN: Milestone 1 — Core Infrastructure & Tooling Setup

## Goal
What must be TRUE when this milestone is done:
- `npm run build` succeeds with zero errors
- `npx remotion studio` launches without crashing
- `.env.example` documents all required API keys
- Prisma + SQLite schema exists (state machine DB ready)
- ESLint + Prettier configured and passing

## Slices

### Slice 1.1 — Project Initialization

#### Wave 1 (independent, run first)
- **Task 1.1.1** — Init Next.js project with TypeScript
  - `npx create-next-app@latest . --typescript --eslint --app --src-dir --no-tailwind`
  - Verify `src/` structure created
- **Task 1.1.2** — Install Remotion
  - `npm install @remotion/cli remotion react react-dom`
  - Add scripts to `package.json`: `"remotion:studio"`, `"remotion:render"`
- **Task 1.1.3** — Install Prisma + SQLite
  - `npm install prisma @prisma/client`
  - `npx prisma init --datasource-provider sqlite`

#### Wave 2 (depends on Wave 1)
- **Task 1.1.4** — Configure `.env.example`
  - Keys: `ELEVENLABS_API_KEY`, `OPENAI_API_KEY`, `FIRECRAWL_API_KEY`
  - Add `.env` to `.gitignore`, commit `.env.example`
- **Task 1.1.5** — Configure ESLint + Prettier
  - Install `prettier eslint-config-prettier`
  - Add `.prettierrc` with standard config
  - Verify `npm run lint` passes on fresh scaffold
- **Task 1.1.6** — Define initial Prisma schema
  - Tables: `Episode` (id, title, status, created_at), `Asset` (id, episode_id, type, path)
  - Run `npx prisma migrate dev --name init`

#### Wave 3 (final check)
- **Task 1.1.7** — Smoke test
  - `npm run build` → must exit 0
  - Confirm `src/remotion/` directory exists (placeholder composition)

## Must-Haves (acceptance criteria) — ALL PASSED ✓ 2026-05-09
- [x] `package.json` has `remotion:studio` and `remotion:render` scripts
- [x] `npm run build` exits 0
- [x] `.env.example` exists with all 3 API key placeholders
- [x] `prisma/schema.prisma` defines `Episode` and `Asset` models
- [x] `npm run lint` passes

## Commit Pattern
```
feat(01-01): init Next.js + TypeScript scaffold
feat(01-02): install and configure Remotion
feat(01-03): add Prisma + SQLite with Episode/Asset schema
chore(01-04): add .env.example and ESLint/Prettier config
```
