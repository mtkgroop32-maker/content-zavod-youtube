import type { LessonStatus } from './lesson.js';
export interface ProgressRecord {
    lessonId: string;
    status: LessonStatus;
    unlockedAt: number | null;
    completedAt: number | null;
    evidence: string | null;
}
export interface CompletionEvent {
    lessonId: string;
    completedAt: number;
    method: 'manual' | 'auto';
}
//# sourceMappingURL=progress.d.ts.map