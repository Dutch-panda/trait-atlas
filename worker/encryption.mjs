const encoder = new TextEncoder();
const decoder = new TextDecoder();
const toBytes = text => Uint8Array.from(atob(text), char => char.charCodeAt(0));

export function toBase64(value) {
  const bytes = new Uint8Array(value);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 8192) binary += String.fromCharCode(...bytes.subarray(i, i + 8192));
  return btoa(binary);
}

export async function hash(value) {
  return toBase64(await crypto.subtle.digest('SHA-256', encoder.encode(value)));
}

export async function storageKey(env) {
  return crypto.subtle.importKey('raw', toBytes(env.COACH_DOCUMENT_KEY), 'AES-GCM', false, ['encrypt', 'decrypt']);
}

export async function seal(key, context, value) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const cipher = await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: encoder.encode(context) }, key, encoder.encode(value));
  return toBase64(iv) + '.' + toBase64(cipher);
}

export async function open(key, context, envelope) {
  const [iv, cipher] = envelope.split('.');
  return decoder.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: toBytes(iv), additionalData: encoder.encode(context) }, key, toBytes(cipher)));
}
