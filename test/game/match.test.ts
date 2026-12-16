import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Match } from '../../webview/game/match.js';

const playerWins = { winner: 'player', reason: 'missed' } as const;
const cpuWins = { winner: 'cpu', reason: 'out' } as const;

test('a match starts serving, with 3 lives and no points', () => {
  const match = new Match('cpu');
  assert.deepEqual(
    [match.phase, match.score, match.lives, match.server, match.lastPoint],
    ['serving', 0, 3, 'cpu', null],
  );
});

test('the serve comes after a delay', () => {
  const match = new Match('player');
  assert.equal(match.tickServe(1.0), false);
  assert.equal(match.tickServe(0.3), true);
});

test('the ball only goes back to the racket at the end of the delay', () => {
  const match = new Match('player');
  assert.equal(match.ballOnRacket, false);
  match.tickServe(0.8);
  assert.equal(match.ballOnRacket, true);
});

test('startRally begins play and clears how the last point ended', () => {
  const match = new Match('player');
  match.award(playerWins);
  match.startRally();
  assert.equal(match.phase, 'playing');
  assert.equal(match.lastPoint, null);
});

test('a point for the player adds to the score, and the winner serves next', () => {
  const match = new Match('cpu');
  match.award(playerWins);
  assert.deepEqual([match.score, match.lives, match.server, match.phase], [1, 3, 'player', 'serving']);
  assert.deepEqual(match.lastPoint, playerWins);
});

test('a point for the CPU costs a life', () => {
  const match = new Match('player');
  match.award(cpuWins);
  assert.deepEqual([match.score, match.lives, match.server, match.phase], [0, 2, 'cpu', 'serving']);
});

test('the match is over when the lives run out', () => {
  const match = new Match('player');
  match.award(cpuWins);
  match.award(cpuWins);
  assert.equal(match.phase, 'serving');
  match.award(cpuWins);
  assert.deepEqual([match.lives, match.phase], [0, 'over']);
});

test('each point restarts the serve delay', () => {
  const match = new Match('player');
  match.tickServe(5);
  match.award(playerWins);
  assert.equal(match.ballOnRacket, false);
  assert.equal(match.tickServe(1.0), false);
});
