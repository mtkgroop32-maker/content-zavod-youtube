import type { GSDContextState } from './context.js';
export type WatchEvent = {
    type: 'LESSON_UNLOCKED';
    lessonId: string;
    evidence: string;
    timestamp: number;
} | {
    type: 'LESSON_COMPLETED';
    lessonId: string;
    timestamp: number;
} | {
    type: 'CONTEXT_UPDATED';
    payload: GSDContextState;
    timestamp: number;
} | {
    type: 'FILE_CHANGED';
    path: string;
    event: 'add' | 'change' | 'unlink';
    timestamp: number;
} | {
    type: 'GIT_COMMIT';
    hash: string;
    message: string;
    timestamp: number;
} | {
    type: 'PING';
};
export type WatchEventType = WatchEvent['type'];
//# sourceMappingURL=events.d.ts.map