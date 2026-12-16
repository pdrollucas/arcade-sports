import type { BallState } from './ball.js';
import { isInCourt, NET_Y, other, Side, WALL_Y } from './court.js';
import type { Rules } from './rules.js';

export type PointReason = 'out' | 'missed' | 'net' | 'doubleBounce';

export interface Point {
  readonly winner: Side;
  readonly reason: PointReason;
}

/** The state of the rally the ball is in. */
export interface Rally {
  /** Who has to return the ball next. */
  owner: Side;
  /** Floor bounces since the last hit. */
  bounces: number;
}

const win = (winner: Side, reason: PointReason): Point => ({ winner, reason });

/** Applies the sport's rules: decides when a rally is over and who won the point. */
export class Referee {
  constructor(private readonly rules: Rules) {}

  /** The ball touched the floor. Returns the point, or null if the rally goes on. */
  floorContact(ball: BallState, rally: Rally): Point | null {
    const receiver = rally.owner;
    const hitter = other(receiver);
    const firstBounce = rally.bounces === 0;
    const onReceiverSide = ball.y > NET_Y === (receiver === 'player');

    if (firstBounce && !this.rules.walls && !isInCourt(ball.x, ball.y)) return win(receiver, 'out');
    if (firstBounce && !onReceiverSide) return win(receiver, 'net');
    if (rally.bounces + 1 > this.rules.floorBounces) {
      // With no bounces allowed (volleyball), touching the floor just means the receiver missed.
      return win(hitter, this.rules.floorBounces === 0 ? 'missed' : 'doubleBounce');
    }
    return null;
  }

  /** The ball went past the receiver's racket line, coming back off a wall, and was not returned. */
  missedOnWayBack(ball: BallState, rally: Rally): Point | null {
    const comingBack = rally.owner === 'player' ? ball.vy < 0 : ball.vy > 0;
    return comingBack ? win(other(rally.owner), 'missed') : null;
  }

  /** The ball went past the receiver and out of play (there is no wall to stop it). */
  leftCourt(ball: BallState, rally: Rally): Point | null {
    const gone = rally.owner === 'player' ? ball.y > 1 + WALL_Y : ball.y < -WALL_Y;
    return gone ? win(other(rally.owner), 'missed') : null;
  }
}
