# PROJECT STATE

## Current Position
- **Active Milestone:** 4 — Visual Asset & TTS Pipeline
- **Active Slice:** 4.1 — Audio Generation (ElevenLabs)
- **Active Task:** None (Milestone 3 complete, ready to begin Milestone 4)

## Completed Milestones
| # | Name | Completed |
|---|---|---|
| 1 | Core Infrastructure & Tooling Setup | 2026-05-09 |
| 2 | Niche Intelligence Module (NIM) | 2026-05-09 |
| 3 | Creative Writing & US Localization Engine | 2026-05-09 |

## Key Decisions
| Date | Decision | Rationale |
|---|---|---|
| 2026-05-09 | Manual Next.js scaffold | Space in dir name breaks create-next-app |
| 2026-05-09 | typescript-eslint flat config | eslint-config-next circular ref in ESLint 9 |
| 2026-05-09 | Firecrawl scrape + AI SDK generateObject for NIM | API-first approach |
| 2026-05-09 | vi.hoisted() + class mock for FirecrawlApp | vi.fn().mockImplementation(arrow) not constructable in Vitest 4 |
| 2026-05-09 | Single generateObject call for script synthesis | One strong prompt > fragile multi-step chain |
| 2026-05-09 | gpt-4o for script synthesis, gpt-4o-mini for NIM analysis | Quality/cost tradeoff |

## Installed Versions
- next: 16.2.6 | react/react-dom: 18.3.1
- remotion / @remotion/cli: 4.0.459
- prisma / @prisma/client: 7.8.0
- @mendable/firecrawl-js: 4.22.2
- ai: 6.0.177 | @ai-sdk/openai: 3.0.63
- zod: 4.4.3 | vitest: 4.1.5
- typescript: 6.0.3

## Test Suite Status
- `npm run test`: **19/19 passing** (9 NIM + 10 Script)

## Public APIs
- `getNicheIntelligence(url)` → `NimResult` (`@/pipeline/nim`)
- `synthesizeScript(idea, options?)` → `ScriptOutput` (`@/pipeline/script-synthesizer`)

## Blockers
- **Milestone 4:** Needs `ELEVENLABS_API_KEY` (set in .env ✓) + GPT-Image-2 via OpenAI API
- **Live end-to-end test:** All 3 API keys now present in .env

## Notes
- ScriptSchema hook field: max 150 chars, enforced by Zod
- Banned phrases in system prompt: "In today's video", "Welcome back", "Hey guys", etc.
- Banned AI words: "delve", "crucial", "game-changer", "leverage", "robust", "empower", "utilize", "transformative"
- Prisma client: `src/generated/prisma/`; DB: `prisma/dev.db`
