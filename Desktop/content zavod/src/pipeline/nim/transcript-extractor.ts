import FirecrawlApp from "@mendable/firecrawl-js";

export class TranscriptError extends Error {
  constructor(message: string) {
    super(`TranscriptError: ${message}`);
    this.name = "TranscriptError";
  }
}

export async function extractTranscript(url: string): Promise<string> {
  const apiKey = process.env.FIRECRAWL_API_KEY;
  if (!apiKey) {
    throw new TranscriptError(
      "FIRECRAWL_API_KEY is not set in environment variables"
    );
  }

  const firecrawl = new FirecrawlApp({ apiKey });
  const result = await firecrawl.scrapeUrl(url, { formats: ["markdown"] });

  if (!result.success || !result.data?.markdown?.trim()) {
    throw new TranscriptError(
      `Failed to extract transcript from ${url}. Firecrawl returned no markdown content.`
    );
  }

  return result.data.markdown;
}
