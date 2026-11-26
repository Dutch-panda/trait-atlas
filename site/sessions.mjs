import {items,instrumentVersion} from './assessment.mjs'
const legacy='trait-atlas:'+instrumentVersion
const prefix=legacy+':session:'
const selection=legacy+':active'
const memory=new Map()
export let storageOK=true
function put(key,value){
  memory.set(key,value)
  try{localStorage.setItem(key,value)}catch{storageOK=false}
}
function get(key){
  if(!storageOK&&memory.has(key))return memory.get(key)
  try{return localStorage.getItem(key)??memory.get(key)}catch{storageOK=false;return memory.get(key)}
}
function erase(key){memory.delete(key);try{localStorage.removeItem(key)}catch{storageOK=false}}
export function newSession(name,invite=''){
  return {id:crypto.randomUUID(),name,invite,createdAt:new Date().toISOString(),answers:Array(items.length).fill(null),page:0,complete:false,receipt:null,synced:false,shared:false}
}
export function saveSession(s){put(prefix+s.id,JSON.stringify(s));put(selection,s.id)}
export function openSession(id){
  try{const s=JSON.parse(get(prefix+id));if(s?.id===id&&Array.isArray(s.answers)&&s.answers.length===items.length)return s}catch{}
  return null
}
export function sessions(){
  const keys=new Set(memory.keys())
  try{for(let i=0;i<localStorage.length;i++)keys.add(localStorage.key(i))}catch{storageOK=false}
  return [...keys].filter(k=>k?.startsWith(prefix)).map(k=>openSession(k.slice(prefix.length))).filter(Boolean).sort((a,b)=>b.createdAt.localeCompare(a.createdAt))
}
export function initialSession(){
  try{
    const old=JSON.parse(get(legacy))
    if(old?.answers?.length===items.length){
      const s={...old,...newSession(''),answers:old.answers,page:old.page||0,complete:!!old.complete,receipt:old.receipt||null,synced:!!old.synced}
      saveSession(s)
      if(storageOK)erase(legacy)
    }
  }catch{}
  return openSession(get(selection))||sessions()[0]||null
}
export function clearSessions(){for(const s of sessions())erase(prefix+s.id);erase(legacy);erase(selection)}
