import type { Records, Sport } from '../../shared/protocol.js';

export type { Records, Sport };

/** Typed as Records so adding a sport to the shared protocol fails to compile until it is listed here. */
export const emptyRecords = (): Records => ({ volleyball: 0, tennis: 0, padel: 0 });

/** In menu order. */
export const SPORTS = Object.keys(emptyRecords()) as Sport[];
