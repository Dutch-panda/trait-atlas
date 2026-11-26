import { facetsByDomain } from './assessment.mjs';
import { traitsFa, clustersFa, facetNamesFa } from './report-fa.mjs';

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

// Each pair names a work preference to explore. Scores are deliberately ordinal:
// a tendency on the same side of the midpoint supplies one clue, the opposite
// tendency removes one. Neuroticism is discussed only as a support preference.
const clusters = [
  ['Research & analysis', ['Data scientist', 'Market research analyst', 'Research assistant'],
    [['Openness', 1, 'exploring competing explanations'], ['Extraversion', -1, 'spending time on independent investigation']],
    'Investigate a question using a small public dataset. Write down one finding and one alternative explanation.', '15-2051.00'],
  ['Design & communication', ['Graphic designer', 'Technical writer', 'Multimedia designer'],
    [['Openness', 1, 'trying different approaches'], ['Conscientiousness', -1, 'revising a draft as ideas develop']],
    'Make two versions of a poster for the same audience. Ask a reader which version communicates the idea more clearly.', '27-1024.00'],
  ['Learning & guidance', ['Tutor', 'Training specialist', 'Museum educator'],
    [['Agreeableness', 1, 'working toward another person\'s goals'], ['Extraversion', 1, 'learning through conversation']],
    'Teach a ten-minute lesson to a willing learner. Ask which explanation helped them do something on their own.', '25-3041.00'],
  ['Operations & coordination', ['Project coordinator', 'Logistician', 'Event planner'],
    [['Conscientiousness', 1, 'tracking commitments'], ['Extraversion', 1, 'coordinating with others']],
    'Plan a small group event. Map three dependencies, confirm who owns each and note how you feel about following up.', '13-1082.00'],
  ['Quality & inspection', ['Quality control inspector', 'Software tester', 'Compliance analyst'],
    [['Conscientiousness', 1, 'following a process carefully'], ['Agreeableness', -1, 'questioning assumptions']],
    'Write a short checklist for a familiar process. Ask a friend to run it, then compare what each of you spotted.', '51-9061.00'],
  ['Craft & technical service', ['Bicycle repairer', 'Electronics technician', 'Prototype fabricator'],
    [['Openness', -1, 'starting with concrete examples'], ['Extraversion', -1, 'concentrating on an individual task']],
    'Use a safe assembly kit or simulation with a guide. Record where observation helped and where you needed another person.', '49-3091.00'],
  ['Outreach & partnerships', ['Community outreach coordinator', 'Fundraiser', 'Public relations specialist'],
    [['Extraversion', 1, 'initiating conversations'], ['Openness', 1, 'adapting ideas for a new audience']],
    'Choose a cause you care about. Write a short invitation to an event and ask two people how they would respond.', '27-3031.00'],
  ['Service & support', ['Library assistant', 'Customer support specialist', 'Visitor services assistant'],
    [['Agreeableness', 1, 'finding common ground'], ['Openness', -1, 'applying familiar solutions']],
    'Help someone find a resource or use a familiar tool. Notice whether explaining the steps or solving the puzzle felt more satisfying.', '43-4121.00']
];

function band(value) {
  if (value >= 3.5) return 'higher';
  if (value <= 2.5) return 'lower';
  return 'middle';
}

export function reportModel({domains, facets}, lang = 'en') {
  const fa = lang === 'fa';
  const names = fa ? traitsFa : traits;
  const number = n => n.toLocaleString('fa-IR', {minimumFractionDigits:1, maximumFractionDigits:1});
  const profile = Object.entries(names).map(([name, info]) => {
    const value = domains[name];
    if (!Number.isFinite(value) || value < 1 || value > 5) throw new Error('A complete scored profile is required.');
    return {key:name, name:info.name || name, value, summary:info.summary, detail:info[band(value)]};
  });
  const ranked = [...profile].sort((a, b) => Math.abs(b.value - 3) - Math.abs(a.value - 3));
  const balanced = ranked.every(trait => band(trait.value) === 'middle');
  const suggestions = clusters.map(([name, jobs, clues, experiment, code]) => {
    const translated = fa ? clustersFa[code] : null;
    const evidence = clues.map(([domain, sign, task], index) => ({
      domain, task:translated?.[2][index] || task, alignment: (domains[domain] - 3) * sign
    }));
    const supported = evidence.filter(clue => clue.alignment >= 0.5);
    const opposed = evidence.filter(clue => clue.alignment <= -0.5);
    const reasons = supported.map(({domain, task}) => fa
      ? 'پاسخ‌هایتان در زمینهٔ ' + names[domain].name + ' (' + number(domains[domain]) + ' از ۵) نشان می‌دهد که شاید از ' + task + ' لذت ببرید.'
      : 'Your ' + domain.toLowerCase() + ' responses (' + domains[domain].toFixed(1) + '/5) suggest you may enjoy ' + task + '.');
    if (!supported.length) reasons.push(fa ? 'این گروه را برای مقایسه در نظر بگیرید. پاسخ‌ها دربارهٔ علاقه‌تان به «' + evidence[0].task + '» سرنخ چندانی نمی‌دهند.' : 'Use this as a comparison option. These answers give little direct evidence about whether you would enjoy ' + evidence[0].task + '.');
    if (opposed.length && supported.length) reasons.push(fa ? 'بررسی کنید «' + opposed[0].task + '» تا چه حد بخشی از این کار است؛ شاید به تلاش آگاهانه‌تری نیاز داشته باشد.' : 'Check how much the role involves ' + opposed[0].task + ', which may take more deliberate effort.');
    return {name:translated?.[0] || name, jobs:translated?.[1] || jobs, reason:reasons.join(' '), experiment:translated?.[3] || experiment, link: 'https://www.onetonline.org/link/summary/' + code,
      rank: supported.length - opposed.length, strength: evidence.reduce((sum, clue) => sum + clue.alignment, 0)};
  }).sort((a,b) => b.rank - a.rank || b.strength - a.strength);
  const facetList = Object.entries(facetsByDomain).flatMap(([domain, labels]) =>
    labels.map(name => {
      const value = facets[name];
      if (!Number.isFinite(value) || value < 1 || value > 5) throw new Error('A complete facet profile is required.');
      return {key:name, name:fa ? facetNamesFa[name] : name, domain, value};
    }));
  return {traits: profile, highlights: ranked.slice(0,2), clusters: suggestions.slice(0,3), facets: facetList, balanced};
}

