import {validateInterest,buildInterestAnalysis} from '../site/interests.mjs';
import {score, instrumentVersion} from '../site/assessment.mjs';
import {scoreJourney, journeyVersion, storyJourneyVersion} from '../site/archetypes.mjs';
import {buildArchetypeAnalysis, buildProfileAnalysis} from '../site/profile-analysis.mjs';
import {hash, open, seal, storageKey} from './encryption.mjs';
import {readJson} from './read-json.mjs';

const uuid = /^[a-f\d]{8}-[a-f\d]{4}-[a-f\d]{4}-[a-f\d]{4}-[a-f\d]{12}$/i;

function named(input) {
  const name = typeof input?.name === 'string' ? input.name.trim() : '';
  if (typeof input?.id !== 'string' || !uuid.test(input.id) || !name || name.length > 120 || /[\x00-\x1f\x7f\u202a-\u202e\u2066-\u2069]/u.test(name)) throw new Error('Invalid named session');
  return {id: input.id.toLowerCase(), name};
}

function sessionTimes(input, fields) {
  const result = {};
  for (const field of fields) {
    const value = input[field];
    if (value === undefined) continue;
    if (typeof value !== 'string' || value.length > 35 || !Number.isFinite(Date.parse(value))) throw new Error('Invalid session date');
    result[field] = new Date(value).toISOString();
  }
  return result;
}

function profileInputs(body) {
  const profile = named(body);
  if(body.consent!==true||body.consentVersion!==(body.interests?2:1))throw new Error('Missing sharing consent');
  const bigFive = {...named(body.bigFive), ...sessionTimes(body.bigFive, ['createdAt']), version: instrumentVersion, answers: body.bigFive.answers};
  score(bigFive.answers);
  let journey;
  if(body.journey){
    if(![journeyVersion,storyJourneyVersion].includes(body.journey.version))throw new Error('Unsupported assessment');
    journey={...named(body.journey),...sessionTimes(body.journey,['createdAt','completedAt']),version:body.journey.version,answers:body.journey.answers};
    scoreJourney(journey.answers,journey.version);
  }
  const interests=body.interests?validateInterest(body.interests):null;
  if(!journey&&!interests)throw new Error('Another assessment is required');
  return {...profile,bigFive,...(journey?{journey}:{}),...(interests?{interests}:{}),consentVersion:body.consentVersion};
}

async function matchSaved(env, key, reference, fingerprint) {
  const row = await env.DB.prepare('SELECT metadata FROM integrated_profiles WHERE reference_hash = ?').bind(reference).first();
  if (!row) return null;
  const meta = JSON.parse(await open(key, 'profile:' + reference + ':metadata', row.metadata));
  return meta.fingerprint === fingerprint;
}

export async function handleProfiles(request, env, path, headers, reply) {
  const json = value => {
    headers.set('Content-Type', 'application/json; charset=utf-8');
    return reply(200, JSON.stringify(value));
  };
  if (path.endsWith('/profile-submit')) {
    if (request.method !== 'POST') return reply(405);
    if (!request.headers.get('Content-Type')?.startsWith('application/json')) return reply(415);
    let profile;
    try { profile = profileInputs(await readJson(request)); } catch { return reply(400); }
    const {id, name, bigFive, journey, interests} = profile;
    const reference = await hash(id);
    const fingerprint = await hash(JSON.stringify(profile));
    const key = await storageKey(env);
    const existing = await matchSaved(env, key, reference, fingerprint);
    if (existing !== null) return reply(existing ? 204 : 409);
    const reports = {};
    for (const lang of ['en', 'fa']) {
      reports[lang] = {archetype: journey?buildArchetypeAnalysis(journey, lang):null, interests: interests?buildInterestAnalysis(interests,lang):null, integrated: buildProfileAnalysis(bigFive, journey, lang,interests)};
    }
    const createdAt = new Date().toISOString();
    const context = 'profile:' + reference;
    const [metadata, snapshot] = await Promise.all([
      seal(key, context + ':metadata', JSON.stringify({id, name, fingerprint})),
      seal(key, context + ':snapshot', JSON.stringify({...profile, createdAt, reports}))
    ]);
    const result = await env.DB.prepare('INSERT INTO integrated_profiles (reference_hash, metadata, snapshot, created_at) VALUES (?, ?, ?, ?) ON CONFLICT(reference_hash) DO NOTHING')
      .bind(reference, metadata, snapshot, createdAt).run();
    if (result.meta.changes === 0 && !await matchSaved(env, key, reference, fingerprint)) return reply(409);
    return reply(204);
  }

  if (path.endsWith('/profiles') && request.method === 'GET') {
    const cursor = new URL(request.url).searchParams.get('before');
    const before = cursor === null ? Number.MAX_SAFE_INTEGER : Number(cursor);
    if (!Number.isSafeInteger(before) || before <= 0) return reply(400);
    const {results} = await env.DB.prepare('SELECT sequence, reference_hash, metadata, created_at FROM integrated_profiles WHERE sequence < ? ORDER BY sequence DESC LIMIT 51').bind(before).all();
    const key = await storageKey(env);
    const profiles = await Promise.all(results.slice(0,50).map(async row => {
      const {id, name} = JSON.parse(await open(key, 'profile:' + row.reference_hash + ':metadata', row.metadata));
      return {id, name, createdAt: row.created_at};
    }));
    return json({profiles, next: results.length > 50 ? String(results[49].sequence) : null});
  }
  if (path.endsWith('/profile') && ['POST','DELETE'].includes(request.method)) {
    const body = await readJson(request);
    if (typeof body?.id !== 'string' || !uuid.test(body.id)) return reply(400);
    const reference = await hash(body.id.toLowerCase());
    if (request.method === 'DELETE') {
      await env.DB.prepare('DELETE FROM integrated_profiles WHERE reference_hash = ?').bind(reference).run();
      return reply(204);
    }
    const row = await env.DB.prepare('SELECT snapshot FROM integrated_profiles WHERE reference_hash = ?').bind(reference).first();
    if (!row) return reply(404);
    headers.set('Content-Type','application/json; charset=utf-8');
    return reply(200, await open(await storageKey(env), 'profile:' + reference + ':snapshot', row.snapshot));
  }
  return reply(405);
}
