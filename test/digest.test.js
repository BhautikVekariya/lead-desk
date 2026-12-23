process.env.TZ = 'UTC'; // same as the Lambda default

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { openDb, migrate } from '../server/db.js';
import { runDigest } from '../server/lib/digest.js';

test('summary includes leads received just after midnight IST', async () => {
  const db = openDb();
  migrate(db);
  const insert = db.prepare("INSERT INTO leads (name, email, message, created_at) VALUES (?, 'a@mail.example', 'Hi', ?)");
  insert.run('Day before', '2026-01-15T18:29:59.999Z'); // 15th, 23:59 IST
  insert.run('Early', '2026-01-15T20:00:00.000Z'); // 16th, 01:30 IST
  insert.run('Late', '2026-01-16T18:29:59.999Z'); // 16th, 23:59 IST

  const mailer = { send: async () => {} };
  const result = await runDigest(db, mailer, new Date('2026-01-17T03:30:00Z')); // 17th, 9:00 IST

  assert.deepEqual(result.leads.map((l) => l.name), ['Early', 'Late']);
});
