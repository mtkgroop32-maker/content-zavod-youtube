import type { LessonManifest, ProgressRecord } from '@gsd/shared';

export interface LessonListItem extends LessonManifest {
  status: ProgressRecord['status'];
  unlockedAt: number | null;
  completedAt: number | null;
}

export interface LessonDetailResponse {
  manifest: LessonManifest;
  progress: ProgressRecord;
}

export async function fetchLessons(): Promise<LessonListItem[]> {
  const res = await fetch('/api/lessons');
  if (!res.ok) {
    throw new Error(`GET /api/lessons failed: ${res.status} ${res.statusText}`);
  }
  return res.json() as Promise<LessonListItem[]>;
}

export async function fetchLesson(id: string): Promise<LessonDetailResponse | null> {
  const res = await fetch(`/api/lessons/${encodeURIComponent(id)}`);
  if (res.status === 404) return null;
  if (!res.ok) {
    throw new Error(`GET /api/lessons/${id} failed: ${res.status} ${res.statusText}`);
  }
  return res.json() as Promise<LessonDetailResponse>;
}
