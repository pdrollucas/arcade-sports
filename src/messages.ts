import type { WebviewMessage } from '../shared/protocol.js';
import { isSport } from './sports';

/** Checks a message that arrived from the webview: nothing can be trusted about its shape. */
export function isWebviewMessage(value: unknown): value is WebviewMessage {
  if (typeof value !== 'object' || value === null) return false;
  const message = value as Record<string, unknown>;
  if (message.type === 'ready') return true;
  return message.type === 'gameOver' && isSport(message.sport) && Number.isFinite(message.score);
}
