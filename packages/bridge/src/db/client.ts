import Database from 'better-sqlite3';
import { drizzle } from 'drizzle-orm/better-sqlite3';
import { mkdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import * as schema from './schema.js';

const GSD_DIR = join(homedir(), '.gsd-learning');
export const DB_PATH = process.env['GSD_DB_PATH'] ?? join(GSD_DIR, 'progress.db');

mkdirSync(GSD_DIR, { recursive: true });

const sqlite = new Database(DB_PATH);
sqlite.pragma('journal_mode = WAL');
sqlite.pragma('foreign_keys = ON');

export const db = drizzle(sqlite, { schema });

export type DB = typeof db;
