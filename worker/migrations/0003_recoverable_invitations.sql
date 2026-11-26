ALTER TABLE coach_workspaces ADD COLUMN recovered_invitation_hash TEXT;
CREATE UNIQUE INDEX coach_workspace_recovered_invitation
  ON coach_workspaces (recovered_invitation_hash)
  WHERE recovered_invitation_hash IS NOT NULL;
