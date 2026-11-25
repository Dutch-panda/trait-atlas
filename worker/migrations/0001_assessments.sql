CREATE TABLE assessments (
  receipt_hash TEXT PRIMARY KEY,
  envelope TEXT NOT NULL,
  consent_version INTEGER NOT NULL CHECK (consent_version = 1),
  saved_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
) WITHOUT ROWID;
