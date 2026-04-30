// Types
export type { UnlockRule, UnlockRuleType } from './types/unlock.js';
export type { LessonManifest, ModuleManifest, LessonTrack, LessonStatus } from './types/lesson.js';
export type { ProgressRecord, CompletionEvent } from './types/progress.js';
export type { GSDContextState, TaskItem } from './types/context.js';
export type { WatchEvent, WatchEventType } from './types/events.js';
export type { ModuleStat, DashboardData } from './types/dashboard.js';

// Schemas (runtime — Zod)
export {
  UnlockRuleSchema,
  LessonManifestSchema,
  ModuleManifestSchema,
  TaskItemSchema,
  GSDContextStateSchema,
  ProgressRecordSchema,
  WatchEventSchema,
  ModuleStatSchema,
  DashboardDataSchema,
} from './schemas/index.js';

export const SHARED_VERSION = '0.0.1';
