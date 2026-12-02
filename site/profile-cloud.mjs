import {cloudEndpoint} from './config.mjs';

const endpoint = new URL('./coach/main/', cloudEndpoint);

async function request(route, method, body) {
  const headers = {};
  if (route !== 'profile-submit') {
    const verifier = sessionStorage.getItem('atlas-coach-session');
    if (verifier) headers['X-Coach-Session'] = verifier;
  }
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  const response = await fetch(new URL(route, endpoint), {
    method, headers, body: body === undefined ? undefined : JSON.stringify(body),
    credentials: 'omit', cache: 'no-store', referrerPolicy: 'no-referrer', signal: AbortSignal.timeout(30000)
  });
  if ([401,403].includes(response.status)) throw new Error('Verify your administrator sign-in and try again.');
  if (response.status === 404) throw new Error('This saved profile could not be found.');
  if (response.status === 400) throw new Error('Select a named, completed Big Five assessment and a completed archetype assessment.');
  if (response.status === 409) throw new Error('This reference already belongs to a different saved profile. Create a new profile to save this pairing.');
  if (response.status === 429) throw new Error('Please wait a minute and try again.');
  if (!response.ok) throw new Error('The profile service could not finish this request. Please try again.');
  if (response.status !== 204) return response.json();
}

export function saveProfile({id, name, bigFive, journey, interests}, consent) {
  if (consent !== true) return Promise.reject(new Error('Confirm sharing this profile with the administrator before saving.'));
  // Explicit projection prevents draft state, invitation codes and recovery keys from entering a submission.
  return request('profile-submit', 'POST', {
    id, name, consent, consentVersion: interests ? 2 : 1,
    bigFive: {id: bigFive.id, name: bigFive.name, createdAt: bigFive.createdAt, answers: bigFive.answers},
    ...(journey?{journey: {id: journey.id, name: journey.name, createdAt: journey.createdAt, completedAt: journey.completedAt, version: journey.version, answers: journey.answers}}:{}),
    ...(interests?{interests:{id:interests.id,name:interests.name,version:interests.version,language:interests.language,scores:interests.scores,...(interests.answers?{answers:interests.answers}:{})}}:{})
  });
}

export async function listAdminProfiles() {
  const profiles = [];
  let cursor = '';
  do {
    const page = await request('profiles' + (cursor ? '?before=' + encodeURIComponent(cursor) : ''), 'GET');
    profiles.push(...page.profiles);
    cursor = page.next;
  } while (cursor);
  return profiles;
}

export function readAdminProfile(id) {
  return request('profile', 'POST', {id});
}

export function deleteAdminProfile(id) {
  return request('profile', 'DELETE', {id});
}
