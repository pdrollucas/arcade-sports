import assert from 'node:assert/strict';
import { test } from 'node:test';
import { PLAYER_Y } from '../../webview/game/court.js';
import {
  BOTTOM_WIDTH,
  COURT_BOTTOM,
  COURT_TOP,
  liftAt,
  pointerToCourtX,
  scaleAt,
  SCREEN_WIDTH,
  screenX,
  screenY,
} from '../../webview/render/projection.js';

const near = (a: number, b: number, message?: string) =>
  assert.ok(Math.abs(a - b) < 1e-9, message ?? `${a} !~ ${b}`);

test('the court is narrower at the back (perspective)', () => {
  assert.equal(scaleAt(1), 1);
  assert.ok(scaleAt(0) < scaleAt(0.5) && scaleAt(0.5) < scaleAt(1));
});

test('the middle of the court is always the middle of the screen', () => {
  for (const y of [0, 0.3, 0.5, 1]) near(screenX(0.5, y), SCREEN_WIDTH / 2);
});

test('the player baseline spans the whole bottom width', () => {
  near(screenX(1, 1) - screenX(0, 1), BOTTOM_WIDTH);
  assert.ok(screenX(1, 0) - screenX(0, 0) < BOTTOM_WIDTH);
});

test('the court runs from top to bottom of its screen area', () => {
  assert.equal(screenY(0), COURT_TOP);
  assert.equal(screenY(1), COURT_BOTTOM);
  assert.ok(screenY(0.4) < screenY(0.6));
});

test('a higher ball is lifted more, and farther balls are lifted less', () => {
  assert.equal(liftAt(0, 0.5), 0);
  assert.ok(liftAt(0.4, 0.5) > liftAt(0.2, 0.5));
  assert.ok(liftAt(0.3, 0.1) < liftAt(0.3, 0.9));
});

test('pointerToCourtX is the inverse of the projection on the player line', () => {
  near(pointerToCourtX(0.5), 0.5);
  for (const normalized of [0, 0.2, 0.5, 0.8, 1]) {
    near(screenX(pointerToCourtX(normalized), PLAYER_Y) / SCREEN_WIDTH, normalized);
  }
});
