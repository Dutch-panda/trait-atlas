import test from 'node:test';
import assert from 'node:assert/strict';
import {items, score} from '../site/assessment.mjs';
import {reportModel} from '../site/report-model.mjs';

function profile(facetOffsets = {}) {
  return score(items.map(item =>
    3 + (item.reverse ? -1 : 1) * (facetOffsets[item.facet] ?? 0)
  ));
}

test('identical broad scores produce different groups and occupations from facet differences', () => {
  const creative = profile({Imagination:2, 'Artistic Interests':2, Adventurousness:-2, Intellect:-2});
  const exploratory = profile({Imagination:-2, 'Artistic Interests':-2, Adventurousness:2, Intellect:2});
  assert.deepEqual(creative.domains, exploratory.domains);
  const first = reportModel(creative).clusters[0];
  const second = reportModel(exploratory).clusters[0];
  assert.equal(first.name,'Design & communication');
  assert.equal(second.name,'Research & analysis');
  assert.equal(first.roles[0].name,'Graphic designer');
  assert.equal(second.roles[0].name,'Market research analyst');
  assert.match(first.roles[0].reason,/Artistic Interests/);
  assert.match(second.roles[0].reason,/Intellect/);
  assert.notEqual(first.reason,first.roles[0].reason);
});

test('both languages yield the same occupational IDs in the same order', () => {
  const scores = profile({Cooperation:1, Orderliness:2, Cautiousness:-1});
  const english = reportModel(scores).clusters;
  const persian = reportModel(scores,'fa').clusters;
  const links = groups => groups.flatMap(group => group.roles.map(role => role.link));
  assert.deepEqual(links(english),links(persian));
  for (const group of persian) {
    assert.equal(group.jobs.length,3);
    for (const {name, task, reason} of group.roles) {
      for (const value of [name, task, reason]) assert.match(value,/\p{Script=Arabic}/u);
    }
  }
});

test('flat scores are explicit comparison examples and stress sensitivity does not affect ranking', () => {
  const original = reportModel(profile()).clusters;
  const changed = reportModel(profile({Anxiety:2, Depression:2, Vulnerability:2})).clusters;
  assert.deepEqual(original, changed);
  assert.equal(original[0].roles[0].rank,0);
  assert.match(original[0].reason,/same exploration score/);
  assert.match(original[0].roles[0].reason,/little direct support/);
});
