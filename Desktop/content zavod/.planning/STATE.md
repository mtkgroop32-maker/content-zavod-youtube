# PROJECT STATE

## Current Position
- **Active Milestone:** 3 — Creative Writing & US Localization Engine
- **Active Slice:** 3.1 — US Script Synthesizer
- **Active Task:** None (Milestone 2 complete, ready to begin Milestone 3)

## Completed Milestones
| # | Name | Completed |
|---|---|---|
| 1 | Core Infrastructure & Tooling Setup | 2026-05-09 |
| 2 | Niche Intelligence Module (NIM) | 2026-05-09 |

## Key Decisions
| Date | Decision | Rationale |
|---|---|---|
| 2026-05-09 | GSD initialized | Project has ROADMAP + PROJECT docs |
| 2026-05-09 | SQLite/Prisma for state machine | Local-first |
| 2026-05-09 | Manual Next.js scaffold | Space in directory name breaks create-next-app |
| 2026-05-09 | typescript-eslint flat config | eslint-config-next circular ref in ESLint 9 |
| 2026-05-09 | Next.js 16 has no built-in lint cmd | Switched to `eslint src/` |
| 2026-05-09 | Firecrawl scrape + AI SDK generateObject | API researched before implementation; single-pass extraction |
| 2026-05-09 | vi.hoisted() + class mock for FirecrawlApp | vi.fn().mockImplementation(arrow) not constructable in Vitest 4 |

## Installed Versions
- next: 16.2.6 | react/react-dom: 18.3.1
- remotion / @remotion/cli: 4.0.459
- prisma / @prisma/client: 7.8.0
- @mendable/firecrawl-js: 4.22.2
- ai: 6.0.177 | @ai-sdk/openai: 3.0.63
- zod: 4.4.3
- vitest / @vitest/coverage-v8: 4.1.5
- typescript: 6.0.3

## Blockers
- **Milestone 3+:** Needs `OPENAI_API_KEY` in `.env` for live `generateObject` calls
- **Milestone 2 live test:** Needs `FIRECRAWL_API_KEY` + `OPENAI_API_KEY` in `.env`

## Notes
- NIM public API: `import { getNicheIntelligence } from "@/pipeline/nim"`
- NimResult shape: `{ hook: string, core_concept: string, pacing_metrics: { word_count, avg_sentence_length, hook_duration_words, estimated_segments } }`
- Prisma client: `src/generated/prisma/`; DB: `prisma/dev.db`
