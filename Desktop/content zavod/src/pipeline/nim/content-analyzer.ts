import { generateObject } from "ai";
import { openai } from "@ai-sdk/openai";
import { z } from "zod";
import type { NimResult } from "./index";

const NimSchema = z.object({
  hook: z
    .string()
    .describe(
      "The exact opening statement, question, or stat that grabs attention in the first 3 seconds. Must be a direct quote or close paraphrase from the transcript."
    ),
  core_concept: z
    .string()
    .describe(
      "The central thesis, topic, or idea the entire video revolves around. One clear sentence."
    ),
  pacing_metrics: z.object({
    word_count: z
      .number()
      .int()
      .positive()
      .describe("Total word count of the transcript"),
    avg_sentence_length: z
      .number()
      .positive()
      .describe("Average number of words per sentence, rounded to one decimal"),
    hook_duration_words: z
      .number()
      .int()
      .positive()
      .describe(
        "Approximate word count of the hook section (first ~3 seconds of speech, typically 10-25 words)"
      ),
    estimated_segments: z
      .number()
      .int()
      .positive()
      .describe(
        "Number of distinct topic or scene segments in the video (intro, main points, outro = minimum 3)"
      ),
  }),
});

const SYSTEM_PROMPT = `You are a US content strategy analyst specializing in retention engineering.
Your job is to extract structured intelligence from YouTube video transcripts.
Focus on what makes the video perform well with American audiences aged 18-45.
Be precise: extract the hook verbatim or near-verbatim from the transcript.
Calculate pacing_metrics by analyzing the actual transcript text.`;

export async function analyzeContent(transcript: string): Promise<NimResult> {
  const { object } = await generateObject({
    model: openai("gpt-4o-mini"),
    schema: NimSchema,
    system: SYSTEM_PROMPT,
    prompt: `Analyze this YouTube transcript and extract the NIM data:\n\n${transcript}`,
  });

  return object as NimResult;
}
