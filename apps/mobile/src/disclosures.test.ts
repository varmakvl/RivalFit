import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

// Reads the shipped source as text: there is no React Native UI harness under node:test.
const appPath = join(dirname(fileURLToPath(import.meta.url)), '..', 'App.tsx');
const appSource = () => readFile(appPath, 'utf8');

test('App.tsx renders every money and value disclosure', async () => {
  const source = await appSource();
  for (const key of ['planPreview', 'noCashValue', 'fairPlayTitle', 'fairPlay', 'pointsValue', 'planSelected']) {
    assert.match(source, new RegExp('disclosures\\.' + key + '\\b'), 'App.tsx should render disclosures.' + key);
  }
  assert.match(source, /cosmetic-only FitCoins\/month/);
  assert.match(source, /accessibilityLiveRegion="polite"/);
});

test('the old "cosmetic only" FitCoins line is gone', async () => {
  assert.doesNotMatch(await appSource(), /FitCoins are cosmetic only/);
});
