import type { WatchEvent } from '@gsd/shared';

interface BroadcastServer {
  clients: Set<{ readyState: number; send(data: string): void }>;
}

let server: BroadcastServer | null = null;

export function initBroadcast(wsServer: BroadcastServer): void {
  server = wsServer;
}

export function broadcast(event: WatchEvent): void {
  if (!server) return;
  const payload = JSON.stringify(event);
  for (const client of server.clients) {
    if (client.readyState === 1) {
      client.send(payload);
    }
  }
}
