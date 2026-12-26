// How long each skill may take. Weeks on one move, from finishing the moves before it to meeting its target,
// at three short sessions a week: [new to this: low, high, already fit: low, high].
// Mostly coaching experience and judgment, as hardly any studies time these skills. Edit them freely.
const WEEKS = {
  hang: [4, 8, 0, 2], negpull: [5, 16, 0, 4], pullup: [12, 26, 4, 16], c2b: [8, 16, 6, 14], negmu: [3, 8, 2, 6], muscleup: [6, 20, 5, 16], tucklever: [6, 16, 4, 12], lever: [48, 95, 42, 90],
  pushup: [6, 18, 0, 4], bardip: [6, 12, 0, 6], boxpike: [3, 6, 1, 3], wallwalk: [2, 6, 1, 3], wallhold: [4, 10, 2, 6], toepull: [8, 20, 6, 16], handstand: [8, 24, 7, 20],
  plank: [2, 6, 0, 1], deadbug: [1, 3, 0, 1], hollow: [4, 10, 1, 5], kneeraise: [3, 8, 0, 3], legraise: [6, 16, 2, 8], lsit: [6, 16, 3, 10],
  sideplank: [2, 6, 0, 2], flaglean: [4, 10, 1, 4], tuckflag: [14, 30, 4, 14], onelegflag: [8, 18, 5, 12], straddleflag: [10, 22, 6, 16], flag: [12, 28, 8, 20],
  lowlunge: [3, 5, 0, 2], hamstring: [3, 6, 0, 3], halfsplit: [4, 8, 2, 5], splitblock: [5, 12, 4, 8], split: [16, 52, 12, 36],
  butterfly: [3, 5, 0, 2], cossack: [3, 7, 0, 4], straddle: [5, 12, 3, 8], sideblock: [8, 18, 5, 12], sidesplit: [36, 110, 30, 90],
  squat: [2, 4, 0, 0], lunge: [2, 4, 0, 1], boxpistol: [4, 12, 1, 5], pistol: [10, 28, 4, 16], bridge: [2, 4, 0, 0], cobra: [3, 5, 0, 3], fullbridge: [12, 48, 4, 26],
};
// The middle of the range for your starting level.
const typical = id => { const [a, b, c, d] = WEEKS[id], f = (settings().level - 1) / 2; return (a + b) / 2 * (1 - f) + (c + d) / 2 * f; };
// Share of a move already done, from your best solid session. A big skill counts only when it is mastered.
function share(id) {
  if (mastered(id)) return 1; if (QUESTS[id]) return 0; if (passes(id)) return .9;
  const from = EX[id].base[settings().level - 1], to = TREE[id][0], since = Store.get('profile', 'node:' + id)?.since || '';
  const best = Math.max(from, ...Object.keys(H.days).filter(d => d >= since).map(d => H.days[d].q[id]).filter(q => q?.feel && q.feel !== 'hard').map(q => q.target));
  return to > from ? Math.min(.9, (best - from) / (to - from)) : 0;
}
// Typical weeks left. Branches train side by side as far as a questline's daily room allows, so it is the longer of the slowest
// chain of moves and all the work divided by that room. It stretches when more questlines share a day than there are places.
function eta(id) {
  const s = settings(), count = perDay(), slots = count - (s.place === 'gym' ? Math.ceil(count / 2) : s.home.some(g => g !== 'mat') ? 1 : 0);
  const home = Object.keys(QUESTS).filter(g => path(g).includes(id)), on = home.filter(goalOn);
  const same = Math.min(...(on.length ? on : home).map(g => s.goals.filter(x => x !== g && QUESTS[x]?.day === QUESTS[g].day).length + 1));
  const need = i => typical(i) * (1 - share(i)), chain = i => mastered(i) ? 0 : need(i) + Math.max(0, ...TREE[i][3].map(chain));
  const work = path(id).filter(i => !mastered(i)).reduce((a, i) => a + need(i), 0);
  const weeks = Math.max(chain(id), work / Math.min(2, Math.max(1, slots / same))) * Math.max(1, same / slots) * Math.max(1, 6 / (7 - s.rest.length));
  return Math.max(weeks, ...TREE[id][3].filter(i => !mastered(i)).map(eta));   // never sooner than the moves before it
}
function timeSpan(w) {
  const [n, u] = w < 9 ? [Math.max(1, Math.round(w)), 'week'] : w < 102 ? [Math.round(w / 4.345), 'month'] : [Math.round(w / 52.18 * 2) / 2, 'year'];
  return `about ${n} ${u}${n === 1 ? '' : 's'}`;
}
function etaText(id, date) {
  if (mastered(id)) return '';
  const left = path(id).filter(i => !mastered(i)), w = eta(id), at = placeOf(today()), here = i => lacks(EX[i], at);
  if (left.some(i => !safe(EX[i]))) return 'No ETA, because it needs moves you go easy on. You can change that in Setup.';
  const gone = [...new Set(left.flatMap(here))], home = settings().home, list = gs => gs.map(g => (g === 'blocks' ? '' : 'a ') + GEAR[g].toLowerCase()).join(' and ');
  const never = gone.filter(g => !home.includes(g) && !gearAt('gym').includes(g)), own = gone.filter(g => home.includes(g)), away = gone.filter(g => !never.includes(g) && !own.includes(g));
  const when = [never.length && `once you have ${list(never)}`, own.length && 'with days at home', away.length && `with gym days or ${list(away)} at home`].filter(Boolean).join(' and ');
  return `${QUESTS[id]?.eta || 'ETA'}: ${timeSpan(w)}${date && w >= 9 ? ` (${nice(shift(today(), Math.round(w * 7)), { month: 'long', year: 'numeric' })})` : ''}${when && ', ' + when}`;
}
