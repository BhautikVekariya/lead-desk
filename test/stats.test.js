import { test } from 'node:test';
import assert from 'node:assert/strict';
import { openDb, migrate } from '../server/db.js';
import { createApp } from '../server/app.js';

async function start(db, clock) {
  const app = createApp({ db, mailer: { send: async () => {} }, clock });
  const server = await new Promise((resolve) => {
    const s = app.listen(0, () => resolve(s));
  });
  return { server, url: `http://127.0.0.1:${server.address().port}` };
}

test('every API copy reports the same count for the IST day', async () => {
  const db = openDb();
  migrate(db);
  const insert = db.prepare("INSERT INTO leads (name, email, message, created_at) VALUES ('A', 'a@mail.example', 'Hi', ?)");
  insert.run('2026-01-15T18:00:00.000Z'); // 15th IST
  insert.run('2026-01-15T19:00:00.000Z'); // 16th IST
  insert.run('2026-01-16T05:00:00.000Z'); // 16th IST
  const clock = () => new Date('2026-01-16T06:00:00Z');

  const counts = [];
  for (const copy of [await start(db, clock), await start(db, clock)]) {
    const res = await fetch(`${copy.url}/api/stats`);
    counts.push((await res.json()).leadsToday);
    copy.server.close();
  }
  assert.deepEqual(counts, [2, 2]);
});
