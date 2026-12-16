import assert from 'node:assert/strict';
import { test } from 'node:test';
import { RULES } from '../../webview/game/rules.js';
import { SPORTS } from '../../webview/game/sports.js';

test('every sport has rules', () => {
  for (const sport of SPORTS) assert.ok(RULES[sport], sport);
});

test('volleyball: no bounces allowed and no walls', () => {
  assert.equal(RULES.volleyball.floorBounces, 0);
  assert.equal(RULES.volleyball.walls, false);
});

test('tennis and padel allow one bounce; only padel has walls', () => {
  assert.equal(RULES.tennis.floorBounces, 1);
  assert.equal(RULES.padel.floorBounces, 1);
  assert.equal(RULES.tennis.walls, false);
  assert.equal(RULES.padel.walls, true);
});

test('shots always land on the receiver side, before the net', () => {
  for (const sport of SPORTS) {
    for (const shortness of [0, 0.25, 0.5, 0.75, 1]) {
      const landing = RULES[sport].landing(shortness);
      assert.ok(landing > 0 && landing < 0.5, `${sport} @ ${shortness}: ${landing}`);
    }
  }
});

test('a shorter shot lands closer to the net', () => {
  for (const sport of ['tennis', 'padel'] as const) {
    assert.ok(RULES[sport].landing(1) > RULES[sport].landing(0), sport);
  }
});
