import type { DashboardData } from '@gsd/shared';

const BASE = 'http://localhost:7340';

export async function fetchDashboard(): Promise<DashboardData> {
  const res = await fetch(`${BASE}/api/dashboard`);
  if (!res.ok) throw new Error(`dashboard fetch failed: ${res.status}`);
  return res.json() as Promise<DashboardData>;
}
