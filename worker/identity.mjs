// Only the browser knows the random verifier. The workflow receives its public hash.
export async function approved(request,env){
  const verifier=request.headers.get('X-Coach-Session')
  if(!/^[\w-]{43}$/.test(verifier||'')||!env.COACH_EMAIL)return false
  const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(verifier))
  const challenge=Array.from(new Uint8Array(digest),n=>n.toString(16).padStart(2,'0')).join('')
  const headers={'User-Agent':'Trait-Atlas','Accept':'application/vnd.github+json'}
  const urls=['https://api.github.com/users/Dutch-panda','https://api.github.com/repos/Dutch-panda/trait-atlas/actions/workflows/coach.yml/runs?branch=main&event=workflow_dispatch&per_page=30']
  const responses=await Promise.all(urls.map(url=>fetch(url,{headers})))
  if(responses.some(r=>!r.ok))return false
  const [user,runs]=await Promise.all(responses.map(r=>r.json()))
  return user.email?.toLowerCase()===env.COACH_EMAIL.toLowerCase()&&runs.workflow_runs.some(r=>r.actor.id===user.id&&r.display_title==='Coach sign-in '+challenge&&r.conclusion==='success'&&Date.now()-Date.parse(r.created_at)<3600000)
}
