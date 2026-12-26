-- How many codes went to an address today, so that nobody can fill the mailbox of somebody else. The address cannot be read from it.
CREATE TABLE code (
  address TEXT PRIMARY KEY NOT NULL,
  day INTEGER NOT NULL,
  count INTEGER NOT NULL
) WITHOUT ROWID;
