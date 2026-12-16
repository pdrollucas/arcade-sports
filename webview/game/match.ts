import type { Side } from './court.js';
import type { Point } from './referee.js';

export type Phase = 'serving' | 'playing' | 'over';

export const START_LIVES = 3;
const SERVE_DELAY = 1.2; // seconds between points
const SERVE_HOLD = 0.5; // the ball goes back to the server's racket for the last seconds

/** Score, lives and the flow between points. It does not know how a point is played. */
export class Match {
  score = 0;
  lives = START_LIVES;
  phase: Phase = 'serving';
  /** How the last point ended, until the next serve. */
  lastPoint: Point | null = null;
  private serveTimer = SERVE_DELAY;

  constructor(public server: Side) {}

  /** True while the ball should sit on the server's racket. */
  get ballOnRacket(): boolean {
    return this.serveTimer < SERVE_HOLD;
  }

  /** Counts down to the serve. Returns true when it is time to serve. */
  tickServe(dt: number): boolean {
    this.serveTimer -= dt;
    return this.serveTimer <= 0;
  }

  startRally(): void {
    this.phase = 'playing';
    this.lastPoint = null;
  }

  /** Registers a point. The winner serves next. */
  award(point: Point): void {
    if (point.winner === 'player') this.score++;
    else this.lives--;
    this.server = point.winner;
    this.lastPoint = point;

    if (this.lives <= 0) {
      this.phase = 'over';
    } else {
      this.phase = 'serving';
      this.serveTimer = SERVE_DELAY;
    }
  }
}
