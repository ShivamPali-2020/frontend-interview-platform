-- People and their logins, in the form that Better Auth wants.

CREATE TABLE user (
  id TEXT PRIMARY KEY NOT NULL,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  emailVerified INTEGER NOT NULL,
  image TEXT,
  createdAt DATE NOT NULL,
  updatedAt DATE NOT NULL
);

CREATE TABLE session (
  id TEXT PRIMARY KEY NOT NULL,
  expiresAt DATE NOT NULL,
  token TEXT NOT NULL UNIQUE,
  createdAt DATE NOT NULL,
  updatedAt DATE NOT NULL,
  ipAddress TEXT,
  userAgent TEXT,
  userId TEXT NOT NULL REFERENCES user (id) ON DELETE CASCADE
);
CREATE INDEX session_userId_idx ON session (userId);

CREATE TABLE account (
  id TEXT PRIMARY KEY NOT NULL,
  accountId TEXT NOT NULL,
  providerId TEXT NOT NULL,
  userId TEXT NOT NULL REFERENCES user (id) ON DELETE CASCADE,
  accessToken TEXT,
  refreshToken TEXT,
  idToken TEXT,
  accessTokenExpiresAt DATE,
  refreshTokenExpiresAt DATE,
  scope TEXT,
  password TEXT,
  createdAt DATE NOT NULL,
  updatedAt DATE NOT NULL
);
CREATE INDEX account_userId_idx ON account (userId);

CREATE TABLE verification (
  id TEXT PRIMARY KEY NOT NULL,
  identifier TEXT NOT NULL,
  value TEXT NOT NULL,
  expiresAt DATE NOT NULL,
  createdAt DATE NOT NULL,
  updatedAt DATE NOT NULL
);
CREATE INDEX verification_identifier_idx ON verification (identifier);

-- The progress of a person, row by row as in the browser. No value means deleted.
-- `seen` counts up for each person, so that a device can ask for everything after the last number it knows.
CREATE TABLE progress (
  user TEXT NOT NULL REFERENCES user (id) ON DELETE CASCADE,
  kind TEXT NOT NULL CHECK (length(kind) <= 20),
  key TEXT NOT NULL CHECK (length(key) <= 500),
  value TEXT CHECK (length(value) <= 300000 AND json_valid(value)),
  at INTEGER NOT NULL,
  seen INTEGER NOT NULL,
  PRIMARY KEY (user, kind, key)
) WITHOUT ROWID;
CREATE INDEX progress_seen ON progress (user, seen);

-- What costs something is counted for each person and day.
CREATE TABLE usage (
  user TEXT NOT NULL REFERENCES user (id) ON DELETE CASCADE,
  kind TEXT NOT NULL,
  day INTEGER NOT NULL,
  count INTEGER NOT NULL,
  PRIMARY KEY (user, kind)
) WITHOUT ROWID;

-- Two rows for each pair of partners, one in each direction.
CREATE TABLE partner (
  user TEXT NOT NULL REFERENCES user (id) ON DELETE CASCADE,
  friend TEXT NOT NULL REFERENCES user (id) ON DELETE CASCADE,
  since INTEGER NOT NULL,
  PRIMARY KEY (user, friend)
) WITHOUT ROWID;
CREATE INDEX partner_friend ON partner (friend);

CREATE TABLE invite (
  token TEXT PRIMARY KEY NOT NULL,
  user TEXT NOT NULL REFERENCES user (id) ON DELETE CASCADE,
  until INTEGER NOT NULL
) WITHOUT ROWID;
CREATE INDEX invite_user ON invite (user);

CREATE TABLE challenge (
  sender TEXT NOT NULL REFERENCES user (id) ON DELETE CASCADE,
  receiver TEXT NOT NULL REFERENCES user (id) ON DELETE CASCADE,
  slug TEXT NOT NULL,
  at INTEGER NOT NULL,
  PRIMARY KEY (sender, receiver, slug)
) WITHOUT ROWID;
CREATE INDEX challenge_receiver ON challenge (receiver);

-- Keys of AI services, locked with the secret of the server.
CREATE TABLE ai_key (
  user TEXT NOT NULL REFERENCES user (id) ON DELETE CASCADE,
  service TEXT NOT NULL,
  locked TEXT NOT NULL,
  PRIMARY KEY (user, service)
) WITHOUT ROWID;
