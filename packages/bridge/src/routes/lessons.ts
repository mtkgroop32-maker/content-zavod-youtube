import type { FastifyInstance } from 'fastify';
import { eq } from 'drizzle-orm';
import { db } from '../db/client.js';
import { lessonProgress } from '../db/schema.js';
import { getAllManifests, getManifestById } from '../manifests/loader.js';
import type { LessonManifest, ProgressRecord } from '@gsd/shared';

interface LessonListItem extends LessonManifest {
  status: ProgressRecord['status'];
  unlockedAt: number | null;
  completedAt: number | null;
}

interface LessonDetailResponse {
  manifest: LessonManifest;
  progress: ProgressRecord;
}

export async function lessonRoutes(app: FastifyInstance): Promise<void> {
  app.get<{ Reply: LessonListItem[] }>('/api/lessons', async (_req, _reply) => {
    const rows = db.select().from(lessonProgress).all();
    const progressMap = new Map(rows.map((r) => [r.lessonId, r]));

    return getAllManifests().map((manifest) => {
      const row = progressMap.get(manifest.id);
      return {
        ...manifest,
        status: (row?.status ?? 'locked') as ProgressRecord['status'],
        unlockedAt: row?.unlockedAt ?? null,
        completedAt: row?.completedAt ?? null,
      };
    });
  });

  app.get<{ Params: { id: string }; Reply: LessonDetailResponse | { error: string } }>(
    '/api/lessons/:id',
    async (request, reply) => {
      const { id } = request.params;
      const manifest = getManifestById(id);
      if (!manifest) {
        return reply.status(404).send({ error: `Lesson "${id}" not found` });
      }

      const rows = db
        .select()
        .from(lessonProgress)
        .where(eq(lessonProgress.lessonId, id))
        .limit(1)
        .all();

      const row = rows[0];
      const progress: ProgressRecord = {
        lessonId: id,
        status: (row?.status ?? 'locked') as ProgressRecord['status'],
        unlockedAt: row?.unlockedAt ?? null,
        completedAt: row?.completedAt ?? null,
        evidence: row?.evidence ?? null,
      };

      return { manifest, progress };
    },
  );
}

export function seedFirstLesson(): void {
  db.insert(lessonProgress)
    .values({
      lessonId: 'gsd-foundations-01',
      status: 'unlocked',
      unlockedAt: Date.now(),
      completedAt: null,
      evidence: 'seed:first-lesson-auto-unlocked',
    })
    .onConflictDoNothing()
    .run();
}
