import test from 'node:test'
import assert from 'node:assert/strict'
import {archetypes,scenes,scoreJourney,journeyVersion,legacyJourneyVersion} from '../site/archetypes.mjs'
import * as legacy from '../site/archetypes-v1.mjs'

test('all twelve figures have equal opportunities and every scene explains its setting',()=>{
 assert.equal(archetypes.length,12)
 assert.equal(scenes.length,24)
 for(const a of archetypes)for(const key of ['primary','secondary'])assert.equal(scenes.flatMap(s=>s.choices).filter(c=>c[key]===a.id).length,6)
 for(const scene of scenes){
  assert.ok(scene.contextEn.length>40)
  assert.ok(scene.contextFa.length>40)
  for(const c of scene.choices){
   assert.notEqual(c.primary,c.secondary)
   assert.ok(archetypes.some(a=>a.id===c.primary))
   assert.ok(archetypes.some(a=>a.id===c.secondary))
  }
 }
})
test('complete paths total 72 points and preserve every contribution',()=>{
 for(let k=0;k<30;k++){
  const answers=scenes.map((_,i)=>(i+k)%3),ranked=scoreJourney(answers,journeyVersion)
  assert.equal(ranked.reduce((sum,a)=>sum+a.score,0),72)
  assert.equal(ranked.flatMap(a=>a.contributions).length,48)
  for(const theme of ranked)assert.equal(theme.score,theme.contributions.reduce((sum,c)=>sum+c.points,0))
  for(let i=1;i<ranked.length;i++)if(ranked[i].score===ranked[i-1].score)assert.equal(ranked[i].rank,ranked[i-1].rank)
 }
 assert.throws(()=>scoreJourney(Array(24).fill(null)))
 assert.throws(()=>scoreJourney(Array(24)))
 assert.throws(()=>scoreJourney(Array(24).fill(3)))
 assert.throws(()=>scoreJourney(Array(24).fill(0),'unknown'))
})
test('legacy results keep their six-theme scoring and cannot masquerade as twelve-theme results',()=>{
 const answers=Array.from({length:12},(_,i)=>i%3)
 const before=legacy.scoreJourney(answers).map(({id,score})=>({id,score}))
 assert.deepEqual(scoreJourney(answers,legacyJourneyVersion).map(({id,score})=>({id,score})),before)
 assert.throws(()=>scoreJourney(answers,journeyVersion))
})
