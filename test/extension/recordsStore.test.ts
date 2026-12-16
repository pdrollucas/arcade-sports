import assert from 'node:assert/strict';
import { test } from 'node:test';
import { RecordsStore } from '../../src/RecordsStore.js';

/** An in-memory stand-in for VS Code's globalState. */
function fakeStorage(initial: Record<string, unknown> = {}) {
  const data = { ...initial };
  return {
    data,
    get: <T>(key: string) => data[key] as T | undefined,
    update: async (key: string, value: unknown) => {
      data[key] = value;
    },
  };
}

test('a new player has no records', () => {
  assert.deepEqual(new RecordsStore(fakeStorage()).all(), { volleyball: 0, tennis: 0, padel: 0 });
});

test('saves a score that beats the record', async () => {
  const store = new RecordsStore(fakeStorage());
  await store.submit('tennis', 7);
  assert.equal(store.all().tennis, 7);
});

test('keeps the record when a lower or equal score is submitted', async () => {
  const store = new RecordsStore(fakeStorage());
  await store.submit('padel', 10);
  await store.submit('padel', 4);
  await store.submit('padel', 10);
  assert.equal(store.all().padel, 10);
});

test('each sport has its own record', async () => {
  const store = new RecordsStore(fakeStorage());
  await store.submit('volleyball', 3);
  await store.submit('tennis', 9);
  assert.deepEqual(store.all(), { volleyball: 3, tennis: 9, padel: 0 });
});

test('a score of zero is not saved as a record', async () => {
  const storage = fakeStorage();
  await new RecordsStore(storage).submit('tennis', 0);
  assert.deepEqual(storage.data, {});
});

test('fills in sports missing from older saved data', () => {
  const store = new RecordsStore(fakeStorage({ 'arcadeSports.records': { tennis: 5 } }));
  assert.deepEqual(store.all(), { volleyball: 0, tennis: 5, padel: 0 });
});
