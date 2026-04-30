import { useQuery } from '@tanstack/react-query';
import type { DashboardData } from '@gsd/shared';
import { fetchDashboard } from '../api/dashboard.js';

export function useDashboard() {
  return useQuery<DashboardData>({
    queryKey: ['dashboard'],
    queryFn: fetchDashboard,
    refetchInterval: 30_000,
    staleTime: 20_000,
  });
}
