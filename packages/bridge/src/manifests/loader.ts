import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { LessonManifestSchema } from '@gsd/shared';
import type { LessonManifest } from '@gsd/shared';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Resolves to packages/ui/src/lessons/ from packages/bridge/src/manifests/
const LESSONS_DIR = resolve(__dirname, '../../../../ui/src/lessons');

const manifestCache = new Map<string, LessonManifest>();

export function loadAllManifests(): number {
  manifestCache.clear();

  let entries: string[];
  try {
    entries = readdirSync(LESSONS_DIR);
  } catch (err) {
    console.error(`[manifest-loader] Cannot read lessons dir "${LESSONS_DIR}":`, err);
    return 0;
  }

  for (const entry of entries) {
    const lessonDir = join(LESSONS_DIR, entry);
    try {
      if (!statSync(lessonDir).isDirectory()) continue;
      const raw = readFileSync(join(lessonDir, 'manifest.json'), 'utf-8');
      const result = LessonManifestSchema.safeParse(JSON.parse(raw));
      if (!result.success) {
        console.error(`[manifest-loader] Invalid manifest "${entry}":`, result.error.issues);
        continue;
      }
      manifestCache.set(result.data.id, result.data as LessonManifest);
    } catch (err) {
      console.error(`[manifest-loader] Failed to load "${entry}":`, err);
    }
  }

  return manifestCache.size;
}

export function getAllManifests(): LessonManifest[] {
  return Array.from(manifestCache.values()).sort((a, b) => {
    if (a.moduleId !== b.moduleId) return a.moduleId.localeCompare(b.moduleId);
    return a.order - b.order;
  });
}

export function getManifestById(id: string): LessonManifest | undefined {
  return manifestCache.get(id);
}
