import { ElevenLabsClient } from "@elevenlabs/elevenlabs-js";
import fs from "node:fs";
import path from "node:path";

const VOICE_ID = "JBFqnCBsd6RMkjVDRZzb"; // ElevenLabs Adam — neutral US male
const MODEL_ID = "eleven_turbo_v2_5";
const OUTPUT_FORMAT = "mp3_44100_128";
const AUDIO_DIR = path.join(process.cwd(), "public", "assets", "audio");
const WORDS_PER_MINUTE = 125;

export interface AudioResult {
  filePath: string;
  durationMs: number;
}

function estimateDurationMs(text: string): number {
  const wordCount = text.trim().split(/\s+/).length;
  return Math.round((wordCount / WORDS_PER_MINUTE) * 60 * 1000);
}

export async function generateAudio(
  text: string,
  sceneId: string,
  voiceId = VOICE_ID
): Promise<AudioResult> {
  if (!text || !text.trim()) {
    throw new Error("generateAudio: text must be a non-empty string");
  }

  const apiKey = process.env.ELEVENLABS_API_KEY;
  if (!apiKey) throw new Error("ELEVENLABS_API_KEY is not set");

  const client = new ElevenLabsClient({ apiKey });

  const stream = await client.textToSpeech.convert(voiceId, {
    text: text.trim(),
    modelId: MODEL_ID,
    outputFormat: OUTPUT_FORMAT,
  });

  const chunks: Buffer[] = [];
  for await (const chunk of stream as AsyncIterable<Uint8Array>) {
    chunks.push(Buffer.from(chunk));
  }
  const audioBuffer = Buffer.concat(chunks);

  fs.mkdirSync(AUDIO_DIR, { recursive: true });
  const fileName = `${sceneId}.mp3`;
  const filePath = path.join(AUDIO_DIR, fileName);
  fs.writeFileSync(filePath, audioBuffer);

  return { filePath, durationMs: estimateDurationMs(text) };
}
