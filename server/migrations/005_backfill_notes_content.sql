-- 003 filtered on "content IS NOT NULL", so it copied nothing.
-- 003 has run in production, so it is fixed here instead of being edited.
UPDATE notes SET content = body WHERE content IS NULL;
