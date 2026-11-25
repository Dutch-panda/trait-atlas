import test from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import worker from './index.mjs';
import { createReceipt, saveAssessment, loadAssessment, deleteAssessment } from '../site/cloud.mjs';
import { cloudEndpoint } from '../site/config.mjs';

test('encrypted, consented assessment survives a retry and is deleted with its private code', async t => {
  const db = new DatabaseSync(':memory:');
  db.exec(readFileSync(new URL('./migrations/0001_assessments.sql', import.meta.url), 'utf8'));
  t.after(() => db.close());
  const env = {
    ALLOWED_ORIGIN: 'https://dutch-panda.github.io',
    REQUEST_LIMIT: { limit: async () => ({ success: true }) },
    DB: { prepare: sql => ({ bind: (...args) => ({
      run: () => db.prepare(sql).run(...args),
      first: () => db.prepare(sql).get(...args)
    }) }) }
  };
  const fetch = (url, init) => worker.fetch(new Request(url, init), env);
  t.mock.method(globalThis, 'fetch', fetch);
  const receipt = createReceipt();
  const answers = Array.from({ length: 300 }, (_, i) => i % 5 + 1);
  await assert.rejects(saveAssessment(receipt, answers, false));
  await assert.rejects(saveAssessment(receipt, [], true));
  await saveAssessment(receipt, answers, true);
  await saveAssessment(receipt, answers, true);
  const rows = db.prepare('SELECT * FROM assessments').all();
  assert.equal(rows.length, 1);
  assert.ok(!JSON.stringify(rows).includes(receipt));
  assert.ok(!rows[0].envelope.includes(JSON.stringify(answers)));
  assert.deepEqual(await loadAssessment(receipt), answers);
  await assert.rejects(loadAssessment(createReceipt()), /No saved assessment/);
  const preflight = await fetch(cloudEndpoint, { method: 'OPTIONS', headers: { Origin: env.ALLOWED_ORIGIN } });
  assert.equal(preflight.headers.get('Access-Control-Allow-Origin'), env.ALLOWED_ORIGIN);
  assert.equal((await fetch(cloudEndpoint, { headers: { Origin: 'https://example.org' } })).status, 403);
  assert.equal((await fetch(cloudEndpoint)).status, 401);
  await deleteAssessment(receipt);
  await deleteAssessment(receipt);
  await assert.rejects(loadAssessment(receipt), /No saved assessment/);
});
