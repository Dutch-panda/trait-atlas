import { handleProfiles } from './profiles.mjs';
import {approved,approve} from './identity.mjs';
import { handleCoach } from './coach.mjs';
import { readJson } from './read-json.mjs';
const resource = '/v1/assessment';
const methods = ['GET', 'PUT', 'DELETE', 'POST'];

function hex(bytes) {
  return Array.from(new Uint8Array(bytes), byte => byte.toString(16).padStart(2, '0')).join('');
}

export default {
  async fetch(request, env) {
    const headers = new Headers({ 'Cache-Control': 'no-store', 'Vary': 'Origin', 'X-Content-Type-Options': 'nosniff' });
    const reply = (status, body = null) => new Response(body, { status, headers });
    const path = new URL(request.url).pathname;
    const coach = path.startsWith('/v1/coach/');
    if (path !== resource && !coach) return reply(404);
    const origin = request.headers.get('Origin');
    if (origin && origin !== env.ALLOWED_ORIGIN) return reply(403);
    if (origin) headers.set('Access-Control-Allow-Origin', origin);
    if (request.method === 'OPTIONS') {
      headers.set('Access-Control-Allow-Methods', methods.join(', '));
      headers.set('Access-Control-Allow-Headers', 'Authorization, Content-Type, X-Coach-Session');
      headers.set('Access-Control-Max-Age', '600');
      return reply(204);
    }
    if(path==='/v1/coach/approve' && request.method==='POST')return reply(await approve(request,env)?204:403);
    if (!methods.includes(request.method)) return reply(405);
    const token = /^Bearer ([\w-]{43})$/.exec(request.headers.get('Authorization') || '');
    if (request.headers.has('Authorization') && !token) return reply(401);
    const main = /^\/v1\/coach\/main\/(submit|inbox|document|form|profile-submit|profiles|profile)$/.test(path);
    if (!token && !main && !(coach && path === '/v1/coach/workspace' && request.method === 'POST')) return reply(401);
    try {
      const { success } = await env.REQUEST_LIMIT.limit({ key: request.headers.get('CF-Connecting-IP') || 'local' });
      if (!success) return reply(429);
      if (coach && !['/v1/coach/submit', '/v1/coach/main/submit', '/v1/coach/main/profile-submit'].includes(path) && !await approved(request,env)) return reply(403);
      if (['/v1/coach/main/profile-submit', '/v1/coach/main/profiles', '/v1/coach/main/profile'].includes(path))
        return await handleProfiles(request, env, path, headers, reply);
      if (coach) return await handleCoach(request, env, path, token?.[1], headers, reply);
      if (request.method === 'POST') return reply(405);
      const id = hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(token[1])));
      if (request.method === 'PUT') {
        if (!request.headers.get('Content-Type')?.startsWith('application/json')) return reply(415);
        const body = await readJson(request);
        if (!body) return reply(400);
        const { version, consent, iv, ciphertext } = body;
        if (version !== 1 || consent !== true || typeof iv !== 'string' || !/^[\w-]{16}$/.test(iv)
          || typeof ciphertext !== 'string' || !/^[\w-]{24,4096}$/.test(ciphertext)) return reply(400);
        const envelope = JSON.stringify({ version, iv, ciphertext });
        // One private recovery code identifies one immutable completed assessment.
        await env.DB.prepare('INSERT INTO assessments (receipt_hash, envelope, consent_version) VALUES (?, ?, 1) ON CONFLICT(receipt_hash) DO NOTHING').bind(id, envelope).run();
        return reply(204);
      }
      if (request.method === 'DELETE') {
        await env.DB.prepare('DELETE FROM assessments WHERE receipt_hash = ?').bind(id).run();
        return reply(204);
      }
      const row = await env.DB.prepare('SELECT envelope FROM assessments WHERE receipt_hash = ?').bind(id).first();
      if (!row) return reply(404);
      headers.set('Content-Type', 'application/json');
      return reply(200, row.envelope);
    } catch {
      return reply(503);
    }
  }
};
