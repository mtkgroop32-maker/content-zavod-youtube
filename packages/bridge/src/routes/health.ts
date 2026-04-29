import type { FastifyInstance } from 'fastify';

interface HealthResponse {
  status: 'OK';
  version: string;
  timestamp: number;
}

export async function healthRoutes(app: FastifyInstance): Promise<void> {
  app.get<{ Reply: HealthResponse }>(
    '/api/health',
    {
      schema: {
        response: {
          200: {
            type: 'object',
            properties: {
              status: { type: 'string', enum: ['OK'] },
              version: { type: 'string' },
              timestamp: { type: 'number' },
            },
            required: ['status', 'version', 'timestamp'],
          },
        },
      },
    },
    async (_request, _reply) => {
      return {
        status: 'OK',
        version: '0.0.1',
        timestamp: Date.now(),
      };
    },
  );
}
