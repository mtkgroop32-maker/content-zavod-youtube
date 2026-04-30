export interface ModuleStat {
  moduleId: string;
  title: string;
  lessonCount: number;
  completedCount: number;
  unlockedCount: number;
  completionPct: number;
}

export interface DashboardData {
  modules: ModuleStat[];
  totalLessons: number;
  completedLessons: number;
  overallPct: number;
  continueLessonId: string | null;
}
