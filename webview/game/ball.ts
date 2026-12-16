import { clamp, WALL_X, WALL_Y } from './court.js';

/** What the renderer and the referee may look at. */
export interface BallState {
  readonly x: number;
  readonly y: number;
  /** Height above the floor. */
  readonly z: number;
  readonly vx: number;
  readonly vy: number;
  readonly vz: number;
}

export interface Launch {
  /** The racket line the ball leaves from. */
  fromY: number;
  /** Where the ball should first touch the floor. */
  landingY: number;
  /** Speed along y (constant during the flight). */
  speed: number;
  sideSpeed: number;
  gravity: number;
  /** Aim the shot so it lands inside the side lines. */
  keepInside: boolean;
}

const HIT_HEIGHT = 0.08;
const BOUNCE_RESTITUTION = 0.7;
const WALL_RESTITUTION = 0.75;
const INSIDE_MARGIN = 0.05;

/** The ball's physics. It knows nothing about rules or players. */
export class Ball implements BallState {
  x = 0.5;
  y = 0.5;
  z = 0;
  vx = 0;
  vy = 0;
  vz = 0;

  /** Rests the ball at a racket. */
  placeAt(x: number, y: number): void {
    this.x = x;
    this.y = y;
    this.z = HIT_HEIGHT;
    this.vx = this.vy = this.vz = 0;
  }

  /** Freezes the ball on the floor. */
  stop(): void {
    this.vx = this.vy = this.vz = 0;
    this.z = 0;
  }

  /**
   * Launches the ball in an arc. It travels at constant speed along y, and the vertical speed is
   * picked so that it touches the floor exactly at `landingY`.
   */
  launch(l: Launch): void {
    this.y = l.fromY;
    this.z = HIT_HEIGHT;
    this.vy = Math.sign(l.landingY - l.fromY) * l.speed;
    this.vx = l.sideSpeed;
    const flightTime = Math.abs(l.landingY - l.fromY) / l.speed;
    if (l.keepInside) {
      const landingX = clamp(this.x + this.vx * flightTime, INSIDE_MARGIN, 1 - INSIDE_MARGIN);
      this.vx = (landingX - this.x) / flightTime;
    }
    this.vz = (0.5 * l.gravity * flightTime * flightTime - this.z) / flightTime;
  }

  advance(dt: number, gravity: number): void {
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.z += this.vz * dt;
    this.vz -= gravity * dt;
  }

  /** True if the ball is coming down onto the floor; it is then put exactly on it. */
  touchFloor(): boolean {
    if (this.z > 0 || this.vz >= 0) return false;
    this.z = 0;
    return true;
  }

  bounce(): void {
    this.vz = -this.vz * BOUNCE_RESTITUTION;
  }

  /** Padel: bounces the ball off the walls around the court. */
  reflectOffWalls(): void {
    if (this.x < -WALL_X) {
      this.x = -WALL_X;
      this.vx = Math.abs(this.vx);
    } else if (this.x > 1 + WALL_X) {
      this.x = 1 + WALL_X;
      this.vx = -Math.abs(this.vx);
    }
    if (this.y > 1 + WALL_Y) {
      this.y = 1 + WALL_Y;
      this.vy = -Math.abs(this.vy) * WALL_RESTITUTION;
    } else if (this.y < -WALL_Y) {
      this.y = -WALL_Y;
      this.vy = Math.abs(this.vy) * WALL_RESTITUTION;
    }
  }
}
