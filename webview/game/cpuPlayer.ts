import { Racket, HALF_WIDTH, serveShot, Shot } from './racket.js';
import { Random, randomSigned } from './random.js';

const BASE_SPEED = 0.45;
const SPEED_PER_POINT = 0.03; // the CPU gets faster with every point you score
const MAX_SPEED = 0.9;
const RETURN_OFFSET = 0.6;
const RETURN_SHORTNESS = 0.6;
const AIM_ERROR = 0.9;

/** The opponent: chases the ball and chooses its shots. */
export class CpuPlayer {
  readonly racket = new Racket();
  private aim = 0;

  /** `keepInside`: the CPU never hits the ball out (only needed where there are no walls). */
  constructor(
    private readonly random: Random,
    private readonly keepInside: boolean,
  ) {}

  /** Chases `ballX`, or goes back to the middle when it is null. */
  follow(dt: number, ballX: number | null, score: number): void {
    const speed = Math.min(BASE_SPEED + SPEED_PER_POINT * score, MAX_SPEED);
    const target = ballX === null ? 0.5 : ballX + this.aim;
    this.racket.moveToward(target, speed * dt);
  }

  /** Picks a new spot on the racket where the CPU will try to meet the ball. */
  retarget(): void {
    this.aim = randomSigned(this.random) * HALF_WIDTH * AIM_ERROR;
  }

  serveShot(): Shot {
    return { ...serveShot(this.random), keepInside: this.keepInside };
  }

  returnShot(): Shot {
    return {
      offset: randomSigned(this.random) * RETURN_OFFSET,
      shortness: this.random() * RETURN_SHORTNESS,
      keepInside: this.keepInside,
    };
  }
}
