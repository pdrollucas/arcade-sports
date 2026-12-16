import type { Records, Sport } from '../shared/protocol.js';

/** Typed as Records so adding a sport to the shared protocol fails to compile until it is listed here. */
export const emptyRecords = (): Records => ({ volleyball: 0, tennis: 0, padel: 0 });

const SPORTS = Object.keys(emptyRecords());

export function isSport(value: unknown): value is Sport {
  return typeof value === 'string' && SPORTS.includes(value);
}
