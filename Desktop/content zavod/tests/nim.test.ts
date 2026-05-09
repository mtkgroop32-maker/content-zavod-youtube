import { describe, it, expect, vi, beforeEach } from "vitest";

// Set env vars before any module is imported so the API key guard passes
process.env.FIRECRAWL_API_KEY = "test-fc-key";
process.env.OPENAI_API_KEY = "test-openai-key";

// ─── Hoisted mocks (run before variable declarations due to Vitest hoisting) ──

const { mockScrapeUrl, mockGenerateObject } = vi.hoisted(() => {
  return {
    mockScrapeUrl: vi.fn(),
    mockGenerateObject: vi.fn(),
  };
});

vi.mock("@mendable/firecrawl-js", () => {
  return {
    default: class MockFirecrawlApp {
      scrapeUrl = mockScrapeUrl;
      constructor(_opts: unknown) {}
    },
  };
});

vi.mock("ai", () => ({
  generateObject: mockGenerateObject,
}));

vi.mock("@ai-sdk/openai", () => ({
  openai: vi.fn().mockReturnValue("mock-model"),
}));

// ─── Static imports ───────────────────────────────────────────────────────────

import { getNicheIntelligence } from "@/pipeline/nim/index";
import { extractTranscript } from "@/pipeline/nim/transcript-extractor";

// ─── Fixture data ────────────────────────────────────────────────────────────

const FIXTURE_TRANSCRIPT = `
Did you know that 80% of Americans can't name their state bird? Today we're breaking
down exactly why civics education collapsed — and what three states are quietly fixing it.
First though, let me ask you: when was the last time a school taught you something that
actually mattered in real life? That's the hook. This is your core concept right here.
Moving on to the second segment, we dig into the data. The average civics test score
dropped 14 points since 2010. Teachers are overwhelmed. Budgets are cut. But in Idaho,
Texas, and Florida, a grassroots movement is reversing the trend. Segment three covers
the solution framework. They use three techniques — storytelling, project-based learning,
and mandatory mock elections. Students remember 6x more content. Final segment wraps it
all up with a call to action. Share this video if you think your kids deserve better.
`.trim();

const FIXTURE_NIM_RESULT = {
  hook: "Did you know that 80% of Americans can't name their state bird?",
  core_concept:
    "Why civics education collapsed in the US and how three states are reversing the trend",
  pacing_metrics: {
    word_count: 142,
    avg_sentence_length: 14,
    hook_duration_words: 18,
    estimated_segments: 4,
  },
};

// ─── Tests ───────────────────────────────────────────────────────────────────

describe("NIM — getNicheIntelligence", () => {
  beforeEach(() => {
    mockScrapeUrl.mockResolvedValue({
      success: true,
      data: { markdown: FIXTURE_TRANSCRIPT },
    });
    mockGenerateObject.mockResolvedValue({ object: FIXTURE_NIM_RESULT });
  });

  it("returns a NimResult with correct shape for a valid YouTube URL", async () => {
    const result = await getNicheIntelligence(
      "https://www.youtube.com/watch?v=dQw4w9WgXcQ"
    );

    expect(result).toHaveProperty("hook");
    expect(result).toHaveProperty("core_concept");
    expect(result).toHaveProperty("pacing_metrics");
    expect(result.pacing_metrics).toHaveProperty("word_count");
    expect(result.pacing_metrics).toHaveProperty("avg_sentence_length");
    expect(result.pacing_metrics).toHaveProperty("hook_duration_words");
    expect(result.pacing_metrics).toHaveProperty("estimated_segments");
  });

  it("returns the fixture hook string", async () => {
    const result = await getNicheIntelligence(
      "https://www.youtube.com/watch?v=dQw4w9WgXcQ"
    );
    expect(result.hook).toBe(FIXTURE_NIM_RESULT.hook);
  });

  it("returns the fixture core_concept string", async () => {
    const result = await getNicheIntelligence(
      "https://www.youtube.com/watch?v=dQw4w9WgXcQ"
    );
    expect(result.core_concept).toBe(FIXTURE_NIM_RESULT.core_concept);
  });

  it("pacing_metrics values are all positive numbers", async () => {
    const result = await getNicheIntelligence(
      "https://www.youtube.com/watch?v=dQw4w9WgXcQ"
    );
    const m = result.pacing_metrics;
    expect(m.word_count).toBeGreaterThan(0);
    expect(m.avg_sentence_length).toBeGreaterThan(0);
    expect(m.hook_duration_words).toBeGreaterThan(0);
    expect(m.estimated_segments).toBeGreaterThan(0);
  });

  it("throws for a non-YouTube URL", async () => {
    await expect(
      getNicheIntelligence("https://example.com/page")
    ).rejects.toThrow("URL must be a YouTube video URL");
  });

  it("accepts youtu.be short URLs", async () => {
    const result = await getNicheIntelligence("https://youtu.be/dQw4w9WgXcQ");
    expect(result).toHaveProperty("hook");
  });
});

describe("NIM — extractTranscript", () => {
  it("returns transcript markdown for a valid YouTube URL", async () => {
    mockScrapeUrl.mockResolvedValueOnce({
      success: true,
      data: { markdown: FIXTURE_TRANSCRIPT },
    });
    const transcript = await extractTranscript(
      "https://www.youtube.com/watch?v=dQw4w9WgXcQ"
    );
    expect(transcript).toBe(FIXTURE_TRANSCRIPT);
  });

  it("throws TranscriptError when Firecrawl returns empty markdown", async () => {
    mockScrapeUrl.mockResolvedValueOnce({
      success: true,
      data: { markdown: "" },
    });
    await expect(
      extractTranscript("https://www.youtube.com/watch?v=empty")
    ).rejects.toThrow("TranscriptError");
  });

  it("throws TranscriptError when Firecrawl returns no data", async () => {
    mockScrapeUrl.mockResolvedValueOnce({ success: false });
    await expect(
      extractTranscript("https://www.youtube.com/watch?v=fail")
    ).rejects.toThrow("TranscriptError");
  });
});
