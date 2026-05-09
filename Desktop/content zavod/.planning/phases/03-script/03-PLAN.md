# PLAN: Milestone 3 — Creative Writing & US Localization Engine

## Goal
What must be TRUE when this milestone is done:
- `synthesizeScript(idea, options?)` returns a fully structured script object
- Output contains a `hook` field of ≤ 25 words (3-second hook at ~125 wpm)
- Output is scene-split Markdown — each scene has `id`, `title`, `script`, `visual_cue`
- TDD test explicitly verifies hook word count ≤ 25
- Script tone bypasses generic AI language (tested via keyword blacklist)
- `npm run test` green, `npm run lint` clean

## Output Schema
```ts
ScriptInput  = { idea: string; niche?: string; format: "short" | "long" }
ScriptOutput = {
  title: string
  hook: string                    // ≤25 words, grabs in 3 seconds
  scenes: Scene[]                 // ≥3 scenes
  total_duration_estimate: string // e.g. "~8 min"
  cta: string                     // call to action
}
Scene = {
  id: number
  title: string
  script: string
  duration_estimate: string       // e.g. "~45s"
  visual_cue: string
}
```

## Prompt Chain Strategy
Single `generateObject` call — one strong prompt beats a fragile multi-step chain:
- System prompt encodes US retention patterns: curiosity gap, open loop, contrast hook
- Explicitly bans: "In today's video", "Welcome back", "Don't forget to subscribe", hedging phrases
- Instructs output to feel like it was written by a human creator, not an AI assistant

## Directory Target
```
src/pipeline/script-synthesizer/
  schema.ts          # Zod ScriptSchema + exported types
  prompt-chain.ts    # System prompt + synthesizeContent(input) via generateObject
  index.ts           # synthesizeScript(idea, options?) public API

tests/
  script.test.ts     # Vitest unit tests (mocked generateObject)
```

## Slices

### Slice 3.1 — US Script Synthesizer

#### Wave 1 — TDD (write tests first)
- **Task 3.1.1** — `tests/script.test.ts`
  - Mock `generateObject` with fixture script output
  - Test: output has `hook` property
  - Test: hook is ≤ 25 words
  - Test: `scenes` array has ≥ 3 entries
  - Test: each scene has `id`, `title`, `script`, `visual_cue`
  - Test: hook does NOT contain banned phrases ("In today's video", "Welcome back")
  - Test: throws for empty idea string

#### Wave 2 — Implementation
- **Task 3.1.2** — `schema.ts`
  - `SceneSchema`, `ScriptSchema` Zod objects + TypeScript types
  - Hook field constrained with `.max(150)` chars (~25 words)

- **Task 3.1.3** — `prompt-chain.ts`
  - `SYSTEM_PROMPT` constant — US market, retention engineering, banned phrases
  - `synthesizeContent(input: ScriptInput): Promise<ScriptOutput>`
  - Calls `generateObject({ model: openai("gpt-4o"), schema: ScriptSchema, ... })`

- **Task 3.1.4** — `index.ts`
  - `synthesizeScript(idea: string, options?: Partial<ScriptInput>): Promise<ScriptOutput>`
  - Validates idea is non-empty string
  - Merges defaults: `format = "short"`, `niche = "general"`

#### Wave 3 — Verify
- **Task 3.1.5** — `npm run test` → all tests green
- **Task 3.1.6** — `npm run lint` → 0 errors

## Must-Haves (acceptance criteria)
- [ ] `synthesizeScript(idea)` returns `{ title, hook, scenes, total_duration_estimate, cta }`
- [ ] TDD test verifies `hook.split(' ').length <= 25`
- [ ] TDD test verifies `scenes.length >= 3`
- [ ] TDD test verifies each scene has `id`, `title`, `script`, `visual_cue`
- [ ] Banned-phrase test passes
- [ ] `npm run lint` passes

## Commit Pattern
```
test(03-01): add script synthesizer TDD tests
feat(03-02): add ScriptSchema Zod types
feat(03-03): implement prompt-chain (US retention system prompt)
feat(03-04): wire synthesizeScript public API
```
