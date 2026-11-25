import { facetsByDomain } from './assessment.mjs';

const traits = {
  Openness: {
    summary: 'How you approach new ideas, experiences and ways of doing things.',
    lower: 'An example you can see or handle may be a good starting point. In a class or project, copying a working model once can free up attention for deciding which detail to change.',
    higher: 'You may enjoy a problem with several possible answers. For a project with a deadline, try exploring three approaches and choosing one small idea to finish before opening another.',
    middle: 'Your answers leave room for both novelty and familiarity. Think of a time when learning a new method felt worth the effort. What made the change worthwhile?',
    prompt: 'When did an unfamiliar method last help you? When did a familiar method work better?'
  },
  Conscientiousness: {
    summary: 'How you plan, follow through and organize day-to-day work.',
    lower: 'You may like deciding how to proceed as new information arrives. A single visible next step and a check-in with a teammate can protect that flexibility while keeping a shared deadline in view.',
    higher: 'Planning and keeping commitments may come naturally to you. When the brief changes, try separating the goal you want to protect from the steps you are willing to revise.',
    middle: 'You may plan carefully for some commitments and improvise on others. Compare a deadline that felt manageable with one that surprised you. Which cues or routines helped?',
    prompt: 'Show me how you managed a deadline. What happened when the plan changed?'
  },
  Extraversion: {
    summary: 'Your typical pace of social activity, expression and engagement with others.',
    lower: 'Time to think alone or talk one-to-one may help you contribute. Before a group meeting, jot down an idea you want to share and ask to see the agenda in advance.',
    higher: 'Discussion and shared activity may help you develop ideas. In a meeting, try inviting a quieter person to respond and pausing before proposing the next idea.',
    middle: 'You may move comfortably between shared activity and individual work. Track which interactions leave you energized and which make a quiet break especially helpful.',
    prompt: 'Compare a group task with a solo task. When was your contribution easiest to make?'
  },
  Agreeableness: {
    summary: 'How you balance cooperation, trust and expressing disagreement.',
    lower: 'You may readily question a proposal or ask for evidence. To make that useful to a group, name the common goal before explaining your concern and offer a test others could repeat.',
    higher: 'You may spend time understanding what matters to others and helping a group reach agreement. Try preparing one respectful disagreement before a decision that affects you.',
    middle: 'You may cooperate readily in some situations and challenge others in different ones. Notice which issues lead you to speak up and which you are comfortable leaving to the group.',
    prompt: 'Tell me about a disagreement you handled. What did you want the other person to understand?'
  },
  Neuroticism: {
    summary: 'How readily you tend to notice stress and experience difficult emotions.',
    lower: 'You may describe a relatively even response when plans go wrong. Try checking in with a teammate about risks they notice and agree on an early signal that would prompt action.',
    higher: 'You may notice uncertainty or pressure early. Before a demanding task, try naming one concern you can act on, one person to ask and a time to review how things went.',
    middle: 'Your answers suggest that your response to pressure may vary by setting. Recall one setback you recovered from quickly and another that lingered. What support was available?',
    prompt: 'What early signs tell you a task is becoming stressful? What change in the setting helps?'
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

export function reportModel({domains, facets}) {
  const profile = Object.entries(traits).map(([name, info]) => {
    const value = domains[name];
    if (!Number.isFinite(value) || value < 1 || value > 5) throw new Error('A complete scored profile is required.');
    return {name, value, summary: info.summary, detail: info[band(value)], prompt: info.prompt};
  });
  const ranked = [...profile].sort((a, b) => Math.abs(b.value - 3) - Math.abs(a.value - 3));
  const balanced = ranked.every(trait => band(trait.value) === 'middle');
  const suggestions = clusters.map(([name, jobs, clues, experiment, code]) => {
    const evidence = clues.map(([domain, sign, task]) => ({
      domain, task, alignment: (domains[domain] - 3) * sign
    }));
    const supported = evidence.filter(clue => clue.alignment >= 0.5);
    const opposed = evidence.filter(clue => clue.alignment <= -0.5);
    const reasons = supported.map(({domain, task}) =>
      'Your ' + domain.toLowerCase() + ' responses (' + domains[domain].toFixed(1) + '/5) suggest you may enjoy ' + task + '.');
    if (!supported.length) reasons.push('Use this as a comparison option. These answers give little direct evidence about whether you would enjoy ' + evidence[0].task + '.');
    if (opposed.length && supported.length) reasons.push('Check how much the role involves ' + opposed[0].task + ', which may take more deliberate effort.');
    return {name, jobs, reason: reasons.join(' '), experiment, link: 'https://www.onetonline.org/link/summary/' + code,
      rank: supported.length - opposed.length, strength: evidence.reduce((sum, clue) => sum + clue.alignment, 0)};
  }).sort((a,b) => b.rank - a.rank || b.strength - a.strength);
  const facetList = Object.entries(facetsByDomain).flatMap(([domain, labels]) =>
    labels.map(name => {
      const value = facets[name];
      if (!Number.isFinite(value) || value < 1 || value > 5) throw new Error('A complete facet profile is required.');
      return {name, domain, value};
    }));
  return {traits: profile, highlights: ranked.slice(0,2), clusters: suggestions.slice(0,3), facets: facetList, balanced};
}

export async function createReportPdf(scores, coach = false) {
  const model = reportModel(scores);
  const {PDFDocument, StandardFonts, rgb} = await import('./vendor/pdf-lib.mjs');
  const pdf = await PDFDocument.create();
  const [regular, bold, serif] = await Promise.all(
    [StandardFonts.Helvetica, StandardFonts.HelveticaBold, StandardFonts.TimesRoman].map(font => pdf.embedFont(font)));
  const ink = rgb(.08,.18,.15), green = rgb(.06,.26,.20), muted = rgb(.24,.35,.30);
  const pale = rgb(.91,.94,.89), gold = rgb(.64,.47,.18), cream = rgb(.983,.98,.957);
  const width = 595, height = 842, left = 47, right = width-left;
  const reportName = coach ? 'Coach session guide' : 'Personal field report';
  pdf.setTitle('Trait Atlas | ' + reportName);
  pdf.setAuthor('Trait Atlas');
  let page, y;

  function start(title, intro) {
    page = pdf.addPage([width,height]);
    page.drawRectangle({x:0,y:0,width,height,color:cream});
    page.drawRectangle({x:0,y:height-9,width,height:9,color:green});
    page.drawText('TRAIT ATLAS', {x:left,y:height-49,font:bold,size:11,color:green});
    const label = reportName.toUpperCase();
    page.drawText(label, {x:right-bold.widthOfTextAtSize(label,9),y:height-48,font:bold,size:9,color:muted});
    y = height-109;
    page.drawText(title,{x:left,y,font:serif,size:34,color:ink});
    y -= 29;
    paragraph(intro);
    y -= 11;
  }
  function paragraph(text, options = {}) {
    const {font=regular,size=11,color=ink,line=16,x=left,max=right-x} = options;
    const words = text.split(/\s+/);
    let row = '';
    for (const word of words) {
      const next = row ? row + ' ' + word : word;
      if (row && font.widthOfTextAtSize(next,size) > max) {
        page.drawText(row,{x,y,font,size,color}); y -= line; row=word;
      } else row=next;
    }
    if (row) {page.drawText(row,{x,y,font,size,color}); y -= line;}
    if (y < 46) throw new Error('Report layout exceeds the available page.');
  }
  function heading(text) {
    paragraph(text,{font:bold,size:13,color:green,line:19});
  }
  function rule() {
    page.drawLine({start:{x:left,y:y+4},end:{x:right,y:y+4},color:pale,thickness:1});
    y -= 13;
  }
  function note(text) {
    paragraph(text,{size:10,color:muted,line:14});
  }
  start('Your Big Five profile','Your answers describe the habits you recognized in yourself when you completed the IPIP-NEO-300. Each score is an average on the original 1 to 5 scale. The middle response is 3.');
  for (const trait of model.traits) {
    heading(trait.name);
    const barWidth = 98;
    page.drawRectangle({x:right-155,y:y+19,width:barWidth,height:5,color:pale});
    page.drawRectangle({x:right-155,y:y+19,width:barWidth*(trait.value-1)/4,height:5,color:gold});
    page.drawText(trait.value.toFixed(2)+' / 5',{x:right-47,y:y+16,font:bold,size:11,color:ink});
    paragraph(trait.summary);
    y -= 8;
  }
  rule();
  heading(model.balanced ? 'Two patterns to discuss' : 'Two patterns that stand out');
  note(model.balanced ? 'All five averages fall close to the middle. These are prompts for finding examples in your own life.' :
    'These two averages sit furthest from 3. A score at either end can be distinctive. A tie can leave several themes equally relevant.');
  y -= 6;
  for (const trait of model.highlights) {
    heading(trait.name);
    paragraph(trait.detail);
    y -= 8;
  }

  start('Work worth exploring','These examples connect two everyday preferences to tasks found in each group. The rules are coaching prompts. Interest, skills, training, access and experience also shape the options worth pursuing.');
  for (const cluster of model.clusters) {
    heading(cluster.name);
    paragraph(cluster.jobs.join('  /  '),{font:bold,size:10,line:16,color:muted});
    paragraph(cluster.reason);
    paragraph('Try it: ' + cluster.experiment);
    note('Occupation example: ' + cluster.link);
    y -= 7;
    rule();
  }
  note('How to read the list: each direction at least half a point from the midpoint adds or removes one clue. Ties use distance from the midpoint, then the order of the example groups. Stress sensitivity is left out of job matching.');
  y -= 5;
  note('Scoring source: International Personality Item Pool, ipip.ori.org/newNEOFacetsKey.htm. Occupational descriptions: O*NET OnLine. Trait-to-task rules are authored for Trait Atlas and have no predictive validation.');

  if (coach) {
    start('Facets in context','Each facet averages ten items. Before interpreting a difference, invite the participant to describe a setting where it fits and another where it does not. Each label below comes from the inventory.');
    for (const trait of model.traits) {
      heading(trait.name + '  /  ' + trait.value.toFixed(2));
      const sub = model.facets.filter(f => f.domain === trait.name);
      for (let row=0;row<3;row++) {
        for (let col=0;col<2;col++) {
          const f=sub[col*3+row], x=left+col*253;
          page.drawText(f.name,{x,y,font:regular,size:11,color:ink});
          page.drawText(f.value.toFixed(2),{x:x+196,y,font:bold,size:11,color:green});
        }
        y-=16;
      }
      y-=8; rule();
    }
    note('These are self-descriptions. Facet names such as Depression, Anxiety, Intellect and Liberalism are inventory labels. Interpret them through the participant\'s examples. They cannot establish a diagnosis, an IQ score or a political identity.');

    start('A 45-minute conversation','Ask what the participant hopes to leave with. They can skip any topic, question a score or choose a career that never appears on the list.');
    heading('0-5 min  /  Set a direction');
    paragraph('Ask: What decision would you like this conversation to help with? Choose one setting to keep in view: study, a job search or a current role.');
    y-=6; heading('5-18 min  /  Test the profile');
    for (const trait of model.highlights) {
      paragraph(trait.name+' ('+trait.value.toFixed(2)+'/5). '+trait.prompt);
    }
    const spreads=model.traits.map(trait=>{
      const ordered=model.facets.filter(f=>f.domain===trait.name).sort((a,b)=>b.value-a.value);
      return {trait, hi:ordered[0],lo:ordered.at(-1),spread:ordered[0].value-ordered.at(-1).value};
    }).sort((a,b)=>b.spread-a.spread);
    const pivot=spreads[0];
    paragraph(pivot.spread>=0.5 ?
      'Look inside '+pivot.trait.name+': '+pivot.hi.name+' ('+pivot.hi.value.toFixed(2)+') and '+pivot.lo.name+' ('+pivot.lo.value.toFixed(2)+') tell different parts of the story. Ask for an example of each from the same week.' :
      'Facet averages within each domain sit close together. Invite the participant to pick a facet whose wording surprises them and explore a real example.');
    y-=6; heading('18-30 min  /  Compare work settings');
    paragraph('Start with '+model.clusters[0].name.toLowerCase()+' and a role the participant already has in mind. Ask which daily task appeals, which sounds tiring and what they would need to learn. Add a counterexample that the matching rules missed.');
    y-=6; heading('30-40 min  /  Plan one experiment');
    paragraph(model.clusters[0].experiment+' Agree on an accessible version, a date and one sign that it is worth trying again.');
    y-=6; heading('40-45 min  /  Record what changed');
    paragraph('Ask the participant to summarize one insight in their own words. Write down a next action and the evidence that might change their mind at the next session.');
    y-=8; rule();
    note('Participant\'s chosen experiment and review date');
    page.drawLine({start:{x:left,y:y-18},end:{x:right,y:y-18},color:muted,thickness:.6});
  }
  const pages=pdf.getPages();
  pages.forEach((p,i)=>{
    p.drawLine({start:{x:left,y:43},end:{x:right,y:43},color:pale,thickness:1});
    p.drawText('Trait Atlas  /  IPIP-NEO-300',{x:left,y:26,font:regular,size:9,color:muted});
    p.drawText((i+1)+' / '+pages.length,{x:right-25,y:26,font:regular,size:9,color:muted});
  });
  return pdf.save();
}

export async function downloadReport(scores, coach = false) {
  const bytes = await createReportPdf(scores, coach);
  const url = URL.createObjectURL(new Blob([bytes], {type:'application/pdf'}));
  const link = document.createElement('a');
  link.href = url;
  link.download = coach ? 'trait-atlas-coach-guide.pdf' : 'trait-atlas-personal-report.pdf';
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(()=>URL.revokeObjectURL(url), 60000);
}
