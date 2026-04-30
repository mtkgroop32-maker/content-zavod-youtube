import { create } from 'zustand';
import { useQuery } from '@tanstack/react-query';
import { fetchLessons, fetchLesson } from '../api/lessons.js';
import type { LessonListItem, LessonDetailResponse } from '../api/lessons.js';
import type { ProgressRecord } from '@gsd/shared';

interface LessonStoreState {
  progressMap: Map<string, ProgressRecord>;
  hydrateProgress: (lessons: LessonListItem[]) => void;
  setProgress: (record: ProgressRecord) => void;
  getStatus: (lessonId: string) => ProgressRecord['status'];
}

export const useLessonStore = create<LessonStoreState>((set, get) => ({
  progressMap: new Map(),

  hydrateProgress: (lessons) => {
    const map = new Map<string, ProgressRecord>();
    for (const lesson of lessons) {
      map.set(lesson.id, {
        lessonId: lesson.id,
        status: lesson.status,
        unlockedAt: lesson.unlockedAt,
        completedAt: lesson.completedAt,
        evidence: null,
      });
    }
    set({ progressMap: map });
  },

  setProgress: (record) => {
    set((state) => {
      const next = new Map(state.progressMap);
      next.set(record.lessonId, record);
      return { progressMap: next };
    });
  },

  getStatus: (lessonId) => {
    return get().progressMap.get(lessonId)?.status ?? 'locked';
  },
}));

export function useLessons(): {
  lessons: LessonListItem[];
  isLoading: boolean;
  isError: boolean;
  error: Error | null;
} {
  const hydrateProgress = useLessonStore((s) => s.hydrateProgress);

  const { data, isLoading, isError, error } = useQuery<LessonListItem[], Error>({
    queryKey: ['lessons'],
    queryFn: async () => {
      const lessons = await fetchLessons();
      hydrateProgress(lessons);
      return lessons;
    },
    staleTime: 30_000,
  });

  return {
    lessons: data ?? [],
    isLoading,
    isError,
    error: error ?? null,
  };
}

export function useLesson(lessonId: string): {
  data: LessonDetailResponse | null;
  isLoading: boolean;
  isError: boolean;
} {
  const { data, isLoading, isError } = useQuery<LessonDetailResponse | null, Error>({
    queryKey: ['lesson', lessonId],
    queryFn: () => fetchLesson(lessonId),
    staleTime: 60_000,
    enabled: Boolean(lessonId),
  });

  return { data: data ?? null, isLoading, isError };
}
