export type UnlockRule = {
    type: 'manual';
} | {
    type: 'file_exists';
    path: string;
} | {
    type: 'file_matches_pattern';
    path: string;
    contains?: string;
    matches?: string;
} | {
    type: 'git_commit_exists';
    messagePattern: string;
    sinceLesson?: string;
} | {
    type: 'context_state';
    field: 'phase' | 'budget' | 'task_complete';
    value: string | number;
} | {
    type: 'composite';
    operator: 'AND' | 'OR';
    rules: UnlockRule[];
};
export type UnlockRuleType = UnlockRule['type'];
//# sourceMappingURL=unlock.d.ts.map