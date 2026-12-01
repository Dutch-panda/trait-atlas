CREATE TABLE integrated_profiles (
  sequence INTEGER PRIMARY KEY AUTOINCREMENT,
  reference_hash TEXT NOT NULL UNIQUE,
  metadata TEXT NOT NULL,
  snapshot TEXT NOT NULL,
  created_at TEXT NOT NULL
);
