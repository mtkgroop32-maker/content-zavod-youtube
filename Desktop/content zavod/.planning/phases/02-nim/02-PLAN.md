# PLAN: Milestone 2 — Niche Intelligence Module (NIM)

## Research Notes (2026-05-09)
- Firecrawl `scrapeUrl(url, { formats: ['markdown'] })` returns YouTube transcript as markdown
- `json` format in scrape also supports schema + prompt for structured extraction
- Vercel AI SDK `generateObject` + Zod schema handles structured LLM extraction
- Package: `@mendable/firecrawl-js`, SDK init: `new FirecrawlApp({ apiKey })`
- Testing: Vitest with mocked Firecrawl + AI SDK calls

## Goal
What must be TRUE when this milestone is done:
- `getNicheIntelligence(youtubeUrl)` returns `{ hook, core_concept, pacing_metrics }`
- All logic unit-tested with mocked external APIs (no real network calls in tests)
- Module is importable as `@/pipeline/nim`

## Directory Target
```
src/pipeline/nim/
  transcript-extractor.ts    # Firecrawl scrape → raw markdown transcript
  content-analyzer.ts        # AI SDK generateObject → structured NIM data
  index.ts                   # getNicheIntelligence(url): NimResult

tests/
  nim.test.ts                # Vitest unit tests (mocked APIs)
```

## Output Schema (Zod)
```ts
NimSchema = z.object({
  hook: z.string(),               // opening hook sentence/question
  core_concept: z.string(),       // main thesis/topic
  pacing_metrics: z.object({
    word_count: z.number(),
    avg_sentence_length: z.number(),
    hook_duration_words: z.number(),
    estimated_segments: z.number(),
  }),
})
```

## Slices

### Slice 2.1 — YouTube Transcript Extractor

#### Wave 1 — Dependencies
- **Task 2.1.1** — Install deps
  - `npm install @mendable/firecrawl-js ai @ai-sdk/openai zod`
  - `npm install --save-dev vitest @vitest/coverage-v8`
  - Add `"test": "vitest run"` script to package.json

#### Wave 2 — TDD: write tests first, then implementation
- **Task 2.1.2** — Write `tests/nim.test.ts`
  - Mock `@mendable/firecrawl-js` to return fixture transcript
  - Mock `ai` generateObject to return fixture NIM JSON
  - Assert output shape matches `NimSchema`
  - Assert errors thrown for empty transcript and missing API key

- **Task 2.1.3** — `transcript-extractor.ts`
  - `extractTranscript(url: string): Promise<string>`
  - Calls `firecrawl.scrapeUrl(url, { formats: ['markdown'] })`
  - Throws `TranscriptError` if `data.markdown` is empty or undefined

- **Task 2.1.4** — `content-analyzer.ts`
  - `analyzeContent(transcript: string): Promise<NimResult>`
  - Calls `generateObject({ model, schema: NimSchema, prompt })`
  - Prompt includes transcript and US-market framing for hook detection

- **Task 2.1.5** — `src/pipeline/nim/index.ts`
  - `getNicheIntelligence(url: string): Promise<NimResult>`
  - Composes: extractTranscript → analyzeContent
  - Validates input URL is a YouTube URL

#### Wave 3 — Verify
- **Task 2.1.6** — `npm run test` → all tests green
- **Task 2.1.7** — `npm run lint` → 0 errors

## Must-Haves (acceptance criteria)
- [ ] `getNicheIntelligence(url)` returns `{ hook, core_concept, pacing_metrics }`
- [ ] All tests pass with mocked external APIs
- [ ] `pacing_metrics` contains: `word_count`, `avg_sentence_length`, `hook_duration_words`, `estimated_segments`
- [ ] `TranscriptError` thrown for empty transcript
- [ ] `npm run lint` passes

## Commit Pattern
```
feat(02-01): install NIM deps (firecrawl, ai-sdk, vitest)
test(02-02): add NIM unit tests (TDD)
feat(02-03): implement transcript-extractor (Firecrawl scrape)
feat(02-04): implement content-analyzer (AI SDK generateObject)
feat(02-05): wire getNicheIntelligence public API
```
