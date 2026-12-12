import { randomUUID } from 'node:crypto';
import { mkdirSync, readFileSync, readdirSync } from 'node:fs';
import { createServer } from 'node:http';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { dirname, resolve } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { pathToFileURL } from 'node:url';
import { apply, initialState, leaderboard, localDay } from '@rivalfit/domain';
import type { Command, State } from '@rivalfit/domain';

const migrationDir = new URL('../../../database/migrations/', import.meta.url);

function openDatabase(path: string) {
  if (path !== ':memory:') mkdirSync(dirname(path), { recursive: true });
  const database = new DatabaseSync(path);
  try {
    database.exec('PRAGMA busy_timeout = 5000; BEGIN IMMEDIATE');
    database.exec('CREATE TABLE IF NOT EXISTS schema_migrations (file TEXT PRIMARY KEY) STRICT');
    const has = database.prepare('SELECT 1 FROM schema_migrations WHERE file = ?');
    const mark = database.prepare('INSERT INTO schema_migrations VALUES (?)');
    for (const file of readdirSync(migrationDir).filter(file => /^\d+_.+\.sql$/.test(file)).sort()) {
      if (has.get(file)) continue;
      database.exec(readFileSync(new URL(file, migrationDir), 'utf8'));
      mark.run(file);
    }
    database.prepare('INSERT OR IGNORE INTO beta_state (id, document) VALUES (1, ?)').run(JSON.stringify(initialState()));
    database.exec('COMMIT');
    return database;
  } catch (error) {
    database.close();
    throw error;
  }
}

function reply(res: ServerResponse, status: number, body: unknown) {
  res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' });
  res.end(JSON.stringify(body));
}

async function readCommand(req: IncomingMessage): Promise<Command> {
  if (req.headers['content-type']?.split(';')[0] !== 'application/json') throw new Error('Send application/json.');
  let bytes = 0;
  const chunks: Buffer[] = [];
  for await (const chunk of req.iterator({ destroyOnReturn: false })) {
    bytes += chunk.length;
    if (bytes > 8192) {
      req.resume();
      throw new Error('Request exceeds 8 KB.');
    }
    chunks.push(chunk);
  }
  return JSON.parse(Buffer.concat(chunks).toString('utf8')) as Command;
}

export function createBetaServer(path: string) {
  const database = openDatabase(path);
  const select = database.prepare('SELECT document FROM beta_state WHERE id = 1');
  const save = database.prepare('UPDATE beta_state SET document = ?, updated_at = CURRENT_TIMESTAMP WHERE id = 1');
  const read = (): State => JSON.parse(String(select.get()?.document));
  const server = createServer(async (req, res) => {
    try {
      const url = new URL(req.url ?? '/', 'http://localhost');
      const today = localDay();
      if (req.method === 'GET' && url.pathname === '/health') return reply(res, 200, { status: 'ok' });
      if (req.method === 'GET' && url.pathname === '/v1/state') return reply(res, 200, read());
      if (req.method === 'GET' && url.pathname.startsWith('/v1/leaderboards/')) {
        const state = read();
        const challenge = state.challenges.find(item => item.id === url.pathname.split('/').at(-1));
        return challenge ? reply(res, 200, leaderboard(challenge, state, today)) : reply(res, 404, { error: 'Challenge not found.' });
      }
      if (req.method !== 'POST' || url.pathname !== '/v1/commands') return reply(res, 404, { error: 'Route not found.' });
      let command: Command;
      try {
        command = await readCommand(req);
      } catch {
        return reply(res, 400, { error: 'Send a JSON command smaller than 8 KB.' });
      }
      database.exec('BEGIN IMMEDIATE');
      let committed = false;
      try {
        let next: State;
        try {
          next = apply(read(), command, localDay(), randomUUID());
        } catch (error) {
          return reply(res, 400, { error: (error as Error).message });
        }
        save.run(JSON.stringify(next));
        database.exec('COMMIT');
        committed = true;
        return reply(res, 200, next);
      } finally {
        if (!committed) database.exec('ROLLBACK');
      }
    } catch (error) {
      console.error(error);
      if (!res.headersSent) reply(res, 500, { error: 'Unable to process request.' });
    }
  });
  server.once('close', () => database.close());
  return server;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const host = process.env.HOST || '127.0.0.1';
  const port = Number(process.env.PORT || 4100);
  const path = process.env.DATABASE_PATH || resolve('data/rivalfit.sqlite');
  createBetaServer(path).listen(port, host, () => console.log('RivalFit API at http://' + host + ':' + port));
}
