import { BALL_RADIUS, clamp } from './court.js';
import { Random, randomSigned } from './random.js';

export const HALF_WIDTH = 0.1; // half the racket width
export const RACKET_REACH = HALF_WIDTH + BALL_RADIUS;

/** How a racket sends the ball back. */
export interface Shot {
  /** Side angle, from -1 to 1. */
  offset: number;
  /** How short the shot lands, from 0 (deep) to 1 (drop shot). */
  shortness: number;
  /** Aim so the ball never lands outside the lines. */
  keepInside: boolean;
}

const SERVE_OFFSET = 0.3;
const SERVE_SHORTNESS = 0.3;

/** A gentle shot with a bit of random angle. */
export const serveShot = (random: Random): Shot => ({
  offset: randomSigned(random) * SERVE_OFFSET,
  shortness: SERVE_SHORTNESS,
  keepInside: false,
});

/** A racket on its line. It can slide along the whole court width. */
export class Racket {
  x = 0.5;

  moveToward(target: number, maxStep: number): void {
    this.x = clamp(this.x + clamp(target - this.x, -maxStep, maxStep), 0, 1);
  }

  shiftBy(delta: number): void {
    this.x = clamp(this.x + delta, 0, 1);
  }

  reaches(ballX: number): boolean {
    return Math.abs(ballX - this.x) <= RACKET_REACH;
  }

  /** Hitting the ball with the racket's edge sends it wide, and makes the shot shorter. */
  contactShot(ballX: number): Shot {
    const offset = (ballX - this.x) / RACKET_REACH;
    return { offset, shortness: offset * offset, keepInside: false };
  }
}
