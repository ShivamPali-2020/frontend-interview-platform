-- Everybody has a username, and can change it once. `formerly` is the one before, and nobody else ever gets it.
ALTER TABLE user ADD COLUMN username TEXT;
ALTER TABLE user ADD COLUMN formerly TEXT;
CREATE UNIQUE INDEX user_username ON user (username);
CREATE UNIQUE INDEX user_formerly ON user (formerly);

-- Somebody typed the username of somebody else to practise with them, who has not answered yet.
CREATE TABLE ask (
  sender TEXT NOT NULL REFERENCES user (id) ON DELETE CASCADE,
  receiver TEXT NOT NULL REFERENCES user (id) ON DELETE CASCADE,
  at INTEGER NOT NULL,
  PRIMARY KEY (sender, receiver)
) WITHOUT ROWID;
CREATE INDEX ask_receiver ON ask (receiver);
