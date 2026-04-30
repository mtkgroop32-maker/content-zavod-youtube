import { existsSync, statSync, readFileSync } from 'fs';
import { join } from 'path';
import { db } from '../db/client.js';
import { lessonProgress, unlockEvents } from '../db/schema.js';
import { getAllManifests } from '../manifests/loader.js';
import { broadcast } from '../ws/broadcast.js';
import type { UnlockRule } from '@gsd/shared';

/**
 * Pure function — evaluates an UnlockRule against the current filesystem.
 *
 * - 'manual': always false (handled by seedFirstLesson, not re-evaluated)
 * - 'file_exists': checks the path is a regular file that exists
 * - 'file_matches_pattern': file must exist; content must satisfy contains/matches
 * - 'composite AND': all sub-rules must be true
 * - 'composite OR': at least one sub-rule must be true
 * - 'git_commit_exists', 'context_state': deferred — return false
 */
export function evaluateRule(rule: UnlockRule, planningDir: string): boolean {
  switch (rule.type) {
    case 'manual':
      return false;

    case 'file_exists': {
      const full = join(planningDir, rule.path);
      try {
        return existsSync(full) && statSync(full).isFile();
      } catch {
        return false;
      }
    }

    case 'file_matches_pattern': {
      const full = join(planningDir, rule.path);
      try {
        if (!existsSync(full) || !statSync(full).isFile()) return false;
        const content = readFileSync(full, 'utf-8');
        if (rule.contains !== undefined && !content.includes(rule.contains)) return false;
        if (rule.matches !== undefined && !new RegExp(rule.matches, 'u').test(content)) return false;
        return true;
      } catch {
        return false;
      }
    }

    case 'composite':
      if (rule.operator === 'AND') {
        return rule.rules.every((r) => evaluateRule(r, planningDir));
      }
      return rule.rules.some((r) => evaluateRule(r, planningDir));

    case 'git_commit_exists':
    case 'context_state':
      return false;
  }
}

/**
 * Evaluates all locked lessons against the current filesystem state.
 * For each lesson that should now be unlocked:
 *   1. Upserts lesson_progress to status='unlocked'
 *   2. Appends an unlock_events row
 *   3. Broadcasts LESSON_UNLOCKED to all connected WebSocket clients
 *
 * Safe to call at startup (no WebSocket clients yet — broadcast is a no-op).
 * Safe to call on every file change event (idempotent: skips already-unlocked lessons).
 */
export function checkAndUnlock(planningDir: string): void {
  const manifests = getAllManifests();
  if (manifests.length === 0) return;

  const rows = db.select().from(lessonProgress).all();
  const progressMap = new Map(rows.map((r) => [r.lessonId, r]));

  for (const manifest of manifests) {
    const currentStatus = progressMap.get(manifest.id)?.status ?? 'locked';
    if (currentStatus !== 'locked') continue;
    if (manifest.unlockRule.type === 'manual') continue;

    const shouldUnlock = evaluateRule(manifest.unlockRule, planningDir);
    if (!shouldUnlock) continue;

    const now = Date.now();
    const evidence = `watcher:${manifest.unlockRule.type}`;

    db.insert(lessonProgress)
      .values({
        lessonId: manifest.id,
        status: 'unlocked',
        unlockedAt: now,
        completedAt: null,
        evidence,
      })
      .onConflictDoUpdate({
        target: lessonProgress.lessonId,
        set: { status: 'unlocked', unlockedAt: now, evidence },
      })
      .run();

    db.insert(unlockEvents)
      .values({
        lessonId: manifest.id,
        ruleType: manifest.unlockRule.type,
        evidence,
        detectedAt: now,
      })
      .run();

    broadcast({ type: 'LESSON_UNLOCKED', lessonId: manifest.id, evidence, timestamp: now });

    console.info(`[unlock-engine] Lesson "${manifest.id}" unlocked (rule: ${manifest.unlockRule.type})`);
  }
}
