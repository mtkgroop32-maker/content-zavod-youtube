import OpenAI from "openai";
import fs from "node:fs";
import path from "node:path";

const IMAGE_DIR = path.join(process.cwd(), "public", "assets", "images");

export interface ImageResult {
  filePath: string;
}

export async function generateImage(
  prompt: string,
  sceneId: string
): Promise<ImageResult> {
  if (!prompt || !prompt.trim()) {
    throw new Error("generateImage: prompt must be a non-empty string");
  }

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) throw new Error("OPENAI_API_KEY is not set");

  const openai = new OpenAI({ apiKey });

  const response = await openai.images.generate({
    model: "gpt-image-1",
    prompt: prompt.trim(),
    size: "1536x1024",
    quality: "medium",
    n: 1,
  });

  const b64 = (response.data[0] as { b64_json: string }).b64_json;
  const imageBuffer = Buffer.from(b64, "base64");

  fs.mkdirSync(IMAGE_DIR, { recursive: true });
  const fileName = `${sceneId}.png`;
  const filePath = path.join(IMAGE_DIR, fileName);
  fs.writeFileSync(filePath, imageBuffer);

  return { filePath };
}
