const $ = (s, el = document) => el.querySelector(s), app = $('#app'), dlg = $('#player');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const EX = Object.fromEntries(EXERCISES.map(e => [e.id, e]));

/* ---------- dates (always local) ---------- */
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const today = () => iso(new Date());
const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const shift = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return iso(d); };
const nice = (s, o = { weekday: 'long', month: 'short', day: 'numeric' }) => parse(s).toLocaleDateString(undefined, o);

/* ---------- settings ---------- */
const DEFAULTS = { focus: 'balanced', minutes: 20, level: 1, avoid: [], rest: [0], units: 'imperial', kit: '#ff5a3c', sound: true, goals: [], place: 'home', home: ['mat'], gym: [], track: [], bw: null, race: 'men', views: 2, nope: {} };
// Each setting is its own entry, so two devices changing different settings never undo each other.
let kept = null;   // read once per data change
const settings = () => kept ||= Object.fromEntries(Object.entries(DEFAULTS).map(([k, v]) => [k, k === 'nope' ? skips() : Store.get('profile', 'set:' + k)?.v ?? (k === 'home' ? [...v, ...(Store.get('profile', 'set:gear')?.v || [])] : v)]));   // set:gear is the older name of the home list
function setting(o) {
  // Weight targets follow body weight and units. Remember which applied when, so earned milestones stand.
  const z = { ...settings(), ...o };
  if (('bw' in o || 'units' in o) && z.bw) {
    const was = settings(), log = Store.get('profile', 'set:sizes')?.log || (was.bw ? [{ from: '', on: '', bw: was.bw, units: was.units }] : []), last = log[log.length - 1], again = last?.on === today() && !('units' in o);   // a second change today corrects the first
    const from = !last ? '' : again ? last.from : hasWork(H.days[today()]) ? shift(today(), 1) : today();
    Store.put('profile', 'set:sizes', { log: [...(again ? log.slice(0, -1) : log), { from, on: today(), bw: z.bw, units: z.units }] });
  }
  for (const k in o) {
    if (!['rest', 'race'].includes(k)) { Store.put('profile', 'set:' + k, { v: o[k] }); continue; }
    const log = Store.get('profile', 'set:' + k)?.log || [{ from: '', v: DEFAULTS[k] }];      // remember when rest days or race weights changed, so old streaks and steps stand
    Store.put('profile', 'set:' + k, { v: o[k], log: [...log.filter(x => x.from !== today()), { from: today(), v: o[k] }] });
  }
}
const FOCUS = { balanced: ['Balanced', 'strength flex cardio flex strength balance flex'], flex: ['Flexibility', 'flex strength flex balance flex cardio flex'], strength: ['Strength', 'strength flex strength cardio strength balance flex'], cardio: ['Cardio', 'cardio flex strength cardio balance flex cardio'] };
const KITS = [['#ff5a3c', 1, 'Coral'], ['#12a594', 2, 'Teal'], ['#d6409f', 4, 'Pink'], ['#2f7bff', 10, 'Blue'], ['#7a4ff0', 16, 'Violet'], ['#f5f5f5', 25, 'White']];

// Body measures show only for a questline they belong to, or when you ask for them. Hidden ones stay saved.
const shows = { jump: () => goalOn('power') && mastered('squatjump') && safe(EX.broadjump) && !denied('broadjump'), reach: () => goalOn('split') || goalOn('sidesplit'), waist: () => goalOn('lsit'), weight: () => settings().track.includes('weight') };

/* ---------- history, XP, streak ---------- */
const hasWork = r => !!r && Object.keys(r.q).length + Object.keys(r.l).length > 0;
const XP = { quest: 20, questDeep: 5, day: 30, step: 50, stepDeep: 25, skill: 100, lift: 10, streak: 5, streakMax: 25 };   // Deep: extra for each level further into a skill tree. Skill: bonus per level for the big skill that ends a questline
// Extra XP on the nth training day of a streak: nothing on the first, then growing up to the cap.
const skillXP = id => QUESTS[id] ? XP.skill * depth(id) : 0, stepXP = id => XP.step + XP.stepDeep * (depth(id) - 1) + skillXP(id), questXP = ex => XP.quest + XP.questDeep * (exDepth(ex) - 1);
const streakXP = n => Math.min(XP.streakMax, XP.streak * Math.max(0, n - 1));
// Total XP to reach a level. Each level costs a little more than the last, and the cost doubles about every 13 levels.
// The same shape as RuneScape, which doubles every 7. That would put level 99 centuries away; here it is about five years of regular training.
const levels = [0, 0], levelXP = n => { while (levels.length <= n) { const l = levels.length - 1; levels.push(levels[l] + Math.floor((l + 300 * 2 ** (l / 13)) / 4)); } return levels[n]; };
let H;   // rebuilt whenever data changes
function index() {
  kept = quick = null;
  const days = {};
  // Race rounds were once saved in minutes, ten to a round.
  for (const { day, key, d } of Store.all()) {
    if (day === 'profile') continue;
    const r = days[day] ||= { q: {}, l: {} };
    if (key.startsWith('q:')) { if (d.done && EX[key.slice(2)]) r.q[key.slice(2)] = key === 'q:racemix' && (d.secs ? d.secs < d.target * 300 : d.target > 8) ? { ...d, target: Math.max(.5, Math.round(d.target / 5) / 2) } : d; } else if (key.startsWith('l:')) { if (goodSets(d)) r.l[key.slice(2)] = d; } else if (key.startsWith('c:')) (r.checkin ||= {})[key.slice(2)] = d.v; else r[key] = d;
  }
  let xp = 0, quests = 0, perfect = 0;
  for (const r of Object.values(days)) {
    const done = Object.keys(r.q); quests += done.length; for (const id of done) xp += questXP(id);
    xp += Object.keys(r.l).length * XP.lift;
    if (r.plan?.ids.length && r.plan.ids.every(i => r.q[i])) { perfect++; xp += XP.day; }
  }
  H = { days }; indexTree(); for (const id of H.earned) xp += stepXP(id);
  const active = d => hasWork(days[d]), first = Object.keys(days).filter(active).sort()[0];
  let streak = 0; const t = today();
  if (first) for (let d = first; d <= t; d = shift(d, 1)) { if (active(d)) xp += streakXP(++streak); else if (d !== t && !isRest(d)) streak = 0; }
  let level = 1; while (xp >= levelXP(level + 1)) level++;
  H = { ...H, xp, quests, perfect, level, streak, bonus: streakXP(active(t) ? streak : streak + 1), base: levelXP(level), next: levelXP(level + 1) };
}

/* ---------- daily plan ---------- */
function rng(s) { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return () => { h = Math.imul(h ^ h >>> 15, 2246822507) + 0x6D2B79F5 | 0; return ((h ^ h >>> 13) >>> 0) / 4294967296; }; }
// Target = what you did last time, nudged by how it felt. Goal moves climb after every solid session, up to the step's target.
// Long runs and rides: once a week the longest one grows a little, and the others stay easy. After two weeks without a long one
// it repeats instead, and after a month off it restarts shorter. Null while sessions are short.
// It counts in minutes, so runs by distance use their usual pace.
const mins = (ex, n) => ex.unit === 'km' ? n * ex.pace / 60 : n;
function longGoal(ex, day, grow) {
  const all = Object.keys(H.days).filter(d => d < day).sort().map(d => ({ d, q: H.days[d].q[ex.id] })).filter(x => x.q && !x.q.light).map(x => ({ d: x.d, q: { ...x.q, target: mins(ex, x.q.target) } })), end = all[all.length - 1]?.d;
  if (!end) return null;
  const off = end < shift(day, -30), from = shift(off ? end : day, -30), logs = all.filter(x => x.d >= from), rated = logs.filter(x => x.q.feel), best = Math.max(...(rated.length ? rated : logs).map(x => x.q.target));
  if (best < (ex.unit === 'km' ? 19 : 20)) return null;   // 3 km is a long run too
  if (off) return best * .6;
  const longs = logs.filter(x => x.q.target >= best * .85 || x.q.feel === 'hard' && x.q.target > best * .6 + Math.max(.5, mins(ex, ex.step) * .6)), last = longs.map(x => x.d).sort().pop();
  if (last > shift(day, -7)) return best * .6;
  // Runs, by time or distance, and mixed sessions share the long days: at least three days between a long one of each.
  const twins = { run: ['runkm', 'racemix'], runkm: ['run', 'racemix'], racemix: ['run', 'runkm'] }[ex.id] || [], near = twins.flatMap(twin => Object.keys(H.days).filter(d => d > shift(day, -30) && d < day && H.days[d].q[twin] && !H.days[d].q[twin].light).map(d => [d, mins(EX[twin], H.days[d].q[twin].target)])), top = Math.max(20, ...near.map(x => x[1] * .85));
  if (near.some(([d, n]) => d > shift(day, -4) && n >= top)) return best * .6;
  const feel = H.days[last].q[ex.id].feel;
  return feel === 'hard' ? Math.min(best * .9, ex.unit === 'km' ? best - mins(ex, ex.step) : Infinity) : last < shift(day, -14) || !(grow || feel === 'easy') ? best : Math.max(ex.unit === 'km' ? best + mins(ex, ex.step) : 0, best * (best >= 90 ? Math.min(ex.grow, 1.1) : ex.grow));
}
function target(ex, day, light) {
  if (ex.fixed) return ex.base[0];
  const s = settings(), last = Object.keys(H.days).filter(d => d < day && H.days[d].q[ex.id]?.feel && !H.days[d].q[ex.id].light).sort().pop(), q = last && H.days[last].q[ex.id];
  const next = wanted(ex.id), cap = next ? goalN(next[1]) : ex.power && ex.top;
  let t = q ? q.target + ({ easy: ex.step * (cap ? 2 : 1), hard: QUESTS[ex.id]?.flat ? 0 : -ex.step }[q.feel] ?? (cap ? ex.step : 0)) : ex.base[s.level - 1];
  if (!q && ex.id === 'runkm') t = Math.max(t, ...Object.keys(H.days).filter(d => d < day && d > shift(day, -30)).map(d => H.days[d].q.run).filter(r => r?.feel && r.feel !== 'hard').map(r => r.target * .6 / mins(ex, 1)));   // runs by time count as a start
  if (cap && ex.load) { if (!ex.far) t = cap; } else if (q?.w) t = q.target;    // with a weight logged, the weight moves instead of the reps. Long sets (far) build up to the target first
  if (ex.far && last < shift(day, -28) || ex.power && q && easeBack(ex, last, day)) t = q.target * .6;                     // jumps and long loaded sets restart smaller after a month off
  if (ex.grow) t = longGoal(ex, day, cap) / mins(ex, 1) || t;
  t = Math.min(cap || ex.top || ex.base[2] * 3, t) * (light ? .7 : 1);
  if (ex.unit === 'km') return Math.max(.5, Math.round(t * 2) / 2);
  return Math.max(1, ex.unit === 'sec' && ex.step >= 5 ? Math.max(5, Math.round(t / 5) * 5) : Math.round(t));
}
// Home or gym is remembered per day; a day you never set follows your latest choice.
const placeOf = day => H.days[day]?.place?.v || settings().place;
const gearAt = place => place === 'gym' ? [...GYM_GEAR, ...settings().gym] : settings().home;
const lacks = (ex, place) => gearOf(ex).filter(g => !gearAt(place).includes(g));
const safe = ex => !ex.avoid.some(a => settings().avoid.includes(a));
const allowed = (ex, place) => safe(ex) && !denied(ex.id) && !lacks(ex, place).length;
// cat is a category, or a movement type (pat) for weights.
// tired: also gentle moves that have had their turns this week.
function ranked(cat, day, salt = '', tired) {
  const r = rng(day + salt + cat), last = {}, power = powerSubs(), stand = new Set(Object.keys(settings().nope).map(subOf));   // substitutes you picked join in, and come up a little more often
  for (let i = 1; i <= 6; i++) for (const id in H.days[shift(day, -i)]?.q || {}) last[id] ??= i;
  return EXERCISES.filter(e => (e.cat === cat || e.pat === cat) && !e.power && !power.includes(e.id) && (stand.has(e.id) || !e.skill && (e.lvl || 1) <= settings().level) && allowed(e, placeOf(day)) && (rested(e.id, day) || tired && OFTEN[e.id] >= 4)).map(e => ({ e, s: (last[e.id] || 7) + r() * 5 + (stand.has(e.id) ? 2 : 0) + (e.cat === 'cardio' && gearOf(e).includes('gym') ? 12 : 0) })).sort((a, b) => b.s - a.s).map(x => x.e);
}
// Moves that can take the place of one in a day's list. A power move makes way for another power move.
const like = (id, day, salt) => isPower(id) ? Object.keys(QUESTS).filter(g => QUESTS[g].power && goalOn(g)).flatMap(g => powerMoves(g, day, placeOf(day), 1)) : ranked(EX[id].pat || EX[id].cat, day, salt).map(e => e.id);
const isRest = day => { const log = Store.get('profile', 'set:rest')?.log; return (log ? log.filter(x => x.from <= day).pop().v : DEFAULTS.rest).includes(parse(day).getDay()); };
const perDay = () => ({ 10: 3, 20: 5, 30: 7 })[settings().minutes];
// Jumps need about two days to recover from, so power work comes back on the third day, or later if you miss one.
const landing = ex => !!ex?.power && ex.avoid.includes('impact') && !ex.avoid.includes('wrists');
// Back after four weeks without this kind of work: until four sessions are done, a move not done since then starts smaller. Tendons need landings, so quiet power moves do not count for jumps.
function easeBack(ex, last, day) {
  const ds = Object.keys(H.days).filter(d => d < day && Object.keys(H.days[d].q).some(id => EX[id]?.power && landing(EX[id]) === landing(ex))).sort();
  let i = ds.length, from = day; while (i && ds[i - 1] >= shift(from, -28)) from = ds[--i];
  return i > 0 && ds.length - i < 4 && last < from;
}
const powerDue = day => ![1, 2].some(n => Object.keys(H.days[shift(day, -n)]?.q || {}).some(isPower));
// Questlines take turns by odd and even days, so regular gym days could always miss one. After four days without a gym turn it joins on its off day, with only the moves that need the gym.
const dayNo = day => Math.round(Date.UTC(...day.split('-').map((v, i) => i === 1 ? v - 1 : +v)) / 864e5);
function gymLate(day) {
  const past = Object.keys(H.days).filter(d => d < day && hasWork(H.days[d]) && placeOf(d) === 'gym').sort().map(dayNo), n = dayNo(day);
  const isLate = own => { let last = -Infinity; for (const d of past) if (d % 2 === own || d - last >= 4) last = d; return n % 2 !== own && n - last >= 4; }, by = [0, 1].map(isLate);
  return Object.keys(QUESTS).filter(g => goalOn(g) && !QUESTS[g].power && by[QUESTS[g].day]);
}
const RUNS = ['walkrun', 'run', 'runkm', 'racemix'];
function makePlan(day, keep = [], salt = '') {
  const s = settings(), place = placeOf(day), count = perDay(), ids = [...keep], subs = powerSubs(), extra = id => EX[id].power || subs.includes(id), usual = () => ids.filter(i => !extra(i)), room = () => usual().length < (isRest(day) ? 2 : count), racing = s.goals.some(g => QUESTS[g]?.lead);   // with a race on, one run a day is enough
  const add = (id, tired) => { if (id && room() && !ids.includes(id) && allowed(EX[id], place) && (tired === true || rested(id, day)) && !(racing && RUNS.includes(id) && ids.some(i => RUNS.includes(i)))) { ids.push(id); return true; } };
  if (!isRest(day)) {
    const n = dayNo(day), turn = n >> 1;
    // Power work comes on top of the usual number: two short moves, or one on a short day, with two easier days in between.
    if (powerDue(day)) for (const g in QUESTS) if (goalOn(g) && QUESTS[g].power) for (const id of powerMoves(g, day, place, count > 3 ? 2 : 1)) if (!ids.includes(id) && ids.filter(extra).length < (count > 3 ? 2 : 1)) ids.push(id);
    // A questline started today joins today, and goes first, even if it is not its usual day.
    const f = Store.get('profile', 'fresh'), fresh = f?.day === day ? f.goals : [];
    const late = place === 'gym' ? gymLate(day) : [];
    let todays = Object.keys(QUESTS).filter(g => goalOn(g) && !QUESTS[g].power && (QUESTS[g].day === n % 2 || fresh.includes(g) || late.includes(g)));
    todays = todays.map((_, i) => todays[(i + turn) % todays.length]).sort((a, b) => fresh.includes(b) - fresh.includes(a));
    const moves = todays.map(g => { const m = questMoves(g, turn, place, todays.length, day); return late.includes(g) && !fresh.includes(g) ? m.filter(id => lacks(EX[id], 'home').length) : m; }), served = new Set();
    // A gym day gives just over half its quests to weights: strength questlines first, then movement types not covered yet.
    if (place === 'gym') {
      const race = todays.some(g => QUESTS[g].lead), lifts = Math.ceil(count / 2) - (race ? 1 : 0), full = () => ids.filter(i => EX[i].load).length >= lifts, pats = ['legs', 'pull', 'push'], order = [...(lifts < 3 ? pats.map((_, i) => pats[(n + i) % 3]) : pats), 'arms'];
      todays.forEach((g, i) => { if (lifting(g)) { served.add(moves[i]); if (!full()) moves[i].some(add); } });
      // A race questline fills the weight places with its own steps, and gives up one of them so its run and a machine both fit.
      todays.forEach((g, i) => { if (QUESTS[g].lead) { const own = questSteps(g).filter(id => moves[i].includes(id) && EX[id].load); own.forEach((_, j) => { if (!full()) add(own[(j + turn) % own.length]); }); } });
      for (const p of [...order.filter(p => !ids.some(i => EX[i].pat === p)), ...order]) if (!full()) ranked(p, day, salt).some(e => add(e.id));
    }
    // A home day saves one quest for something you own besides the mat, and those things take turns.
    if (place === 'home') {
      const pool = ['strength', 'flex'].flatMap(c => ranked(c, day, salt)), own = s.home.filter(g => g !== 'mat' && pool.some(e => gearOf(e).includes(g)));
      if (own.length && !ids.some(i => own.some(g => gearOf(EX[i]).includes(g)))) add(pool.find(e => gearOf(e).includes(own[n % own.length])).id);
    }
    const rest = moves.filter(m => !served.has(m));
    for (const m of rest) m.some(add);
    for (const m of rest) if (count - usual().length > (count > 3 ? 1 : 0)) m.some(add);
    todays.forEach((g, i) => { if (QUESTS[g].lead && count - usual().length > 1) moves[i].some(add); });   // a race has many parts, so it may take a third quest
  }
  const have = usual().map(i => EX[i].cat), cats = (isRest(day) ? 'flex flex' : FOCUS[s.focus][1]).split(' ');
  const wanted = cats.filter(c => { const i = have.indexOf(c); if (i < 0) return true; have.splice(i, 1); });
  for (const c of [...wanted, ...cats, 'strength', 'flex', 'cardio', 'balance']) { if (!room()) break; ranked(c, day, salt).some(e => add(e.id)); }
  for (const c of ['flex', 'balance', 'strength', 'cardio']) for (const e of room() ? ranked(c, day, salt, true) : []) add(e.id, true);   // with few moves to choose from, gentle ones may repeat
  // When the quests are short, up to two more fill the time you asked for.
  if (!isRest(day)) {
    const secs = {}, time = id => secs[id] ??= session(EX[id], target(EX[id], day)); let left = s.minutes * 60 - ids.reduce((a, i) => a + time(i), 0);
    for (const c of [...cats.slice(count), ...cats]) {
      if (ids.length >= count + 2) break;
      const e = ranked(c, day, salt).find(e => !ids.includes(e.id) && !(e.cat === 'cardio' && ids.some(i => EX[i].cat === 'cardio')) && time(e.id) <= left); if (e) { ids.push(e.id); left -= time(e.id); }
    }
  }
  // Warm up, then jumps and skill work while fresh, then strength, then stretching.
  const order = e => e.id === 'wristprep' ? 0 : e.power ? .5 : e.cat === 'cardio' ? 1 : e.cat === 'balance' ? 2 : e.cat === 'strength' ? (wantedBy(e.id) ? 3 : 4) : 5 + WARM[e.id].rank / 10;   // splits come after the other stretches
  return { ids: ids.sort((a, b) => order(EX[a]) - order(EX[b])) };
}
// Keep what is done and pick the rest again, after a change of place or equipment.
// A finished day stays finished.
function replan(day) { const p = H.days[day]?.plan, left = p && plan(day).ids.some(i => !H.days[day].q[i]); if (left) Store.put(day, 'plan', { ...makePlan(day, plan(day).ids.filter(i => H.days[day].q[i])), light: p.light || false }); }
function plan(day) { const p = H.days[day]?.plan; return p ? { ...p, ids: p.ids.filter(i => EX[i]) } : makePlan(day, Object.keys(H.days[day]?.q || {})); }
const goal = (ex, day) => target(ex, day, plan(day).light);
const rounds = ex => ex.sets * (ex.side ? 2 : 1);
const fmt = (ex, n) => (ex.sets > 1 ? ex.sets + ' × ' : '') + n.toLocaleString('en') + ({ reps: ' reps', sec: ' sec', min: ' min', m: ' m', km: ' km' }[ex.unit]) + inMiles(ex, n) + (ex.side ? ' each side' : '');
const seconds = (ex, n) => rounds(ex) * n * ({ reps: ex.pace || (ex.sp > 3 ? ex.sp : 3), m: ex.pace, km: ex.pace, sec: 1, min: 60 }[ex.unit]);

// Whole-session estimate: work, rests between sets, and getting into position.
const session = (ex, n) => seconds(ex, n) + (ex.sets - 1) * (ex.rest || 25) + (ex.side ? ex.sets * 8 : 0) + 20;

// Weight for a loaded move: last time's, nudged by how it felt, or up after two solid sessions at it with every rep the milestone asks for. Null until you log one.
function weightGoal(ex, day) {
  const logs = Object.keys(H.days).filter(d => { const q = H.days[d].q[ex.id]; return d < day && q?.w && q.feel && !q.light; }).sort().slice(-2).map(d => H.days[d].q[ex.id]), q = logs.pop();
  if (!q) return null;
  if (ex.far && !Object.keys(H.days).some(d => d < day && d >= shift(day, -28) && H.days[d].q[ex.id]?.w)) return Math.max(ex.inc, q.w * .75);
  const inc = imperial() ? ex.inc * 2 / 2.2046226 : ex.inc, next = wanted(ex.id), full = x => !next || x?.target >= goalN(next[1]);
  return (ex.fixed && H.days[day]?.plan?.light ? .7 : 1) * Math.max(inc, Math.min(q.w, emptyBar(ex)), q.w + ({ easy: full(q) ? inc : 0, hard: -inc, right: logs[0] && Math.abs(logs[0].w - q.w) < .05 && logs[0].feel === 'right' && full(q) && full(logs[0]) ? inc : 0 }[q.feel] || 0));
}
function complete(day, id, feel, n, w) {
  const before = H.level, xp = H.xp, had = H.mastered, was = H.days[day]?.q[id];
  const p = plan(day), ex = EX[id];
  if (!H.days[day]?.plan) Store.put(day, 'plan', p, true);
  Store.put(day, 'q:' + id, { done: true, feel: feel || null, target: n, sets: ex.sets, secs: Math.round(seconds(ex, n)), light: p.light || undefined, w: w || undefined });
  if (cheer(had, ex, before)) return;
  if (was) { if (was.feel || !toastEl.className) toast('Updated'); return; }   // a first rating leaves the message for finishing on screen
  const all = p.ids.every(i => H.days[day].q[i]), gain = H.xp - xp, first = day === today() && H.bonus && Object.keys(H.days[day].q).length === 1 && !Object.keys(H.days[day].l).length;
  if (H.level > before) { party(); toast(`+${gain} XP. Level ${H.level}!` + (KITS.some(k => k[1] > before && k[1] <= H.level) ? ' New shirt unlocked in Setup.' : '')); }
  else if (all && p.ids.includes(id)) { party(); toast(`All quests done. +${gain} XP`); }
  else toast(`+${gain} XP${first ? `, with ${H.bonus} for your ${H.streak}-day streak` : ''}`);
}
// Celebrate a milestone this exercise has just reached.
function cheer(had, ex, level) {
  // Two trees can share an exercise: name the step from a questline that is on, then the one asking for more.
  const exs = [].concat(ex), on = new Set(Object.keys(QUESTS).filter(goalOn).flatMap(path)), got = [...H.mastered].filter(i => !had.has(i) && exs.includes(exOf(i))).sort((a, b) => on.has(a) - on.has(b) || (exOf(a).load ? 0 : TREE[a][0] - TREE[b][0])).pop(); if (!got) return false;
  party(); toast((QUESTS[got] ? QUESTS[got].done || `${QUESTS[got].name} questline complete!` : `${nodeName(got)} mastered!`) + (H.earned.includes(got) ? ` +${stepXP(got)} XP` : '') + (H.level > level ? `. Level ${H.level}!` : '')); return true;
}
function undo(day, id) { Store.put(day, 'q:' + id, { done: false }); toast('Marked as not done'); }

/* ---------- small effects ---------- */
let tt; function toast(m) { const t = $('#toast'); (dlg.open ? dlg : document.body).append(t); t.textContent = m; t.className = 'on'; clearTimeout(tt); tt = setTimeout(() => t.className = '', 2800); }
function party() { if (still.matches) return; for (let i = 0; i < 50; i++) { const b = document.createElement('i'); b.className = 'bit'; b.style.cssText = `left:${Math.random() * 100}%;background:${KITS[i % 5][0]};--x:${Math.random() * 160 - 80}px;animation-delay:${Math.random() * .5}s`; (dlg.open ? dlg : document.body).append(b); setTimeout(() => b.remove(), 2600); } }
let audio; function beep(f = 660, ms = 140) { if (!settings().sound) return; try { audio ||= new AudioContext(); audio.resume(); const o = audio.createOscillator(), g = audio.createGain(); o.frequency.value = f; g.gain.setValueAtTime(.18, audio.currentTime); g.gain.exponentialRampToValueAtTime(.001, audio.currentTime + ms / 1000); o.connect(g).connect(audio.destination); o.start(); o.stop(audio.currentTime + ms / 1000); } catch {} }

/* ---------- today ---------- */
let cur = today(), lastToday = cur, guest = false;
const imperial = () => settings().units === 'imperial';
const showW = kg => kg == null ? '' : +(imperial() ? kg * 2.2046226 : kg).toFixed(1), showL = cm => cm == null ? '' : +(imperial() ? cm / 2.54 : cm).toFixed(1);
const uW = () => imperial() ? 'lb' : 'kg', uL = () => imperial() ? 'in' : 'cm';
const picks = (name, opts, val, type = 'radio') => `<div class="pick">${opts.map(([v, l]) => `<label><input type="${type}" name="${name}" id="${name}-${v}" value="${v}" ${(Array.isArray(val) ? val.includes(v) : val === v) ? 'checked' : ''}><span>${l}</span></label>`).join('')}</div>`;

const withW = (ex, kg) => ex.load && kg ? ` at ${showW(kg)} ${uW()}` : '';
function viewToday() {
  const p = plan(cur), done = H.days[cur]?.q || {}, left = p.ids.filter(i => !done[i]), nx = EX[left[0]], isT = cur === today(), rest = isRest(cur), c = H.days[cur]?.checkin || {}, s = settings(), measures = ['weight', 'reach', 'waist', 'jump'].filter(k => shows[k]());
  const show = nx || EX[p.ids[p.ids.length - 1]], n = p.ids.length - left.length, extra = Object.keys(done).filter(i => !p.ids.includes(i));
  const card = id => { const e = EX[id], d = done[id]; return `<li class="${d ? 'done' : ''}"><button class="open" data-open="${id}">${figure(e, .95)}<span><h3>${e.name}</h3><small>${fmt(e, d ? d.target : goal(e, cur))}${withW(e, d ? d.w : weightGoal(e, cur))}<br>${goalTag(id) || CATS[e.cat]}<br>${d ? `${questXP(id)} XP earned` : `+${questXP(id)} XP`}</small></span></button><button class="check" data-check="${id}" aria-pressed="${!!d}" aria-label="${d ? 'Undo' : 'Mark done'}: ${e.name}">${d ? '✓' : ''}</button>${d ? '' : `<span class="swaps"><button class="plain" data-swap="${id}">Swap for another</button><button class="plain" data-deny="${id}" aria-label="Not for me: ${e.name}">Not for me</button></span>`}</li>`; };
  return `<section class="hero"><div class="band">
    <div class="stage" data-anim="${show.id}"></div>
    <div class="daybar"><button data-day="-1" aria-label="Previous day">‹</button><span>${isT ? 'Today, ' : ''}${nice(cur, { weekday: 'short', month: 'short', day: 'numeric' })}</span><button data-day="1" aria-label="Next day" ${isT ? 'disabled' : ''}>›</button></div>
    <div>${picks('place', [['home', 'At home'], ['gym', 'At the gym']], placeOf(cur))}<h1 style="margin-top:14px">${nx ? (rest && !n ? 'Rest day. Stretch if you like' : nx.name) : 'Every quest done'}</h1>
      <p>${nx ? `${goalTag(nx.id) ? goalTag(nx.id) + '. ' : ''}${fmt(nx, goal(nx, cur))}${withW(nx, weightGoal(nx, cur))}. ${nx.works}.` : 'Nice work. Pick anything from Guides if you want more.'}</p>
      ${nx ? `<button class="go big" data-open="${nx.id}">${n ? 'Next quest' : 'Start'}</button>` : ''}
      <div class="score"><span><b>${H.streak} day${H.streak === 1 ? '' : 's'}</b><small>streak</small></span><span><b>Level ${H.level}</b><small>${H.next - H.xp} XP to next</small></span><div class="xp"><i style="width:${(H.xp - H.base) / (H.next - H.base) * 100}%"></i></div></div></div>
  </div></section>
  <section class="band"><div class="row" style="justify-content:space-between"><div><h2>${isT ? "Today's quests" : 'Quests'}</h2>${left.length ? `<small>About ${Math.max(1, Math.round(left.reduce((a, i) => a + session(EX[i], goal(EX[i], cur)), 0) / 60))} min to go</small>` : ''}</div><span class="row">${left.length ? `<button data-light>${p.light ? 'Back to full targets' : 'Make it lighter'}</button><button data-shuffle>Shuffle</button>` : ''}</span></div>
    ${!p.light && left.length && (c.energy <= 2 || c.sore >= 4) ? '<p style="margin-top:12px">You logged low energy or high soreness. A lighter day still keeps your streak.</p>' : ''}
    ${settings().goals.length ? '' : '<p style="margin-top:12px"><a href="#tree">Pick a questline in the skill tree</a> to work toward something big.</p>'}
    ${warmCard(cur, left, p.ids)}
    <ul class="quests">${p.ids.concat(extra).map(card).join('')}</ul></section>
  <section class="band"><h2>Quick check-in</h2><form id="checkin" class="two">
    <div class="fields"><fieldset><legend>Energy, from 1 (drained) to 5 (great)</legend>${picks('energy', [1, 2, 3, 4, 5].map(i => [i, i]), c.energy)}</fieldset><fieldset><legend>Soreness, from 1 (none) to 5 (very sore)</legend>${picks('sore', [1, 2, 3, 4, 5].map(i => [i, i]), c.sore)}</fieldset><label>Sleep, hours<input id="sleep" type="number" inputmode="decimal" min="0" max="24" step="any" value="${esc(c.sleep)}"></label></div>
    <div class="fields">${measures.length ? `<div class="pair">${measures.map(k => `<label>${{ weight: `Weight, ${uW()}`, reach: `Toe reach, ${uL()}`, waist: `Waist, ${uL()}`, jump: `Broad jump, ${uL()}` }[k]}<input id="${k}" type="number" inputmode="${k === 'reach' ? 'text' : 'decimal'}" ${k === 'reach' ? '' : 'min="0"'} step="any" value="${k === 'weight' ? showW(c.weight) : showL(c[k])}"></label>`).join('')}</div>` : ''}${shows.reach() ? '<small>Toe reach: sit with straight legs and reach forward. Toes are 0, past them is positive, short of them is negative. Once a week is plenty.</small>' : ''}${shows.waist() ? '<small>Waist: measure at your navel, relaxed, after breathing out. Once a week is plenty.</small>' : ''}${shows.jump() ? '<small>Broad jump: after a warm-up, jump forward off both feet and stick the landing. Measure from the line to the back of your nearest heel and enter the best of three. Once a month is plenty, and skip it if anything is sore. The chart on Progress shows whether your power is holding.</small>' : ''}<label>Note<textarea id="note" rows="2" maxlength="1000">${esc(c.note)}</textarea></label></div></form></section>`;
}
// Typing is saved after a short pause, and at once when you leave the field or the page.
let late = null;
function flush() { if (late) { clearTimeout(late.timer); const f = late; late = null; saveCheckin(f.el, f.day, true); } }
function saveCheckin(el, day, silent) {
  const c = {}, id = el.id, v = el.value;
  if (el.type === 'radio') c[el.name] = +v;
  else if (id === 'note') c.note = v;
  else { if (el.validity.badInput || !el.checkValidity()) return silent || toast('Please enter a valid number'); const x = v === '' ? null : +v; c[id] = x == null ? null : id === 'weight' && imperial() ? x / 2.2046226 : id !== 'sleep' && imperial() ? x * 2.54 : x; }
  quiet = el.type !== 'radio'; for (const k in c) if ((Store.get(day, 'c:' + k)?.v ?? null) !== c[k]) Store.put(day, 'c:' + k, { v: c[k] }); quiet = false;
}

/* ---------- guides ---------- */
let filter = 'all', query = '';
const guideList = () => EXERCISES.filter(e => (filter === 'all' || e.cat === filter) && (e.name + e.works + CATS[e.cat]).toLowerCase().includes(query.toLowerCase())).map(e => `<li><button class="open" style="grid-column:1/4" data-open="${e.id}">${figure(e, .95)}<span><h3>${e.name}</h3><small>${e.works}${gearOf(e).length ? `<br>${gearOf(e).map(g => GEAR[g]).join(', ')}` : ''}${safe(e) ? '' : '<br>Uses an area you go easy on'}${denied(e.id) ? '<br>You skip this one' : ''}</small></span></button></li>`).join('') || '<li><p style="grid-column:1/4">No exercise matches. Try "hips" or "core".</p></li>';
const viewGuides = () => `<section class="band"><h1>Exercise guides</h1><p style="margin:10px 0 16px">Tap any move to see it, learn it and do it. ${EXERCISES.length} moves. Each one lists any equipment it needs.</p><label>Search by name or body part<input id="search" type="search" value="${esc(query)}"></label>${picks('cat', [['all', 'All'], ...Object.entries(CATS)], filter)}<ul class="quests" id="list">${guideList()}</ul></section>`;

/* ---------- progress ---------- */
const minutesOn = d => Object.values(H.days[d]?.q || {}).reduce((a, q) => a + (q.secs || 0), 0) / 60;
const series = k => Object.keys(H.days).filter(d => H.days[d].checkin?.[k] != null).sort().map(d => ({ d, v: k === 'weight' ? showW(H.days[d].checkin[k]) : showL(H.days[d].checkin[k]) }));
function viewProgress() {
  const t = today(), ds = Array.from({ length: 14 }, (_, i) => shift(t, i - 13)), m = ds.map(minutesOn), top = Math.max(...m, 5);
  const best = Object.keys(H.days).filter(d => hasWork(H.days[d]) || H.days[d].checkin).sort(), flex = Object.values(H.days).reduce((a, r) => a + Object.keys(r.q).filter(i => EX[i].cat === 'flex').length, 0);
  const cats = new Set(Object.values(H.days).flatMap(r => Object.keys(r.q).map(i => EX[i].cat)));
  const badges = [['First step', 'Finish 1 quest', H.quests >= 1], ['Three in a row', 'Reach a 3-day streak', maxStreak() >= 3], ['Full week', 'Reach a 7-day streak', maxStreak() >= 7], ['Clean sweep', 'Finish every quest in a day', H.perfect >= 1], ['All-rounder', 'Try all four types', cats.size === 4], ['Bendy', 'Finish 25 flexibility quests', flex >= 25], ['Half century', 'Finish 50 quests', H.quests >= 50], ['Unstoppable', 'Reach a 30-day streak', maxStreak() >= 30], ...Object.keys(QUESTS).filter(g => goalOn(g) || mastered(g)).map(g => [QUESTS[g].done ? 'Core questline' : QUESTS[g].name, 'Finish the questline', mastered(g)])];
  const line = (k, title, u, tip) => { LINES[k] = { s: () => series(k), u: () => u }; const s = series(k); return `<div><h2>${title}</h2>${s.length ? `<p class="read" id="read-${k}"></p><svg class="chart" data-line="${k}" role="img" aria-label="${title} over time"></svg><small>Dots are your entries. The line is the average of the 7 days up to each one, so single-day noise fades.</small>` : `<p class="soft" style="margin-top:10px">${tip}</p>`}</div>`; };
  const num = n => n.toLocaleString('en-US'), done = Math.floor((H.xp - H.base) / (H.next - H.base) * 100);
  return `<section class="hero"><div class="band" style="display:block"><h1 class="lvl">Level ${H.level}</h1><p>${num(H.next - H.xp)} XP to next</p><div class="xp" role="progressbar" aria-label="XP towards level ${H.level + 1}" aria-valuenow="${done}" aria-valuemin="0" aria-valuemax="100"><i style="width:${done}%"></i></div>
    <details style="margin-top:14px"><summary>More info</summary><div class="score" style="margin:8px 0 22px"><span><b>${num(H.xp)}</b><small>total XP</small></span><span><b>${H.quests}</b><small>quests finished</small></span><span><b>${H.streak}</b><small>current streak</small></span><span><b>${maxStreak()}</b><small>best streak</small></span><span><b>${H.perfect}</b><small>full days</small></span></div><h3>How you earn XP</h3><ul style="margin:8px 0;padding-inline-start:20px;max-width:60ch"><li><b>+${XP.quest} XP</b> for each quest, plus ${XP.questDeep} for every step its move sits deeper in the skill tree. A muscle-up gives ${questXP('muscleup')}.</li><li><b>+${XP.day} XP</b> extra when you finish every quest on a day's list.</li><li><b>+${XP.step} XP</b> for each skill tree step you master by training, plus ${XP.stepDeep} for every step deeper. Steps you mark as already done give none.</li><li><b>Big skill bonus</b> when you master the large node that ends a questline: ${XP.skill} XP for every step deep it sits. The muscle-up is ${depth('muscleup')} deep, so its bonus is ${skillXP('muscleup')}, for ${stepXP('muscleup')} in all.</li><li><b>+${XP.lift} XP</b> for each exercise you save on the Lifts page.</li><li><b>+${XP.streak} to +${XP.streakMax} XP</b> a day for a streak: +${XP.streak} on day 2, +${XP.streak * 2} on day 3, and so on up to +${XP.streakMax} from day ${XP.streakMax / XP.streak + 1}. Rest days do not break it.</li></ul><p>Each level takes a little more XP than the last. Levels unlock new shirts in Setup.</p><p style="margin-top:8px">Total XP needed: ${[5, 10, 25, 50, 75, 99].map(l => `level ${l}, <b>${num(levelXP(l))}</b>`).join(' · ')}.</p></details></div></section>
  ${comparison()}
  <section class="band two"><div><h2>Active minutes, last 14 days</h2><p class="read" id="read-bars">${Math.round(m.reduce((a, b) => a + b))} minutes in total. Estimated from quest targets, not counting lifts.</p><div class="bars">${ds.map((d, i) => `<button data-bar="${nice(d)}: ${Math.round(m[i])} min" aria-label="${nice(d)}: ${Math.round(m[i])} minutes"><i style="height:${m[i] / top * 100}%"></i></button>`).join('')}</div><div class="ends"><span>${nice(ds[0], { month: 'short', day: 'numeric' })}</span><span>Today</span></div></div>
  ${shows.reach() ? line('reach', `Toe reach, ${uL()}`, uL(), 'Log your toe reach in the daily check-in to see your flexibility change.') : ''}${shows.waist() ? line('waist', `Waist, ${uL()}`, uL(), 'Log your waist once a week in the check-in to see the trend for the visible abs questline.') : ''}${shows.weight() ? line('weight', `Weight, ${uW()}`, uW(), 'Log your weight in the check-in if you want to track it. It is optional.') : ''}${shows.jump() || series('jump').length ? line('jump', `Broad jump, ${uL()}`, uL(), 'Log your best broad jump about once a month in the check-in to see whether your power is holding.') : ''}</section>
  <section class="band"><h2>Badges</h2><div class="badges">${badges.map(([a, b, w]) => `<div class="${w ? 'won' : ''}"><h3>${a}</h3><small>${w ? 'Earned' : b}</small></div>`).join('')}</div></section>
  <section class="band"><h2>History</h2><div class="row" style="margin:12px 0"><button data-csv="workouts">Download quests CSV</button><button data-csv="lifts">Download lifts CSV</button><button data-csv="checkins">Download check-ins CSV</button></div><details><summary>Show every day</summary><div class="scroll"><table><thead><tr><th>Day<th>Quests<th>Min<th>Check-in</thead><tbody>${best.reverse().map(d => { const r = H.days[d], c = r.checkin || {}; return `<tr><td>${d}<td>${Object.keys(r.q).map(i => EX[i].name).concat(Object.values(r.l).map(l => esc(l.name))).join(', ') || 'None'}<td>${Math.round(minutesOn(d))}<td>${esc([c.sleep != null && c.sleep + ' h sleep', c.energy && 'energy ' + c.energy, c.sore && 'soreness ' + c.sore, shows.weight() && c.weight != null && showW(c.weight) + ' ' + uW(), shows.reach() && c.reach != null && 'reach ' + showL(c.reach) + ' ' + uL(), shows.waist() && c.waist != null && 'waist ' + showL(c.waist) + ' ' + uL(), c.jump != null && 'broad jump ' + showL(c.jump) + ' ' + uL(), c.note].filter(Boolean).join(', '))}`; }).join('')}</tbody></table></div></details></section>`;
}
function maxStreak() {
  const act = Object.keys(H.days).filter(d => hasWork(H.days[d])).sort(); let best = 0, n = 0, prev;
  for (const d of act) { let ok = !!prev; for (let x = prev && shift(prev, 1); ok && x < d; x = shift(x, 1)) ok = isRest(x); n = ok ? n + 1 : 1; best = Math.max(best, n); prev = d; }
  return best;
}
const LINES = {};
function drawLines() {
  for (const svg of document.querySelectorAll('[data-line]')) {
    const k = svg.dataset.line, raw = LINES[k].raw, u = LINES[k].u(), s = LINES[k].s().map(p => ({ ...p, x: Math.round(parse(p.d) / 864e5) })), W = svg.clientWidth, Ht = 190;
    s.forEach(p => { const w = s.filter(q => q.x <= p.x && q.x > p.x - (raw ? 1 : 7)); p.avg = w.reduce((a, q) => a + q.v, 0) / w.length; });
    let lo = Math.min(...s.map(p => p.v)), hi = Math.max(...s.map(p => p.v)); const pad = Math.max((hi - lo) * .12, .5); lo -= pad; hi += pad;
    const ax = { month: 'short', day: 'numeric', ...(s[0].d.slice(0, 4) !== s[s.length - 1].d.slice(0, 4) && { year: 'numeric' }) }, x0 = s[0].x, span = s[s.length - 1].x - x0, X = p => span ? 48 + (p.x - x0) / span * (W - 60) : W / 2, Y = v => 12 + (hi - v) / (hi - lo) * (Ht - 44);
    const grid = [hi - pad, (hi + lo) / 2, lo + pad].filter((v, i, a) => !i || a[i - 1].toFixed(1) !== v.toFixed(1));
    svg.innerHTML = grid.map(v => `<line x1="48" x2="${W}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--line)"/><text x="0" y="${Y(v) + 4}">${v.toFixed(1)}</text>`).join('') + `<text x="${span ? 48 : W / 2}" y="${Ht - 6}" ${span ? '' : 'text-anchor="middle"'}>${nice(s[0].d, ax)}</text>` + (span ? `<text x="${W}" y="${Ht - 6}" text-anchor="end">${nice(s[s.length - 1].d, ax)}</text>` : '') + s.map(p => `<circle cx="${X(p)}" cy="${Y(p.v)}" r="4" fill="var(--mat)" opacity=".45"/>`).join('') + `<path d="M${s.map(p => X(p) + ' ' + Y(p.avg)).join('L')}" fill="none" stroke="var(--mat)" stroke-width="2"/><line class="cross" y1="6" y2="${Ht - 26}" stroke="var(--hot)" stroke-width="2" visibility="hidden"/>`;
    const say = p => $('#read-' + k).textContent = `${nice(p.d, { month: 'short', day: 'numeric', year: 'numeric' })}: ${p.v} ${u}${raw ? '' : `, 7-day average ${p.avg.toFixed(1)} ${u}`}`;
    say(s[s.length - 1]);
    svg.onpointermove = svg.onpointerdown = e => { const x = e.clientX - svg.getBoundingClientRect().left, p = s.reduce((a, b) => Math.abs(X(b) - x) < Math.abs(X(a) - x) ? b : a), c = $('.cross', svg); c.setAttribute('x1', X(p)); c.setAttribute('x2', X(p)); c.setAttribute('visibility', 'visible'); say(p); };
  }
}
function csv(kind) {
  const rows = kind === 'lifts' ? [['date', 'exercise', 'type', 'set', 'weight_kg', 'reps', 'seconds', 'distance_km', 'minutes', 'est_1rm_kg']] : kind === 'workouts' ? [['date', 'exercise', 'category', 'sets', 'target', 'unit', 'each_side', 'feel', 'est_seconds', 'weight_kg']] : [['date', 'sleep_hours', 'energy', 'soreness', 'weight_kg', 'toe_reach_cm', 'waist_cm', 'broad_jump_cm', 'note']];
  for (const d of Object.keys(H.days).sort()) { const r = H.days[d], c = r.checkin; if (kind === 'lifts') for (const l of Object.values(r.l)) l.sets.forEach((x, i) => rows.push([d, l.name, l.type, i + 1, x.w, x.r, x.s, x.km, x.min, l.type === 'wr' ? e1rm(x).toFixed(1) : null]));
    else if (kind === 'workouts') for (const i in r.q) { const e = EX[i], q = r.q[i]; rows.push([d, e.name, e.cat, q.sets, q.target, e.unit, !!e.side, q.feel, q.secs, q.w]); } else if (c) rows.push([d, c.sleep, c.energy, c.sore, c.weight, c.reach, c.waist, c.jump, c.note]); }
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([rows.map(r => r.map(v => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')).join('\r\n')], { type: 'text/csv' })); a.download = `daily-quest-${kind}-${today()}.csv`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1e3);
}

/* ---------- setup ---------- */
const STATUS = { local: 'Saved in this browser only.', syncing: 'Syncing…', synced: 'All changes synced.', offline: 'You are offline. Changes will sync when you reconnect.', error: 'Sync failed. Changes are safe on this device and will be retried.', signedout: 'Your sign-in expired. Sign in again to sync.', nostorage: 'This browser is blocking storage, so changes may be lost when you close it.' };
function viewSetup() {
  const s = settings();
  return `<section class="band"><h1>Setup</h1><form id="settings" class="two" style="margin-top:20px"><div class="fields">
    <fieldset><legend>Fill the rest of the day with</legend>${picks('focus', Object.entries(FOCUS).map(([k, v]) => [k, v[0]]), s.focus)}</fieldset>
    <fieldset><legend>Quests per day</legend>${picks('minutes', [[10, '3 quests'], [20, '5 quests'], [30, '7 quests']], s.minutes)}<small>If they are short, up to two more fill the time: about 10, 20 or 30 minutes in all.</small></fieldset>
    <fieldset><legend>Starting level, for moves you have not done yet</legend>${picks('level', [[1, 'New to this'], [2, 'Fairly active'], [3, 'Fit']], s.level)}</fieldset>
    <fieldset><legend>Rest days</legend>${picks('rest', ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d, i) => [i, d]), s.rest, 'checkbox')}</fieldset></div><div class="fields">
    <fieldset><legend>Home inventory</legend><small>Tick what you have. Home quests only use these.</small>${picks('home', HOME_GEAR.map(g => [g, GEAR[g]]), s.home, 'checkbox')}</fieldset>
    <fieldset><legend>My gym also has</legend><small>Machines, weights, mats, a bar and benches are assumed.</small>${picks('gym', [['pole', GEAR.pole], ['sled', GEAR.sled], ['skierg', GEAR.skierg]], s.gym, 'checkbox')}</fieldset>
    <fieldset><legend>Go easy on</legend>${picks('avoid', [['knees', 'Knees'], ['wrists', 'Wrists'], ['shoulders', 'Shoulders'], ['back', 'Lower back'], ['impact', 'No jumping']], s.avoid, 'checkbox')}</fieldset>
    <fieldset><legend>Also track</legend><small>Toe reach and waist appear when you start a split or visible abs questline, and broad jump with the power questline.</small>${picks('track', [['weight', 'Body weight']], s.track, 'checkbox')}</fieldset>
    <fieldset><legend>Units</legend>${picks('units', [['imperial', 'lb and in'], ['metric', 'kg and cm']], s.units)}</fieldset>
    <fieldset><legend>Exercise animations</legend>${picks('views', [[2, 'Two angles'], [1, 'One angle']], s.views)}</fieldset>
    <fieldset><legend>Timer sounds</legend>${picks('sound', [['on', 'On'], ['off', 'Off']], s.sound ? 'on' : 'off')}</fieldset>
    <div class="kits"><h3>Coach's shirt</h3><div class="row" style="margin-top:8px">${KITS.map(([c, l, n]) => `<button type="button" data-kit="${c}" style="background:${c};color:#1b1440" ${H.level < l ? 'disabled' : ''} aria-pressed="${s.kit === c}" aria-label="${n}${H.level < l ? `, unlocks at level ${l}` : ''}">${H.level < l ? l : ''}</button>`).join('')}</div><small>Numbers show the level that unlocks each one.</small></div></div></form>
    <p class="soft" style="margin-top:18px">A day you have already started keeps its mix of exercises. Press Shuffle on Today to rebuild it.</p></section>
  ${viewSkipped()}
  <section class="band"><h2>Your data</h2><p id="status" style="margin:8px 0 14px"></p>${Store.cloud ? (Store.user ? '<div class="row"><button data-sync>Sync now</button><button data-signin>Sign in again</button><button data-signout>Sign out</button></div>' : '<button class="go" data-signin>Sign in to sync</button>') : '<p class="soft">To sync across devices, add your Supabase details to config.js. The README has the steps.</p>'}</section>
  <section class="band"><h2>Train safely</h2><p style="margin-top:8px;max-width:65ch">These are general guides, not medical advice. Stop if you feel sharp pain, chest pain, dizziness or unusual breathlessness. If you have an injury, a health condition or are pregnant, ask a professional which moves suit you.</p></section>`;
}
const viewLogin = () => `<section class="login"><div class="band"><div class="stage" style="max-width:360px" data-anim="lunge"></div><h1>Daily quest</h1><form id="login"><label>Email<input id="email" type="email" autocomplete="username" required></label><label>Password<input id="password" type="password" autocomplete="current-password" required></label><p class="err" id="loginerr" role="alert"></p><button class="go big">Sign in</button><button type="button" class="plain" data-guest>Use without signing in</button></form></div></section>`;

/* ---------- exercise player ---------- */
let P = null, ticker = 0, lock = null;
function openPlayer(id) {
  clearInterval(ticker); const ex = EX[id], day = app.dataset.v === 'today' ? cur : today();   // only Today can log to a past day
  P = { ex, day, n: H.days[day]?.q[id]?.target || goal(ex, day), kg: H.days[day]?.q[id]?.w || weightGoal(ex, day), round: 0, phase: 'ready' };
  dlg.setAttribute('aria-label', 'Exercise'); drawPlayer(true); if (!dlg.open) dlg.showModal(); dlg.scrollTop = 0; animateFigures();
}
const clock = s => s >= 60 ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` : s;
// The quest in words, for the top of the player and its instructions.
const inMiles = (ex, n) => ex.unit === 'km' && imperial() ? ` (${(n / 1.609344).toFixed(1)} miles)` : '';
const inWords = (ex, n, kg) => `${ex.sets} set${ex.sets > 1 ? 's' : ''} of ${n.toLocaleString('en')} ${{ reps: 'rep', sec: 'second', min: 'minute', m: 'metre', km: 'kilometre' }[ex.unit]}${n === 1 ? '' : 's'}${inMiles(ex, n)}${ex.side ? ' on each side' : ''}${withW(ex, kg)}`;
const howMany = (ex, n, kg) => { const r = ex.rest || 25; return `Do ${inWords(ex, n, kg)}.${ex.side && ex.sets > 1 ? ' Left and then right counts as one set.' : ''}${ex.sets > 1 ? ` Rest ${r < 90 || r % 30 ? r + ' seconds' : r / 60 + ' minutes'} between sets.` : ''}`; };
function drawPlayer(full) {
  const { ex, n, round, phase } = P, R = rounds(ex), timed = ['sec', 'min'].includes(ex.unit), side = ex.side ? (round % 2 ? ', right side' : ', left side') : '', set = `et ${Math.min(ex.side ? (round >> 1) + 1 : round + 1, ex.sets)} of ${ex.sets}${side}`, nd = Math.abs(ex.step);
  const secs = ex.unit === 'min' ? n * 60 : n;
  const hint = P.kg ? withW(ex, P.kg) : `. ${ex.pick || 'Pick a weight you could lift about 12 times'}`;
  const label = 'S' + set, done = H.days[P.day]?.q[ex.id];
  const body = {
    ready: `<p>${label}</p><div class="count">${timed ? clock(secs) : n.toLocaleString('en')}</div><p>${timed ? (secs >= 60 ? 'minutes' : 'seconds') + (ex.load ? hint : '') : ex.unit === 'km' ? `km${inMiles(ex, n)}` : ex.unit === 'm' ? `metres${ex.load ? hint : ''}` : ex.load ? `reps${hint}` : 'reps, at your own pace'}</p>${round ? '' : `<div class="row"><button data-adj="${-nd}" aria-label="Less">− ${nd}</button><button data-adj="${nd}" aria-label="More">+ ${nd}</button></div>`}<button class="go big" data-p="${timed ? 'start' : 'setdone'}">${timed ? 'Start timer' : 'Set done'}</button>`,
    lead: `<p>${label}</p><div class="count" data-count></div><p>Get into position</p><button data-p="stop">Cancel</button>`,
    work: `<p>${label}</p><div class="count" data-count></div><p>Keep breathing</p><div class="row"><button data-p="pause">${P.left ? 'Resume' : 'Pause'}</button><button data-p="setdone">Finish set</button></div>`,
    rest: `<p>Up next: s${set}</p><div class="count" data-count></div><p>${ex.side && round % 2 ? 'Change sides' : 'Rest'}</p><button class="go" data-p="skip">Skip rest</button>`,
    finish: `<h2>Quest done ✓</h2><h3>How did that feel?</h3><div class="row"><button data-adj="${-nd}" aria-label="Less">− ${nd}</button><b>${n.toLocaleString('en')} ${{ reps: 'reps', sec: 'sec', min: 'min', m: 'm', km: 'km' }[ex.unit]} per set</b><button data-adj="${nd}" aria-label="More">+ ${nd}</button></div>${ex.load ? `<label>Weight used, ${uW()}${ex.hold === 'each' ? ' per dumbbell' : ['plate', 'back', 'hip'].includes(ex.hold) ? ', bar included' : ex.sled ? ', sled included' : ''}<input id="qw" type="number" inputmode="decimal" min="0" step="any" value="${showW(P.kg)}"></label>` : ''}<p class="soft">Adjust to what you managed in every set. This sets your next target.</p><div class="row"><button data-feel="easy">Too easy</button><button class="go" data-feel="right">About right</button><button data-feel="hard">Too hard</button></div><button class="plain" data-p="back">Back to quests without rating</button>`,
  }[phase];
  const work = `${body}${R > 1 ? `<div class="dots" aria-hidden="true">${Array.from({ length: R }, (_, i) => `<i class="${i < round ? 'on' : ''}"></i>`).join('')}</div>` : ''}`;
  dlg.classList.toggle('busy', P.phase !== 'ready' || P.round > 0);
  if (full) dlg.innerHTML = `<section class="hero"><div class="band"><div class="row" style="justify-content:space-between"><h2>${ex.name}${P.day === today() ? '' : `<br><small>For ${nice(P.day)}</small>`}</h2><button data-p="close">Close</button></div><p id="quest"></p><div class="stage" data-anim="${ex.id}"></div></div></section><section class="band work" id="work" aria-live="off"></section><section class="band" style="padding-top:0">${gearOf(ex).length ? `<p style="margin-bottom:12px"><b>You need:</b> ${gearOf(ex).map(g => GEAR[g].toLowerCase()).join(', ')}.</p>` : ''}<div class="warmup">${warmGuide(ex, P.day, P.kg)}</div>${(ex.skill || ex.load) && ex.cat !== 'flex' ? '<p style="margin-bottom:18px">Stop the set when your form slips.</p>' : ''}<p style="margin-bottom:18px"><b>How often:</b> ${howOften(ex.id)}${done ? '' : restNote(ex.id, P.day)}</p><h2>How to do it</h2><p id="sets"></p><ol class="how">${ex.how.map(h => `<li>${h}</li>`).join('')}</ol><div class="tips"><div><h3>Watch for</h3><p>${ex.watch}</p></div><div><h3>Make it easier</h3><p>${ex.easier}</p></div><div><h3>Make it harder</h3><p>${ex.harder}</p></div></div><button class="plain" style="margin-top:18px" data-w="${denied(ex.id) ? 'allow' : 'ask'}" data-id="${ex.id}">${denied(ex.id) ? 'You skip this move. Bring it back' : 'Not for me'}</button></section>`;
  const text = inWords(ex, n, P.kg);
  $('#quest').textContent = (done ? 'Done ✓ ' : plan(P.day).ids.includes(ex.id) ? (P.day === today() ? 'Today\'s quest: ' : 'Quest: ') : '') + text + '.'; $('#sets').textContent = howMany(ex, n, P.kg);
  const had = $('#work').contains(document.activeElement) && sig(document.activeElement);
  $('#work').innerHTML = work; if (had) ($(had, $('#work')) || $('#work .go, #work button'))?.focus();
  showCount();
}
const remaining = () => P.left ?? Math.max(0, (P.end - Date.now()) / 1000);
function showCount() { const c = $('[data-count]', dlg); if (c) c.textContent = clock(Math.ceil(remaining())); }
function run(phase, s) { clearInterval(ticker); P.phase = phase; P.left = null; P.end = Date.now() + s * 1000; P.beat = null; drawPlayer(); ticker = setInterval(tick, 100); }
function tick() {
  if (!P || P.left != null) return;
  const r = Math.ceil(remaining()); showCount();
  if (r !== P.beat && r <= 3 && r > 0) beep(520); P.beat = r;
  if (r > 0) return;
  beep(880, 320); navigator.vibrate?.(150);
  if (P.phase === 'lead') run('work', P.ex.unit === 'min' ? P.n * 60 : P.n);
  else if (P.phase === 'work') setDone();
  else afterRest();
}
function afterRest() { clearInterval(ticker); if (['reps', 'm', 'km'].includes(P.ex.unit)) { P.phase = 'ready'; drawPlayer(); } else run('lead', 3); }
function setDone() { clearInterval(ticker); P.left = null; P.round++; if (P.round >= rounds(P.ex)) { P.phase = 'finish'; const { day, ex, n, kg } = P; if (!H.days[day]?.q[ex.id]) complete(day, ex.id, null, n, kg); drawPlayer(); } else run('rest', P.ex.side && P.round % 2 ? 8 : P.ex.rest || 25); }
function stopPlayer() { clearInterval(ticker); P = W = null; lock?.release?.().catch(() => {}); lock = null; dlg.innerHTML = ''; document.body.append($('#toast') || toastEl); render(); }
// After the last set: save the rating, or without one any changes to a quest that has none yet, and show the finished quest on Today.
function finishQuest(feel) {
  const { day, ex, n, kg } = P, q = H.days[day]?.q[ex.id]; if (ex.load && !$('#qw').checkValidity()) return toast('Please enter a valid weight');
  document.body.append(toastEl, ...dlg.querySelectorAll('.bit')); dlg.close();
  cur = day; if (!['', '#today'].includes(location.hash)) location.hash = 'today';
  if (feel || !q || !q.feel && (q.target !== n || (q.w || null) !== (kg || null))) complete(day, ex.id, feel, n, kg);
  render(); $(`.quests [data-open="${ex.id}"]`)?.closest('li').scrollIntoView({ block: 'center' });
}
const toastEl = $('#toast');
// The close event arrives late; ignore it if another exercise has already been opened.
dlg.addEventListener('close', () => { if (!dlg.open) stopPlayer(); });
dlg.addEventListener('cancel', e => { if (P?.phase === 'finish') { e.preventDefault(); finishQuest(); } });   // Escape or Back on a phone
dlg.addEventListener('click', async e => {
  const b = e.target.closest('button'); if (b?.dataset.w === 'ask') return askDeny(b.dataset.id); if (b?.dataset.w === 'deny') return denyClick(b); if (b?.dataset.w === 'allow') { allow(b.dataset.id); document.body.append(toastEl); dlg.close(); return toast(`${EX[b.dataset.id].name} is back`); }
  if (b?.dataset.w === 'cancel') { document.body.append(toastEl); return dlg.close(); }
  if (b?.dataset.w) return warmClick(b.dataset.w); if (!b || !P) return;
  if (b.dataset.adj) { P.n = Math.max(P.ex.unit === 'km' ? .5 : 1, P.n + +b.dataset.adj); return drawPlayer(); }
  if (b.dataset.feel) return finishQuest(b.dataset.feel);
  switch (b.dataset.p) {
    case 'back': return finishQuest();
    case 'close': if (P.phase === 'finish') return finishQuest(); document.body.append(toastEl); return dlg.close();
    case 'start': beep(520); run('lead', 3); try { lock ||= await navigator.wakeLock?.request('screen'); if (!P) { lock?.release(); lock = null; } } catch {} return;
    case 'stop': clearInterval(ticker); P.phase = 'ready'; return drawPlayer();
    case 'pause': if (P.left != null) { P.end = Date.now() + P.left * 1000; P.left = null; } else P.left = remaining(); return drawPlayer();
    case 'skip': return afterRest();
    case 'setdone': beep(880, 200); return setDone();
  }
});

dlg.addEventListener('input', e => { if (e.target.id === 'qw') P.kg = e.target.value === '' ? null : imperial() ? +e.target.value / 2.2046226 : +e.target.value; });

/* ---------- routing and events ---------- */
const VIEWS = { today: viewToday, tree: viewTree, lifts: viewLifts, guides: viewGuides, progress: viewProgress, setup: viewSetup };
// A selector that finds the same control again after a redraw.
const sig = el => el.id ? '#' + CSS.escape(el.id) : el.tagName + Object.entries(el.dataset).map(([k, v]) => `[data-${k}="${CSS.escape(v)}"]`).join('');
let signing = false, pending = false, quiet = false, force = false;
function render() {
  index();
  document.documentElement.style.setProperty('--kit', settings().kit);
  const login = signing || (Store.cloud && !Store.user && !guest);
  const v = login ? 'login' : VIEWS[location.hash.slice(1)] ? location.hash.slice(1) : 'today';
  $('nav').hidden = login; $('nav').style.display = login ? 'none' : '';
  for (const a of document.querySelectorAll('nav a')) a.hash === '#' + v ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current');
  if (dlg.open) return;                                   // redrawn when the player closes
  const f = document.activeElement, typing = f && app.contains(f) && /^(text|number|search|email|password|textarea|date)$/.test(f.type);
  if (typing && !force && app.dataset.v === v) { pending = true; return; }
  pending = force = false;
  flush();
  const at = f && f !== app && app.contains(f) && sig(f), open = $('details', app)?.open;
  app.innerHTML = login ? viewLogin() : VIEWS[v]();
  if (app.dataset.v !== v) scrollTo(0, 0);
  app.dataset.v = v;
  if (at) ($(at, app) || app).focus({ preventScroll: true });
  if (open && $('details', app)) $('details', app).open = true;
  if ($('#status')) $('#status').textContent = STATUS[Store.status];
  placeTree();
  animateFigures(); drawLines();
}
// Never redraw between pressing and releasing, or the tap would be lost.
let pressed = false;
addEventListener('pointerdown', () => pressed = true, true);
for (const x of ['pointerup', 'pointercancel']) addEventListener(x, () => { pressed = false; if (pending) setTimeout(settle, 60); }, true);
// Redraw even though a field has focus. Safe for the lift form, whose values live in L.
const refresh = () => { pending = force = true; setTimeout(settle, 0); };
const settle = () => { if (pending && !pressed) render(); };
app.addEventListener('focusout', e => { if (e.target.id === 'lday' && L && e.target.defaultValue !== L.day) refresh(); setTimeout(settle, 60); });
app.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (treeClick(d)) return;
  if (d.open) openPlayer(d.open);
  else if ('warm' in d) { const q = H.days[cur]?.q || {}, ids = plan(cur).ids; openWarm(drillsFor(ids.filter(i => !q[i]), placeOf(cur), ids), cur); }
  else if (d.check) H.days[cur]?.q[d.check] ? undo(cur, d.check) : complete(cur, d.check, null, goal(EX[d.check], cur), weightGoal(EX[d.check], cur));
  else if (d.day) { cur = shift(cur, +d.day); if (cur > today()) cur = today(); render(); }
  else if (d.swap) { const p = plan(cur), alt = like(d.swap, cur, Math.random()).find(i => !p.ids.includes(i)); if (!alt) return toast('No other move of this type is free today'); Store.put(cur, 'plan', { ...p, ids: p.ids.map(i => i === d.swap ? alt : i) }); }
  else if ('light' in d) { const p = plan(cur); Store.put(cur, 'plan', { ...p, light: !p.light }); }
  else if ('shuffle' in d) Store.put(cur, 'plan', { ...makePlan(cur, plan(cur).ids.filter(i => H.days[cur]?.q[i]), Math.random()), light: plan(cur).light || false });
  else if (d.lift) { chooseLift(d.lift); render(); }
  else if (d.rmset) { L.sets.splice(+d.rmset, 1); render(); }
  else if ('addset' in d) { L.sets.push({ ...L.sets[L.sets.length - 1] }); render(); }
  else if ('newlift' in d) { L = { ...blank(), day: L.day }; render(); }
  else if (d.editlift) { const l = H.days[L.day].l[d.editlift]; L = { day: L.day, from: { day: L.day, id: d.editlift }, touched: true, name: l.name, type: l.type, sets: l.sets.map(toDraft) }; render(); scrollTo(0, 0); }
  else if (d.dellift) { if (b.dataset.sure) { Store.put(L.day, 'l:' + d.dellift, { gone: true }); toast('Deleted'); } else { b.dataset.sure = 1; b.textContent = 'Tap again to delete'; } }
  else if (d.deny) askDeny(d.deny);
  else if (d.allow) { allow(d.allow); toast(`${EX[d.allow].name} is back`); }
  else if (d.kit) setting({ kit: d.kit });
  else if (d.bar) $('#read-bars').textContent = d.bar;
  else if (d.csv) csv(d.csv);
  else if ('sync' in d) Store.sync();
  else if ('signin' in d) { signing = true; render(); }
  else if ('guest' in d) { signing = false; guest = true; render(); }
  else if ('signout' in d) Store.signOut().catch(x => toast(x.message));
});
app.addEventListener('pointerover', e => { const b = e.target.closest('[data-bar]'); if (b) $('#read-bars').textContent = b.dataset.bar; });
addEventListener('pagehide', flush); document.addEventListener('visibilitychange', () => { if (document.hidden) flush(); });
app.addEventListener('input', e => {
  if (e.target.closest('#checkin') && e.target.type !== 'radio') { if (late) clearTimeout(late.timer); late = { el: e.target, day: cur, timer: setTimeout(flush, 500) }; }
  if (e.target.dataset.k) L.touched = true, L.sets[e.target.dataset.i][e.target.dataset.k] = e.target.value; if (e.target.id === 'search') { query = e.target.value; $('#list').innerHTML = guideList(); } });
app.addEventListener('change', e => {
  const t = e.target;
  if (t.name === 'race') { setting({ race: t.value }); render(); }
  else if (t.name === 'tab') { tab = t.value; sel = 'start'; view = null; render(); }
  else if (t.id === 'bw') { if (!t.checkValidity()) return toast('Please enter a valid body weight'); setting({ bw: t.value === '' ? null : imperial() ? +t.value / 2.2046226 : +t.value }); refresh(); }
  else if (t.name === 'place') {
    const day = cur;
    Store.put(day, 'place', { v: t.value }); if (day === today()) setting({ place: t.value });
    replan(day);
  }
  else if (t.id === 'lname') { chooseLift(t.value); refresh(); }
  else if (t.id === 'lday') { if (t.value > '2000' && t.value <= today()) L.day = t.value; pending = true; }
  else if (t.name === 'ltype') { L.type = t.value; render(); }
  else if (t.name === 'span') { span = t.value; render(); }
  else if (t.id === 'liftpick') { chartKey = t.value; render(); }
  else if (t.name === 'cat') { filter = t.value; $('#list').innerHTML = guideList(); }
  else if (t.closest('#checkin')) { if (late) { clearTimeout(late.timer); late = null; } saveCheckin(t, cur); }
  else if (t.closest('#settings')) {
    const vals = [...document.querySelectorAll(`[name=${t.name}]:checked`)].map(i => /^\d+$/.test(i.value) ? +i.value : i.value);
    if (t.name === 'rest' && vals.length > 6) { t.checked = false; return toast('Keep at least one active day'); }
    const units = settings().units !== vals[0] && t.name === 'units' && L ? L.sets.map(fromDraft) : null;
    setting({ [t.name]: t.type === 'checkbox' ? vals : t.name === 'sound' ? vals[0] === 'on' : vals[0] });
    if (t.name === 'home' || t.name === 'gym') replan(today());
    if (units) L.sets = units.map(toDraft);
  }
});
app.addEventListener('submit', async e => {
  e.preventDefault(); if (e.target.id === 'liftform') { const f = document.activeElement; f.blur(); if (f.id === 'lname') return setTimeout(() => $('#liftform [data-k]')?.focus(), 80); return saveLift(); }
  if (e.target.id !== 'login') return;
  const b = $('.go', e.target); b.disabled = true; $('#loginerr').textContent = '';
  try { const em = $('#email').value.trim(), pw = $('#password').value; document.activeElement.blur(); await Store.signIn(em, pw); signing = false; guest = false; render(); }
  catch (x) { if ($('#loginerr')) $('#loginerr').textContent = x.message === 'Invalid login credentials' ? 'That email and password do not match.' : 'Could not sign in: ' + x.message; b.disabled = false; }
});
function newDay() { const t = today(); if (t !== lastToday) { if (L && !L.from && L.day === lastToday) L.day = t; if (cur === lastToday) cur = t; lastToday = t; render(); } }
document.addEventListener('visibilitychange', () => { if (!document.hidden) newDay(); }); setInterval(newDay, 60000);
addEventListener('hashchange', render);
let rw = innerWidth; addEventListener('resize', () => { if (innerWidth !== rw) { rw = innerWidth; drawLines(); } });
let warned = false;
Store.on(changed => {
  if (Store.status === 'nostorage' && !warned) { warned = true; setTimeout(() => toast('This browser is not saving your data. See Setup.'), 0); }
  if (!changed) { if ($('#status')) $('#status').textContent = STATUS[Store.status]; return; }
  index();
  if ($('#status')) $('#status').textContent = STATUS[Store.status];
  if (quiet || pressed) pending = true; else render();
});
render();
