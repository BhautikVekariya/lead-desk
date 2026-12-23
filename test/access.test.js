import { test } from 'node:test';
import assert from 'node:assert/strict';
import { startTestServer, addUser } from './helpers.js';

test('a manager cannot list, open or annotate another team\'s lead', async () => {
  const t = await startTestServer();
  addUser(t.db, { id: 2, role: 'manager', team: 'sales' });
  const insert = t.db.prepare("INSERT INTO leads (id, name, email, message, team) VALUES (?, 'A', 'a@mail.example', 'Hi', ?)");
  insert.run(1, 'sales');
  insert.run(2, 'accounts');

  const list = await t.request('/api/leads', { userId: 2 });
  const open = await t.request('/api/leads/2', { userId: 2 });
  const note = await t.request('/api/leads/2/notes', { method: 'POST', userId: 2, body: { text: 'x' } });
  const own = await t.request('/api/leads/1', { userId: 2 });
  await t.close();

  assert.deepEqual(list.body.map((l) => l.id), [1]);
  assert.equal(open.status, 404);
  assert.equal(note.status, 404);
  assert.equal(own.status, 200);
});
