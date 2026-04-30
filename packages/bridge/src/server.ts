import Fastify from 'fastify';
import cors from '@fastify/cors';
import websocket from '@fastify/websocket';
import { resolve } from 'node:path';
import { healthRoutes } from './routes/health.js';
import { lessonRoutes, seedFirstLesson } from './routes/lessons.js';
import { contextRoutes } from './routes/context.js';
import { dashboardRoutes } from './routes/dashboard.js';
import { loadAllManifests } from './manifests/loader.js';
import { runMigrations } from './db/migrate.js';
import { initBroadcast, broadcast } from './ws/broadcast.js';
import { startWatcher, stopWatcher, getPlanningDir } from './watcher/index.js';
import { checkAndUnlock } from './unlock/engine.js';
import { readGSDContext } from './state/reader.js';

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
  await app.register(contextRoutes);
  await app.register(dashboardRoutes);

  return app;
}

const isMain =
  process.argv[1] !== undefined &&
  (process.argv[1].endsWith('server.ts') || process.argv[1].endsWith('server.js'));

if (isMain) {
  const app = await createServer();
  const planningDir = getPlanningDir();

  // 1. DB migrations
  runMigrations();
  app.log.info('Database migrations complete');

  // 2. Load lesson manifests into memory cache
  const manifestCount = loadAllManifests();
  app.log.info(`Loaded ${manifestCount} lesson manifest(s)`);

  // 3. Seed first lesson as unlocked (idempotent)
  seedFirstLesson();
  app.log.info('First lesson seed complete');

  // 4. Evaluate existing filesystem state — unlocks lessons silently (no WS clients yet)
  checkAndUnlock(planningDir);
  app.log.info('Initial unlock check complete');

  // 5. Start file watcher — fires on every subsequent file change in planningDir
  startWatcher((event, filePath) => {
    broadcast({
      type: 'FILE_CHANGED',
      path: filePath,
      event,
      timestamp: Date.now(),
    });
    checkAndUnlock(planningDir);

    if (resolve(filePath) === resolve(planningDir, 'STATE.md')) {
      const context = readGSDContext(planningDir);
      broadcast({ type: 'CONTEXT_UPDATED', payload: context, timestamp: Date.now() });
    }
  });
  app.log.info(`File watcher started on ${planningDir}`);

  const shutdown = async (signal: string) => {
    app.log.info({ signal }, 'Received shutdown signal — closing server');
    try {
      await stopWatcher();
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
    // 6. Initialize broadcast module now that WebSocket server is live
    await app.listen({ port: PORT, host: HOST });
    initBroadcast(app.websocketServer);
    app.log.info(`GSD Bridge daemon listening on http://${HOST}:${PORT}`);
    app.log.info('WebSocket broadcast initialized');
  } catch (err) {
    app.log.fatal({ err }, 'Failed to start server');
    process.exit(1);
  }
}
