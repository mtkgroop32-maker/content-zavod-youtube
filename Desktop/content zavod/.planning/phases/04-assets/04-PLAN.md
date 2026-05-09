# PLAN: Milestone 4 — Visual Asset & TTS Pipeline

## Research Notes (2026-05-09)
- ElevenLabs SDK: `@elevenlabs/elevenlabs-js` → `client.textToSpeech.convert(voiceId, { text, modelId, outputFormat })`
  - Returns a binary ReadableStream; collect chunks with `for await`
  - Model: `eleven_turbo_v2_5` (fast, high quality, multilingual)
  - Output format: `mp3_44100_128`
- OpenAI Images: `openai.images.generate({ model: "gpt-image-1", prompt, size: "1536x1024", quality: "medium", output_format: "b64_json" })`
  - Response: `data[0].b64_json` → `Buffer.from(b64, "base64")` → PNG file
  - NO seed parameter in gpt-image-1 API; character consistency = deterministic prompt storage
- Audio duration: estimated from word count at 125 wpm (no extra dep)

## Goal
What must be TRUE when this milestone is done:
- `generateAudio(text, options?)` saves `.mp3` to `public/assets/audio/` and returns `{ filePath, durationMs }`
- `generateImage(prompt, options?)` saves `.png` to `public/assets/images/` and returns `{ filePath }`
- Both have unit tests with mocked SDKs
- `npm run lint` and `npm run test` pass

## Directory Target
```
src/pipeline/assets/
  tts.ts          # ElevenLabs → mp3
  image-gen.ts    # OpenAI gpt-image-1 → png
  index.ts        # generateSceneAssets(sceneId, text, imagePrompt)

public/assets/
  audio/          # {id}.mp3
  images/         # {id}.png

tests/
  assets.test.ts  # Vitest with mocked ElevenLabs + OpenAI
```

## Slices

### Slice 4.1 — Audio Generation (ElevenLabs)

#### Wave 1 — Install deps
- Install `@elevenlabs/elevenlabs-js`
- Install `openai` (raw SDK for images.generate)
- Ensure `public/assets/audio/` and `public/assets/images/` exist

#### Wave 2 — TDD first
- **Task 4.1.1** — `tests/assets.test.ts`
  - Mock `@elevenlabs/elevenlabs-js` ElevenLabsClient
  - Mock `openai` images.generate
  - Test: audio file saved to `public/assets/audio/`
  - Test: durationMs is positive number proportional to word count
  - Test: image file saved to `public/assets/images/`
  - Test: returned paths are absolute strings ending in .mp3 / .png
  - Test: throws for empty text / empty prompt

#### Wave 3 — Implementation
- **Task 4.1.2** — `tts.ts`
  - `generateAudio(text, options?)` → `{ filePath: string, durationMs: number }`
  - Voice default: `"JBFqnCBsd6RMkjVDRZzb"` (ElevenLabs Adam voice)
  - Model: `eleven_turbo_v2_5`
  - Collect ReadableStream chunks → Buffer → write to disk
  - Duration: `(wordCount / 125) * 60 * 1000` ms

- **Task 4.1.3** — `image-gen.ts`
  - `generateImage(prompt, options?)` → `{ filePath: string }`
  - Size: `"1536x1024"` (landscape for video backgrounds)
  - Quality: `"medium"` (cost/quality tradeoff)
  - `Buffer.from(b64, "base64")` → write PNG to disk

- **Task 4.1.4** — `index.ts`
  - `generateSceneAssets(sceneId, text, imagePrompt)` → `{ audioPath, imagePath, durationMs }`
  - Creates output dirs if missing

#### Wave 4 — Verify
- `npm run test` → all tests green
- `npm run lint` → 0 errors

## Must-Haves (acceptance criteria)
- [ ] `generateAudio` saves `.mp3` to `public/assets/audio/` and returns `{ filePath, durationMs }`
- [ ] `generateImage` saves `.png` to `public/assets/images/` and returns `{ filePath }`
- [ ] All tests pass with mocked SDKs (no real API calls)
- [ ] `npm run lint` passes

## Commit Pattern
```
feat(04-01): install asset deps (@elevenlabs/elevenlabs-js, openai)
test(04-02): add asset pipeline TDD tests
feat(04-03): implement tts.ts (ElevenLabs → mp3)
feat(04-04): implement image-gen.ts (GPT-Image-1 → png)
feat(04-05): wire generateSceneAssets public API
```
