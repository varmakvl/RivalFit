import assert from 'node:assert/strict';
import { test } from 'node:test';
import { addDays, amount, apply, initialState, leaderboard, monthlyUsed, score, status, validDay } from './index.ts';
import type { Activity, Challenge } from './index.ts';

const today = '2026-12-04';
const challenge: Challenge = { id: 'c', name: 'Sprint', type: 'steps', target: 8000, startDate: today,
  durationDays: 7, friendIds: ['alex'] };
const steps = (id: string, value: number, date = today, userId = 'me'): Activity => ({ id, value, date, userId, type: 'steps' });

test('cumulative steps score once per athlete and day, with shared ranks', () => {
  const activities = [steps('a', 6500), steps('b', 8500), steps('c', 9000), steps('d', 8000, today, 'alex')];
  assert.equal(amount(activities, 'me', 'steps', today), 9000);
  assert.deepEqual(leaderboard(challenge, { ...initialState(), activities }, today).map(row => [row.rank, row.points]), [[1, 1], [1, 1]]);
  const updated = apply({ ...initialState(), activities }, { kind: 'delete', id: 'c' }, today, 'unused');
  assert.equal(amount(updated.activities, 'me', 'steps', today), 8500);
  assert.equal(score(challenge, 'me', apply(updated, { kind: 'delete', id: 'b' }, today, 'unused').activities, today).points, 0);
});

test('running and workout sessions add together', () => {
  for (const [type, target, value] of [['running', 0.8, 0.4], ['workout', 2, 1]] as const) {
    const activities = ['a', 'b'].map(id => ({ ...steps(id, value), type }));
    assert.equal(score({ ...challenge, type, target }, 'me', activities, today).points, 1);
  }
});

test('scoring follows calendar days and respects bounds and missed days', () => {
  assert.equal(addDays('2024-02-28', 2), '2024-03-01');
  assert.equal(validDay('2026-02-29'), false);
  const activities = [-1, 0, 1, 3, 7].map(index => steps(String(index), 8000, addDays(today, index)));
  assert.equal(status(challenge, addDays(today, -1)), 'Upcoming');
  assert.equal(score(challenge, 'me', activities, addDays(today, -1)).points, 0);
  assert.deepEqual(score(challenge, 'me', activities, addDays(today, 8)), { points: 3, evaluated: 7, best: 2, percent: 43 });
  assert.equal(status(challenge, addDays(today, 7)), 'Finished');
});

test('quota uses creation month, with fallback for older challenges', () => {
  let state = initialState();
  for (let index = 0; index < 3; index++) {
    state = apply(state, { ...challenge, kind: 'create', startDate: '2027-01-01' }, today, String(index));
  }
  assert.equal(monthlyUsed(state, today), 3);
  assert.equal(monthlyUsed({ ...state, challenges: [challenge] }, today), 1);
  assert.throws(() => apply(state, { ...challenge, kind: 'create' }, today, 'four'), /limit/);
  state = apply(state, { kind: 'plan', plan: 'plus' }, today, 'unused');
  assert.equal(apply(state, { ...challenge, kind: 'create' }, today, 'four').challenges.length, 4);
});

test('invalid date, amount, and athlete are rejected', () => {
  const log = { kind: 'log', type: 'steps', userId: 'me', value: 10, date: today } as const;
  for (const command of [{ ...log, date: '2026-12-05' }, { ...log, value: -1 }, { ...log, userId: 'fake' }]) {
    assert.throws(() => apply(initialState(), command, today, 'id'));
  }
});
