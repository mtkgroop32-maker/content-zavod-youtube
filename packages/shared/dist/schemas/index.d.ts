import { z } from 'zod';
export declare const UnlockRuleSchema: z.ZodType;
export declare const TaskItemSchema: z.ZodObject<{
    id: z.ZodString;
    text: z.ZodString;
    completed: z.ZodBoolean;
    indent: z.ZodNumber;
}, "strip", z.ZodTypeAny, {
    id: string;
    text: string;
    completed: boolean;
    indent: number;
}, {
    id: string;
    text: string;
    completed: boolean;
    indent: number;
}>;
export declare const GSDContextStateSchema: z.ZodObject<{
    activePhase: z.ZodString;
    phaseNumber: z.ZodNumber;
    contextBudget: z.ZodNumber;
    tasks: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        text: z.ZodString;
        completed: z.ZodBoolean;
        indent: z.ZodNumber;
    }, "strip", z.ZodTypeAny, {
        id: string;
        text: string;
        completed: boolean;
        indent: number;
    }, {
        id: string;
        text: string;
        completed: boolean;
        indent: number;
    }>, "many">;
    lastUpdated: z.ZodString;
    rawPath: z.ZodString;
}, "strip", z.ZodTypeAny, {
    activePhase: string;
    phaseNumber: number;
    contextBudget: number;
    tasks: {
        id: string;
        text: string;
        completed: boolean;
        indent: number;
    }[];
    lastUpdated: string;
    rawPath: string;
}, {
    activePhase: string;
    phaseNumber: number;
    contextBudget: number;
    tasks: {
        id: string;
        text: string;
        completed: boolean;
        indent: number;
    }[];
    lastUpdated: string;
    rawPath: string;
}>;
export declare const LessonManifestSchema: z.ZodObject<{
    id: z.ZodString;
    moduleId: z.ZodString;
    order: z.ZodNumber;
    title: z.ZodString;
    description: z.ZodString;
    track: z.ZodEnum<["gsd", "coding", "combined"]>;
    estimatedMinutes: z.ZodNumber;
    unlockRule: z.ZodType<any, z.ZodTypeDef, any>;
    unlockDescription: z.ZodString;
    tags: z.ZodArray<z.ZodString, "many">;
}, "strip", z.ZodTypeAny, {
    id: string;
    moduleId: string;
    order: number;
    title: string;
    description: string;
    track: "gsd" | "coding" | "combined";
    estimatedMinutes: number;
    unlockDescription: string;
    tags: string[];
    unlockRule?: any;
}, {
    id: string;
    moduleId: string;
    order: number;
    title: string;
    description: string;
    track: "gsd" | "coding" | "combined";
    estimatedMinutes: number;
    unlockDescription: string;
    tags: string[];
    unlockRule?: any;
}>;
export declare const ModuleManifestSchema: z.ZodObject<{
    id: z.ZodString;
    title: z.ZodString;
    description: z.ZodString;
    track: z.ZodEnum<["gsd", "coding", "combined"]>;
    lessonIds: z.ZodArray<z.ZodString, "many">;
}, "strip", z.ZodTypeAny, {
    id: string;
    title: string;
    description: string;
    track: "gsd" | "coding" | "combined";
    lessonIds: string[];
}, {
    id: string;
    title: string;
    description: string;
    track: "gsd" | "coding" | "combined";
    lessonIds: string[];
}>;
export declare const ProgressRecordSchema: z.ZodObject<{
    lessonId: z.ZodString;
    status: z.ZodEnum<["locked", "unlocked", "completed"]>;
    unlockedAt: z.ZodNullable<z.ZodNumber>;
    completedAt: z.ZodNullable<z.ZodNumber>;
    evidence: z.ZodNullable<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    status: "completed" | "locked" | "unlocked";
    lessonId: string;
    unlockedAt: number | null;
    completedAt: number | null;
    evidence: string | null;
}, {
    status: "completed" | "locked" | "unlocked";
    lessonId: string;
    unlockedAt: number | null;
    completedAt: number | null;
    evidence: string | null;
}>;
export declare const ModuleStatSchema: z.ZodObject<{
    moduleId: z.ZodString;
    title: z.ZodString;
    lessonCount: z.ZodNumber;
    completedCount: z.ZodNumber;
    unlockedCount: z.ZodNumber;
    completionPct: z.ZodNumber;
}, "strip", z.ZodTypeAny, {
    moduleId: string;
    title: string;
    lessonCount: number;
    completedCount: number;
    unlockedCount: number;
    completionPct: number;
}, {
    moduleId: string;
    title: string;
    lessonCount: number;
    completedCount: number;
    unlockedCount: number;
    completionPct: number;
}>;
export declare const DashboardDataSchema: z.ZodObject<{
    modules: z.ZodArray<z.ZodObject<{
        moduleId: z.ZodString;
        title: z.ZodString;
        lessonCount: z.ZodNumber;
        completedCount: z.ZodNumber;
        unlockedCount: z.ZodNumber;
        completionPct: z.ZodNumber;
    }, "strip", z.ZodTypeAny, {
        moduleId: string;
        title: string;
        lessonCount: number;
        completedCount: number;
        unlockedCount: number;
        completionPct: number;
    }, {
        moduleId: string;
        title: string;
        lessonCount: number;
        completedCount: number;
        unlockedCount: number;
        completionPct: number;
    }>, "many">;
    totalLessons: z.ZodNumber;
    completedLessons: z.ZodNumber;
    overallPct: z.ZodNumber;
    continueLessonId: z.ZodNullable<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    modules: {
        moduleId: string;
        title: string;
        lessonCount: number;
        completedCount: number;
        unlockedCount: number;
        completionPct: number;
    }[];
    totalLessons: number;
    completedLessons: number;
    overallPct: number;
    continueLessonId: string | null;
}, {
    modules: {
        moduleId: string;
        title: string;
        lessonCount: number;
        completedCount: number;
        unlockedCount: number;
        completionPct: number;
    }[];
    totalLessons: number;
    completedLessons: number;
    overallPct: number;
    continueLessonId: string | null;
}>;
export declare const WatchEventSchema: z.ZodType;
//# sourceMappingURL=index.d.ts.map