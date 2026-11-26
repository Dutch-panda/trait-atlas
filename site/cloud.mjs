import { cloudEndpoint } from './config.mjs';

const instrument = 'ipip-neo-300.v1';
const bytes = new TextEncoder();
const b64 = value => btoa(String.fromCharCode(...new Uint8Array(value))).replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '');
const unb64 = value => Uint8Array.from(atob(value.replaceAll('-', '+').replaceAll('_', '/')), c => c.charCodeAt(0));

export function createReceipt() {
  return b64(crypto.getRandomValues(new Uint8Array(32)));
}

// The server receives the access token and ciphertext. Only the recovery code can derive both keys.
async function keys(receipt) {
  if (typeof receipt !== 'string' || !/^[\w-]{43}$/.test(receipt) || b64(unb64(receipt)) !== receipt)
    throw new Error('Check your recovery code and try again.');
  const material = await crypto.subtle.importKey('raw', unb64(receipt), 'HKDF', false, ['deriveBits', 'deriveKey']);
  const params = purpose => ({ name: 'HKDF', salt: bytes.encode('big-five-coaching.v1'), hash: 'SHA-256', info: bytes.encode(purpose) });
  const token = b64(await crypto.subtle.deriveBits(params('lookup'), material, 256));
  const key = await crypto.subtle.deriveKey(params('encryption'), material, { name: 'AES-GCM', length: 256 }, false, ['encrypt','decrypt']);
  return { token, key };
}

async function request(token, method, envelope) {
  if (!cloudEndpoint) throw new Error('Cloud storage is unavailable.');
  const headers = { Authorization: 'Bearer ' + token };
  if (envelope) headers['Content-Type'] = 'application/json';
  const response = await fetch(cloudEndpoint, {
    method, headers, body: envelope && JSON.stringify(envelope),
    cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer',
    signal: AbortSignal.timeout(15000)
  });
  if (response.status === 404) throw new Error('No saved assessment was found for that recovery code.');
  if (response.status === 429) throw new Error('Too many requests. Please try again in a minute.');
  if (!response.ok) throw new Error('Cloud storage could not finish your request. Please try again.');
  return response;
}

function checkAnswers(answers) {
  if (!Array.isArray(answers) || answers.length !== 300 || !Array.from(answers).every(a => Number.isInteger(a) && a >= 1 && a <= 5))
    throw new Error('Complete all 300 questions before saving.');
}

export async function saveAssessment(receipt, answers, consent, metadata = {}) {
  if (consent !== true) throw new Error('Choose whether to save an encrypted copy before continuing.');
  checkAnswers(answers);
  const { key, token } = await keys(receipt);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const { name = '', id = '' } = metadata;
  if (typeof name !== 'string' || name.length > 120 || typeof id !== 'string' || id.length > 80)
    throw new Error('Check the session name and reference.');
  const plaintext = bytes.encode(JSON.stringify({ instrument, answers, name, id }));
  const ciphertext = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, plaintext);
  await request(token, 'PUT', { version: 1, consent: true, iv: b64(iv), ciphertext: b64(ciphertext) });
}

export async function loadAssessmentRecord(receipt) {
  const { key, token } = await keys(receipt);
  const { version, iv, ciphertext } = await (await request(token, 'GET')).json();
  if (version !== 1) throw new Error('This saved assessment uses an unsupported format.');
  const plaintext = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(iv) }, key, unb64(ciphertext));
  const saved = JSON.parse(new TextDecoder().decode(plaintext));
  if (saved.instrument !== instrument) throw new Error('This saved assessment uses a different questionnaire.');
  checkAnswers(saved.answers);
  return { answers: saved.answers, name: saved.name ?? '', id: saved.id ?? '' };
}

export async function loadAssessment(receipt) {
  return (await loadAssessmentRecord(receipt)).answers;
}

export async function deleteAssessment(receipt) {
  const { token } = await keys(receipt);
  await request(token, 'DELETE');
}
