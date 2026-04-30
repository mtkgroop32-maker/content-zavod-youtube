import type { FastifyInstance } from 'fastify';
import type { GSDContextState } from '@gsd/shared';
import { readGSDContext } from '../state/reader.js';
import { getPlanningDir } from '../watcher/index.js';

export async function contextRoutes(app: FastifyInstance): Promise<void> {
  app.get<{ Reply: GSDContextState }>('/api/context', async () => {
    return readGSDContext(getPlanningDir());
  });
}
