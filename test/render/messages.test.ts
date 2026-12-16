import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Point, PointReason } from '../../webview/game/referee.js';
import { pointMessage } from '../../webview/render/messages.js';

const REASONS: PointReason[] = ['out', 'missed', 'net', 'doubleBounce'];
const playerPoint = (reason: PointReason): Point => ({ winner: 'player', reason });
const cpuPoint = (reason: PointReason): Point => ({ winner: 'cpu', reason });

test('when the player scores, the screen celebrates, whatever the reason', () => {
  for (const reason of REASONS) {
    const message = pointMessage(playerPoint(reason), 1);
    assert.equal(message.good, true, reason);
    assert.ok(!/MISSED|OUT|NET|BOUNCE/.test(message.text), `${reason}: "${message.text}"`);
  }
});

test('"MISSED" only shows when the CPU scores', () => {
  assert.deepEqual(pointMessage(cpuPoint('missed'), 3), { text: 'MISSED', good: false });
  for (let score = 0; score < 20; score++) {
    for (const reason of REASONS) {
      assert.notEqual(pointMessage(playerPoint(reason), score).text, 'MISSED');
    }
  }
});

test('when the CPU scores, the screen says what went wrong', () => {
  assert.equal(pointMessage(cpuPoint('out'), 0).text, 'OUT!');
  assert.equal(pointMessage(cpuPoint('net'), 0).text, 'NET!');
  assert.equal(pointMessage(cpuPoint('doubleBounce'), 0).text, 'DOUBLE BOUNCE!');
  for (const reason of REASONS) assert.equal(pointMessage(cpuPoint(reason), 5).good, false);
});

test('the praise changes from one point to the next, so it is not repetitive', () => {
  const texts = [1, 2, 3, 4].map((score) => pointMessage(playerPoint('missed'), score).text);
  assert.equal(new Set(texts).size, 4);
});

test('the praise starts over after a while, and the same point always gets the same message', () => {
  const first = pointMessage(playerPoint('missed'), 1).text;
  assert.equal(pointMessage(playerPoint('missed'), 5).text, first);
  assert.equal(pointMessage(playerPoint('missed'), 1).text, first);
});

test('a score of zero, which should not happen, still gives a message', () => {
  assert.equal(pointMessage(playerPoint('missed'), 0).good, true);
});
