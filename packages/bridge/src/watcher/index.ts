import { watch } from 'chokidar';
import type { FSWatcher } from 'chokidar';
import { homedir } from 'os';
import { join, resolve } from 'path';

export type WatchEventKind = 'add' | 'change' | 'unlink';
export type WatchCallback = (event: WatchEventKind, filePath: string) => void;

const planningDir = resolve(process.env['GSD_PLANNING_DIR'] ?? join(homedir(), '.planning'));

let activeWatcher: FSWatcher | null = null;
const debounceTimers = new Map<string, ReturnType<typeof setTimeout>>();

/** Returns the absolute path of the directory being watched. */
export function getPlanningDir(): string {
  return planningDir;
}

/**
 * Starts watching planningDir recursively.
 *
 * Each (event, path) pair is debounced 300ms per file path — rapid saves
 * to the same file collapse into a single callback invocation.
 *
 * ignoreInitial: true — startup enumeration is handled by checkAndUnlock(),
 * not by chokidar events, to avoid event storms on startup.
 */
export function startWatcher(callback: WatchCallback): FSWatcher {
  if (activeWatcher) {
    throw new Error('[watcher] startWatcher called while a watcher is already active');
  }

  activeWatcher = watch(planningDir, {
    persistent: true,
    ignoreInitial: true,
    depth: 10,
    awaitWriteFinish: { stabilityThreshold: 100, pollInterval: 50 },
  });

  const handleEvent = (event: WatchEventKind, rawPath: string) => {
    const existing = debounceTimers.get(rawPath);
    if (existing !== undefined) clearTimeout(existing);
    debounceTimers.set(
      rawPath,
      setTimeout(() => {
        debounceTimers.delete(rawPath);
        callback(event, rawPath);
      }, 300),
    );
  };

  activeWatcher.on('add', (p) => handleEvent('add', p));
  activeWatcher.on('change', (p) => handleEvent('change', p));
  activeWatcher.on('unlink', (p) => handleEvent('unlink', p));

  activeWatcher.on('error', (err) => {
    console.error('[watcher] chokidar error:', err);
  });

  return activeWatcher;
}

/** Stops the active watcher and clears all pending debounce timers. */
export async function stopWatcher(): Promise<void> {
  for (const timer of debounceTimers.values()) {
    clearTimeout(timer);
  }
  debounceTimers.clear();

  if (activeWatcher) {
    await activeWatcher.close();
    activeWatcher = null;
  }
}
