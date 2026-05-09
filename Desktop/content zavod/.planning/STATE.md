# PROJECT STATE

## Current Position
- **Active Milestone:** 5 — Remotion Assembly Engine
- **Active Slice:** 5.1 — Scene Components
- **Active Task:** None (Milestone 4 complete, ready to begin Milestone 5)

## Completed Milestones
| # | Name | Completed |
|---|---|---|
| 1 | Core Infrastructure & Tooling Setup | 2026-05-09 |
| 2 | Niche Intelligence Module (NIM) | 2026-05-09 |
| 3 | Creative Writing & US Localization Engine | 2026-05-09 |
| 4 | Visual Asset & TTS Pipeline | 2026-05-09 |

## Key Decisions
| Date | Decision | Rationale |
|---|---|---|
| 2026-05-09 | ElevenLabs SDK directly (not Vercel AI SDK) | Vercel AI SDK speech support uncertain for ElevenLabs |
| 2026-05-09 | gpt-image-1 has no seed param | API researched before coding; consistency via deterministic prompts |
| 2026-05-09 | Audio duration = estimated (125 wpm) | No extra dep; accurate enough for scene timing |
| 2026-05-09 | generateSceneAssets runs audio + image in parallel | Promise.all for performance |
| 2026-05-09 | vi.hoisted + class mock + node:fs mock | Pattern established for Vitest 4 |

## Installed Versions (full)
- next: 16.2.6 | react/react-dom: 18.3.1
- remotion / @remotion/cli: 4.0.459
- prisma / @prisma/client: 7.8.0
- @mendable/firecrawl-js: 4.22.2
- ai: 6.0.177 | @ai-sdk/openai: 3.0.63
- zod: 4.4.3 | vitest: 4.1.5
- @elevenlabs/elevenlabs-js: 2.46.0
- openai: 6.37.0
- typescript: 6.0.3

## Test Suite Status
- `npm run test`: **32/32 passing** (9 NIM + 10 Script + 13 Assets)

## Public APIs
- `getNicheIntelligence(url)` → `NimResult` (`@/pipeline/nim`)
- `synthesizeScript(idea, opts?)` → `ScriptOutput` (`@/pipeline/script-synthesizer`)
- `generateSceneAssets(sceneId, text, imagePrompt)` → `SceneAssets` (`@/pipeline/assets`)
- `generateAudio(text, sceneId)` → `AudioResult` (`@/pipeline/assets/tts`)
- `generateImage(prompt, sceneId)` → `ImageResult` (`@/pipeline/assets/image-gen`)

## Blockers
- **Milestone 5:** Remotion render needs Node.js-compatible renderer + ffmpeg available

## Notes
- ElevenLabs voice ID: `JBFqnCBsd6RMkjVDRZzb` (Adam, neutral US male)
- Audio files: `public/assets/audio/{sceneId}.mp3`
- Image files: `public/assets/images/{sceneId}.png`
- Image size: 1536x1024 (landscape) for video backgrounds
