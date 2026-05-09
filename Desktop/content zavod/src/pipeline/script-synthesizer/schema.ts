import { z } from "zod";

export const SceneSchema = z.object({
  id: z.number().int().positive().describe("Scene number, starting from 1"),
  title: z.string().describe("Short punchy title for this scene (3-7 words)"),
  script: z
    .string()
    .describe(
      "The spoken script for this scene. Direct, conversational, US-native tone. No filler phrases."
    ),
  duration_estimate: z
    .string()
    .describe('Rough spoken duration (e.g. "~30s", "~1min 30s")'),
  visual_cue: z
    .string()
    .describe("What should appear on screen during this scene (B-roll direction)"),
});

export const ScriptSchema = z.object({
  title: z
    .string()
    .describe(
      "Video title optimized for US YouTube search. Specific, benefit-driven, under 60 characters."
    ),
  hook: z
    .string()
    .max(150)
    .describe(
      "The FIRST thing spoken. Must grab in 3 seconds (≤25 words). Use a stat, contradiction, or direct question. NO generic openers."
    ),
  scenes: z
    .array(SceneSchema)
    .min(3)
    .describe("Ordered list of scenes. Minimum 3. Each scene is a distinct topic beat."),
  total_duration_estimate: z
    .string()
    .describe('Total estimated spoken runtime (e.g. "~8 min")'),
  cta: z
    .string()
    .describe(
      "The single call-to-action at the end. One sentence. Specific action, not 'like and subscribe'."
    ),
});

export type Scene = z.infer<typeof SceneSchema>;
export type ScriptOutput = z.infer<typeof ScriptSchema>;
export interface ScriptInput {
  idea: string;
  niche?: string;
  format?: "short" | "long";
}
