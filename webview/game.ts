// Pure game logic (no DOM). Court coordinates: x and y from 0 to 1.
// y = 0 is the CPU side (top), y = 1 is the player side (bottom); the net sits at y = 0.5.

export type Phase = 'serving' | 'playing' | 'over';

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

export const PLAYER_Y = 0.92;
export const CPU_Y = 0.08;
export const HALF_WIDTH = 0.1; // half the racket width
export const BALL_RADIUS = 0.02;

const WALL = 0.02;
const START_LIVES = 3;
const SERVE_DELAY = 0.9; // seconds
const BASE_SPEED = 0.7;
const MAX_SIDE_SPEED = 0.55;
const MAX_SPEED_MULTIPLIER = 1.8;
const PLAYER_KEY_SPEED = 1.2;
const PLAYER_POINTER_SPEED = 3;

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));
const randomSigned = () => Math.random() * 2 - 1;

export class Game {
  score = 0;
  lives = START_LIVES;
  phase: Phase = 'serving';
  player = { x: 0.5 };
  cpu = { x: 0.5, aim: 0 };
  ball = { x: 0.5, y: 0.5, vx: 0, vy: 0 };

  private serveTimer = SERVE_DELAY;
  private speedMultiplier = 1;

  constructor(private readonly events: GameEvents) {
    events.onChange(this.score, this.lives);
  }

  update(dt: number, controls: Controls): void {
    dt = Math.min(dt, 0.05); // avoids big jumps if the tab was in the background
    this.movePlayer(dt, controls);
    if (this.phase === 'over') return;

    this.moveCpu(dt);
    if (this.phase === 'serving') {
      this.serveTimer -= dt;
      if (this.serveTimer <= 0) this.serve();
      return;
    }
    this.moveBall(dt);
  }

  private movePlayer(dt: number, c: Controls): void {
    const p = this.player;
    if (c.pointerX !== null) {
      const step = PLAYER_POINTER_SPEED * dt;
      p.x += clamp(c.pointerX - p.x, -step, step);
    } else {
      p.x += ((c.right ? 1 : 0) - (c.left ? 1 : 0)) * PLAYER_KEY_SPEED * dt;
    }
    p.x = clamp(p.x, HALF_WIDTH / 2, 1 - HALF_WIDTH / 2);
  }

  /** The CPU gets faster with every point you score. */
  private moveCpu(dt: number): void {
    const speed = Math.min(0.45 + 0.03 * this.score, 0.9);
    const target = this.phase === 'playing' && this.ball.vy < 0 ? this.ball.x + this.cpu.aim : 0.5;
    const step = speed * dt;
    this.cpu.x = clamp(this.cpu.x + clamp(target - this.cpu.x, -step, step), HALF_WIDTH / 2, 1 - HALF_WIDTH / 2);
  }

  private serve(): void {
    this.phase = 'playing';
    this.speedMultiplier = 1;
    const direction = Math.random() < 0.5 ? -1 : 1;
    this.ball = { x: 0.5, y: 0.5, vx: randomSigned() * 0.2, vy: direction * BASE_SPEED };
  }

  private moveBall(dt: number): void {
    const b = this.ball;
    const prevY = b.y;
    b.x += b.vx * dt;
    b.y += b.vy * dt;

    if (b.x < WALL) {
      b.x = WALL;
      b.vx = Math.abs(b.vx);
    } else if (b.x > 1 - WALL) {
      b.x = 1 - WALL;
      b.vx = -Math.abs(b.vx);
    }

    const reach = HALF_WIDTH + BALL_RADIUS;
    if (b.vy > 0 && prevY < PLAYER_Y && b.y >= PLAYER_Y && Math.abs(b.x - this.player.x) <= reach) {
      this.playerHit(reach);
    } else if (b.vy < 0 && prevY > CPU_Y && b.y <= CPU_Y && Math.abs(b.x - this.cpu.x) <= reach) {
      this.cpuHit();
    } else if (b.y > 1.05) {
      this.loseLife();
    } else if (b.y < -0.05) {
      this.winPoint();
    }
  }

  /** The return angle depends on where the ball hits the racket. */
  private playerHit(reach: number): void {
    const b = this.ball;
    this.speedMultiplier = Math.min(this.speedMultiplier * 1.04, MAX_SPEED_MULTIPLIER);
    b.y = PLAYER_Y;
    b.vy = -BASE_SPEED * this.speedMultiplier;
    b.vx = ((b.x - this.player.x) / reach) * MAX_SIDE_SPEED * this.speedMultiplier;
    this.cpu.aim = randomSigned() * HALF_WIDTH * 0.9; // where the CPU will try to hit the ball
  }

  private cpuHit(): void {
    const b = this.ball;
    b.y = CPU_Y;
    b.vy = BASE_SPEED * this.speedMultiplier;
    b.vx = randomSigned() * MAX_SIDE_SPEED * this.speedMultiplier * 0.9;
  }

  private winPoint(): void {
    this.score++;
    this.nextServe();
  }

  private loseLife(): void {
    this.lives--;
    if (this.lives <= 0) {
      this.phase = 'over';
      this.events.onChange(this.score, this.lives);
      this.events.onOver(this.score);
      return;
    }
    this.nextServe();
  }

  private nextServe(): void {
    this.phase = 'serving';
    this.serveTimer = SERVE_DELAY;
    this.ball = { x: 0.5, y: 0.5, vx: 0, vy: 0 };
    this.events.onChange(this.score, this.lives);
  }
}
