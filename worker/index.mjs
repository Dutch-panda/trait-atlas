const resource = '/v1/assessment';
const methods = ['GET', 'PUT', 'DELETE'];

async function readEnvelope(request) {
  const maxBytes = 6144;
  if (!request.body || Number(request.headers.get('Content-Length')) > maxBytes) return null;
  const reader = request.body.getReader();
  const chunks = [];
  let length = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    length += value.length;
    if (length > maxBytes) {
      await reader.cancel();
      return null;
    }
    chunks.push(value);
  }
  try {
    const { version, consent, iv, ciphertext } = JSON.parse(await new Blob(chunks).text());
    if (version !== 1 || consent !== true || typeof iv !== 'string' || !/^[\w-]{16}$/.test(iv)
      || typeof ciphertext !== 'string' || !/^[\w-]{24,4096}$/.test(ciphertext)) return null;
    return JSON.stringify({ version, iv, ciphertext });
  } catch {
    return null;
  }
}

function hex(bytes) {
  return Array.from(new Uint8Array(bytes), byte => byte.toString(16).padStart(2, '0')).join('');
}

export default {
  async fetch(request, env) {
    const headers = new Headers({ 'Cache-Control': 'no-store', 'Vary': 'Origin', 'X-Content-Type-Options': 'nosniff' });
    const reply = (status, body = null) => new Response(body, { status, headers });
    if (new URL(request.url).pathname !== resource) return reply(404);
    const origin = request.headers.get('Origin');
    if (origin && origin !== env.ALLOWED_ORIGIN) return reply(403);
    if (origin) headers.set('Access-Control-Allow-Origin', origin);
    if (request.method === 'OPTIONS') {
      headers.set('Access-Control-Allow-Methods', methods.join(', '));
      headers.set('Access-Control-Allow-Headers', 'Authorization, Content-Type');
      headers.set('Access-Control-Max-Age', '600');
      return reply(204);
    }
    if (!methods.includes(request.method)) return reply(405);
    const token = /^Bearer ([\w-]{43})$/.exec(request.headers.get('Authorization') || '');
    if (!token) return reply(401);
    try {
      const { success } = await env.REQUEST_LIMIT.limit({ key: request.headers.get('CF-Connecting-IP') || 'local' });
      if (!success) return reply(429);
      const id = hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(token[1])));
      if (request.method === 'PUT') {
        if (!request.headers.get('Content-Type')?.startsWith('application/json')) return reply(415);
        const envelope = await readEnvelope(request);
        if (!envelope) return reply(400);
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
