import { careerMatches } from './career-matching.mjs';
import { facetsByDomain } from './assessment.mjs';
import { traitsFa, facetNamesFa } from './report-fa.mjs';

const traits = {
  Openness: {
    summary: 'How you approach new ideas, experiences and ways of doing things.',
    lower: 'An example you can see or handle may be a good starting point. In a class or project, copying a working model once can free up attention for deciding which detail to change.',
    higher: 'You may enjoy a problem with several possible answers. For a project with a deadline, try exploring three approaches and choosing one small idea to finish before opening another.',
    middle: 'Your answers leave room for both novelty and familiarity. Think of a time when learning a new method felt worth the effort. What made the change worthwhile?'
  },
  Conscientiousness: {
    summary: 'How you plan, follow through and organize day-to-day work.',
    lower: 'You may like deciding how to proceed as new information arrives. A single visible next step and a check-in with a teammate can protect that flexibility while keeping a shared deadline in view.',
    higher: 'Planning and keeping commitments may come naturally to you. When the brief changes, try separating the goal you want to protect from the steps you are willing to revise.',
    middle: 'You may plan carefully for some commitments and improvise on others. Compare a deadline that felt manageable with one that surprised you. Which cues or routines helped?'
  },
  Extraversion: {
    summary: 'Your typical pace of social activity, expression and engagement with others.',
    lower: 'Time to think alone or talk one-to-one may help you contribute. Before a group meeting, jot down an idea you want to share and ask to see the agenda in advance.',
    higher: 'Discussion and shared activity may help you develop ideas. In a meeting, try inviting a quieter person to respond and pausing before proposing the next idea.',
    middle: 'You may move comfortably between shared activity and individual work. Track which interactions leave you energized and which make a quiet break especially helpful.'
  },
  Agreeableness: {
    summary: 'How you balance cooperation, trust and expressing disagreement.',
    lower: 'You may readily question a proposal or ask for evidence. To make that useful to a group, name the common goal before explaining your concern and offer a test others could repeat.',
    higher: 'You may spend time understanding what matters to others and helping a group reach agreement. Try preparing one respectful disagreement before a decision that affects you.',
    middle: 'You may cooperate readily in some situations and challenge others in different ones. Notice which issues lead you to speak up and which you are comfortable leaving to the group.'
  },
  Neuroticism: {
    summary: 'How readily you tend to notice stress and experience difficult emotions.',
    lower: 'You may describe a relatively even response when plans go wrong. Try checking in with a teammate about risks they notice and agree on an early signal that would prompt action.',
    higher: 'You may notice uncertainty or pressure early. Before a demanding task, try naming one concern you can act on, one person to ask and a time to review how things went.',
    middle: 'Your answers suggest that your response to pressure may vary by setting. Recall one setback you recovered from quickly and another that lingered. What support was available?'
  }
};

function band(value) {
  if (value >= 3.5) return 'higher';
  if (value <= 2.5) return 'lower';
  return 'middle';
}

export function reportModel({domains, facets}, lang = 'en') {
  const fa = lang === 'fa';
  const names = fa ? traitsFa : traits;
  const profile = Object.entries(names).map(([name, info]) => {
    const value = domains[name];
    if (!Number.isFinite(value) || value < 1 || value > 5) throw new Error('A complete scored profile is required.');
    return {key:name, name:info.name || name, value, summary:info.summary, detail:info[band(value)]};
  });
  const ranked = [...profile].sort((a, b) => Math.abs(b.value - 3) - Math.abs(a.value - 3));
  const balanced = ranked.every(trait => band(trait.value) === 'middle');
  const facetList = Object.entries(facetsByDomain).flatMap(([domain, labels]) =>
    labels.map(name => {
      const value = facets[name];
      if (!Number.isFinite(value) || value < 1 || value > 5) throw new Error('A complete facet profile is required.');
      return {key:name, name:fa ? facetNamesFa[name] : name, domain, value};
    }));
  return {traits: profile, highlights: ranked.slice(0,2), clusters: careerMatches({domains, facets}, lang), facets: facetList, balanced};
}

