import assert from 'node:assert/strict';
import { test } from 'node:test';
import { steer } from '../../webview/game/player.js';
import { Racket, RACKET_REACH } from '../../webview/game/racket.js';

test('moveToward never goes faster than the max step', () => {
  const racket = new Racket();
  racket.moveToward(1, 0.1);
  assert.ok(Math.abs(racket.x - 0.6) < 1e-12);
  racket.moveToward(0.62, 0.1);
  assert.ok(Math.abs(racket.x - 0.62) < 1e-12);
});

test('the racket can reach both edges of the court but not beyond', () => {
  const racket = new Racket();
  racket.shiftBy(5);
  assert.equal(racket.x, 1);
  racket.shiftBy(-5);
  assert.equal(racket.x, 0);
  racket.moveToward(-3, 10);
  assert.equal(racket.x, 0);
});

test('reaches: the ball must be within the racket and the ball radius', () => {
  const racket = new Racket();
  assert.equal(racket.reaches(0.5 + RACKET_REACH - 0.001), true);
  assert.equal(racket.reaches(0.5 - RACKET_REACH + 0.001), true);
  assert.equal(racket.reaches(0.5 + RACKET_REACH + 0.001), false);
});

test('contactShot: the center sends the ball straight and deep, the edge wide and short', () => {
  const racket = new Racket();
  assert.deepEqual(racket.contactShot(0.5), { offset: 0, shortness: 0, keepInside: false });

  const edge = racket.contactShot(0.5 + RACKET_REACH);
  assert.ok(Math.abs(edge.offset - 1) < 1e-12);
  assert.ok(Math.abs(edge.shortness - 1) < 1e-12);

  const otherEdge = racket.contactShot(0.5 - RACKET_REACH);
  assert.ok(Math.abs(otherEdge.offset + 1) < 1e-12);
});

test('steer: the keyboard moves the racket and left/right cancel out', () => {
  const racket = new Racket();
  steer(racket, { left: false, right: true, pointerX: null }, 0.1);
  assert.ok(racket.x > 0.5);
  const moved = racket.x;
  steer(racket, { left: true, right: true, pointerX: null }, 0.1);
  assert.equal(racket.x, moved);
});

test('steer: the mouse wins over the keyboard and moves toward the pointer', () => {
  const racket = new Racket();
  steer(racket, { left: true, right: false, pointerX: 0.9 }, 0.05);
  assert.ok(racket.x > 0.5 && racket.x < 0.9);
});
