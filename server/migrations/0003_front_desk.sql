-- The front desk: who helps, how many people come, what they write, and what is switched off.

-- Nothing means a student, like almost everybody.
ALTER TABLE user ADD COLUMN staff TEXT CHECK (staff IN ('member', 'admin'));

-- Only sums. There is nobody in this table, and nothing that belongs together.
CREATE TABLE visit (
  kind TEXT NOT NULL,
  day INTEGER NOT NULL,
  name TEXT NOT NULL CHECK (length(name) <= 200),
  count INTEGER NOT NULL,
  PRIMARY KEY (kind, day, name)
) WITHOUT ROWID;

-- Whoever knows the id may read the answer: the browser that sent the message keeps it.
CREATE TABLE message (
  id TEXT PRIMARY KEY NOT NULL,
  kind TEXT NOT NULL CHECK (kind IN ('mistake', 'idea', 'thanks')),
  text TEXT NOT NULL CHECK (length(text) <= 2000),
  name TEXT CHECK (length(name) <= 60),
  page TEXT CHECK (length(page) <= 200),
  -- Whether a thank-you may hang on the wall for everybody, and whether it does.
  wall INTEGER NOT NULL,
  pinned INTEGER NOT NULL DEFAULT 0,
  user TEXT REFERENCES user (id) ON DELETE CASCADE,
  at INTEGER NOT NULL,
  answer TEXT CHECK (length(answer) <= 2000),
  done INTEGER NOT NULL DEFAULT 0
) WITHOUT ROWID;
CREATE INDEX message_at ON message (at);
CREATE INDEX message_user ON message (user);
CREATE INDEX message_open ON message (at) WHERE done = 0;
CREATE INDEX message_wall ON message (at) WHERE pinned = 1;

-- What the team decided for the whole site, as JSON. What is not here is as always.
CREATE TABLE site (
  key TEXT PRIMARY KEY NOT NULL,
  value TEXT NOT NULL CHECK (json_valid(value))
) WITHOUT ROWID;

-- The numbers of the front desk need one row of each person, not all of them.
CREATE INDEX progress_numbers ON progress (kind) WHERE kind = 'summary' OR kind = 'interviews';
