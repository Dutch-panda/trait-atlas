CREATE TABLE coach_workspaces (
  coach_hash TEXT PRIMARY KEY,
  invitation_hash TEXT NOT NULL UNIQUE
) WITHOUT ROWID;

CREATE TABLE coach_documents (
  sequence INTEGER PRIMARY KEY AUTOINCREMENT,
  workspace TEXT NOT NULL REFERENCES coach_workspaces (coach_hash) ON DELETE CASCADE,
  reference_hash TEXT NOT NULL,
  metadata TEXT NOT NULL,
  english TEXT NOT NULL,
  persian TEXT NOT NULL,
  created_at TEXT NOT NULL,
  UNIQUE (workspace, reference_hash)
);
CREATE INDEX coach_documents_inbox ON coach_documents (workspace, sequence DESC);
