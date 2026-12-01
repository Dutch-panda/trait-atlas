import test from 'node:test'
import assert from 'node:assert/strict'
import {archetypes,scenes,scoreJourney} from '../site/archetypes.mjs'
test('each figure has equal opportunities and choices use distinct valid themes',()=>{
 for(const a of archetypes)for(const key of ['primary','secondary'])assert.equal(scenes.flatMap(s=>s.choices).filter(c=>c[key]===a.id).length,6)
 for(const s of scenes)for(const c of s.choices)assert.notEqual(c.primary,c.secondary)
})
test('all complete paths total 36 points and incomplete responses are rejected',()=>{
 for(let k=0;k<100;k++){const r=scoreJourney(scenes.map((_,i)=>(i+k)%3));assert.equal(r.reduce((sum,a)=>sum+a.score,0),36)}
 assert.throws(()=>scoreJourney(Array(12).fill(null)))
 assert.throws(()=>scoreJourney(Array(12)))
})
