import { cloudEndpoint } from './config.mjs';

const endpoint = new URL('./coach/', cloudEndpoint);
const keyPattern = /^[\w-]{43}$/;

async function request(path, method, code, body) {
  const headers = {};
  if(!['submit','main/submit'].includes(path) && sessionStorage.getItem('atlas-coach-session'))headers['X-Coach-Session']=sessionStorage.getItem('atlas-coach-session');
  if (code !== null) {
    if (typeof code !== 'string' || !keyPattern.test(code)) throw new Error('Check the private code and try again.');
    headers.Authorization = 'Bearer ' + code;
  }
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  const response = await fetch(new URL(path, endpoint), {
    method, headers, body: body === undefined ? undefined : JSON.stringify(body),
    credentials: 'omit', cache: 'no-store', referrerPolicy: 'no-referrer', signal: AbortSignal.timeout(30000)
  });
  if (response.status === 401 || response.status === 403) throw new Error('This code does not grant access.');
  if (response.status === 404) throw new Error('The requested document could not be found.');
  if (response.status === 400) throw new Error('Check the name, assessment reference and completed responses.');
  if (response.status === 429) throw new Error('Please wait a minute and try again.');
  if (!response.ok) throw new Error('The coach service could not finish this request. Please try again.');
  if (response.status !== 204) return response.json();
}

export function createCoachWorkspace() {
  return request('workspace', 'POST', null);
}

export async function getCoachInvite(coachCode) {
  return (await request('invitation', 'GET', coachCode)).inviteCode;
}

export function deleteCoachWorkspace(coachCode) {
  return request('workspace', 'DELETE', coachCode);
}

export function submitToCoach(inviteCode, { answers, name, id, consent }) {
  return request('submit', 'POST', inviteCode, { answers, name, id, consent });
}

export function submitCompletedForm(inviteCode, { answers, name, id, consent }) {
  return request('main/submit', 'POST', inviteCode || null, { answers, name, id, consent, consentVersion: 2 });
}

export function readAdminForm(id) {
  return request('main/form', 'POST', null, { id });
}

export async function listCoachReports(coachCode) {
  const reports = [];
  let cursor = '';
  do {
    const page = await request((coachCode ? 'inbox' : 'main/inbox') + (cursor ? '?before=' + encodeURIComponent(cursor) : ''), 'GET', coachCode);
    reports.push(...page.reports);
    cursor = page.next;
  } while (cursor);
  return reports;
}

export async function readCoachReport(coachCode, id, lang = 'en') {
  return (await request(coachCode ? 'document' : 'main/document', 'POST', coachCode, { id, lang })).html;
}

export function deleteCoachReport(coachCode, id) {
  return request(coachCode ? 'document' : 'main/document', 'DELETE', coachCode, { id });
}
