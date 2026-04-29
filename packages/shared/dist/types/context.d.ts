export interface TaskItem {
    id: string;
    text: string;
    completed: boolean;
    indent: number;
}
export interface GSDContextState {
    activePhase: string;
    phaseNumber: number;
    contextBudget: number;
    tasks: TaskItem[];
    lastUpdated: string;
    rawPath: string;
}
//# sourceMappingURL=context.d.ts.map