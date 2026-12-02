import test from 'node:test'
import assert from 'node:assert/strict'
import {interestVersion,validateInterest,buildInterestAnalysis,interestSummary} from '../site/interests.mjs'
import {combinedPaths,interestCorrelation} from '../site/combined-paths.mjs'
import {occupationInterests} from '../site/onet-occupation-interests.mjs'
import {buildProfileAnalysis} from '../site/profile-analysis.mjs'
const result=scores=>({id:crypto.randomUUID(),name:'Official scores copied',version:interestVersion,language:'en',scores})
const big={id:crypto.randomUUID(),name:'Big Five',answers:Array(300).fill(3)}
test('only complete integer Mini-IP scores are accepted, preserving zero',()=>{
 const good=result({R:0,I:20,A:4,S:5,E:7,C:6})
 assert.equal(validateInterest(good).scores.R,0)
 for(const scores of [{...good.scores,R:21},{...good.scores,I:-1},{...good.scores,A:2.5},{...good.scores,C:'5'},{R:0}])assert.throws(()=>validateInterest(result(scores)))
 assert.throws(()=>validateInterest({...good,version:'unknown'}))
 assert.throws(()=>validateInterest({...good,name:'\u202ehidden'}))
 assert.ok(buildInterestAnalysis(good).sections.some(s=>s.paragraphs.some(p=>p.includes('not received'))))
})
test('constant profiles do not produce invented interest similarity',()=>{
 const flat=result({R:10,I:10,A:10,S:10,E:10,C:10})
 assert.equal(interestSummary(flat).flat,true)
 assert.equal(interestCorrelation(flat.scores,occupationInterests['15-2051.00']),null)
 assert.match(combinedPaths(big,null,'en',flat).method,/undefined/)
})
test('official occupation vectors have all six values, and can change the shortlist with Big Five held fixed',()=>{
 assert.equal(Object.keys(occupationInterests).length,24)
 for(const row of Object.values(occupationInterests))assert.deepEqual(Object.keys(row).sort(),['A','C','E','I','R','S'])
 const a=result({R:18,I:20,A:2,S:0,E:0,C:12}),b=result({R:0,I:0,A:3,S:20,E:18,C:8})
 const first=combinedPaths(big,null,'en',a),second=combinedPaths(big,null,'en',b)
 assert.notEqual(first.paths[0].key,second.paths[0].key)
 assert.deepEqual(first.paths.map(p=>p.key),combinedPaths(big,null,'fa',a).paths.map(p=>p.key))
 assert.match(first.method,/24 occupations/)
 const report=buildProfileAnalysis(big,null,'en',a)
 assert.ok(report.sections.some(s=>s.title==='Using this with the Big Five'))
 assert.equal(report.recommendations.paths.length,3)
})

import {nativeInterestVersion,interestQuestions,scoreInterestAnswers} from '../site/interest-questions.mjs'
test('native Mini-IP preserves all answers and rejects scores inconsistent with answers',()=>{
 assert.equal(interestQuestions.length,30)
 assert.equal(interestQuestions[0].text,'Build kitchen cabinets')
 assert.equal(interestQuestions[29].text,'Stamp, sort, and distribute mail for an organization')
 const answers=Array.from({length:30},(_,i)=>i%6===0?5:1)
 const scores=scoreInterestAnswers(answers)
 assert.deepEqual(scores,{R:20,I:0,A:0,S:0,E:0,C:0})
 const native={...result(scores),version:nativeInterestVersion,answers}
 assert.deepEqual(validateInterest(native).answers,answers)
 assert.throws(()=>validateInterest({...native,scores:{...scores,R:19}}))
 assert.throws(()=>validateInterest({...native,language:'fa'}))
 assert.throws(()=>scoreInterestAnswers(answers.slice(1)))
 assert.throws(()=>scoreInterestAnswers(Array(30).fill(0)))
 const analysis=buildInterestAnalysis(native,'fa')
 assert.ok(analysis.sections.at(-1).paragraphs[0].includes('Strongly Like'))
})
