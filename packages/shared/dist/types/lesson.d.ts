import type { UnlockRule } from './unlock.js';
export type LessonTrack = 'gsd' | 'coding' | 'combined';
export type LessonStatus = 'locked' | 'unlocked' | 'completed';
export interface LessonManifest {
    id: string;
    moduleId: string;
    order: number;
    title: string;
    description: string;
    track: LessonTrack;
    estimatedMinutes: number;
    unlockRule: UnlockRule;
    unlockDescription: string;
    tags: string[];
}
export interface ModuleManifest {
    id: string;
    title: string;
    description: string;
    track: LessonTrack;
    lessonIds: string[];
}
//# sourceMappingURL=lesson.d.ts.map