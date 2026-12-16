import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fillTemplate } from '../../src/template.js';

test('replaces every placeholder, even repeated ones', () => {
  assert.equal(fillTemplate('{{a}}-{{b}}-{{a}}', { a: '1', b: '2' }), '1-2-1');
});

test('an unknown placeholder becomes empty', () => {
  assert.equal(fillTemplate('x{{nope}}y', {}), 'xy');
});

test('leaves the rest of the text alone', () => {
  assert.equal(
    fillTemplate('<a href="{{url}}">link</a>', { url: 'https://x/y' }),
    '<a href="https://x/y">link</a>',
  );
});

test('values are inserted as they are, not interpreted', () => {
  assert.equal(fillTemplate('{{v}}', { v: '$& {{a}}' }), '$& {{a}}');
});
