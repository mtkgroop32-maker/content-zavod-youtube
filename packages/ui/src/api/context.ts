import type { GSDContextState } from '@gsd/shared';

const BASE = 'http://localhost:7340';

export async function fetchContext(): Promise<GSDContextState> {
  const res = await fetch(`${BASE}/api/context`);
  if (!res.ok) throw new Error(`context fetch failed: ${res.status}`);
  return res.json() as Promise<GSDContextState>;
}
