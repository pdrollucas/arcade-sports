// Pure game logic (no DOM). Court coordinates: x and y from 0 to 1, z is the ball's height.
// y = 0 is the CPU side (top), y = 1 is the player side (bottom); the net sits at y = 0.5.
// Each hit launches the ball in an arc that lands where the sport's rules say (see rules.ts).

import type { Rules } from './rules.js';

export type Phase = 'serving' | 'playing' | 'over';
export type Side = 'player' | 'cpu';

export interface Controls {
  left: boolean;
  right: boolean;
  /** Mouse position on the court (0..1), or null while the keyboard is in use. */
  pointerX: number | null;
}

export interface GameEvents {
  onChange(score: number, lives: number): void;
  onOver(score: number): void;
}

export interface Ball {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  /** Who has to return the ball next. */
  owner: Side;
  /** Floor bounces since the last hit. */
  bounces: number;
  /** Padel: the ball already came back off a back wall. */
  wallBounced: boolean;
}

export const PLAYER_Y = 0.92;
export const CPU_Y = 0.08;
export const HALF_WIDTH = 0.1; // half the racket width
export const BALL_RADIUS = 0.02;
export const WALL_X = 0.03; // padel walls sit just outside the lines
export const WALL_Y = 0.06;

const START_LIVES = 3;
const SERVE_DELAY = 1.2; // seconds
const SERVE_HOLD = 0.5; // the ball goes back to the server's racket for the last seconds
const BASE_SPEED = 0.7;
const MAX_SIDE_SPEED = 0.55;
const MAX_SPEED_MULTIPLIER = 1.8;
const PLAYER_KEY_SPEED = 1.2;
const PLAYER_POINTER_SPEED = 3;
const HIT_HEIGHT = 0.08;
const BOUNCE_RESTITUTION = 0.7;
const WALL_RESTITUTION = 0.75;

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));
const randomSigned = () => Math.random() * 2 - 1;
const other = (side: Side): Side => (side === 'player' ? 'cpu' : 'player');
const lineOf = (side: Side) => (side === 'player' ? PLAYER_Y : CPU_Y);

export class Game {
  score = 0;
  lives = START_LIVES;
  phase: Phase = 'serving';
  /** Short text about how the last point ended ("OUT!", "MISSED"...). */
  message = '';
  player = { x: 0.5 };
  cpu = { x: 0.5, aim: 0 };
  ball: Ball = { x: 0.5, y: 0.5, z: 0, vx: 0, vy: 0, vz: 0, owner: 'cpu', bounces: 0, wallBounced: false };

  private server: Side = Math.random() < 0.5 ? 'player' : 'cpu';
  private serveTimer = SERVE_DELAY;
  private speedMultiplier = 1;

  constructor(
    private readonly events: GameEvents,
    private readonly rules: Rules,
  ) {
    this.holdBall();
    events.onChange(this.score, this.lives);
  }

  update(dt: number, controls: Controls): void {
    dt = Math.min(dt, 0.05); // avoids big jumps if the tab was in the background
    this.movePlayer(dt, controls);
    if (this.phase === 'over') return;

    this.moveCpu(dt);
    if (this.phase === 'serving') {
      this.serveTimer -= dt;
      if (this.serveTimer < SERVE_HOLD) this.holdBall();
      if (this.serveTimer <= 0) this.serve();
      return;
    }
    this.moveBall(dt);
  }

  // ---------- Rackets ----------

  private movePlayer(dt: number, c: Controls): void {
    const p = this.player;
    if (c.pointerX !== null) {
      const step = PLAYER_POINTER_SPEED * dt;
      p.x += clamp(c.pointerX - p.x, -step, step);
    } else {
      p.x += ((c.right ? 1 : 0) - (c.left ? 1 : 0)) * PLAYER_KEY_SPEED * dt;
    }
    p.x = clamp(p.x, 0, 1);
  }

  /** The CPU gets faster with every point you score. */
  private moveCpu(dt: number): void {
    const speed = Math.min(0.45 + 0.03 * this.score, 0.9);
    const chasing = this.phase === 'playing' && this.ball.owner === 'cpu';
    const target = chasing ? this.ball.x + this.cpu.aim : 0.5;
    const step = speed * dt;
    this.cpu.x = clamp(this.cpu.x + clamp(target - this.cpu.x, -step, step), 0, 1);
  }

  private racketOf(side: Side): { x: number } {
    return side === 'player' ? this.player : this.cpu;
  }

  // ---------- Serving and hitting ----------

  /** Puts the ball on the server's racket. */
  private holdBall(): void {
    const b = this.ball;
    b.x = this.racketOf(this.server).x;
    b.y = lineOf(this.server);
    b.z = HIT_HEIGHT;
  }

  private serve(): void {
    this.phase = 'playing';
    this.speedMultiplier = 1;
    this.message = '';
    this.hit(this.server, randomSigned() * 0.3, 0.3);
  }

  /**
   * Launches the ball from `hitter`'s racket in an arc: it travels at constant speed along y and
   * the vertical speed is picked so that it touches the floor exactly where the rules say.
   * `offset` (-1..1) is the side angle and `shortness` (0..1) how short the shot lands.
   */
  private hit(hitter: Side, offset: number, shortness: number): void {
    const b = this.ball;
    const receiver = other(hitter);
    const speed = BASE_SPEED * this.speedMultiplier;
    const landingY = receiver === 'cpu' ? this.rules.landing(shortness) : 1 - this.rules.landing(shortness);

    b.y = lineOf(hitter);
    b.z = HIT_HEIGHT;
    b.vy = (receiver === 'cpu' ? -1 : 1) * speed;
    b.vx = offset * MAX_SIDE_SPEED * this.speedMultiplier;
    const flightTime = Math.abs(landingY - b.y) / speed;
    if (hitter === 'cpu' && !this.rules.walls) {
      // The CPU never hits the ball out.
      b.vx = (clamp(b.x + b.vx * flightTime, 0.05, 0.95) - b.x) / flightTime;
    }
    b.vz = (0.5 * this.rules.gravity * flightTime * flightTime - b.z) / flightTime;

    b.owner = receiver;
    b.bounces = 0;
    b.wallBounced = false;
    if (hitter === 'player') this.cpu.aim = randomSigned() * HALF_WIDTH * 0.9; // where the CPU will try to hit the ball
  }

  /** The return angle depends on where the ball hits the racket; hitting with the edge makes a shorter shot. */
  private returnBall(side: Side, reach: number): void {
    if (side === 'cpu') {
      this.hit('cpu', randomSigned() * 0.6, Math.random() * 0.6);
      return;
    }
    const offset = (this.ball.x - this.player.x) / reach;
    this.speedMultiplier = Math.min(this.speedMultiplier * 1.04, MAX_SPEED_MULTIPLIER);
    this.hit('player', offset, offset * offset);
  }

  // ---------- Ball flight ----------

  private moveBall(dt: number): void {
    const b = this.ball;
    const prevY = b.y;
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    b.z += b.vz * dt;
    b.vz -= this.rules.gravity * dt;

    if (this.rules.walls) this.bounceOffWalls();
    if (this.checkRacket(prevY)) return;
    if (b.z <= 0 && b.vz < 0) {
      b.z = 0;
      if (this.onFloor()) return;
    }

    // Went past the receiver without being returned (padel has a wall there instead).
    const gone = b.owner === 'player' ? b.y > 1 + WALL_Y : b.y < -WALL_Y;
    if (gone) this.endPoint(other(b.owner), 'MISSED');
  }

  private bounceOffWalls(): void {
    const b = this.ball;
    if (b.x < -WALL_X) {
      b.x = -WALL_X;
      b.vx = Math.abs(b.vx);
    } else if (b.x > 1 + WALL_X) {
      b.x = 1 + WALL_X;
      b.vx = -Math.abs(b.vx);
    }
    if (b.y > 1 + WALL_Y) {
      b.y = 1 + WALL_Y;
      b.vy = -Math.abs(b.vy) * WALL_RESTITUTION;
      b.wallBounced = true;
    } else if (b.y < -WALL_Y) {
      b.y = -WALL_Y;
      b.vy = Math.abs(b.vy) * WALL_RESTITUTION;
      b.wallBounced = true;
    }
  }

  /** The ball crossed the receiver's racket line: returns true if the point or the rally changed. */
  private checkRacket(prevY: number): boolean {
    const b = this.ball;
    const line = lineOf(b.owner);
    if (prevY === b.y || (prevY - line) * (b.y - line) > 0) return false;

    const reach = HALF_WIDTH + BALL_RADIUS;
    if (Math.abs(b.x - this.racketOf(b.owner).x) <= reach) {
      this.returnBall(b.owner, reach);
      return true;
    }
    // Missed on the way back from a padel wall: nothing else can save it.
    const comingBack = b.owner === 'player' ? b.vy < 0 : b.vy > 0;
    if (comingBack) return this.endPoint(other(b.owner), 'MISSED');
    return false;
  }

  /** The ball touched the floor: returns true if that ended the point. */
  private onFloor(): boolean {
    const b = this.ball;
    const hitter = other(b.owner);
    const inCourt = b.x >= 0 && b.x <= 1 && b.y >= 0 && b.y <= 1;
    const onOwnerSide = b.y > 0.5 === (b.owner === 'player');
    const firstBounce = b.bounces === 0;

    if (this.rules.floorBounces === 0) {
      // Volleyball: touching the floor ends the point.
      if (!inCourt) return this.endPoint(b.owner, 'OUT!');
      return onOwnerSide ? this.endPoint(hitter, 'MISSED') : this.endPoint(b.owner, 'NET!');
    }

    if (firstBounce && !this.rules.walls && !inCourt) return this.endPoint(b.owner, 'OUT!');
    if (firstBounce && !onOwnerSide) return this.endPoint(b.owner, 'NET!');

    b.bounces++;
    if (b.bounces > this.rules.floorBounces) return this.endPoint(hitter, 'DOUBLE BOUNCE!');
    b.vz = -b.vz * BOUNCE_RESTITUTION;
    return false;
  }

  // ---------- Points ----------

  private endPoint(winner: Side, message: string): true {
    this.message = message;
    if (winner === 'player') this.score++;
    else this.lives--;
    this.server = winner;

    const b = this.ball;
    b.vx = b.vy = b.vz = 0;
    b.z = 0;

    if (this.lives <= 0) {
      this.phase = 'over';
      this.events.onChange(this.score, this.lives);
      this.events.onOver(this.score);
      return true;
    }
    this.phase = 'serving';
    this.serveTimer = SERVE_DELAY;
    this.events.onChange(this.score, this.lives);
    return true;
  }
}
