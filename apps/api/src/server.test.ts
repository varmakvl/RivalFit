import assert from 'node:assert/strict';
import { once } from 'node:events';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { localDay } from '@rivalfit/domain';
import { createBetaServer } from './server.ts';

test('HTTP commands and leaderboard persist after restart', async () => {
  const folder = await mkdtemp(join(tmpdir(), 'rivalfit-'));
  const path = join(folder, 'beta.sqlite');
  async function start() {
    const server = createBetaServer(path).listen(0, '127.0.0.1');
    await once(server, 'listening');
    const address = server.address();
    assert.ok(address && typeof address !== 'string');
    return { server, base: 'http://127.0.0.1:' + address.port };
  }
  let running = await start();
  try {
    const command = (body: unknown) => fetch(running.base + '/v1/commands', {
      method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body),
    });
    assert.deepEqual(await (await fetch(running.base + '/health')).json(), { status: 'ok' });
    const today = localDay();
    assert.equal((await command({ kind: 'log', userId: 'me', type: 'steps', date: today, value: -1 })).status, 400);
    const create = await command({ kind: 'create', name: 'Sprint', type: 'steps', target: 8000,
      durationDays: 7, startDate: today, friendIds: ['alex'] });
    assert.equal(create.status, 200);
    const state = await create.json();
    const logs = await Promise.all(['me', 'alex'].map(userId => command({ kind: 'log', userId, type: 'steps', date: today, value: 8000 })));
    assert.deepEqual(logs.map(result => result.status), [200, 200]);
    await Promise.all(logs.map(result => result.json()));
    await new Promise<void>(done => running.server.close(() => done()));
    running = await start();
    const board = await (await fetch(running.base + '/v1/leaderboards/' + state.challenges[0].id)).json();
    assert.deepEqual(board.map((row: { rank: number; points: number }) => [row.rank, row.points]), [[1, 1], [1, 1]]);
  } finally {
    await new Promise<void>(done => running.server.close(() => done()));
    await rm(folder, { recursive: true, force: true });
  }
});
