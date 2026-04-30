import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { GSDContextState, TaskItem } from '@gsd/shared';

export function readGSDContext(planningDir: string): GSDContextState {
  const rawPath = join(planningDir, 'STATE.md');
  let raw: string;
  try {
    raw = readFileSync(rawPath, 'utf8');
  } catch {
    return emptyContext(rawPath);
  }

  const phaseMatch = raw.match(/\*\*Current Phase:\*\*\s+(\d+)\s+[—–-]\s+(.+)/);
  const phaseNumber = phaseMatch?.[1] != null ? parseInt(phaseMatch[1], 10) : 0;
  const activePhase = phaseMatch?.[2]?.trim() ?? 'Unknown';

  const budgetMatch = raw.match(/\*\*Context Budget:\*\*\s+(\d+)/);
  const rawBudget = budgetMatch?.[1] != null ? parseInt(budgetMatch[1], 10) : 0;
  const contextBudget = Math.min(100, Math.max(0, rawBudget));

  const tasks: TaskItem[] = [];
  const tasksMatch = raw.match(/## Current Tasks\r?\n([\s\S]*?)(?:\r?\n---|\r?\n##|$)/);
  if (tasksMatch?.[1] != null) {
    const lines = tasksMatch[1].split(/\r?\n/);
    let idx = 0;
    for (const line of lines) {
      const m = line.match(/^(\s*)- \[([ x])\]\s+(.+)/);
      if (m?.[1] == null || m[2] == null || m[3] == null) continue;
      tasks.push({
        id: `task-${idx++}`,
        text: m[3].trim(),
        completed: m[2] === 'x',
        indent: Math.floor(m[1].length / 2),
      });
    }
  }

  return {
    activePhase,
    phaseNumber,
    contextBudget,
    tasks,
    lastUpdated: new Date().toISOString(),
    rawPath,
  };
}

function emptyContext(rawPath: string): GSDContextState {
  return {
    activePhase: 'Unknown',
    phaseNumber: 0,
    contextBudget: 0,
    tasks: [],
    lastUpdated: new Date().toISOString(),
    rawPath,
  };
}
