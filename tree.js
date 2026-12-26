// Skill tree. Each node is a move: [target per set to master it, x, y, moves it builds on].
// Meeting the target on two different days masters a node. Targets are rules of thumb, so edit them freely.
const TREE = {
  hang: [40, 620, 425, []], negpull: [5, 620, 325, ['hang']], pullup: [8, 620, 225, ['negpull']], c2b: [5, 705, 145, ['pullup']], negmu: [3, 810, 180, ['c2b', 'bardip']], muscleup: [1, 900, 80, ['negmu']],
  tucklever: [10, 530, 145, ['pullup', 'hollow']], lever: [5, 425, 75, ['tucklever']],
  pushup: [15, 740, 450, []], bardip: [8, 810, 325, ['pushup']], boxpike: [40, 865, 450, ['pushup']], wallwalk: [4, 965, 400, ['boxpike']], wallhold: [45, 1065, 440, ['wallwalk']], toepull: [8, 1130, 335, ['wallhold']], handstand: [10, 1130, 215, ['toepull']],
  plank: [60, 505, 455, []], deadbug: [12, 435, 540, []], hollow: [45, 430, 340, ['plank', 'deadbug']], kneeraise: [12, 330, 265, ['hollow']], legraise: [10, 240, 190, ['kneeraise']], lsit: [15, 145, 115, ['legraise']],
  sideplank: [45, 350, 450, ['plank']], flaglean: [20, 255, 400, ['sideplank']], tuckflag: [8, 160, 340, ['flaglean']], onelegflag: [6, 80, 420, ['tuckflag']], straddleflag: [5, 80, 530, ['onelegflag']], flag: [5, 150, 635, ['straddleflag']],
  lowlunge: [60, 720, 620, []], hamstring: [60, 620, 665, []], halfsplit: [60, 730, 740, ['lowlunge', 'hamstring']], splitblock: [50, 820, 830, ['halfsplit']], split: [30, 910, 930, ['splitblock']],
  butterfly: [60, 520, 650, []], cossack: [45, 465, 750, ['butterfly']], straddle: [60, 560, 830, ['cossack', 'hamstring']], sideblock: [50, 520, 940, ['straddle']], sidesplit: [30, 620, 1020, ['sideblock']],
  squat: [20, 385, 655, []], lunge: [12, 315, 750, ['squat']], boxpistol: [8, 300, 860, ['lunge']], pistol: [5, 215, 950, ['boxpistol']],
  bridge: [20, 835, 565, []], cobra: [40, 945, 610, ['bridge']], fullbridge: [20, 1065, 640, ['cobra']],
};
// The big skills. "flat" marks splits, where "Too hard" means not flat yet and keeps the hold time. "day" splits them over alternating days, so hard work on one skill gets a day off.
const QUESTS = {
  muscleup: { name: 'Muscle-up', day: 0 }, lever: { name: 'Front lever', day: 0 }, split: { name: 'Front split', day: 0, flat: 1, note: 'The estimate is for hips on the floor. Until you get there, rate the last move "Too hard" so it does not count as mastered.' },
  lsit: { name: 'Visible abs', done: 'Core questline complete!', eta: 'L-sit ETA', day: 0, note: 'The estimate is for the L-sit, because nobody can put a date on visible abs. These moves build the muscle. Whether it shows depends mostly on body fat, which comes down to how you eat overall, and ab exercises do not burn belly fat in particular. The point where abs show varies a lot between people. Log your waist once a week and watch the trend. Avoid crash diets, and stop this questline if tracking starts to weigh on you.' },
  handstand: { name: 'Handstand', day: 1 }, flag: { name: 'Human flag', day: 1 }, sidesplit: { name: 'Side split', day: 1, flat: 1, note: 'The estimate is for hips on the floor, and some people never get completely flat because of the shape of their hips. Until you get there, rate the last move "Too hard" so it does not count as mastered. Stop if you feel pinching or sharp pain in the hip.' }, pistol: { name: 'Pistol squat', day: 1 }, fullbridge: { name: 'Full backbend', day: 1 },
};
const KIDS = {}; for (const id in TREE) for (const p of TREE[id][3]) (KIDS[p] ||= []).push(id);
const goalOn = g => settings().goals.includes(g);
const mastered = id => H.mastered.has(id), open = id => TREE[id][3].every(mastered);
// Everything a big skill builds on, in learning order, ending with the skill itself.
const path = g => { const out = [], visit = id => { if (out.includes(id)) return; TREE[id][3].forEach(visit); out.push(id); }; visit(g); return out; };
const nextUp = g => path(g).filter(id => !mastered(id) && open(id));
const wantedBy = id => Object.keys(QUESTS).find(g => goalOn(g) && !mastered(id) && path(g).includes(id));
const goalTag = id => { const g = wantedBy(id); return g && `${QUESTS[g].name} questline`; };
const passes = id => { const since = Store.get('profile', 'node:' + id)?.since || ''; return Object.keys(H.days).filter(d => { const q = H.days[d].q[id]; return d >= since && q?.feel && q.feel !== 'hard' && q.target >= TREE[id][0]; }).length; };

// Mastery comes from your history, or from marking a move yourself. A mastered move implies the ones before it.
function indexTree() {
  H.mastered = new Set(); H.earned = Object.keys(TREE).filter(id => passes(id) >= (QUESTS[id] ? 1 : 2));
  const mark = Object.fromEntries(Object.keys(TREE).map(id => [id, Store.get('profile', 'node:' + id)?.done])), memo = {};
  const has = id => memo[id] ??= mark[id] || H.earned.includes(id) || (mark[id] !== false && (KIDS[id] || []).some(has)) || false;
  for (const id in TREE) if (has(id)) H.mastered.add(id);
}
// Quest moves for one big skill: what is open now, rotating between branches, then moves to keep sharp.
// At the gym, moves you cannot do at home come first two rounds out of three. The third keeps the other branches moving.
// lines: questlines sharing the day. A round is over once each of them has had first pick.
function questMoves(g, turn, place, lines) {
  const now = nextUp(g), k = now.length ? (place === 'gym' ? Math.floor(turn / 3 / lines) : turn) % now.length : 0;
  const list = [...now.slice(k), ...now.slice(0, k)], gymOnly = id => place === 'gym' && (Math.floor(turn / lines) % 3 === 2) !== lacks(EX[id], 'home').length > 0;
  return [...list.filter(gymOnly), ...list.filter(id => !gymOnly(id)), ...path(g).filter(mastered).reverse()].filter(id => allowed(EX[id], place));
}

const Z = 1.2;
let sel = 'start', zoom = innerWidth < 700 ? .7 : .85, view = null;
const fmtN = (ex, n) => ex.sets + ' × ' + n + (ex.unit === 'reps' ? ' reps' : ' sec') + (ex.side ? ' each side' : '');
const stateOf = id => mastered(id) ? 'Mastered' : open(id) ? 'Open' : 'Locked';
function viewTree() {
  const onPath = new Set(Object.keys(QUESTS).filter(goalOn).flatMap(path)), at = id => TREE[id] ? TREE[id].slice(1, 3) : [620, 540];
  const edges = Object.keys(TREE).flatMap(id => (TREE[id][3].length ? TREE[id][3] : ['start']).map(p => { const [a, b] = at(p), [c, d] = at(id); return `<line x1="${a}" y1="${b}" x2="${c}" y2="${d}" class="${mastered(id) ? 'got' : onPath.has(id) ? 'want' : ''}"/>`; }));
  const nodes = Object.keys(TREE).map(id => `<button id="node-${id}" class="node ${stateOf(id).toLowerCase()} ${QUESTS[id] ? 'key' : ''} ${onPath.has(id) ? 'want' : ''}" data-node="${id}" aria-pressed="${sel === id}" aria-label="${esc(QUESTS[id]?.name || EX[id].name)}, ${stateOf(id)}" style="left:${at(id)[0] * Z}px;top:${at(id)[1] * Z}px">${figure(EX[id], .95)}<span>${QUESTS[id]?.name || EX[id].name}</span></button>`);
  return `<section class="treepage"><div class="band treehead"><h1>Skill tree</h1><span class="row"><button data-zoom="-1" aria-label="Zoom out">−</button><button data-zoom="1" aria-label="Zoom in">+</button></span></div>
    <div class="treewrap"><div class="tree" id="treemap" tabindex="0" role="group" aria-label="Skill tree map. Scroll to explore."><div style="zoom:${zoom};width:${1210 * Z}px;height:${1120 * Z}px"><svg viewBox="0 0 1210 1120" aria-hidden="true">${edges.join('')}<circle cx="620" cy="540" r="24"/></svg><b class="hub" style="left:${620 * Z}px;top:${540 * Z}px">Start</b>${nodes.join('')}</div></div>
    <div class="panel" id="panel">${panel()}</div></div></section>
  <section class="band"><h2>Questlines</h2><p style="margin:8px 0 14px;max-width:65ch">Start one and its open moves become your daily quests. Hit a move's target and rate it on two days to master it and open the next.</p><ul class="lines">${Object.entries(QUESTS).map(([g, q]) => { const p = path(g), n = p.filter(mastered).length; return `<li class="${goalOn(g) ? 'on' : ''}"><button class="open" data-node="${g}" data-jump="1"><h3>${q.name}</h3><small>${n} of ${p.length} moves mastered${mastered(g) ? '' : `<br>${etaText(g)}`}</small><span class="xp"><i style="width:${n / p.length * 100}%"></i></span></button><button data-goal="${g}" aria-label="${goalOn(g) ? 'Stop' : 'Start'} ${q.name} questline">${goalOn(g) ? 'Stop' : 'Start'}</button></li>`; }).join('')}</ul></section>
  <section class="band"><h2>Before you train these</h2><p style="margin-top:8px;max-width:65ch">Handstands and splits usually take months. A muscle-up, front lever or flag often takes a year or more. Shoulders, elbows and wrists adapt more slowly than muscles, so the app alternates hard skills between days. The targets are rules of thumb, not medical or coaching standards.</p><p style="margin-top:10px;max-width:65ch"><b>About the ETAs.</b> Each one is a rough midpoint, not a promise, and many people take much less or much more time. It starts from a typical time for your starting level, mostly based on coaching experience because few studies time these skills. It gets shorter as you master moves and get closer to your targets, and longer when more questlines share a day than there is room for. It assumes you do most of your quests.</p></section>`;
}
function panel() {
  if (!TREE[sel]) return '<h2>Pick a node</h2><p>The large nodes are the big skills. Tap one to see the questline that leads to it.</p>';
  const ex = EX[sel], q = QUESTS[sel], n = passes(sel), got = mastered(sel);
  const need = [...new Set((q ? path(sel) : [sel]).flatMap(i => lacks(EX[i], 'home')))];
  return `<h2>${q ? q.name : ex.name}</h2><p>${stateOf(sel)}. ${got ? 'You have this one.' : `Master it with ${fmtN(ex, TREE[sel][0])}${q ? '' : ' on two days'}.${n ? ' One day done.' : ''}`}${!got && !open(sel) ? ` First: ${TREE[sel][3].filter(i => !mastered(i)).map(i => EX[i].name.toLowerCase()).join(' and ')}.` : ''}</p>
    ${got ? '' : `<p><b>${etaText(sel, true)}</b></p>`}
    ${need.map(g => `<p>To do this at home: ${GEAR[g].toLowerCase()}. <button class="plain" data-have="${g}">I have this at home</button>${gearAt('gym').includes(g) ? '' : ' Your gym list does not include it either.'}</p>`).join('')}
    ${q ? `<ol>${path(sel).map(i => `<li class="${mastered(i) ? 'got' : ''}">${EX[i].name}${mastered(i) ? ' ✓' : ''}</li>`).join('')}</ol>${q.note ? `<p>${q.note}</p>` : ''}` : ''}
    <div class="row">${q ? `<button class="go" data-goal="${sel}">${goalOn(sel) ? 'Stop questline' : 'Start questline'}</button>` : ''}<button data-open="${sel}">Guide</button><button class="plain" data-mark="${sel}">${got ? 'Practise it again' : 'I can already do this'}</button></div>`;
}
function placeTree() {                 // keep the map where it was; centre it the first time
  const t = $('#treemap'); if (!t) return;
  if (!view) centre('start'); else { t.scrollLeft = view[0]; t.scrollTop = view[1]; }
  t.onscroll = () => view = [t.scrollLeft, t.scrollTop];
  let from = null;
  t.onpointerdown = e => { if (e.pointerType === 'mouse' && !e.target.closest('button')) { from = [e.clientX + t.scrollLeft, e.clientY + t.scrollTop]; t.setPointerCapture(e.pointerId); } };
  t.onpointermove = e => { if (from) { t.scrollLeft = from[0] - e.clientX; t.scrollTop = from[1] - e.clientY; } };
  t.onpointerup = t.onpointercancel = () => from = null;
}
function centre(id) { const t = $('#treemap'), [x, y] = TREE[id]?.slice(1, 3) || [620, 540]; t.scrollLeft = x * Z * zoom - t.clientWidth / 2; t.scrollTop = y * Z * zoom - t.clientHeight / 2; view = [t.scrollLeft, t.scrollTop]; }
function treeClick(d) {
  if (d.node) { sel = d.node; render(); if (d.jump) { centre(sel); $('#treemap').scrollIntoView({ block: 'center' }); } }
  else if (d.zoom) { const t = $('#treemap'), old = zoom, c = [(t.scrollLeft + t.clientWidth / 2) / old, (t.scrollTop + t.clientHeight / 2) / old]; zoom = Math.min(1.2, Math.max(.4, zoom + d.zoom * .15)); view = [c[0] * zoom - t.clientWidth / 2, c[1] * zoom - t.clientHeight / 2]; render(); }
  else if (d.goal) { const on = goalOn(d.goal); setting({ goals: on ? settings().goals.filter(g => g !== d.goal) : [...settings().goals, d.goal] }); toast(on ? 'Questline stopped. Your progress stays.' : `${QUESTS[d.goal].name} questline started`); }
  else if (d.have) { setting({ home: [...settings().home, d.have] }); replan(today()); }
  else if (d.mark) Store.put('profile', 'node:' + d.mark, mastered(d.mark) ? { done: false, since: shift(today(), 1) } : { done: true, since: '' });
  else return false;
  return true;
}
