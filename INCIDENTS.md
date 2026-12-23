# Incidents

Each test was run before its fix (failed) and after it (passed).

## 1. Late-night leads missing from the summary
**Found:** `digestWindow` built `start` without a timezone but `end` with `+05:30`. The README assumed Lambda's clock is IST because of the region.
**Cause:** Lambda runs in UTC, so the window started at 05:30 IST. Leads from 00:00 to 05:30 were skipped.
**Fix:** Both ends now use `+05:30`. Corrected the README note.
**Test:** `test/digest.test.js` (runs with `TZ=UTC`).

## 2. "Leads today" drops to zero
**Found:** The counter was a variable inside `createApp`, and the README says Lambda runs several copies and shuts idle ones down.
**Cause:** Each copy had its own count, and a new copy started at 0. A laptop has only one process.
**Fix:** Count today's (IST) leads in the database.
**Test:** `test/stats.test.js` (two app copies, one database).

## 3. Slow leads list
**Found:** `GET /api/leads` ran two queries inside a loop.
**Cause:** 1 + 2N queries at about 10 ms each: roughly 8 s for 400 leads.
**Fix:** One query with a join and a count subquery, plus an index on `notes.lead_id`.
**Test:** `test/performance.test.js` (limits the query count).

## 4. Manager sees other teams' leads
**Found:** Compared `leadScope` with the rules written above it, then checked every route that reads a lead.
**Cause:** Managers got the same `1 = 1` scope as admins. Opening a lead and adding a note had no scope check at all, so members could also reach other teams by id.
**Fix:** Managers are limited to their team. All three routes use the same scope and return 404 outside it.
**Test:** `test/access.test.js`.

## 5. Notes empty after migration
**Found:** Read migration 003.
**Cause:** `WHERE content IS NOT NULL` matched no rows because the column was new. `body` still held the text.
**Fix:** New migration 005 copies `body` to `content`. 003 is unchanged because it already ran. The seed script now fills `content` too.
**Test:** `test/migrations.test.js`.

## 6. Duplicate leads and emails
**Found:** The form sends `submission_id`, but the server only stored it. The email was also sent before the insert.
**Cause:** A second tap created a second lead and email.
**Fix:** Unique index on `submission_id`, insert first, email only when a row was inserted. The Send button is disabled while sending. Migration 006 clears repeated ids on old rows without deleting leads.
**Trade-off:** If the email fails, the lead is kept and the error is logged; there is no retry.
**Test:** `test/duplicates.test.js`.

## Also changed
`npm test` failed on Node 22 (`node --test test/`); it is now `node --test`.

## Noticed, not fixed (outside the six problems)
- `x-user-id` is trusted as sent; real authentication is needed.
- `POST /api/internal/digest` has no authentication and returns lead names and emails.
- Old duplicate leads are still in the list; the team should review them.
