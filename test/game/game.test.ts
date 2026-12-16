import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Game } from '../../webview/game/game.js';
import type { Controls } from '../../webview/game/player.js';
import { RULES } from '../../webview/game/rules.js';
import { SPORTS } from '../../webview/game/sports.js';

const IDLE: Controls = { left: false, right: false, pointerX: null };
const DT = 1 / 60;

/** A small, repeatable random number generator. */
function seeded(seed: number): () => number {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function setup(sport: (typeof SPORTS)[number], random: () => number) {
  const changes: Array<[number, number]> = [];
  const over: number[] = [];
  const game = new Game(
    { onChange: (score, lives) => changes.push([score, lives]), onOver: (score) => over.push(score) },
    RULES[sport],
    random,
  );
  return { game, changes, over };
}

test('the game starts serving and announces the initial score', () => {
  const { game, changes } = setup('tennis', seeded(1));
  assert.equal(game.phase, 'serving');
  assert.deepEqual(changes, [[0, 3]]);
  assert.equal(game.lastPoint, null);
});

for (const sport of SPORTS) {
  test(`${sport}: a player that never moves loses all lives and the game ends once`, () => {
    // random() = 0.9 -> the CPU serves, always with the same small angle
    const { game, changes, over } = setup(sport, () => 0.9);
    for (let i = 0; i < 60 * 120 && game.phase !== 'over'; i++) game.update(DT, IDLE);

    assert.equal(game.phase, 'over');
    assert.equal(game.lives, 0);
    assert.equal(game.score, 0);
    assert.deepEqual(over, [0]);
    assert.deepEqual(changes.at(-1), [0, 0]);
  });
}

test('how a point ended is shown between points and cleared on the next serve', () => {
  const { game } = setup('tennis', () => 0.9);
  while (game.phase !== 'serving' || game.lastPoint === null) game.update(DT, IDLE);
  assert.equal(game.lastPoint.winner, 'cpu');

  while (game.phase === 'serving') game.update(DT, IDLE);
  assert.equal(game.phase, 'playing');
  assert.equal(game.lastPoint, null);
});

test('the ball rests on the server racket just before the serve', () => {
  const { game } = setup('tennis', () => 0.9); // the CPU serves
  for (let i = 0; i < 60; i++) game.update(DT, IDLE); // 1 s into the 1.2 s delay
  assert.equal(game.phase, 'serving');
  assert.ok(Math.abs(game.ball.y - 0.08) < 1e-12);
  assert.equal(game.ball.x, game.cpuX);
  assert.ok(game.ball.z > 0);
});

test('after the game is over nothing moves except the player racket', () => {
  const { game } = setup('volleyball', () => 0.9);
  while (game.phase !== 'over') game.update(DT, IDLE);
  const { x, y, z } = game.ball;
  const cpuX = game.cpuX;
  game.update(DT, { left: false, right: true, pointerX: null });
  assert.deepEqual([game.ball.x, game.ball.y, game.ball.z, game.cpuX], [x, y, z, cpuX]);
  assert.ok(game.playerX > 0.5);
});

test('a huge frame time is capped', () => {
  const { game } = setup('tennis', () => 0.9);
  game.update(1000, { left: false, right: true, pointerX: null });
  assert.ok(game.playerX < 0.6, `the racket moved to ${game.playerX}`);
});

for (const sport of SPORTS) {
  test(`${sport}: the ball obeys the physics in games with different players`, () => {
    for (let seed = 1; seed <= 12; seed++) {
      const random = seeded(seed);
      const { game } = setup(sport, random);
      const mouse = seeded(seed * 31);
      for (let i = 0; i < 60 * 60; i++) {
        // A rough player that follows the ball, aiming a little off-center.
        const target = game.ball.x + (mouse() - 0.5) * 0.2;
        game.update(DT, { left: false, right: false, pointerX: target });

        const b = game.ball;
        assert.ok(Number.isFinite(b.x + b.y + b.z), `${sport} #${seed}: non-finite ball`);
        assert.ok(b.z >= -1e-9, `${sport} #${seed}: ball below the floor (${b.z})`);
        assert.ok(b.y > -0.2 && b.y < 1.2, `${sport} #${seed}: ball escaped (y=${b.y})`);
        assert.ok(game.playerX >= 0 && game.playerX <= 1 && game.cpuX >= 0 && game.cpuX <= 1);
        if (game.phase === 'over') break;
      }
    }
  });
}

// ---------- Pause ----------

/** Plays until the ball is in the air, so there is something moving to freeze. */
function playUntilBallMoves(game: Game): void {
  for (let i = 0; i < 60 * 10 && (game.phase !== 'playing' || game.ball.vy === 0); i++) game.update(DT, IDLE);
}

test('a paused game does not move anything', () => {
  const { game } = setup('tennis', seeded(3));
  playUntilBallMoves(game);
  game.pause();
  const before = JSON.stringify([game.ball, game.playerX, game.cpuX, game.score, game.lives, game.phase]);

  for (let i = 0; i < 120; i++) game.update(DT, { left: false, right: true, pointerX: null });

  assert.equal(game.paused, true);
  assert.equal(
    JSON.stringify([game.ball, game.playerX, game.cpuX, game.score, game.lives, game.phase]),
    before,
  );
});

test('the player racket is frozen too, while paused', () => {
  const { game } = setup('tennis', seeded(3));
  game.pause();
  game.update(DT, { left: false, right: true, pointerX: null });
  assert.equal(game.playerX, 0.5);
});

test('after resuming, the game goes on from where it stopped', () => {
  const { game } = setup('padel', seeded(5));
  playUntilBallMoves(game);
  game.pause();
  for (let i = 0; i < 300; i++) game.update(DT, IDLE);
  const { y } = game.ball;

  game.resume();
  assert.equal(game.paused, false);
  game.update(DT, IDLE);
  assert.ok(Math.abs(game.ball.y - y) < 0.05, `the ball jumped from ${y} to ${game.ball.y}`);
});

test('pausing while serving freezes the serve countdown', () => {
  const { game } = setup('tennis', () => 0.9); // the CPU serves
  game.pause();
  for (let i = 0; i < 60 * 10; i++) game.update(DT, IDLE); // far more than the serve delay
  assert.equal(game.phase, 'serving');
  game.resume();
  for (let i = 0; i < 60 * 3 && game.phase === 'serving'; i++) game.update(DT, IDLE);
  assert.equal(game.phase, 'playing');
});

test('togglePause switches between paused and playing', () => {
  const { game } = setup('volleyball', seeded(1));
  assert.equal(game.paused, false);
  game.togglePause();
  assert.equal(game.paused, true);
  game.togglePause();
  assert.equal(game.paused, false);
});

test('pausing twice, or resuming a game that is not paused, changes nothing', () => {
  const { game } = setup('volleyball', seeded(1));
  game.resume();
  assert.equal(game.paused, false);
  game.pause();
  game.pause();
  assert.equal(game.paused, true);
  game.resume();
  assert.equal(game.paused, false);
});

test('a finished game cannot be paused', () => {
  const { game, over } = setup('volleyball', () => 0.9);
  while (game.phase !== 'over') game.update(DT, IDLE);
  game.pause();
  game.togglePause();
  assert.equal(game.paused, false);
  assert.deepEqual(over, [0]);
});
