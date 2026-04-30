import { create } from 'zustand';
import { useQuery } from '@tanstack/react-query';
import type { GSDContextState } from '@gsd/shared';
import { fetchContext } from '../api/context.js';

interface ContextState {
  context: GSDContextState | null;
  setContext: (ctx: GSDContextState) => void;
}

export const useContextStore = create<ContextState>((set) => ({
  context: null,
  setContext: (ctx) => set({ context: ctx }),
}));

export function useGSDContext() {
  return useQuery<GSDContextState>({
    queryKey: ['context'],
    queryFn: async () => {
      const ctx = await fetchContext();
      useContextStore.getState().setContext(ctx);
      return ctx;
    },
    refetchInterval: 5_000,
    staleTime: 4_000,
  });
}
