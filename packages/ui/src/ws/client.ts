import { WatchEventSchema } from '@gsd/shared';
import type { WatchEvent } from '@gsd/shared';
import { queryClient } from '../lib/queryClient.js';
import { useLessonStore } from '../stores/lessonStore.js';
import { useContextStore } from '../stores/contextStore.js';

const WS_URL = 'ws://localhost:7340/ws';
const RECONNECT_DELAY_MS = 5_000;

let socket: WebSocket | null = null;
let reconnectTimer: ReturnType<typeof setTimeout> | null = null;

export function initWebSocket(): void {
  connect();
}

function connect(): void {
  if (
    socket?.readyState === WebSocket.CONNECTING ||
    socket?.readyState === WebSocket.OPEN
  ) {
    return;
  }

  socket = new WebSocket(WS_URL);

  socket.onmessage = (event: MessageEvent<string>) => {
    let payload: unknown;
    try {
      payload = JSON.parse(event.data) as unknown;
    } catch {
      return;
    }
    const parsed = WatchEventSchema.safeParse(payload);
    if (!parsed.success) return;
    handleEvent(parsed.data);
  };

  socket.onclose = () => {
    if (reconnectTimer !== null) clearTimeout(reconnectTimer);
    reconnectTimer = setTimeout(connect, RECONNECT_DELAY_MS);
  };

  socket.onerror = () => {
    socket?.close();
  };
}

function handleEvent(event: WatchEvent): void {
  switch (event.type) {
    case 'LESSON_UNLOCKED': {
      useLessonStore.getState().setProgress({
        lessonId: event.lessonId,
        status: 'unlocked',
        unlockedAt: event.timestamp,
        completedAt: null,
        evidence: event.evidence,
      });
      void queryClient.invalidateQueries({ queryKey: ['lessons'] });
      void queryClient.invalidateQueries({ queryKey: ['lesson', event.lessonId] });
      break;
    }
    case 'CONTEXT_UPDATED': {
      useContextStore.getState().setContext(event.payload);
      void queryClient.invalidateQueries({ queryKey: ['context'] });
      break;
    }
    case 'PING':
      break;
    default:
      break;
  }
}
