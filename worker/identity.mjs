export async function approve(request,env){
  if(!env.COACH_APPROVAL_SECRET||request.headers.get('Authorization')!=='Bearer '+env.COACH_APPROVAL_SECRET)return false
  const challenge=request.headers.get('X-Public-Challenge')||''
  if(!/^[0-9a-f]{64}$/.test(challenge))return false
  await env.DB.prepare('DELETE FROM coach_approvals WHERE expires < ?').bind(Date.now()).run()
  await env.DB.prepare('INSERT OR REPLACE INTO coach_approvals VALUES (?,?)').bind(challenge,Date.now()+3600000).run()
  return true
}
export async function approved(request,env){
  const verifier=request.headers.get('X-Coach-Session')
  if(!/^[\w-]{43}$/.test(verifier||''))return false
  const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(verifier))
  const challenge=Array.from(new Uint8Array(bytes),n=>n.toString(16).padStart(2,'0')).join('')
  return !!await env.DB.prepare('SELECT 1 FROM coach_approvals WHERE challenge=? AND expires>?').bind(challenge,Date.now()).first()
}
