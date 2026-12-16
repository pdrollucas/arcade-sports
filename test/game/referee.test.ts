import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { BallState } from '../../webview/game/ball.js';
import { Rally, Referee } from '../../webview/game/referee.js';
import { RULES } from '../../webview/game/rules.js';

const ball = (state: Partial<BallState>): BallState => ({
  x: 0.5,
  y: 0.5,
  z: 0,
  vx: 0,
  vy: 0,
  vz: 0,
  ...state,
});
// The player has to return the ball, so it was hit by the CPU.
const toPlayer = (bounces = 0): Rally => ({ owner: 'player', bounces });
const toCpu = (bounces = 0): Rally => ({ owner: 'cpu', bounces });

test('volleyball: touching the floor on the receiver side is a miss', () => {
  const referee = new Referee(RULES.volleyball);
  assert.deepEqual(referee.floorContact(ball({ y: 0.95 }), toPlayer()), { winner: 'cpu', reason: 'missed' });
  assert.deepEqual(referee.floorContact(ball({ y: 0.05 }), toCpu()), { winner: 'player', reason: 'missed' });
});

test('volleyball: landing outside the lines is out, and short of the net is a net fault', () => {
  const referee = new Referee(RULES.volleyball);
  assert.deepEqual(referee.floorContact(ball({ x: 1.2, y: 0.95 }), toPlayer()), {
    winner: 'player',
    reason: 'out',
  });
  assert.deepEqual(referee.floorContact(ball({ y: 0.3 }), toPlayer()), { winner: 'player', reason: 'net' });
});

test('tennis: the first bounce on the receiver side is fine', () => {
  const referee = new Referee(RULES.tennis);
  assert.equal(referee.floorContact(ball({ y: 0.8 }), toPlayer(0)), null);
  assert.equal(referee.floorContact(ball({ y: 0.2 }), toCpu(0)), null);
});

test('tennis: a first bounce outside the lines is out', () => {
  const referee = new Referee(RULES.tennis);
  assert.deepEqual(referee.floorContact(ball({ x: -0.1, y: 0.8 }), toPlayer(0)), {
    winner: 'player',
    reason: 'out',
  });
  assert.deepEqual(referee.floorContact(ball({ x: 0.5, y: 1.1 }), toPlayer(0)), {
    winner: 'player',
    reason: 'out',
  });
});

test('tennis: a first bounce on the hitter side is a net fault', () => {
  const referee = new Referee(RULES.tennis);
  assert.deepEqual(referee.floorContact(ball({ y: 0.3 }), toPlayer(0)), { winner: 'player', reason: 'net' });
});

test('tennis: a second bounce before the racket loses the point for the receiver', () => {
  const referee = new Referee(RULES.tennis);
  assert.deepEqual(referee.floorContact(ball({ y: 0.9 }), toPlayer(1)), {
    winner: 'cpu',
    reason: 'doubleBounce',
  });
  assert.deepEqual(referee.floorContact(ball({ y: 0.1 }), toCpu(1)), {
    winner: 'player',
    reason: 'doubleBounce',
  });
});

test('padel: the walls keep the ball in, so a bounce past the lines is not out', () => {
  const referee = new Referee(RULES.padel);
  assert.equal(referee.floorContact(ball({ x: 1.02, y: 0.8 }), toPlayer(0)), null);
  assert.deepEqual(referee.floorContact(ball({ y: 0.9 }), toPlayer(1)), {
    winner: 'cpu',
    reason: 'doubleBounce',
  });
});

test('leftCourt: a ball past the receiver is a miss', () => {
  const referee = new Referee(RULES.tennis);
  assert.deepEqual(referee.leftCourt(ball({ y: 1.1 }), toPlayer()), { winner: 'cpu', reason: 'missed' });
  assert.deepEqual(referee.leftCourt(ball({ y: -0.1 }), toCpu()), { winner: 'player', reason: 'missed' });
  assert.equal(referee.leftCourt(ball({ y: 1.0 }), toPlayer()), null);
  assert.equal(referee.leftCourt(ball({ y: 0.0 }), toCpu()), null);
});

test('missedOnWayBack only counts when the ball is coming back toward the net', () => {
  const referee = new Referee(RULES.padel);
  assert.deepEqual(referee.missedOnWayBack(ball({ vy: -0.5 }), toPlayer()), {
    winner: 'cpu',
    reason: 'missed',
  });
  assert.equal(referee.missedOnWayBack(ball({ vy: 0.5 }), toPlayer()), null);
  assert.deepEqual(referee.missedOnWayBack(ball({ vy: 0.5 }), toCpu()), {
    winner: 'player',
    reason: 'missed',
  });
  assert.equal(referee.missedOnWayBack(ball({ vy: -0.5 }), toCpu()), null);
});
