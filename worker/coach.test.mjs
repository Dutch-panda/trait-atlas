import test from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import worker from './index.mjs';
import { createCoachWorkspace, submitToCoach, listCoachReports, readCoachReport, deleteCoachReport, deleteCoachWorkspace, getCoachInvite, submitCompletedForm, readAdminForm } from '../site/coach-cloud.mjs';

test('reports are generated at submission, encrypted in D1, and readable only by their own coach', async t => {
  const db = new DatabaseSync(':memory:');
  db.exec(readFileSync(new URL('./migrations/0002_coach.sql', import.meta.url), 'utf8'));
  db.exec(readFileSync(new URL('./migrations/0003_recoverable_invitations.sql', import.meta.url), 'utf8'));
  db.exec(readFileSync(new URL('./migrations/0005_submitted_forms.sql', import.meta.url), 'utf8'));
  t.after(() => db.close());
  const env = {
    COACH_DOCUMENT_KEY: Buffer.from(crypto.getRandomValues(new Uint8Array(32))).toString('base64'),
    REQUEST_LIMIT: { limit: async () => ({ success: true }) },
    DB: { batch: async writes => {
      db.exec('BEGIN');
      try { for(const write of writes) write.run(); db.exec('COMMIT'); }
      catch(error) { db.exec('ROLLBACK'); throw error; }
    }, prepare: sql => ({ bind: (...args) => ({
      run: () => db.prepare(sql).run(...args),
      first: () => db.prepare(sql).get(...args),
      all: () => ({ results: db.prepare(sql).all(...args) })
    }) }) }
  };
  db.exec(readFileSync(new URL('./migrations/0004_coach_approvals.sql',import.meta.url),'utf8'));
  const verifier='a'.repeat(43);
  const challenge=Buffer.from(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(verifier))).toString('hex');
  globalThis.sessionStorage={getItem:()=>verifier};
  t.after(()=>delete globalThis.sessionStorage);
  t.mock.method(globalThis,'fetch',(url,init)=>worker.fetch(new Request(url,init),env));
  await assert.rejects(createCoachWorkspace());
  db.prepare('INSERT INTO coach_approvals VALUES (?,?)').run(challenge,Date.now()+60000);
  const { coachCode, inviteCode } = await createCoachWorkspace();
  assert.equal(await getCoachInvite(coachCode), inviteCode);
  await assert.rejects(getCoachInvite(inviteCode));
  const other = await createCoachWorkspace();
  const id = crypto.randomUUID();
  const name = 'پژوهشگر <script>';
  const answers = Array.from({ length: 300 }, (_, i) => i % 5 + 1);
  const submission = { answers, name, id, consent: true };
  await assert.rejects(submitToCoach(coachCode, submission));
  await assert.rejects(submitToCoach(inviteCode, { ...submission, consent: false }));
  await submitToCoach(inviteCode, submission);
  await submitToCoach(inviteCode, submission);
  const rows = db.prepare('SELECT * FROM coach_documents').all();
  assert.equal(rows.length, 1);
  for (const text of [id, name, 'html', JSON.stringify(answers), inviteCode, coachCode])
    assert.ok(!JSON.stringify(rows).includes(text));
  await assert.rejects(listCoachReports(inviteCode));
  await assert.rejects(readCoachReport(inviteCode, id));
  await assert.rejects(deleteCoachReport(inviteCode, id));
  assert.deepEqual(await listCoachReports(other.coachCode), []);
  await assert.rejects(readCoachReport(other.coachCode, id));
  await deleteCoachReport(other.coachCode, id);
  const [record] = await listCoachReports(coachCode);
  assert.equal(record.id, id);
  assert.equal(record.name, name);
  for (const lang of ['en', 'fa']) {
    const html = await readCoachReport(coachCode, id, lang);
    assert.ok(html.includes(id));
    assert.ok(!html.includes(name));
    assert.ok(html.includes('پژوهشگر'));
    assert.ok(html.includes('lang="' + lang + '"'));
  }
  await deleteCoachReport(coachCode, id);
  assert.deepEqual(await listCoachReports(coachCode), []);
  await assert.rejects(readCoachReport(coachCode, id));
  await deleteCoachWorkspace(coachCode);
  await assert.rejects(submitToCoach(inviteCode, submission));
  // A pre-migration random invitation survives recovery on a new device.
  const oldCode = Buffer.from(crypto.getRandomValues(new Uint8Array(32))).toString('base64url');
  const oldHash = Buffer.from(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(oldCode))).toString('base64');
  db.prepare("UPDATE coach_workspaces SET invitation_hash = ? WHERE coach_hash <> 'main-admin'").run(oldHash);
  const restored = await getCoachInvite(other.coachCode);
  await submitToCoach(oldCode, submission);
  await submitToCoach(restored, { ...submission, id: crypto.randomUUID() });
  assert.equal((await listCoachReports(other.coachCode)).length, 2);
  assert.deepEqual(await listCoachReports(null), []);
  const directSubmission = {...submission, id:crypto.randomUUID()};
  const invitedSubmission = {...submission, id:crypto.randomUUID()};
  await assert.rejects(submitCompletedForm(null, {...directSubmission,consent:false}));
  const savedSession=globalThis.sessionStorage;
  globalThis.sessionStorage={getItem:()=>null};
  await submitCompletedForm(null, directSubmission);
  await submitCompletedForm(null, directSubmission);
  await submitCompletedForm(restored, invitedSubmission);
  await assert.rejects(listCoachReports(null));
  await assert.rejects(readAdminForm(directSubmission.id));
  await assert.rejects(readCoachReport(null,directSubmission.id));
  globalThis.sessionStorage=savedSession;
  assert.equal((await listCoachReports(null)).length,2);
  assert.deepEqual((await readAdminForm(directSubmission.id)).answers,answers);
  assert.equal((await readAdminForm(invitedSubmission.id)).invitedCoach,true);
  assert.ok((await readCoachReport(null,directSubmission.id,'fa')).includes(directSubmission.id));
  assert.ok((await readCoachReport(other.coachCode,invitedSubmission.id)).includes(invitedSubmission.id));
  await assert.rejects(readAdminForm(submission.id));
  await assert.rejects(readCoachReport(other.coachCode,directSubmission.id));
  const stored=db.prepare("SELECT * FROM coach_documents WHERE workspace='main-admin'").all();
  assert.equal(stored.length,2);
  for(const text of [directSubmission.id,name,JSON.stringify(answers)]) assert.ok(!JSON.stringify(stored).includes(text));
  await deleteCoachReport(null,directSubmission.id);
  await assert.rejects(readAdminForm(directSubmission.id));
  await deleteCoachWorkspace(other.coachCode);
});
