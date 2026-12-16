import type { PointReason } from '../game/referee.js';

/** What the screen says about how a point ended. */
export const POINT_MESSAGES: Record<PointReason, string> = {
  out: 'OUT!',
  missed: 'MISSED',
  net: 'NET!',
  doubleBounce: 'DOUBLE BOUNCE!',
};
