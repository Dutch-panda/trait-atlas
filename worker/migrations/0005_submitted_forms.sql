ALTER TABLE coach_documents ADD COLUMN completed_form TEXT;
INSERT INTO coach_workspaces (coach_hash, invitation_hash) VALUES ('main-admin', 'main-inbox-no-invitation');
