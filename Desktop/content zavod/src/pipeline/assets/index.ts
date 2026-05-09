import { generateAudio } from "./tts";
import { generateImage } from "./image-gen";

export type { AudioResult } from "./tts";
export type { ImageResult } from "./image-gen";

export interface SceneAssets {
  audioPath: string;
  imagePath: string;
  durationMs: number;
}

export async function generateSceneAssets(
  sceneId: string,
  text: string,
  imagePrompt: string
): Promise<SceneAssets> {
  const [audio, image] = await Promise.all([
    generateAudio(text, sceneId),
    generateImage(imagePrompt, sceneId),
  ]);

  return {
    audioPath: audio.filePath,
    imagePath: image.filePath,
    durationMs: audio.durationMs,
  };
}
