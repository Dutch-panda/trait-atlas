import { score } from '../site/assessment.mjs';
import { createCoachReportHtml } from './coach-report.mjs';
import { readJson } from './read-json.mjs';

const encoder = new TextEncoder();
const decoder = new TextDecoder();
const referencePattern = /^[a-z0-9]{8}-[a-z0-9]{4}-[a-z0-9]{4}-[a-z0-9]{4}-[a-z0-9]{12}$/i;
const toBytes = text => Uint8Array.from(atob(text), char => char.charCodeAt(0));

function toBase64(value) {
  const bytes = new Uint8Array(value);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 8192) binary += String.fromCharCode(...bytes.subarray(i, i + 8192));
  return btoa(binary);
}

function newCode() {
  return toBase64(crypto.getRandomValues(new Uint8Array(32))).replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '');
}

// A private coach code derives its write-only invitation. The inverse is infeasible.
async function deriveInvitation(coachCode) {
  const key = await crypto.subtle.importKey('raw', encoder.encode(coachCode), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const bytes = await crypto.subtle.sign('HMAC', key, encoder.encode('Trait Atlas: workspace invitation: v1'));
  return toBase64(bytes).replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '');
}

async function hash(value) {
  return toBase64(await crypto.subtle.digest('SHA-256', encoder.encode(value)));
}

async function storageKey(env) {
  return crypto.subtle.importKey('raw', toBytes(env.COACH_DOCUMENT_KEY), 'AES-GCM', false, ['encrypt', 'decrypt']);
}

async function seal(key, context, value) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const cipher = await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: encoder.encode(context) }, key, encoder.encode(value));
  return toBase64(iv) + '.' + toBase64(cipher);
}

async function open(key, context, envelope) {
  const [iv, cipher] = envelope.split('.');
  return decoder.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: toBytes(iv), additionalData: encoder.encode(context) }, key, toBytes(cipher)));
}

export async function handleCoach(request, env, path, token, headers, reply) {
  const json = (value, status = 200) => {
    headers.set('Content-Type', 'application/json; charset=utf-8');
    return reply(status, JSON.stringify(value));
  };
  if (path === '/v1/coach/workspace' && request.method === 'POST') {
    const coachCode = newCode();
    const inviteCode = await deriveInvitation(coachCode);
    await env.DB.prepare('INSERT INTO coach_workspaces (coach_hash, invitation_hash) VALUES (?, ?)')
      .bind(await hash(coachCode), await hash(inviteCode)).run();
    return json({ coachCode, inviteCode }, 201);
  }

  const main = path.startsWith('/v1/coach/main/');
  const route = main ? path.replace('/main/', '/') : path;
  const tokenHash = token ? await hash(token) : null;
  if (route === '/v1/coach/submit' && request.method === 'POST') {
    const workspaces = main ? ['main-admin'] : [];
    if (tokenHash) {
      const invited = await env.DB.prepare('SELECT coach_hash FROM coach_workspaces WHERE invitation_hash = ? OR recovered_invitation_hash = ?').bind(tokenHash, tokenHash).first();
      if (!invited) return reply(403);
      workspaces.push(invited.coach_hash);
    }
    if (!workspaces.length) return reply(401);
    const body = await readJson(request);
    if (body?.consent !== true || (main && body.consentVersion !== 2) || typeof body.id !== 'string' || !referencePattern.test(body.id) || typeof body.name !== 'string') return reply(400);
    const name = body.name.trim();
    if (!name || name.length > 120 || /[\x00-\x1f\x7f\u202a-\u202e\u2066-\u2069]/u.test(name)) return reply(400);
    let scores;
    try { scores = score(body.answers); } catch { return reply(400); }

    const id = body.id.toLowerCase();
    const reference = await hash(id);
    const key = await storageKey(env);
    const createdAt = new Date().toISOString();
    const english = createCoachReportHtml(scores, { name, id, lang: 'en' });
    const persian = createCoachReportHtml(scores, { name, id, lang: 'fa' });
    const writes = await Promise.all(workspaces.map(async workspace => {
      const context = workspace + ':' + reference + ':';
      const [metadata, en, fa, form] = await Promise.all([
        seal(key, context + 'metadata', JSON.stringify({ name, id })),
        seal(key, context + 'en', english), seal(key, context + 'fa', persian),
        workspace === 'main-admin' ? seal(key, context + 'form', JSON.stringify({
          name, id, answers: body.answers, instrument: 'ipip-neo-300-v1', consentVersion: 2, invitedCoach: Boolean(tokenHash)
        })) : null
      ]);
      return env.DB.prepare('INSERT INTO coach_documents (workspace, reference_hash, metadata, english, persian, completed_form, created_at) VALUES (?, ?, ?, ?, ?, ?, ?) ON CONFLICT(workspace, reference_hash) DO NOTHING')
        .bind(workspace, reference, metadata, en, fa, form, createdAt);
    }));
    await env.DB.batch(writes);
    return reply(204);
  }
  if (!main && !tokenHash) return reply(401);
  const scope = main ? 'main-admin' : tokenHash;
  const workspace = await env.DB.prepare('SELECT coach_hash FROM coach_workspaces WHERE coach_hash = ?').bind(scope).first();
  if (!workspace) return reply(403);
  if (path === '/v1/coach/invitation' && request.method === 'GET') {
    const inviteCode = await deriveInvitation(token);
    const inviteHash = await hash(inviteCode);
    // Older workspaces used random invitations. Keep those links working alongside the recovered link.
    await env.DB.prepare('UPDATE coach_workspaces SET recovered_invitation_hash = ? WHERE coach_hash = ? AND invitation_hash <> ? AND recovered_invitation_hash IS NULL')
      .bind(inviteHash, tokenHash, inviteHash).run();
    return json({ inviteCode });
  }
  if (path === '/v1/coach/workspace' && request.method === 'DELETE') {
    await env.DB.prepare('DELETE FROM coach_workspaces WHERE coach_hash = ?').bind(tokenHash).run();
    return reply(204);
  }
  if (route === '/v1/coach/inbox' && request.method === 'GET') {
    const cursor = new URL(request.url).searchParams.get('before');
    const before = cursor === null ? Number.MAX_SAFE_INTEGER : Number(cursor);
    if (!Number.isSafeInteger(before) || before <= 0) return reply(400);
    const { results } = await env.DB.prepare('SELECT sequence, reference_hash, metadata, created_at FROM coach_documents WHERE workspace = ? AND sequence < ? ORDER BY sequence DESC LIMIT 51').bind(scope, before).all();
    const key = await storageKey(env);
    const reports = await Promise.all(results.slice(0, 50).map(async row => {
      const details = JSON.parse(await open(key, scope + ':' + row.reference_hash + ':metadata', row.metadata));
      return { ...details, createdAt: row.created_at };
    }));
    return json({ reports, next: results.length > 50 ? String(results[49].sequence) : null });
  }
  if ((route === '/v1/coach/document' || (main && route === '/v1/coach/form' && request.method === 'POST')) && ['POST', 'DELETE'].includes(request.method)) {
    const body = await readJson(request);
    if (typeof body?.id !== 'string' || !referencePattern.test(body.id)) return reply(400);
    const reference = await hash(body.id.toLowerCase());
    if (request.method === 'DELETE') {
      await env.DB.prepare('DELETE FROM coach_documents WHERE workspace = ? AND reference_hash = ?').bind(scope, reference).run();
      return reply(204);
    }
    if (route === '/v1/coach/form') {
      const row = await env.DB.prepare('SELECT completed_form FROM coach_documents WHERE workspace = ? AND reference_hash = ?').bind(scope, reference).first();
      if (!row?.completed_form) return reply(404);
      return json(JSON.parse(await open(await storageKey(env), scope + ':' + reference + ':form', row.completed_form)));
    }
    if (!['en','fa'].includes(body.lang)) return reply(400);
    const sql = body.lang === 'en'
      ? 'SELECT english AS document FROM coach_documents WHERE workspace = ? AND reference_hash = ?'
      : 'SELECT persian AS document FROM coach_documents WHERE workspace = ? AND reference_hash = ?';
    const row = await env.DB.prepare(sql).bind(scope, reference).first();
    if (!row) return reply(404);
    const html = await open(await storageKey(env), scope + ':' + reference + ':' + body.lang, row.document);
    return json({ html });
  }
  return reply(404);
}
