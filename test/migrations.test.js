import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cpSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { openDb, migrate } from '../server/db.js';
import { addUser } from './helpers.js';

test('notes written before the content column survive migration', () => {
  const dir = mkdtempSync(join(tmpdir(), 'lead-desk-'));
  for (const file of ['001_init.sql', '002_notes.sql']) cpSync(join('server/migrations', file), join(dir, file));
  const db = openDb();
  migrate(db, dir);
  addUser(db, { id: 1, role: 'admin', team: 'sales' });
  db.exec("INSERT INTO leads (id, name, email, message) VALUES (1, 'A', 'a@mail.example', 'Hi')");
  db.exec("INSERT INTO notes (lead_id, author_id, body) VALUES (1, 1, 'Called')");

  migrate(db);
  rmSync(dir, { recursive: true });

  assert.equal(db.prepare('SELECT content FROM notes').get().content, 'Called');
});
