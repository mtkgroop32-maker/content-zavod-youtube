import { z } from 'zod';
const UnlockRuleBase = z.discriminatedUnion('type', [
    z.object({ type: z.literal('manual') }),
    z.object({ type: z.literal('file_exists'), path: z.string() }),
    z.object({
        type: z.literal('file_matches_pattern'),
        path: z.string(),
        contains: z.string().optional(),
        matches: z.string().optional(),
    }),
    z.object({
        type: z.literal('git_commit_exists'),
        messagePattern: z.string(),
        sinceLesson: z.string().optional(),
    }),
    z.object({
        type: z.literal('context_state'),
        field: z.enum(['phase', 'budget', 'task_complete']),
        value: z.union([z.string(), z.number()]),
    }),
]);
export const UnlockRuleSchema = z.lazy(() => z.union([
    UnlockRuleBase,
    z.object({
        type: z.literal('composite'),
        operator: z.enum(['AND', 'OR']),
        rules: z.array(UnlockRuleSchema),
    }),
]));
export const TaskItemSchema = z.object({
    id: z.string(),
    text: z.string(),
    completed: z.boolean(),
    indent: z.number().int().min(0),
});
export const GSDContextStateSchema = z.object({
    activePhase: z.string(),
    phaseNumber: z.number().int().min(0),
    contextBudget: z.number().int().min(0).max(100),
    tasks: z.array(TaskItemSchema),
    lastUpdated: z.string(),
    rawPath: z.string(),
});
export const LessonManifestSchema = z.object({
    id: z.string(),
    moduleId: z.string(),
    order: z.number().int().positive(),
    title: z.string(),
    description: z.string(),
    track: z.enum(['gsd', 'coding', 'combined']),
    estimatedMinutes: z.number().int().positive(),
    unlockRule: UnlockRuleSchema,
    unlockDescription: z.string(),
    tags: z.array(z.string()),
});
export const ModuleManifestSchema = z.object({
    id: z.string(),
    title: z.string(),
    description: z.string(),
    track: z.enum(['gsd', 'coding', 'combined']),
    lessonIds: z.array(z.string()),
});
export const ProgressRecordSchema = z.object({
    lessonId: z.string(),
    status: z.enum(['locked', 'unlocked', 'completed']),
    unlockedAt: z.number().nullable(),
    completedAt: z.number().nullable(),
    evidence: z.string().nullable(),
});
export const ModuleStatSchema = z.object({
    moduleId: z.string(),
    title: z.string(),
    lessonCount: z.number().int().min(0),
    completedCount: z.number().int().min(0),
    unlockedCount: z.number().int().min(0),
    completionPct: z.number().int().min(0).max(100),
});
export const DashboardDataSchema = z.object({
    modules: z.array(ModuleStatSchema),
    totalLessons: z.number().int().min(0),
    completedLessons: z.number().int().min(0),
    overallPct: z.number().int().min(0).max(100),
    continueLessonId: z.string().nullable(),
});
export const WatchEventSchema = z.discriminatedUnion('type', [
    z.object({
        type: z.literal('LESSON_UNLOCKED'),
        lessonId: z.string(),
        evidence: z.string(),
        timestamp: z.number(),
    }),
    z.object({ type: z.literal('LESSON_COMPLETED'), lessonId: z.string(), timestamp: z.number() }),
    z.object({
        type: z.literal('CONTEXT_UPDATED'),
        payload: GSDContextStateSchema,
        timestamp: z.number(),
    }),
    z.object({
        type: z.literal('FILE_CHANGED'),
        path: z.string(),
        event: z.enum(['add', 'change', 'unlink']),
        timestamp: z.number(),
    }),
    z.object({
        type: z.literal('GIT_COMMIT'),
        hash: z.string(),
        message: z.string(),
        timestamp: z.number(),
    }),
    z.object({ type: z.literal('PING') }),
]);
//# sourceMappingURL=index.js.map