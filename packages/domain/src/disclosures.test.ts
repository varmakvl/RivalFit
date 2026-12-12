import assert from 'node:assert/strict';
import { test } from 'node:test';
import { disclosures, initialState, monthlyUsed, parseSavedState } from './index.ts';
import type { State } from './index.ts';

test('plan preview note says no subscription purchase or payment is made', () => {
  assert.match(disclosures.planPreview, /No subscription purchase or payment is made/);
  assert.match(disclosures.planPreview, /Demo only|preview/i);
});

test('no-cash-value note names every forbidden use of FitCoins and points', () => {
  const text = disclosures.noCashValue;
  assert.match(text, /FitCoins/);
  assert.match(text, /challenge points/);
  assert.match(text, /no cash value/);
  for (const term of [/staked|wagered/, /coupons/, /transferred/, /redeemed/, /cashed out/]) assert.match(text, term);
});

test('fair-play note covers self-reported activity, demo rivals, virtual points and no real money', () => {
  assert.equal(disclosures.fairPlayTitle, 'Fair play, real progress');
  for (const term of [/self-reported/i, /demo rivals/i, /virtual/i, /no real money/i]) assert.match(disclosures.fairPlay, term);
});

test('challenge-detail and plan-confirmation lines rule out cash value and payment', () => {
  assert.match(disclosures.pointsValue, /no cash value/);
  assert.match(disclosures.planSelected, /Preview plan selected/);
  assert.match(disclosures.planSelected, /no payment/);
});

test('no disclosure contains an offer-style term', () => {
  const offers = [/\bbuy\b/i, /subscribe now/i, /redeem now/i, /win cash/i, /coupon code/i, /pending legal review/i];
  for (const text of Object.values(disclosures)) for (const offer of offers) assert.doesNotMatch(text, offer);
});

const fixture: State = {
  version: 1, name: 'Priya', plan: 'plus',
  friends: [{ id: 'alex', name: 'Alex' }, { id: 'sam', name: 'Sam' }, { id: 'f-1', name: 'Coach Ravi' }],
  challenges: [{ id: 'c-1', name: 'December steps', type: 'steps', target: 8000, durationDays: 30,
    startDate: '2026-12-01', friendIds: ['f-1'] }],
  activities: [
    { id: 'a-1', userId: 'me', type: 'steps', date: '2026-12-02', value: 9100 },
    { id: 'a-2', userId: 'f-1', type: 'steps', date: '2026-12-02', value: 7400 },
  ],
};

test('a version-1 saved record passes the validator with every field unchanged', () => {
  const stored = JSON.parse(JSON.stringify(fixture));
  const loaded = parseSavedState(stored);
  assert.equal(loaded, stored);
  assert.deepEqual(loaded, fixture);
  assert.equal(loaded.challenges[0].createdAt, undefined);
  assert.equal(monthlyUsed(loaded, '2026-12-12'), 1, 'falls back to startDate when createdAt is missing');
  assert.equal(monthlyUsed(loaded, '2027-01-03'), 0);
  assert.deepEqual(parseSavedState(initialState()), initialState());
});

test('a record with another version or a missing array is rejected', () => {
  const bad: unknown[] = [
    null, 'text', { ...fixture, version: 2 }, { ...fixture, version: undefined },
    { ...fixture, activities: undefined }, { ...fixture, challenges: {} }, { ...fixture, friends: undefined },
  ];
  for (const value of bad) assert.throws(() => parseSavedState(value), { message: 'Saved data could not be opened.' });
});
