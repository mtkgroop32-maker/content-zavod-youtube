import Fastify from 'fastify';
import cors from '@fastify/cors';
import websocket from '@fastify/websocket';
import { healthRoutes } from './routes/health.js';
import { lessonRoutes, seedFirstLesson } from './routes/lessons.js';
import { loadAllManifests } from './manifests/loader.js';
import { runMigrations } from './db/migrate.js';
import { initBroadcast } from './ws/broadcast.js';

const PORT = parseInt(process.env['GSD_BRIDGE_PORT'] ?? '7340', 10);
const HOST = '127.0.0.1';

export async function createServer() {
  const isDev = process.env['NODE_ENV'] !== 'production';
  const app = Fastify({
    logger: isDev
      ? {
          level: 'debug',
          transport: { target: 'pino-pretty', options: { colorize: true } },
        }
      : { level: 'info' },
  });

  await app.register(cors, {
    origin: (origin, cb) => {
      const allowed = ['http://localhost:5173'];
      if (origin === undefined || allowed.includes(origin)) {
        cb(null, true);
      } else {
        cb(new Error('Not allowed by CORS'), false);
      }
    },
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    credentials: true,
  });

  await app.register(websocket);

  app.get('/ws', { websocket: true }, (socket) => {
    socket.send(JSON.stringify({ type: 'PING' }));
  });

  await app.register(healthRoutes);
  await app.register(lessonRoutes);

  return app;
}

const isMain =
  process.argv[1] !== undefined &&
  (process.argv[1].endsWith('server.ts') || process.argv[1].endsWith('server.js'));

if (isMain) {
  const app = await createServer();

  runMigrations();
  app.log.info('Database migrations complete');

  const manifestCount = loadAllManifests();
  app.log.info(`Loaded ${manifestCount} lesson manifest(s)`);

  seedFirstLesson();
  app.log.info('First lesson seed complete');

  const shutdown = async (signal: string) => {
    app.log.info({ signal }, 'Received shutdown signal — closing server');
    try {
      await app.close();
      app.log.info('Server closed cleanly');
      process.exit(0);
    } catch (err) {
      app.log.error({ err }, 'Error during shutdown');
      process.exit(1);
    }
  };

  process.on('SIGINT', () => void shutdown('SIGINT'));
  process.on('SIGTERM', () => void shutdown('SIGTERM'));

  try {
    await app.listen({ port: PORT, host: HOST });
    initBroadcast(app.websocketServer);
    app.log.info(`GSD Bridge daemon listening on http://${HOST}:${PORT}`);
    app.log.info('WebSocket broadcast initialized');
  } catch (err) {
    app.log.fatal({ err }, 'Failed to start server');
    process.exit(1);
  }
}
