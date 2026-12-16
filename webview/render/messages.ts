import type { Point, PointReason } from '../game/referee.js';

export interface PointMessage {
  text: string;
  /** True when the player won the point: the screen celebrates instead of scolding. */
  good: boolean;
}

/** When the player scores, one of these, in turn, so it does not get repetitive. */
const PRAISE = ['NICE!', 'GREAT!', 'AWESOME!', 'WELL PLAYED!'];

/** When the CPU scores, what went wrong. */
const WHAT_WENT_WRONG: Record<PointReason, string> = {
  out: 'OUT!',
  missed: 'MISSED',
  net: 'NET!',
  doubleBounce: 'DOUBLE BOUNCE!',
};

/** What the screen says about a point. `score` is the player's score after the point. */
export function pointMessage(point: Point, score: number): PointMessage {
  if (point.winner === 'player') {
    return { text: PRAISE[Math.max(score - 1, 0) % PRAISE.length], good: true };
  }
  return { text: WHAT_WENT_WRONG[point.reason], good: false };
}
