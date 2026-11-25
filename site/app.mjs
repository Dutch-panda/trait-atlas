import {items,score,instrumentVersion} from './assessment.mjs'
import {reportModel,downloadReport} from './reports.mjs'
import {createReceipt,saveAssessment,deleteAssessment,loadAssessment} from './cloud.mjs'
import {drawTerrain} from './terrain.mjs'

const main=document.querySelector('main'), dialog=document.querySelector('dialog')
const key='trait-atlas:'+instrumentVersion, size=10
const fresh=()=>({answers:Array(items.length).fill(null),page:0,complete:false,receipt:null,synced:false})
let localOK=true, state=fresh(), busy=false
try {
  const saved=JSON.parse(localStorage.getItem(key))
  if(saved && Array.isArray(saved.answers) && saved.answers.length===items.length && saved.answers.every(v=>v===null||Number.isInteger(v)&&v>=1&&v<=5)) {
    state={...fresh(),...saved}
    state.page=Math.max(0,Math.min(Math.ceil(items.length/size)-1,Math.floor(Number(state.page)||0)))
    state.complete=Boolean(state.complete&&state.answers.every(Boolean))
  }
} catch {localOK=false}
function persist(){try{localStorage.setItem(key,JSON.stringify(state));localOK=true}catch{localOK=false}}
const count=()=>state.answers.filter(Boolean).length
const act=(id,label,cls='secondary')=>'<button class="'+cls+'" data-action="'+id+'">'+label+'</button>'
const labels=['Very inaccurate','Moderately inaccurate','Neither inaccurate nor accurate','Moderately accurate','Very accurate']
const descriptions={Openness:'How you engage with ideas, imagination, and unfamiliar experiences.',Conscientiousness:'How you approach planning, commitments, and follow-through.',Extraversion:'How you engage with activity, stimulation, and other people.',Agreeableness:'How you balance cooperation, trust, and speaking your mind.',Neuroticism:'How readily you experience stress and other difficult feelings.'}
const paths=['<path d="M3 5c4-1 6-1 9 1 3-2 5-2 9-1v14c-4-1-6-1-9 1-3-2-5-2-9-1zM12 6v14"/>','<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>','<path d="M5 3h10l4 4v14H5zM14 3v5h5M8 12h8M8 16h6"/>']
function overview(){
 const cards=[
 ['The assessment','Rate 300 statements about how you usually think, feel, and act.','Open assessment','#assessment'],
 ['Career directions','Explore work environments and example roles through your trait profile.','Explore career directions','#careers'],
 ['Coaching reports','Download a personal summary and a detailed guide for your coaching session.','View reports','#reports']]
 main.innerHTML='<section class="hero"><div class="intro"><div class="eyebrow"><i></i> Career exploration</div><h1>Your personality,<br>mapped.</h1><p>Explore the five dimensions of your personality and what they could mean for your next step in work or study.</p><div class="actions"><a class="primary" href="'+(state.complete?'#reports':'#assessment')+'">'+(state.complete?'View your profile':count()?'Resume assessment':'Start assessment')+' <span aria-hidden="true">→</span></a><span class="small">300 statements · Self-paced</span></div></div><div class="chart"><canvas aria-hidden="true"></canvas><span class="map-label">Fig. 01 &nbsp; / &nbsp; Trait landscape</span></div></section><div class="sectionhead"><h2>Your workspace</h2></div><div class="cards">'+cards.map(([title,desc,link,href],i)=>'<article class="card"><span class="icon '+['sage','clay','blue'][i]+'"><svg viewBox="0 0 24 24" aria-hidden="true">'+paths[i]+'</svg></span><h3>'+title+'</h3><p>'+desc+'</p><a class="link" href="'+href+'">'+link+' →</a></article>').join('')+'</div><div class="sectionhead"><h2>The five dimensions</h2></div><div class="traits">'+Object.entries(descriptions).map(([n,d])=>'<article class="trait"><h3>'+n+'</h3><p>'+d+'</p></article>').join('')+'</div>'
 drawTerrain(main.querySelector('canvas'))
}
function assessment(){
 if(state.complete){results(false);return}
 const start=state.page*size, end=Math.min(start+size,items.length)
 main.innerHTML='<div class="wide"><div class="eyebrow">Big Five · IPIP-NEO-300</div><h1>The assessment</h1><p class="lede">Rate each statement as a description of yourself as you generally are today. You can pause and return on this browser.</p>'+(state.page===0?'<p class="small">Some items ask about mood, beliefs, politics, or religion. You can stop at any point. Your answers stay on this device unless you choose cloud storage.</p>':'')+'<div class="sheet"><div class="score"><b>Page '+(state.page+1)+' of '+Math.ceil(items.length/size)+'</b><span class="small" id="count"></span></div><div class="meter"><b></b></div></div><form id="questions" class="sheet">'+items.slice(start,end).map((q,i)=>'<fieldset class="question"><legend><span class="number">'+String(start+i+1).padStart(3,'0')+'</span>'+q.text+'</legend><div class="options">'+labels.map((l,k)=>'<label><input required type="radio" name="q'+(i+start)+'" value="'+(k+1)+'" '+(state.answers[i+start]===k+1?'checked':'')+'><span>'+l+'</span></label>').join('')+'</div></fieldset>').join('')+'<div class="actions">'+(start?'<button type="button" class="secondary" data-action="previous">← Back</button>':'')+'<button class="primary">'+(end===items.length?'Create my reports':'Next page →')+'</button></div></form><p id="device" class="small"></p></div>'
 progress()
}
function progress(){
 document.querySelector('#count').textContent=count()+' / '+items.length+' answered'
 document.querySelector('.meter b').style.width=(count()/items.length*100)+'%'
 document.querySelector('#device').textContent=localOK?'Progress is saved in this browser.':'Browser storage is unavailable. Keep this tab open.'
}
function results(careers){
 const title=careers?'Career directions':'Your reports'
 if(!state.complete){main.innerHTML='<div class="wide"><div class="eyebrow">Your workspace</div><h1>'+title+'</h1><section class="sheet"><h2>Your profile starts here</h2><p>Complete the assessment to see your five trait scores, explore career clusters, and download both reports.</p><div class="actions"><a class="primary" href="#assessment">'+(count()?'Resume assessment':'Start assessment')+' →</a>'+act('recover','Restore a cloud save')+'</div></section></div>';return}
 const m=reportModel(score(state.answers))
 main.innerHTML='<div class="wide"><div class="eyebrow">Completed assessment · 300 items</div><h1>'+title+'</h1>'+(careers?'':'<section class="sheet"><h2>Personality profile</h2><p>These are average responses on a 1–5 scale. Each trait describes a different part of your experience.</p>'+m.traits.map(t=>'<details><summary>'+t.name+' · '+t.value.toFixed(2)+' / 5</summary><p>'+t.summary+' '+t.detail+'</p></details>').join('')+'</section>')+'<section class="sheet"><h2>Career clusters to explore</h2><p>Use these suggestions as conversation starters. Your interests, skills, and experiences also shape what suits you.</p>'+m.clusters.map(c=>'<details '+(careers?'open':'')+'><summary>'+c.name+'</summary><p>'+c.jobs.join(' · ')+'</p><p>'+c.reason+'</p><p><b>Try it</b> &nbsp;'+c.experiment+'</p></details>').join('')+'</section><section class="sheet"><h2>Take your reports with you</h2><p>Your personal PDF explains your scores and possible work environments. The coach edition adds facet detail, session questions, and activities. Both are generated on this device.</p><div class="actions">'+act('personal','Download personal PDF','primary')+act('coach','Download coach PDF')+'</div></section><section class="sheet"><h2>Private cloud copy</h2><p>Save your 300 responses in Cloudflare D1. Anyone with your recovery key can restore or delete this copy. Keep the key private.</p><div class="actions">'+(state.synced?act('key','Show recovery key')+act('remove','Delete cloud copy'):act('save','Save my answers to Cloudflare'))+'</div><p role="status" id="status"></p></section></div>'
}
function modal(html){document.querySelector('#dialogContent').innerHTML=html;if(!dialog.open)dialog.showModal()}
function render(){const page=location.hash.slice(1)||'overview';document.querySelectorAll('nav a').forEach(a=>{if(a.hash==='#'+(page==='careers'?'reports':page))a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});if(page==='assessment')assessment();else if(page==='reports'||page==='careers')results(page==='careers');else overview()}
function redraw(){render();scrollTo(0,0);main.focus({preventScroll:true})}
window.addEventListener('hashchange',redraw)
document.addEventListener('change',e=>{if(e.target.matches('#questions input')){state.answers[Number(e.target.name.slice(1))]=Number(e.target.value);persist();progress()}})
document.addEventListener('submit',e=>{if(e.target.id!=='questions')return;e.preventDefault();if((state.page+1)*size>=items.length){score(state.answers);state.complete=true;persist();location.hash='reports'}else{state.page++;persist();redraw()}})
function showKey(){modal('<h2>Your recovery key</h2><p>Store this key somewhere private.</p><input aria-label="Recovery key" readonly style="width:100%;padding:10px" id="recoveryKey">');document.querySelector('#recoveryKey').value=state.receipt;document.querySelector('#recoveryKey').select()}
document.addEventListener('click',async e=>{
 const btn=e.target.closest('[data-action]');if(!btn)return
 const a=btn.dataset.action
 if(a==='guide')modal('<div class="eyebrow">Field guide</div><h2>Reading your atlas</h2><p>The full-length IPIP inventory covers five broad traits and 30 narrower facets. Choose the answer that describes your usual behavior. Every question uses the same five-point scale.</p><p>Some items are reverse-scored. Reports use average scores and explain patterns in your answers. Career clusters are editorial suggestions you can explore in a coaching session.</p><a href="https://ipip.ori.org/newNEOFacetsKey.htm" target="_blank" rel="noreferrer">Read the original IPIP scoring key ↗</a>')
 if(a==='privacy')modal('<h2>Privacy &amp; storage</h2><p>This browser stores your answers and progress. On a shared device, clear them when you finish. A cloud copy is optional and contains your responses. The recovery key gives access to that copy.</p><p>GitHub Pages hosts this site. Cloudflare handles requests when you use cloud storage. Both reports are created locally.</p>'+act('clear','Clear this browser'))
 if(a==='clear')modal('<h2>Clear this browser?</h2><p>This erases the local assessment and recovery key. Save your key first if you want access to an existing cloud copy.</p>'+act('clearYes','Erase local data','primary'))
 if(a==='clearYes'){try{localStorage.removeItem(key)}catch{}state=fresh();dialog.close();location.hash='overview';redraw()}
 if(a==='previous'){state.page--;persist();redraw()}
 if(a==='key')showKey()
 if(a==='recover')modal('<h2>Restore a cloud save</h2><p>Enter your recovery key. Restoring replaces any draft in this browser.</p><input id="restoreKey" aria-label="Recovery key" autocomplete="off" style="width:100%;padding:10px"><div class="actions">'+act('restore','Restore answers','primary')+'</div>')
 if(a==='remove')modal('<h2>Delete the cloud copy?</h2><p>This permanently deletes the responses linked to your key. Your local reports will still be available.</p>'+act('delete','Delete cloud copy','primary'))
 if(!['restore','save','delete','personal','coach'].includes(a)||busy)return
 busy=true;btn.disabled=true
 try{
 if(a==='personal'||a==='coach'){await downloadReport(score(state.answers),a==='coach')}
 if(a==='restore'){const receipt=document.querySelector('#restoreKey').value.trim(),answers=await loadAssessment(receipt);score(answers);state={...fresh(),answers,receipt,synced:true,complete:true};persist();dialog.close();location.hash='reports';redraw()}
 if(a==='save'){state.receipt||=createReceipt();persist();await saveAssessment(state.receipt,state.answers,true);state.synced=true;persist();render();showKey()}
 if(a==='delete'){await deleteAssessment(state.receipt);state.synced=false;state.receipt=null;persist();dialog.close();render();document.querySelector('#status').textContent='Cloud copy deleted.'}
 }catch(error){modal('<h2>Couldn’t finish that action</h2><p id="errorText"></p>');document.querySelector('#errorText').textContent=error.message||'Try again.'}finally{busy=false;btn.disabled=false}
})
render()
