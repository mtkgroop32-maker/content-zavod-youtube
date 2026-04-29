import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const lessonProgress = sqliteTable('lesson_progress', {
  lessonId: text('lesson_id').primaryKey(),
  status: text('status').notNull().default('locked'),
  unlockedAt: integer('unlocked_at'),
  completedAt: integer('completed_at'),
  evidence: text('evidence'),
});

export const unlockEvents = sqliteTable('unlock_events', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  lessonId: text('lesson_id').notNull(),
  ruleType: text('rule_type').notNull(),
  evidence: text('evidence').notNull(),
  detectedAt: integer('detected_at').notNull(),
});

export const contextSnapshot = sqliteTable('context_snapshot', {
  id: integer('id').primaryKey(),
  state: text('state').notNull(),
  updatedAt: integer('updated_at').notNull(),
});

export type LessonProgressRow = typeof lessonProgress.$inferSelect;
export type NewLessonProgressRow = typeof lessonProgress.$inferInsert;
export type UnlockEventRow = typeof unlockEvents.$inferSelect;
export type NewUnlockEventRow = typeof unlockEvents.$inferInsert;
export type ContextSnapshotRow = typeof contextSnapshot.$inferSelect;
