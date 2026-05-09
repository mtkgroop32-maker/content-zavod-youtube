import { extractTranscript } from "./transcript-extractor";
import { analyzeContent } from "./content-analyzer";

export interface PacingMetrics {
  word_count: number;
  avg_sentence_length: number;
  hook_duration_words: number;
  estimated_segments: number;
}

export interface NimResult {
  hook: string;
  core_concept: string;
  pacing_metrics: PacingMetrics;
}

const YOUTUBE_URL_PATTERN =
  /^https?:\/\/(www\.)?(youtube\.com\/watch\?v=|youtu\.be\/)[a-zA-Z0-9_-]+/;

export async function getNicheIntelligence(url: string): Promise<NimResult> {
  if (!YOUTUBE_URL_PATTERN.test(url)) {
    throw new Error("URL must be a YouTube video URL (youtube.com or youtu.be)");
  }

  const transcript = await extractTranscript(url);
  const result = await analyzeContent(transcript);

  return result;
}
