import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CpuPlayer } from '../../webview/game/cpuPlayer.js';

const always = (value: number) => () => value;

test('follow chases the ball, limited by its speed', () => {
  const cpu = new CpuPlayer(always(0.5), false);
  cpu.follow(0.1, 1, 0);
  assert.ok(Math.abs(cpu.racket.x - (0.5 + 0.045)) < 1e-12);
});

test('follow goes back to the middle when there is no ball to chase', () => {
  const cpu = new CpuPlayer(always(0.5), false);
  cpu.racket.x = 0.9;
  cpu.follow(0.1, null, 0);
  assert.ok(cpu.racket.x < 0.9);
});

test('the CPU gets faster with every point, up to a limit', () => {
  const slow = new CpuPlayer(always(0.5), false);
  const fast = new CpuPlayer(always(0.5), false);
  const capped = new CpuPlayer(always(0.5), false);
  slow.follow(0.1, 1, 0);
  fast.follow(0.1, 1, 5);
  capped.follow(0.1, 1, 1000);
  assert.ok(fast.racket.x > slow.racket.x);
  assert.ok(Math.abs(capped.racket.x - (0.5 + 0.09)) < 1e-12);
});

test('retarget makes the CPU aim at a different spot of the racket', () => {
  const cpu = new CpuPlayer(always(1), false); // randomSigned -> 1
  cpu.retarget();
  cpu.follow(10, 0.2, 0); // enough time to get there
  assert.ok(Math.abs(cpu.racket.x - (0.2 + 0.09)) < 1e-12);
});

test('returnShot stays within its limits', () => {
  const low = new CpuPlayer(always(0), true).returnShot();
  assert.deepEqual([low.offset, low.shortness, low.keepInside], [-0.6, 0, true]);
  const high = new CpuPlayer(always(1), false).returnShot();
  assert.ok(Math.abs(high.offset - 0.6) < 1e-12);
  assert.ok(Math.abs(high.shortness - 0.6) < 1e-12);
  assert.equal(high.keepInside, false);
});

test('serveShot is gentle and keeps the ball inside only when asked', () => {
  assert.equal(new CpuPlayer(always(0.5), true).serveShot().keepInside, true);
  assert.equal(new CpuPlayer(always(0.5), false).serveShot().keepInside, false);
  assert.ok(Math.abs(new CpuPlayer(always(1), false).serveShot().offset) <= 0.3);
});
