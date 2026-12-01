import {journeyVersion,questions,scoreJourney} from './archetypes.mjs'
const collectionKey='trait-atlas:journeys:v3'
const draftKey='trait-atlas:archetypes:v3'
const memory=new Map()
export let journeyStorageOK=true
function read(key){
 if(!journeyStorageOK&&memory.has(key))return memory.get(key)
 try{return JSON.parse(localStorage.getItem(key)||'null')}catch{journeyStorageOK=false;return memory.get(key)||null}
}
function write(key,value){
 memory.set(key,value)
 try{localStorage.setItem(key,JSON.stringify(value))}catch{journeyStorageOK=false}
}
export function newJourney(name){
 return {id:crypto.randomUUID(),name,version:journeyVersion,createdAt:new Date().toISOString(),answers:Array(questions.length).fill(null),step:0,started:true}
}
export function loadDraft(){
 const value=read(draftKey)
 if(!value||value.version!==journeyVersion||!Array.isArray(value.answers)||value.answers.length!==questions.length)return null
 if(!Array.from(value.answers).every(a=>a===null||Number.isInteger(a)&&a>=1&&a<=5))return null
 const firstEmpty=value.answers.indexOf(null)
 value.step=Math.min(Math.max(0,Number.isInteger(value.step)?value.step:0),firstEmpty<0?questions.length:firstEmpty)
 return value
}
export function saveDraft(draft){write(draftKey,draft)}
export function journeyResults(){
 const current=read(collectionKey),previous=read('trait-atlas:journeys:v2')
 const values=[...(Array.isArray(current)?current:[]),...(Array.isArray(previous)?previous:[])]
 return values.filter(value=>{
  try{return typeof value.id==='string'&&typeof value.name==='string'&&!!scoreJourney(value.answers,value.version)}catch{return false}
 }).sort((a,b)=>String(b.completedAt).localeCompare(String(a.completedAt)))
}

export function finishJourney(draft){
 scoreJourney(draft.answers,draft.version)
 const entries=journeyResults()
 const previous=entries.find(result=>result.id===draft.id)
 if(previous&&JSON.stringify(previous.answers)!==JSON.stringify(draft.answers))draft.id=crypto.randomUUID()
 const result={id:draft.id,name:draft.name,version:journeyVersion,createdAt:draft.createdAt,completedAt:new Date().toISOString(),answers:[...draft.answers]}
 write(collectionKey,[result,...entries.filter(entry=>entry.version===journeyVersion&&entry.id!==result.id)])
 draft.step=questions.length
 saveDraft(draft)
 return result
}
export function legacyJourney(){return read('trait-atlas:lantern:v1')}
export function clearJourneys(){
 for(const key of [collectionKey,draftKey,'trait-atlas:lantern:v1','trait-atlas:lantern:v2','trait-atlas:journeys:v2']){
  memory.delete(key)
  try{localStorage.removeItem(key)}catch{journeyStorageOK=false}
 }
}
