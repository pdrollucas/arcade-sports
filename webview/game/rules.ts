import type { Sport } from './sports.js';

/** What changes from one sport to another (colors live in themes.ts). */
export interface Rules {
  /** How many times the ball may bounce on the floor before the racket. Volleyball: 0. */
  floorBounces: number;
  /** Padel: the ball bounces off the side and back walls. Otherwise it is "out" past the lines. */
  walls: boolean;
  /** Higher gravity = higher, floatier lobs. */
  gravity: number;
  /**
   * Where a shot first lands, as a distance from the receiver's baseline (0 = baseline, 0.5 = net).
   * `shortness` goes from 0 (deep) to 1 (drop shot).
   */
  landing(shortness: number): number;
}

export const RULES: Record<Sport, Rules> = {
  // The ball must be returned in the air: it lands just behind the receiver's racket.
  volleyball: { floorBounces: 0, walls: false, gravity: 3.4, landing: () => 0.04 },
  tennis: { floorBounces: 1, walls: false, gravity: 2.2, landing: (s) => 0.15 + 0.33 * s },
  padel: { floorBounces: 1, walls: true, gravity: 2.0, landing: (s) => 0.15 + 0.33 * s },
};
