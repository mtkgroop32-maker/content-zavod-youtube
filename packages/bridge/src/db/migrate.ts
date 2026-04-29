import { db } from './client.js';
import { sql } from 'drizzle-orm';

export function runMigrations(): void {
  db.run(sql`
    CREATE TABLE IF NOT EXISTS lesson_progress (
      lesson_id    TEXT PRIMARY KEY,
      status       TEXT NOT NULL DEFAULT 'locked',
      unlocked_at  INTEGER,
      completed_at INTEGER,
      evidence     TEXT
    )
  `);

  db.run(sql`
    CREATE TABLE IF NOT EXISTS unlock_events (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      lesson_id   TEXT NOT NULL,
      rule_type   TEXT NOT NULL,
      evidence    TEXT NOT NULL,
      detected_at INTEGER NOT NULL
    )
  `);

  db.run(sql`
    CREATE TABLE IF NOT EXISTS context_snapshot (
      id         INTEGER PRIMARY KEY,
      state      TEXT NOT NULL,
      updated_at INTEGER NOT NULL
    )
  `);
}
