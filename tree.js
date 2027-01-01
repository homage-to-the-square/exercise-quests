// Skill tree. Each node is a move: [target per set to master it, x, y, moves it builds on].
// Meeting the target on two different days masters a node. Targets are rules of thumb, so edit them freely.
const TREE = {
  hang: [40, 620, 425, []], negpull: [5, 620, 325, ['hang']], pullup: [8, 620, 225, ['negpull']], c2b: [5, 705, 145, ['pullup']], negmu: [3, 810, 180, ['c2b', 'bardip']], muscleup: [1, 900, 80, ['negmu']],
  tucklever: [10, 530, 145, ['pullup', 'hollow']], lever: [5, 425, 75, ['tucklever']],
  pushup: [15, 740, 450, []], bardip: [8, 810, 325, ['pushup']], boxpike: [40, 865, 450, ['pushup']], wallwalk: [4, 965, 400, ['boxpike']], wallhold: [45, 1065, 440, ['wallwalk']], toepull: [8, 1130, 335, ['wallhold']], handstand: [10, 1130, 215, ['toepull']],
  plank: [60, 505, 455, []], deadbug: [12, 435, 540, []], hollow: [45, 430, 340, ['plank', 'deadbug']], kneeraise: [12, 330, 265, ['hollow']], legraise: [10, 240, 190, ['kneeraise']], lsit: [15, 145, 115, ['legraise']],
  sideplank: [45, 350, 450, ['plank']], flaglean: [20, 255, 400, ['sideplank']], tuckflag: [8, 160, 340, ['flaglean']], onelegflag: [6, 80, 420, ['tuckflag']], straddleflag: [5, 80, 530, ['onelegflag']], flag: [5, 150, 635, ['straddleflag']],
  lowlunge: [60, 720, 620, []], hamstring: [60, 620, 665, []], halfsplit: [60, 645, 780, ['hamstring']], heelpress: [6, 705, 895, ['halfsplit']], leglift: [12, 730, 1010, ['heelpress']], couch: [60, 840, 680, ['lowlunge']], kneepress: [6, 930, 780, ['couch']],
  splithigh: [45, 750, 745, ['lowlunge', 'hamstring']], splitblock: [50, 790, 860, ['splithigh', 'halfsplit', 'couch']], splitcushion: [40, 850, 975, ['splitblock', 'heelpress', 'kneepress']], split: [30, 860, 1095, ['splitcushion', 'leglift']],
  butterfly: [60, 520, 650, []], frog: [60, 425, 755, ['butterfly']], cossack: [45, 530, 750, ['butterfly']], straddle: [60, 560, 845, ['cossack', 'hamstring']], pancake: [12, 510, 950, ['straddle']], halfstraddle: [10, 612, 940, ['straddle']],
  sideblock: [50, 445, 870, ['frog', 'straddle']], sidepulse: [12, 405, 985, ['sideblock', 'pancake']], sideflow: [6, 520, 1065, ['sidepulse', 'halfstraddle']], sidesplit: [30, 640, 1095, ['sideflow']],
  squat: [20, 385, 655, []], lunge: [12, 315, 750, ['squat']], boxpistol: [8, 300, 860, ['lunge']], pistol: [5, 215, 950, ['boxpistol']],
  bridge: [20, 835, 565, []], cobra: [40, 945, 610, ['bridge']], fullbridge: [20, 1065, 640, ['cobra']],
};
// The big skills. "flat" marks splits, where "Too hard" means not flat yet and keeps the hold time. "day" splits them over alternating days, so hard work on one skill gets a day off.
const QUESTS = {
  muscleup: { name: 'Muscle-up', day: 0 }, lever: { name: 'Front lever', day: 0 }, split: { name: 'Front split', day: 0, flat: 1, note: 'You work on the front leg, the back leg and the split itself side by side, and the split gets lower in four steps: high blocks, low blocks, a cushion, the floor. The estimate is for hips on the floor. Until you get there, rate the last move "Too hard" so it does not count as mastered.' },
  lsit: { name: 'Visible abs', done: 'Core questline complete!', eta: 'L-sit ETA', day: 0, note: 'The estimate is for the L-sit, because nobody can put a date on visible abs. These moves build the muscle. Whether it shows depends mostly on body fat, which comes down to how you eat overall, and ab exercises do not burn belly fat in particular. The point where abs show varies a lot between people. Log your waist once a week and watch the trend. Avoid crash diets, and stop this questline if tracking starts to weigh on you.' },
  handstand: { name: 'Handstand', day: 1 }, flag: { name: 'Human flag', day: 1 }, sidesplit: { name: 'Side split', day: 1, flat: 1, note: 'Also called the middle split. Do not force it straight down. Tip your pelvis forward and turn your knees up, which gives your hips room, and build control with the pulses. The estimate is for hips on the floor, and some people never get completely flat because of the shape of their hips. Until you get there, rate the last move "Too hard" so it does not count as mastered. Stop if you feel pinching or sharp pain in the hip.' }, pistol: { name: 'Pistol squat', day: 1 }, fullbridge: { name: 'Full backbend', day: 1 },
};
// How many steps deep a node sits, counting the longest way to it. An exercise counts from the first place it appears.
const deep = {}, depth = id => deep[id] ??= 1 + Math.max(0, ...TREE[id][3].map(depth));
let exDeep; const exDepth = ex => (exDeep ||= Object.keys(TREE).reduce((m, id) => { const e = rawEx(id).id; m[e] = Math.min(m[e] || 99, depth(id)); return m; }, {}))[ex] || 1;
const goalOn = g => settings().goals.includes(g);
const treeOf = id => TREE[id][4]?.tree || 'cal', rawEx = id => EX[TREE[id][4]?.ex || id];
// A step can be trained with a substitute (see subs.js), except the big skills themselves and steps with a weight or a run to reach.
const canSub = id => !QUESTS[id] && (['cal', 'yoga', 'power'].includes(treeOf(id)) || treeOf(id) === 'looks' && !TREE[id][4].w), standIn = id => canSub(id) && subOf(rawEx(id).id);
const exOf = id => EX[standIn(id)] || rawEx(id);
// What to show for a step: a mastered one keeps its own name.
const shownEx = id => mastered(id) ? rawEx(id) : exOf(id);
// What a step asks for per set. A substitute asks for the same share of its own usual range.
const subGoal = (id, ex) => { const n = TREE[id][0] * ex.base[2] / rawEx(id).base[2]; return Math.max(1, ex.unit === 'sec' ? Math.max(5, Math.round(n / 5) * 5) : Math.min(ex.top || 99, Math.round(n))); }, goalN = id => standIn(id) ? subGoal(id, exOf(id)) : TREE[id][0];
// A step whose move you skip without a substitute, or that is for other equipment than your gym has, is left out, and what comes after it stays open.
const kitOf = id => TREE[id][4]?.kit, offKit = id => !!kitOf(id) && settings().gym.includes(kitOf(id)[0]) !== kitOf(id)[1];
const dropped = id => offKit(id) || denied(rawEx(id).id) && !standIn(id);
// Two versions of a race station: once one is mastered, the other no longer holds anything up.
const covered = id => !!kitOf(id) && Object.keys(TREE).some(i => QUESTS[i]?.lead && TREE[i][3].some(j => kitOf(j)?.[2] === kitOf(id)[2] && kitOf(j)[1] !== kitOf(id)[1] && mastered(j)));
const mastered = id => H.mastered.has(id), cleared = id => mastered(id) || covered(id) || dropped(id) && open(id), open = id => TREE[id][3].every(cleared);
const firstUp = id => [...new Set(TREE[id][3].filter(i => !cleared(i)).flatMap(i => dropped(i) ? firstUp(i) : i))];   // what to do first for a locked step
// Everything a big skill builds on, in learning order, ending with the skill itself.
const path = g => { const out = [], visit = id => { if (out.includes(id)) return; TREE[id][3].forEach(visit); out.push(id); }; visit(g); return out; };
const nextUp = g => path(g).filter(id => !mastered(id) && !dropped(id) && open(id));
// The milestone an exercise is working toward: [questline, node], from the questlines that are on.
// When questlines share an exercise without weights, the one asking for the most leads, so none of them stalls.
function wanted(ex) {
  const all = []; for (const g in QUESTS) if (goalOn(g)) { const id = path(g).find(i => !mastered(i) && exOf(i).id === ex); if (id && !(QUESTS[id]?.lead && !open(id))) all.push([g, id]); }
  return all[0] && !EX[ex].load ? all.reduce((a, b) => goalN(b[1]) > goalN(a[1]) ? b : a) : all[0];
}
const wantedBy = ex => wanted(ex)?.[0];
const goalTag = id => { const g = wantedBy(id); return g && `${QUESTS[g].name} questline`; };
// A day counts when the target was met: as a quest that did not feel too hard, or, for weights, in enough sets on the Lifts page.
// own: leave out work done with a substitute.
function passes(id, own) {
  const since = Store.get('profile', 'node:' + id)?.since || '', ex = rawEx(id), reps = TREE[id][0], heavy = TREE[id][4]?.w || TREE[id][4]?.race, now = heavy && loadGoal(id), log = TREE[id][4]?.w && Store.get('profile', 'set:sizes')?.log || [];
  if (TREE[id][4]?.km) return Object.keys(H.days).filter(d => d >= since && covers(id, d)).length;
  // A weight counts if it met the target of that day or today's target.
  const swaps = canSub(id) && !own ? Object.entries(settings().nope[ex.id]?.subs || {}).filter(([s]) => EX[s]) : [];
  const goalOf = d => {
    if (TREE[id][4].race) return Math.min(now, ...['imperial', 'metric'].map(units => loadGoal(id, { units, race: raceOn(d) })));   // a change of units or race never takes a step away
    const z = log.filter(x => x.from <= d).pop(); return Math.min(now || Infinity, z ? loadGoal(id, z) : Infinity); };
  const was = TREE[id][4]?.was;   // an older version of the step: [exercise, target]
  return Object.keys(H.days).filter(d => { if (d < since) return false; if (was) { const q = H.days[d].q[was[0]]; if (q?.feel && q.feel !== 'hard' && q.target >= was[1]) return true; } if (swaps.some(([s, spans]) => { const q = H.days[d].q[s]; return spans.some(([a, b]) => d >= a && (!b || d <= b)) && q?.feel && q.feel !== 'hard' && q.target >= subGoal(id, EX[s]); })) return true; const q = H.days[d].q[ex.id]; const kg = heavy && goalOf(d), enough = w => !heavy || w >= kg - .05; return q?.feel && q.feel !== 'hard' && q.target >= reps && enough(q.w) || ['m', 'km'].includes(ex.unit) && TIMED[ex.id] && Object.values(H.days[d].l).some(l => l.type === 'd' && l.name === TIMED[ex.id] && l.sets.some(s => s.km * (ex.unit === 'm' ? 1000 : 1) >= reps * .995)) || heavy && liftSets(ex, d).filter(x => x.r >= reps && enough(x.w)).length >= ex.sets; }).length;
}
const liftSets = (ex, d) => Object.values(H.days[d].l).filter(l => l.type === 'wr' && l.name.toLowerCase() === ex.name.toLowerCase()).flatMap(l => l.sets);

const once = id => QUESTS[id] || TREE[id][4]?.km;
// Mastery comes from your history, or from marking a move yourself. A mastered move implies the ones before it.
function indexTree() {
  H.mastered = new Set(); H.earned = Object.keys(TREE).filter(id => !QUESTS[id]?.lead && passes(id) >= (once(id) ? 1 : 2));
  const mark = Object.fromEntries(Object.keys(TREE).map(id => [id, Store.get('profile', 'node:' + id)?.done])), memo = {}, own = new Set(H.earned.filter(id => !Object.keys(settings().nope[rawEx(id).id]?.subs || {}).length || passes(id, true) >= (once(id) ? 1 : 2)));
  const has = id => memo[id] ??= mark[id] || own.has(id) || (mark[id] !== false && (KIDS[id] || []).some(has)) || false;
  for (const id in TREE) if (has(id) || H.earned.includes(id)) H.mastered.add(id);   // a step done with a substitute counts for itself only
  for (const id in TREE) if (TREE[id][4]?.like && mark[id] !== false && H.mastered.has(TREE[id][4].like)) H.mastered.add(id);   // the same run, learned in the cardio tree
  // Being ready for a race takes every part of it, so long mixed sessions alone never finish the questline. Either version of a station will do, so changing gyms takes nothing away.
  for (const g in QUESTS) if (QUESTS[g].lead && TREE[g][3].every(id => mastered(id) || covered(id)) && passes(g)) { H.earned.push(g); H.mastered.add(g); }
}
// The race weights that applied on a day.
const raceOn = day => { const log = Store.get('profile', 'set:race')?.log; return log ? log.filter(x => x.from <= day).pop().v : settings().race; };
const questSteps = g => nextUp(g).map(id => exOf(id).id);
// Quest moves for one big skill: what is open now, rotating between branches, then moves to keep sharp.
// At the gym, moves you cannot do at home come first two rounds out of three. The third keeps the other branches moving.
// lines: questlines sharing the day. A round is over once each of them has had first pick.
function questMoves(g, turn, place, lines, day) {
  const lead = QUESTS[g].lead || [], open = nextUp(g), heads = open.filter(id => lead.includes(exOf(id).id)), now = open.filter(id => !heads.includes(id)), k = now.length ? (place === 'gym' ? Math.floor(turn / 3 / lines) : turn) % now.length : 0;
  const list = [...now.slice(k), ...now.slice(0, k)], gymOnly = id => place === 'gym' && (Math.floor(turn / lines) % 3 === 2) !== lacks(exOf(id), 'home').length > 0;
  // Some questlines open every session with the same kind of move, such as running for a race.
  // Once learned, plain runs and mixed sessions stay in, and the other finished steps take turns, its own stations first.
  const kinds = ids => ids.filter((id, i) => ids.findIndex(x => exOf(x) === exOf(id)) === i), old = path(g).filter(mastered).reverse();
  const first = lead.length ? kinds([...heads, ...old.filter(id => lead.slice(-2).includes(exOf(id).id))]) : [], head = first.map((_, i) => first[(i + turn) % first.length]).filter(id => !day || rested(exOf(id).id, day)).slice(0, 1);
  const spin = ids => ids.map((_, i) => ids[(i + turn) % ids.length]), done = kinds(old.filter(id => !lead.includes(exOf(id).id))), keep = lead.length ? [...spin(done.filter(id => treeOf(id) === treeOf(g))), ...spin(done.filter(id => treeOf(id) !== treeOf(g)))] : old;
  const steps = [...list.filter(gymOnly), ...list.filter(id => !gymOnly(id))], own = done.filter(id => treeOf(id) === treeOf(g) && !lacks(exOf(id), place).length);
  if (lead.length && own.length && turn % 2) steps.splice(1, 0, own[(turn >> 1) % own.length]);   // every other session refreshes one finished station
  return [...head, ...steps, ...keep].map(exOf).filter(ex => allowed(ex, place)).map(ex => ex.id);
}

// Power moves for a day: what is open now, then mastered ones, taking turns by session. Legs and arms both get a turn, because the list is spun whole.
function powerMoves(g, day, place, each) {
  const done = Object.keys(H.days).filter(d => d < day && Object.keys(H.days[d].q).some(isPower)).length, spin = (l, by) => l.map((_, i) => l[(i + by) % l.length]), ids = l => [...new Set(l.map(i => exOf(i).id))].filter(id => allowed(EX[id], place) && rested(id, day));
  const now = ids(nextUp(g)), old = ids(path(g).filter(mastered).reverse()).filter(id => !now.includes(id));
  return [...spin(now, done * each), ...spin(old, done * (now.length ? 1 : each))];
}

// A distance step: the whole distance in one go, at the target pace or faster. Half a percent of slack covers rounded miles.
const covers = (id, d) => { const { ex, km, min } = TREE[id][4]; return Object.values(H.days[d].l).some(l => l.type === 'd' && [TIMED[ex], EX[ex].name].includes(l.name) && l.sets.some(s => s.km >= km * .995 && (!min || s.min > 0 && s.min * km / s.km <= min * 1.005))); };

const Z = 1.2;
let tab = 'cal', sel = 'start', zoom = innerWidth < 700 ? .7 : .85, view = null;
const limit = m => m < 60 ? m % 1 ? `${Math.floor(m)}:${String(Math.round(m % 1 * 60)).padStart(2, '0')} min (log it as ${m})` : m + ' min' : `${Math.floor(m / 60)} h ${m % 60 ? m % 60 + ' min' : ''}`.trim();
const fmtN = id => TREE[id][4]?.km ? `${TREE[id][4].km} km${imperial() ? ` (${(TREE[id][4].km / 1.609344).toFixed(1)} miles)` : ''} in one go${TREE[id][4].min ? `, in ${limit(TREE[id][4].min)} or less` : ', at any pace'}` : fmt(exOf(id), goalN(id)) + (TREE[id][4]?.w || TREE[id][4]?.race ? loadGoal(id) ? ` at ${showW(loadGoal(id))} ${uW()}${exOf(id).hold === 'each' ? ' per dumbbell' : ''}` : ` at ${TREE[id][4].w}× your body weight` : '');
const unsized = id => path(id).some(i => TREE[i][4]?.w && !loadGoal(i));
const stateOf = id => mastered(id) ? 'Mastered' : dropped(id) ? 'Skipped' : open(id) ? 'Open' : 'Locked';
const ABOUT = {
  cal: 'Handstands and splits usually take months. A muscle-up, front lever or flag often takes a year or more. Shoulders, elbows and wrists adapt more slowly than muscles, so the app alternates hard skills between days. The targets are rules of thumb, not medical or coaching standards.',
  strength: 'The weights are milestones, not something to try on day one. Start light, stop with a rep or two in reserve, and add weight in small steps. Sets you save on the Lifts page under the same exercise name count too. Get advice first if you have back, hip, knee or shoulder pain, or if you are pregnant or recently gave birth. The targets are rules of thumb, not coaching standards.',
  yoga: 'Yoga helps flexibility and balance, and research finds that it eases long-lasting lower back pain a little. It does not replace strength or cardio training. Never push into sharp or pinching pain, above all in a knee, wrist or the neck. Ask a doctor first if you have glaucoma, very high blood pressure or fragile bones, or if you are pregnant, because some of these poses put your head low or could make you fall. Want something calmer? Pick only the pigeon and tree questlines, and stay with the lying figure four if your knees are sensitive.',
  power: 'Power is strength at speed. It tends to fade earlier or faster than strength as you get older, so it is worth a few minutes of its own. Small studies suggest that keeping it takes less work than building it, but nobody has tested the smallest dose over many years, so the amounts here are a judgment. Jump on a firm, grippy floor in shoes, land quietly, and stop the set when you slow down or your landings get loud. Ask a doctor or physio before you start if you have fragile bones, a recent injury or operation, sore knees or Achilles tendons, or poor balance, or if you are pregnant or recently gave birth. If you leak or feel heaviness when you jump, stop and see a pelvic health physio. To train without impact, tick "No jumping" in Setup. You keep the fast squat and the fast incline push-up.',
  events: 'A Hyrox is eight 1 km runs with a station after each: 1,000 m SkiErg (a standing machine you pull down on, like cross-country skiing), 50 m sled push, 50 m sled pull, 80 m burpee broad jumps, 1,000 m row, 200 m farmers carry, 100 m lunges with a sandbag and 100 wall balls. Anyone aged 16 or over can enter. Weights can change each season, so check the official rulebook before you sign up. In a small study of recreational racers, running took more than half the time, so running leads this questline. Add reps slowly. Sudden big jumps in squats or lunges can badly damage muscle, and severe muscle pain with swelling or dark urine is an emergency. Get medical advice before you start if you have a heart condition, chest pain, fainting or an injury.',
  looks: 'These questlines aim at how a part of the body looks. Muscle grows slowly: expect to notice a change after two or three months and a clear one after six or more. More hard sets a week generally means more growth, as long as you recover. Genetics decide a lot of the shape, and exercise cannot pick where fat comes off. If this starts to weigh on you, stop the questline and train for something you enjoy.',
  cardio: 'Adults are advised to get 150 to 300 minutes of moderate activity a week, or 75 to 150 minutes of vigorous activity, and any amount helps. See a doctor first if you have heart disease, diabetes or kidney disease, or if you get chest pain, dizziness, fainting or unusual breathlessness. Stop and get emergency help for chest pain, fainting or severe breathlessness during exercise.',
};
const sizing = s => `<div class="sizing"><label>Your body weight, ${uW()}<input id="bw" type="number" inputmode="decimal" min="25" max="${imperial() ? 700 : 320}" step="any" value="${showW(s.bw)}"></label><small>This sets the weight for each milestone. The targets are based on typical numbers for men, from a first month up to a strong lifter who focuses on that exercise. Already lifting? Tap the heaviest step you can do, then "I can already do this", and the ones before it are marked too.</small></div>`;
const racing = s => `<div class="sizing"><div role="radiogroup" aria-label="Race weights" style="grid-column:1/-1"><b>Race weights</b>${picks('race', [['men', 'Men\'s'], ['women', 'Women\'s']], s.race)}</div><label>Your body weight, ${uW()}<input id="bw" type="number" inputmode="decimal" min="25" max="${imperial() ? 700 : 320}" step="any" value="${showW(s.bw)}"></label><small>Race weights set the carry, lunge, squat to press and sled steps. Body weight sets the leg press, row and Romanian deadlift steps.</small></div>`;
function viewTree() {
  if (!tabs().some(([k]) => k === tab)) { tab = 'cal'; sel = 'start'; view = null; }
  const T = TREES[tab], also = T.also || {}, mine = [...Object.keys(TREE).filter(id => treeOf(id) === tab), ...Object.keys(also)].filter(id => !offKit(id)), quests = Object.entries(QUESTS).filter(([g, q]) => treeOf(g) === tab && (!q.after || goalOn(g) || mastered(q.after)));
  const onPath = new Set(Object.keys(QUESTS).filter(goalOn).flatMap(path)), at = id => also[id] || (TREE[id] ? TREE[id].slice(1, 3) : T.hub), [W, Ht] = T.size, s = settings();
  const edges = mine.flatMap(id => (from => from.length ? from : ['start'])(TREE[id][3].filter(p => mine.includes(p))).map(p => { const [a, b] = at(p), [c, d] = at(id); return `<line x1="${a}" y1="${b}" x2="${c}" y2="${d}" class="${mastered(id) ? 'got' : onPath.has(id) ? 'want' : ''}"/>`; }));
  const nodes = mine.map(id => `<button id="node-${id}" class="node ${stateOf(id).toLowerCase()} ${QUESTS[id] ? 'key' : ''} ${onPath.has(id) ? 'want' : ''}" data-node="${id}" aria-pressed="${sel === id}" aria-label="${esc(nodeName(id))}, ${stateOf(id)}" style="left:${at(id)[0] * Z}px;top:${at(id)[1] * Z}px">${figure(shownEx(id), .95)}<span>${nodeName(id)}</span></button>`);
  return `<section class="treepage"><div class="band treehead"><h1>Skill tree</h1><span class="row"><button data-zoom="-1" aria-label="Zoom out">−</button><button data-zoom="1" aria-label="Zoom in">+</button></span></div>
    <div class="band treetabs">${picks('tab', tabs().map(([k, v]) => [k, v.name]), tab)}${['strength', 'looks'].includes(tab) ? sizing(s) : tab === 'events' ? racing(s) : ''}</div>
    <div class="treewrap"><div class="tree" id="treemap" tabindex="0" role="group" aria-label="Skill tree map. Scroll to explore."><div style="zoom:${zoom};width:${W * Z}px;height:${Ht * Z}px"><svg viewBox="0 0 ${W} ${Ht}" aria-hidden="true">${edges.join('')}<circle cx="${T.hub[0]}" cy="${T.hub[1]}" r="24"/></svg><b class="hub" style="left:${T.hub[0] * Z}px;top:${T.hub[1] * Z}px">Start</b>${nodes.join('')}</div></div>
    <div class="panel" id="panel">${panel()}</div></div></section>
  <section class="band"><h2>Questlines</h2><p style="margin:8px 0 14px;max-width:65ch">Start one and its open moves become your daily quests. Hit a move's target and rate it on two days to master it and open the next.</p><ul class="lines">${quests.map(([g, q]) => { const p = path(g).filter(i => !offKit(i) && (!dropped(i) || mastered(i))), n = p.filter(mastered).length; return `<li class="${goalOn(g) ? 'on' : ''}"><button class="open" data-node="${g}" data-jump="1"><h3>${q.name}</h3><small>${n} of ${p.length} moves mastered${mastered(g) ? '' : `<br>${etaText(g)}`}</small><span class="xp"><i style="width:${n / p.length * 100}%"></i></span></button><button data-goal="${g}" aria-label="${goalOn(g) ? 'Stop' : 'Start'} ${q.name} questline">${goalOn(g) ? 'Stop' : 'Start'}</button></li>`; }).join('')}</ul></section>
  <section class="band"><h2>Before you train these</h2><p style="margin-top:8px;max-width:65ch">${ABOUT[tab]}</p><p style="margin-top:10px;max-width:65ch"><b>About the ETAs.</b> Each one is a rough midpoint, not a promise, and many people take much less or much more time. It starts from a typical time for your starting level, mostly based on coaching experience because few studies time these skills. It gets shorter as you master moves and get closer to your targets, and longer when more questlines share a day than there is room for. It assumes you do most of your quests.</p></section>`;
}
const tabs = () => Object.entries(TREES).filter(([, t]) => !t.private || Store.user);
const KIT = { sled: 'sled', skierg: 'SkiErg' };
// The version of a race station that fits your gym.
const inPlay = id => TREE[id] && offKit(id) ? Object.keys(TREE).find(i => kitOf(i)?.[2] === kitOf(id)[2] && !offKit(i)) : id;
function panel() {
  sel = inPlay(sel);
  if (!TREE[sel]) return '<h2>Pick a node</h2><p>The large nodes are the big skills. Tap one to see the questline that leads to it.</p>';
  const ex = shownEx(sel), q = QUESTS[sel], n = passes(sel), got = mastered(sel);
  const need = [...new Set((q ? path(sel) : [sel]).flatMap(i => lacks(shownEx(i), 'home')))];
  return `<h2>${nodeName(sel)}</h2><p>${stateOf(sel)}. ${got ? 'You have this one.' : dropped(sel) ? 'You chose to skip this move.' : `Master it with ${fmtN(sel)}${once(sel) ? '' : ' on two days'}.${TREE[sel][4]?.km ? ` Log it on the Lifts page as "${TIMED[ex.id]}". Daily quests are your easy practice, up to ${TREE[sel][0]} min.` : ''}${n ? ' One day done.' : ''} Worth ${stepXP(sel)} XP${skillXP(sel) ? `, with a ${skillXP(sel)} XP big skill bonus` : ''}.`}${!got && !dropped(sel) && !open(sel) ? ` First: ${firstUp(sel).map(i => (treeOf(i) === 'cal' ? nodeName(i).toLowerCase() : nodeName(i))).join(' and ')}.` : ''}</p>
    ${got ? '' : `<p><b>${etaText(sel, true)}</b></p>`}
    ${need.map(g => ['sled', 'skierg'].includes(g) ? '' : g === 'gym' ? '<p>This needs a gym.</p>' : `<p>To do this at home: ${GEAR[g].toLowerCase()}. <button class="plain" data-have="${g}">I have this at home</button>${gearAt('gym').includes(g) ? '' : ' Your gym list does not include it either.'}</p>`).join('')}
    ${kitOf(sel) && !got ? `<p>${kitOf(sel)[1] ? 'This needs a gym with a' : 'This stands in for the'} ${KIT[kitOf(sel)[0]]}. <button class="plain" data-machine="${kitOf(sel)[0]}">My gym ${settings().gym.includes(kitOf(sel)[0]) ? 'has no' : 'has a'} ${KIT[kitOf(sel)[0]]}</button></p>` : ''}
    ${q ? `<ol>${path(sel).filter(i => !offKit(i)).map(i => `<li class="${mastered(i) ? 'got' : ''}">${nodeName(i)}${mastered(i) ? ' ✓' : dropped(i) ? ' (skipped)' : ''}</li>`).join('')}</ol>${q.note ? `<p>${q.note}</p>` : ''}` : ''}
    <div class="row">${q ? `<button class="go" data-goal="${sel}">${goalOn(sel) ? 'Stop questline' : 'Start questline'}</button>` : ''}${TREE[sel][4]?.km && !got ? `<button data-try="${ex.id}">Log a try</button>` : ''}<button data-open="${ex.id}">Guide</button><button class="plain" data-mark="${sel}">${got ? 'Practise it again' : 'I can already do this'}</button>${QUESTS[sel] ? '' : denied(rawEx(sel).id) ? `<button class="plain" data-allow="${rawEx(sel).id}">Bring back ${rawEx(sel).name.toLowerCase()}</button>` : got ? '' : `<button class="plain" data-deny="${ex.id}">Not for me</button>`}</div>`;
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
function centre(id) { const t = $('#treemap'), [x, y] = TREES[tab].also?.[id] || TREE[id]?.slice(1, 3) || TREES[tab].hub; t.scrollLeft = x * Z * zoom - t.clientWidth / 2; t.scrollTop = y * Z * zoom - t.clientHeight / 2; view = [t.scrollLeft, t.scrollTop]; }
function treeClick(d) {
  if (d.node) { sel = d.node; render(); if (d.jump) { centre(sel); $('#treemap').scrollIntoView({ block: 'center' }); } }
  else if (d.zoom) { const t = $('#treemap'), old = zoom, c = [(t.scrollLeft + t.clientWidth / 2) / old, (t.scrollTop + t.clientHeight / 2) / old]; zoom = Math.min(1.2, Math.max(.4, zoom + d.zoom * .15)); view = [c[0] * zoom - t.clientWidth / 2, c[1] * zoom - t.clientHeight / 2]; render(); }
  else if (d.goal) {
    const g = d.goal, on = goalOn(g), t = today(), f = Store.get('profile', 'fresh');
    Store.put('profile', 'fresh', { day: t, goals: [...(f?.day === t ? f.goals : []).filter(x => x !== g), ...(on ? [] : [g])] });
    setting({ goals: on ? settings().goals.filter(x => x !== g) : [...settings().goals, g] }); replan(t);
    const mine = new Set(path(g).map(i => exOf(i).id)), here = !isRest(t) && plan(t).ids.some(i => mine.has(i) && !H.days[t]?.q[i]);
    toast(on ? 'Questline stopped. Your progress stays.' : `${QUESTS[g].name} questline started${here ? ' and added to today' : isRest(t) ? '. Today is a rest day, so it begins on your next training day' : ''}.${unsized(g) ? ' Enter your body weight at the top so milestones can count.' : ''}`);
  }
  else if (d.try) { L = { ...blank(), name: TIMED[d.try], type: 'd' }; location.hash = 'lifts'; }
  else if (d.machine) { const g = settings().gym, had = g.includes(d.machine); setting({ gym: had ? g.filter(x => x !== d.machine) : [...g, d.machine] }); sel = inPlay(sel); centre(sel); replan(today()); toast(had ? `Steps without a ${KIT[d.machine]} are in` : `${d.machine === 'sled' ? 'Sled' : 'SkiErg'} steps are in`); }
  else if (d.have) { setting({ home: [...settings().home, d.have] }); replan(today()); }
  else if (d.mark) Store.put('profile', 'node:' + d.mark, mastered(d.mark) ? { done: false, since: shift(today(), 1) } : { done: true, since: '' });
  else return false;
  return true;
}
