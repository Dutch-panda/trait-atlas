import test from 'node:test'
import assert from 'node:assert/strict'
import {archetypes,questions,scoreJourney,journeyVersion,storyJourneyVersion,legacyJourneyVersion} from '../site/archetypes.mjs'
import * as original from '../site/archetypes-v1.mjs'
import * as story from '../site/archetypes-v2.mjs'
import {buildArchetypeAnalysis,buildProfileAnalysis} from '../site/profile-analysis.mjs'

test('twelve themes have three everyday statements each',()=>{
 assert.equal(archetypes.length,12)
 assert.equal(questions.length,36)
 for(const a of archetypes)assert.equal(questions.filter(q=>q.theme===a.id).length,3)
 for(const q of questions){assert.ok(q.en.length>15);assert.ok(q.fa.length>15)}
})
test('ratings average independently and ties share a rank',()=>{
 const answers=questions.map(q=>q.theme==='sage'?5:1)
 const ranked=scoreJourney(answers)
 assert.equal(ranked[0].id,'sage');assert.equal(ranked[0].score,5)
 for(const theme of ranked.slice(1)){assert.equal(theme.score,1);assert.equal(theme.rank,2)}
 for(const bad of [Array(36),Array(36).fill(null),Array(36).fill(0),Array(36).fill(6),Array(36).fill(1.5),Array(24).fill(3)])assert.throws(()=>scoreJourney(bad))
 assert.throws(()=>scoreJourney(answers,'unknown'))
})
test('both story versions keep their original scoring',()=>{
 for(const [version,source] of [[legacyJourneyVersion,original],[storyJourneyVersion,story]]){
  const answers=source.scenes.map((_,i)=>i%3)
  assert.deepEqual(scoreJourney(answers,version).map(({id,score})=>({id,score})),source.scoreJourney(answers).map(({id,score})=>({id,score})))
 }
})
test('questionnaire reports describe ratings and every questionnaire answer',()=>{
 const journey={name:'Everyday preferences',version:journeyVersion,answers:questions.map((_,i)=>i%5+1)}
 for(const lang of ['en','fa']){
  const result=buildArchetypeAnalysis(journey,lang)
  assert.equal(result.version,journeyVersion)
  assert.ok(result.sections.length>=6)
  const combined=buildProfileAnalysis({answers:Array(300).fill(3)},journey,lang)
  const text=combined.sections.flatMap(s=>s.paragraphs).join(' ')
  assert.ok(!text.includes('fictional garden'))
  assert.ok(!text.includes('story points'))
  assert.ok(!text.includes('امتیازهای داستانی'))
 }
})
