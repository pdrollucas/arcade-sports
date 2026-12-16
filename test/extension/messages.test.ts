import assert from 'node:assert/strict';
import { test } from 'node:test';
import { isWebviewMessage } from '../../src/messages.js';

test('accepts the messages the game really sends', () => {
  assert.equal(isWebviewMessage({ type: 'ready' }), true);
  assert.equal(isWebviewMessage({ type: 'gameOver', sport: 'tennis', score: 12 }), true);
  assert.equal(isWebviewMessage({ type: 'gameOver', sport: 'padel', score: 0 }), true);
});

test('rejects things that are not objects', () => {
  for (const value of [undefined, null, 'ready', 42, true, ['ready']]) {
    assert.equal(isWebviewMessage(value), false, String(value));
  }
});

test('rejects unknown message types', () => {
  assert.equal(isWebviewMessage({}), false);
  assert.equal(isWebviewMessage({ type: 'records' }), false);
  assert.equal(isWebviewMessage({ type: 'delete-everything' }), false);
});

test('rejects a game over with an unknown sport', () => {
  assert.equal(isWebviewMessage({ type: 'gameOver', sport: 'golf', score: 1 }), false);
  assert.equal(isWebviewMessage({ type: 'gameOver', sport: undefined, score: 1 }), false);
  assert.equal(isWebviewMessage({ type: 'gameOver', sport: '__proto__', score: 1 }), false);
});

test('rejects a game over whose score is not a finite number', () => {
  for (const score of [NaN, Infinity, -Infinity, '12', null, undefined, {}]) {
    assert.equal(isWebviewMessage({ type: 'gameOver', sport: 'tennis', score }), false, String(score));
  }
  assert.equal(isWebviewMessage({ type: 'gameOver', sport: 'tennis' }), false);
});
