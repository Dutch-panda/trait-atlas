import test from 'node:test'
import assert from 'node:assert/strict'
import {combinedPaths} from '../site/combined-paths.mjs'
import {questions,journeyVersion} from '../site/archetypes.mjs'
import {items} from '../site/assessment.mjs'
const big={answers:Array(300).fill(3)}
const questionnaire=ids=>({version:journeyVersion,answers:questions.map(q=>ids.includes(q.theme)?5:1)})
test('both tests affect proposed paths with other inputs held constant',()=>{
 const research=combinedPaths(big,questionnaire(['sage','explorer','magician']))
 const social=combinedPaths(big,questionnaire(['lover','everyperson','innocent']))
 assert.equal(research.paths[0].key,'Research & analysis')
 assert.equal(social.paths[0].key,'Outreach & partnerships')
 const organized={answers:items.map(item=>item.domain==='Conscientiousness'?(item.reverse?1:5):3)}
 assert.notDeepEqual(combinedPaths(organized,questionnaire([])).paths.map(p=>p.key),combinedPaths(big,questionnaire([])).paths.map(p=>p.key))
})
test('paths contain actionable learning routes and both kinds of evidence in both languages',()=>{
 const journey=questionnaire(['creator','magician','lover'])
 const english=combinedPaths(big,journey),persian=combinedPaths(big,journey,'fa')
 assert.deepEqual(english.paths.map(p=>p.key),persian.paths.map(p=>p.key))
 for(const path of persian.paths){
  for(const field of ['subjects','academic','vocational','trial','caution','archetypeReason'])assert.match(path[field],/\p{Script=Arabic}/u)
  assert.equal(path.signals.length,3)
  assert.ok(path.roles.length>=2)
 }
 assert.ok(english.method.includes('80%'))
})
test('ties are disclosed and earlier stories keep a version-aware interpretation',()=>{
 const flat={version:journeyVersion,answers:Array(questions.length).fill(3)}
 assert.ok(combinedPaths(big,flat).tie.length>0)
 const old={version:'lantern-v2',answers:Array(24).fill(0)}
 assert.match(combinedPaths(big,old).method,/earlier story/)
 assert.throws(()=>combinedPaths(big,{version:journeyVersion,answers:[1]}))
})
