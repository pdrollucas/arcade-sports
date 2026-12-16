import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Ball } from '../../webview/game/ball.js';
import { WALL_X, WALL_Y } from '../../webview/game/court.js';

const GRAVITY = 2.2;

/** Flies the ball until it touches the floor and returns how long that took. */
function flyUntilFloor(ball: Ball): number {
  const dt = 1 / 1000;
  for (let t = 0; t < 10; t += dt) {
    ball.advance(dt, GRAVITY);
    if (ball.touchFloor()) return t;
  }
  throw new Error('the ball never touched the floor');
}

test('a launched ball lands where it was aimed (going up the court)', () => {
  const ball = new Ball();
  ball.launch({ fromY: 0.92, landingY: 0.2, speed: 0.7, sideSpeed: 0, gravity: GRAVITY, keepInside: false });
  flyUntilFloor(ball);
  assert.ok(Math.abs(ball.y - 0.2) < 0.01, `landed at ${ball.y}`);
});

test('a launched ball lands where it was aimed (going down the court)', () => {
  const ball = new Ball();
  ball.launch({ fromY: 0.08, landingY: 0.8, speed: 1.1, sideSpeed: 0, gravity: GRAVITY, keepInside: false });
  assert.ok(ball.vy > 0);
  flyUntilFloor(ball);
  assert.ok(Math.abs(ball.y - 0.8) < 0.01, `landed at ${ball.y}`);
});

test('keepInside aims the shot so it lands inside the lines', () => {
  const wide = { fromY: 0.92, landingY: 0.2, speed: 0.7, sideSpeed: 0.55, gravity: GRAVITY };

  const outside = new Ball();
  outside.x = 0.9;
  outside.launch({ ...wide, keepInside: false });
  flyUntilFloor(outside);
  assert.ok(outside.x > 1, `without keepInside it lands at ${outside.x}`);

  const inside = new Ball();
  inside.x = 0.9;
  inside.launch({ ...wide, keepInside: true });
  flyUntilFloor(inside);
  assert.ok(inside.x <= 0.95 + 0.01, `with keepInside it lands at ${inside.x}`);
});

test('touchFloor is false while the ball is in the air or going up', () => {
  const ball = new Ball();
  ball.z = 0.2;
  ball.vz = -1;
  assert.equal(ball.touchFloor(), false);
  ball.z = 0;
  ball.vz = 1;
  assert.equal(ball.touchFloor(), false);
});

test('touchFloor puts the ball on the floor', () => {
  const ball = new Ball();
  ball.z = -0.01;
  ball.vz = -1;
  assert.equal(ball.touchFloor(), true);
  assert.equal(ball.z, 0);
});

test('a bounce sends the ball back up, losing some energy', () => {
  const ball = new Ball();
  ball.vz = -1;
  ball.bounce();
  assert.ok(ball.vz > 0 && ball.vz < 1);
});

test('placeAt rests the ball at a racket; stop freezes it on the floor', () => {
  const ball = new Ball();
  ball.vx = ball.vy = ball.vz = 1;
  ball.placeAt(0.3, 0.92);
  assert.deepEqual([ball.x, ball.y, ball.vx, ball.vy, ball.vz], [0.3, 0.92, 0, 0, 0]);
  assert.ok(ball.z > 0);
  ball.stop();
  assert.equal(ball.z, 0);
});

test('walls bounce the ball back and the back walls slow it down', () => {
  const side = new Ball();
  side.x = -WALL_X - 0.01;
  side.vx = -0.5;
  side.reflectOffWalls();
  assert.equal(side.x, -WALL_X);
  assert.equal(side.vx, 0.5);

  const back = new Ball();
  back.y = 1 + WALL_Y + 0.01;
  back.vy = 1;
  back.reflectOffWalls();
  assert.equal(back.y, 1 + WALL_Y);
  assert.ok(back.vy < 0 && back.vy > -1);

  const far = new Ball();
  far.y = -WALL_Y - 0.01;
  far.vy = -1;
  far.reflectOffWalls();
  assert.ok(far.vy > 0 && far.vy < 1);
});

test('walls leave a ball in the middle of the court alone', () => {
  const ball = new Ball();
  ball.vx = 0.4;
  ball.vy = -0.6;
  ball.reflectOffWalls();
  assert.deepEqual([ball.x, ball.y, ball.vx, ball.vy], [0.5, 0.5, 0.4, -0.6]);
});
