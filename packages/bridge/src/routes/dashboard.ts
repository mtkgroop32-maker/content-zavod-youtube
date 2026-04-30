import type { FastifyInstance } from 'fastify';
import type { DashboardData } from '@gsd/shared';
import { db } from '../db/client.js';
import { lessonProgress } from '../db/schema.js';
import { getAllManifests } from '../manifests/loader.js';

function deriveModuleTitle(moduleId: string): string {
  return moduleId
    .replace(/^module-/, '')
    .split('-')
    .map((w) => (w.length <= 3 ? w.toUpperCase() : w.charAt(0).toUpperCase() + w.slice(1)))
    .join(' ');
}

export async function dashboardRoutes(app: FastifyInstance): Promise<void> {
  app.get<{ Reply: DashboardData }>('/api/dashboard', async () => {
    const manifests = getAllManifests();
    const rows = db.select().from(lessonProgress).all();
    const progressMap = new Map(rows.map((r) => [r.lessonId, r]));

    const moduleMap = new Map<string, typeof manifests>();
    for (const m of manifests) {
      const arr = moduleMap.get(m.moduleId) ?? [];
      arr.push(m);
      moduleMap.set(m.moduleId, arr);
    }

    const modules = Array.from(moduleMap.entries()).map(([moduleId, lessons]) => {
      const completedCount = lessons.filter(
        (l) => progressMap.get(l.id)?.status === 'completed',
      ).length;
      const unlockedCount = lessons.filter((l) => {
        const status = progressMap.get(l.id)?.status;
        return status === 'unlocked' || status === 'completed';
      }).length;
      return {
        moduleId,
        title: deriveModuleTitle(moduleId),
        lessonCount: lessons.length,
        completedCount,
        unlockedCount,
        completionPct:
          lessons.length > 0 ? Math.round((completedCount / lessons.length) * 100) : 0,
      };
    });

    const totalLessons = manifests.length;
    const completedLessons = manifests.filter(
      (m) => progressMap.get(m.id)?.status === 'completed',
    ).length;
    const overallPct =
      totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;

    const continueLessonId =
      manifests.find((m) => progressMap.get(m.id)?.status === 'unlocked')?.id ?? null;

    return { modules, totalLessons, completedLessons, overallPct, continueLessonId };
  });
}
