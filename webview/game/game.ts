// The game: puts the pieces together (ball, rackets, referee, match) and runs one frame at a time.
// Each hit launches the ball in an arc that lands where the sport's rules say (see rules.ts).

import { Ball, BallState } from './ball.js';
import { lineOf, other, Side } from './court.js';
import { CpuPlayer } from './cpuPlayer.js';
import { Match, Phase } from './match.js';
import { Controls, steer } from './player.js';
import { Racket, serveShot, Shot } from './racket.js';
import { Random } from './random.js';
import { Point, Rally, Referee } from './referee.js';
import type { Rules } from './rules.js';

export interface GameEvents {
  onChange(score: number, lives: number): void;
  onOver(score: number): void;
}

/** What the screen needs to draw the game. It cannot change anything. */
export interface GameView {
  readonly phase: Phase;
  readonly score: number;
  readonly lives: number;
  /** How the last point ended, shown between points. */
  readonly lastPoint: Point | null;
  /** While paused, nothing moves. */
  readonly paused: boolean;
  readonly ball: BallState;
  readonly playerX: number;
  readonly cpuX: number;
}

const MAX_FRAME_TIME = 0.05; // avoids big jumps if the tab was in the background
const BASE_SPEED = 0.7;
const MAX_SIDE_SPEED = 0.55;
const SPEED_UP = 1.04; // the ball gets faster with every return of the player
const MAX_SPEED_MULTIPLIER = 1.8;

export class Game implements GameView {
  private readonly ball_ = new Ball();
  private readonly player = new Racket();
  private readonly cpu: CpuPlayer;
  private readonly referee: Referee;
  private readonly match: Match;
  private rally: Rally = { owner: 'cpu', bounces: 0 };
  private speedMultiplier = 1;
  private frozen = false;

  constructor(
    private readonly events: GameEvents,
    private readonly rules: Rules,
    private readonly random: Random = Math.random,
  ) {
    this.match = new Match(random() < 0.5 ? 'player' : 'cpu');
    this.cpu = new CpuPlayer(random, !rules.walls);
    this.referee = new Referee(rules);
    this.holdBall();
    events.onChange(this.score, this.lives);
  }

  get paused(): boolean {
    return this.frozen;
  }
  get phase(): Phase {
    return this.match.phase;
  }
  get score(): number {
    return this.match.score;
  }
  get lives(): number {
    return this.match.lives;
  }
  get lastPoint(): Point | null {
    return this.match.lastPoint;
  }
  get ball(): BallState {
    return this.ball_;
  }
  get playerX(): number {
    return this.player.x;
  }
  get cpuX(): number {
    return this.cpu.racket.x;
  }

  /** Freezes everything. A finished game cannot be paused. */
  pause(): void {
    if (this.match.phase !== 'over') this.frozen = true;
  }

  resume(): void {
    this.frozen = false;
  }

  togglePause(): void {
    if (this.frozen) this.resume();
    else this.pause();
  }

  update(dt: number, controls: Controls): void {
    if (this.frozen) return;
    dt = Math.min(dt, MAX_FRAME_TIME);
    steer(this.player, controls, dt);
    if (this.match.phase === 'over') return;

    this.cpu.follow(dt, this.chasedBallX(), this.match.score);
    if (this.match.phase === 'serving') this.updateServe(dt);
    else this.moveBall(dt);
  }

  // ---------- Serving and hitting ----------

  /** The CPU only chases the ball while it is the one that has to return it. */
  private chasedBallX(): number | null {
    return this.match.phase === 'playing' && this.rally.owner === 'cpu' ? this.ball_.x : null;
  }

  private updateServe(dt: number): void {
    const ready = this.match.tickServe(dt);
    if (this.match.ballOnRacket) this.holdBall();
    if (ready) this.serve();
  }

  private racketOf(side: Side): Racket {
    return side === 'player' ? this.player : this.cpu.racket;
  }

  /** Puts the ball on the server's racket. */
  private holdBall(): void {
    const server = this.match.server;
    this.ball_.placeAt(this.racketOf(server).x, lineOf(server));
  }

  private serve(): void {
    const server = this.match.server;
    this.match.startRally();
    this.speedMultiplier = 1;
    this.hit(server, server === 'cpu' ? this.cpu.serveShot() : serveShot(this.random));
  }

  private hit(hitter: Side, shot: Shot): void {
    const receiver = other(hitter);
    const landing = this.rules.landing(shot.shortness);
    this.ball_.launch({
      fromY: lineOf(hitter),
      landingY: receiver === 'cpu' ? landing : 1 - landing,
      speed: BASE_SPEED * this.speedMultiplier,
      sideSpeed: shot.offset * MAX_SIDE_SPEED * this.speedMultiplier,
      gravity: this.rules.gravity,
      keepInside: shot.keepInside,
    });
    this.rally = { owner: receiver, bounces: 0 };
    if (hitter === 'player') this.cpu.retarget();
  }

  private returnBall(side: Side): void {
    if (side === 'cpu') {
      this.hit('cpu', this.cpu.returnShot());
      return;
    }
    this.speedMultiplier = Math.min(this.speedMultiplier * SPEED_UP, MAX_SPEED_MULTIPLIER);
    this.hit('player', this.player.contactShot(this.ball_.x));
  }

  // ---------- Ball flight ----------

  private moveBall(dt: number): void {
    const ball = this.ball_;
    const prevY = ball.y;
    ball.advance(dt, this.rules.gravity);
    if (this.rules.walls) ball.reflectOffWalls();

    if (this.resolveRacket(prevY)) return;
    if (ball.touchFloor() && this.resolveFloor()) return;

    const gone = this.referee.leftCourt(ball, this.rally);
    if (gone) this.endPoint(gone);
  }

  /** The ball crossed the receiver's racket line: returns true if the rally or the point changed. */
  private resolveRacket(prevY: number): boolean {
    const ball = this.ball_;
    const line = lineOf(this.rally.owner);
    if (prevY === ball.y || (prevY - line) * (ball.y - line) > 0) return false;

    if (this.racketOf(this.rally.owner).reaches(ball.x)) {
      this.returnBall(this.rally.owner);
      return true;
    }
    const missed = this.referee.missedOnWayBack(ball, this.rally);
    if (!missed) return false;
    this.endPoint(missed);
    return true;
  }

  /** The ball touched the floor: returns true if that ended the point. */
  private resolveFloor(): boolean {
    const point = this.referee.floorContact(this.ball_, this.rally);
    if (point) {
      this.endPoint(point);
      return true;
    }
    this.rally.bounces++;
    this.ball_.bounce();
    return false;
  }

  private endPoint(point: Point): void {
    this.match.award(point);
    this.ball_.stop();
    this.events.onChange(this.match.score, this.match.lives);
    if (this.match.phase === 'over') this.events.onOver(this.match.score);
  }
}
