import {nativeInterestVersion,scoreInterestAnswers} from '../site/interest-questions.mjs';
import {interestVersion} from '../site/interests.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {webcrypto, createHash} from 'node:crypto';
import worker from './index.mjs';
import {cloudEndpoint} from '../site/config.mjs';
import {saveProfile, listAdminProfiles, readAdminProfile, deleteAdminProfile} from '../site/profile-cloud.mjs';
import {journeyVersion,questions} from '../site/archetypes.mjs';

test('shared profiles archive paired inputs and bilingual reports under admin authorization', async t => {
  const db = new DatabaseSync(':memory:');
  t.after(() => db.close());
  for (const migration of ['0004_coach_approvals','0006_integrated_profiles']) {
    db.exec(readFileSync(new URL('./migrations/' + migration + '.sql', import.meta.url), 'utf8'));
  }
  const env = {
    COACH_DOCUMENT_KEY: Buffer.from(webcrypto.getRandomValues(new Uint8Array(32))).toString('base64'),
    REQUEST_LIMIT: {limit: async () => ({success:true})},
    DB: {prepare: sql => ({bind: (...args) => ({
      run: () => ({meta: db.prepare(sql).run(...args)}),
      first: () => db.prepare(sql).get(...args),
      all: () => ({results: db.prepare(sql).all(...args)})
    })})}
  };
  let verifier = null;
  globalThis.sessionStorage = {getItem: () => verifier};
  t.after(() => delete globalThis.sessionStorage);
  t.mock.method(globalThis, 'fetch', (url, init) => worker.fetch(new Request(url, init), env));
  const profile = {
    id: crypto.randomUUID(), name:'My project',
    bigFive:{id: crypto.randomUUID(), name:'بیگ فایو', answers:Array.from({length:300}, (_,i)=>i%5+1), receipt:'private-backup-key'},
    journey:{id:crypto.randomUUID(), name:'My journey', version:journeyVersion, answers:Array.from({length:questions.length}, (_,i)=>i%5+1)}
  };
  await assert.rejects(saveProfile(profile,false));
  await assert.rejects(saveProfile({...profile, journey:{...profile.journey,version:'lantern-v1'}},true));
  await assert.rejects(saveProfile({...profile, journey:{...profile.journey,answers:[0]}},true));
  await assert.rejects(saveProfile({...profile, bigFive:{...profile.bigFive,answers:Array(300).fill(0)}},true));
  const direct = (body, method='POST') => fetch(new URL('./coach/main/profile-submit', cloudEndpoint), {
    method, headers:{'Content-Type':'application/json'}, body:JSON.stringify(body)
  });
  assert.equal((await direct({...profile,consentVersion:1,consent:false})).status,400);
  await Promise.all([saveProfile(profile,true),saveProfile(profile,true)]);
  await assert.rejects(saveProfile({...profile,name:'Another snapshot'},true),/different saved profile/);
  const rows = db.prepare('SELECT * FROM integrated_profiles').all();
  assert.equal(rows.length,1);
  for (const value of [profile.name, profile.id, profile.journey.name, JSON.stringify(profile.bigFive.answers),'private-backup-key']) {
    assert.ok(!JSON.stringify(rows).includes(value));
  }
  await assert.rejects(listAdminProfiles());
  await assert.rejects(readAdminProfile(profile.id));
  await assert.rejects(deleteAdminProfile(profile.id));
  verifier = 'f'.repeat(43);
  db.prepare('INSERT INTO coach_approvals VALUES (?,?)').run(createHash('sha256').update(verifier).digest('hex'),Date.now()+60000);
  const [first] = await listAdminProfiles();
  assert.equal(first.name, profile.name);
  const saved = await readAdminProfile(first.id);
  assert.deepEqual(saved.journey, profile.journey);
  assert.deepEqual(saved.bigFive.answers, profile.bigFive.answers);
  assert.equal(saved.bigFive.receipt,undefined);
  for (const lang of ['en','fa']) {
    for (const kind of ['archetype','integrated']) {
      assert.equal(saved.reports[lang][kind].lang,lang);
      assert.ok(saved.reports[lang][kind].sections.length);
    }
  }
  await deleteAdminProfile(first.id);
  await assert.rejects(readAdminProfile(first.id));
  assert.deepEqual(await listAdminProfiles(),[]);
  const earlier={...profile,id:crypto.randomUUID(),journey:{...profile.journey,id:crypto.randomUUID(),version:'lantern-v2',answers:Array(24).fill(1)}};
  await saveProfile(earlier,true);
  const old=await readAdminProfile(earlier.id);
  assert.equal(old.journey.version,'lantern-v2');
  assert.deepEqual(old.journey.answers,earlier.journey.answers);
  await deleteAdminProfile(earlier.id);
  const interested={id:crypto.randomUUID(),name:'Personality and interests',bigFive:profile.bigFive,interests:{id:crypto.randomUUID(),name:'Mini-IP',version:interestVersion,language:'en',scores:{R:0,I:20,A:10,S:5,E:4,C:8}}};
  await saveProfile(interested,true);
  const imported=await readAdminProfile(interested.id);
  assert.deepEqual(imported.interests,interested.interests);
  assert.equal(imported.journey,undefined);
  assert.equal(imported.reports.en.archetype,null);
  assert.ok(imported.reports.fa.interests.sections.length);
  assert.equal(imported.reports.en.integrated.recommendations.paths.length,3);
  await deleteAdminProfile(interested.id);
  const answers=Array(30).fill(4);
  const native={...interested,id:crypto.randomUUID(),interests:{...interested.interests,id:crypto.randomUUID(),version:nativeInterestVersion,answers,scores:scoreInterestAnswers(answers)}};
  await saveProfile(native,true);
  const storedNative=await readAdminProfile(native.id);
  assert.deepEqual(storedNative.interests.answers,answers);
  assert.equal(storedNative.reports.fa.interests.sections.at(-1).paragraphs.length,30);
  await deleteAdminProfile(native.id);


});
