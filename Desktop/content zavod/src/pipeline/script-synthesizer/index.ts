import { synthesizeContent } from "./prompt-chain";
import type { ScriptInput, ScriptOutput } from "./schema";

export type { ScriptInput, ScriptOutput, Scene } from "./schema";

export async function synthesizeScript(
  idea: string,
  options?: Partial<Omit<ScriptInput, "idea">>
): Promise<ScriptOutput> {
  if (!idea || !idea.trim()) {
    throw new Error("synthesizeScript: idea must be a non-empty string");
  }

  const input: ScriptInput = {
    idea: idea.trim(),
    niche: options?.niche ?? "general",
    format: options?.format ?? "short",
  };

  return synthesizeContent(input);
}
