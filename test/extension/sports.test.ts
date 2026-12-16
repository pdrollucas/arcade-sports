import assert from 'node:assert/strict';
import { test } from 'node:test';
import { emptyRecords, isSport } from '../../src/sports.js';
import { SPORTS } from '../../webview/game/sports.js';

test('isSport accepts the sports and nothing else', () => {
  for (const sport of ['volleyball', 'tennis', 'padel']) assert.equal(isSport(sport), true, sport);
  for (const value of ['golf', '', 'toString', '__proto__', 1, null, undefined, {}]) {
    assert.equal(isSport(value), false, String(value));
  }
});

test('the extension and the game know the same sports, in menu order', () => {
  assert.deepEqual(Object.keys(emptyRecords()), SPORTS);
  assert.deepEqual(SPORTS, ['volleyball', 'tennis', 'padel']);
});
