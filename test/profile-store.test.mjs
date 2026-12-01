import test from 'node:test'
import assert from 'node:assert/strict'
import {saveProfileSnapshot,profiles,clearProfiles} from '../site/profile-store.mjs'

test('profile pairing snapshots both runs so later edits cannot change it',t=>{
 const saved=new Map()
 globalThis.localStorage={
  getItem:key=>saved.get(key)||null,
  setItem:(key,value)=>saved.set(key,value),
  removeItem:key=>saved.delete(key)
 }
 t.after(()=>delete globalThis.localStorage)
 const big={id:crypto.randomUUID(),name:'School',answers:Array(300).fill(3)}
 const journey={id:crypto.randomUUID(),name:'Garden',version:'lantern-v2',answers:Array(24).fill(1)}
 const original=saveProfileSnapshot('First pairing',big,journey)
 big.answers[0]=5;journey.answers[0]=2
 const another=saveProfileSnapshot('Second pairing',big,journey)
 assert.notEqual(original.id,another.id)
 assert.equal(profiles().find(p=>p.id===original.id).bigFive.answers[0],3)
 assert.equal(profiles().find(p=>p.id===original.id).journey.answers[0],1)
 clearProfiles()
 assert.equal(profiles().length,0)
})
