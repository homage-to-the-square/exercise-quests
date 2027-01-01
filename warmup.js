// Warm-ups. One short warm-up is built for the whole day from what its quests need, and gentle moves need none.
// The groups and amounts are coaching judgment. Research supports a small benefit on the day itself, not injury prevention.
const wide = (x, y = x) => [[x, 154], [y, 154]];
// A drill either borrows an exercise's animation (from) or has its own pose, with the same fields as an exercise.
// They are listed in the order you do them, standing first, so you get down on the floor once.
const DRILLS = Object.fromEntries([
  { id: 'brisk', name: 'Brisk march', amount: '60 seconds', secs: 60, how: 'March on the spot with your arms swinging, getting quicker until you feel warm. You should still be able to talk.', sp: 1, pose: [{ h: [120, 86], a: 2, f: [[133, 126], [119, 154]], d: [[102, 72], [148, 54]], t: [105, 90] }, { h: [120, 86], a: 2, f: [[119, 154], [133, 126]], d: [[148, 54], [102, 72]], t: [90, 105] }] },
  { id: 'easywalk', from: 'walk', name: 'Easy walk', amount: '3 minutes', secs: 180, how: 'Start gently and finish brisk, still able to talk.' },
  { id: 'armcircles', name: 'Arm circles', amount: '8 each way', secs: 30, how: 'Stand tall and draw slow circles with both arms. Start small and make them as big as is comfortable.', avoid: ['shoulders'], sp: 3, pose: Array.from({ length: 24 }, (_, i) => { const a = i / 12 * Math.PI, p = [120 + 48 * Math.sin(a), 38 + 48 * Math.cos(a)]; return { h: [120, 86], a: 0, f: [[118, 154], [123, 154]], d: [p, p], t: 90 }; }) },
  { id: 'legswings', name: 'Leg swings', amount: '8 each leg', secs: 40, how: 'Hold a wall and swing one leg gently forward and back. Do not force the height.', sp: 2.2, pose: [{ h: [120, 86], a: -3, f: [[156, 143], [121, 154]], d: [[128, 82], [130, 82]], t: [60, 90] }, { h: [120, 86], a: 5, f: [[86, 144], [121, 154]], d: [[128, 82], [130, 82]], t: [125, 90] }] },
  { id: 'easysquat', from: 'squat', name: 'Easy squat', amount: '8 slow reps', secs: 30, how: 'Sit back only as far as is comfortable, then stand tall.' },
  { id: 'hiphinge', name: 'Hip hinge', amount: '8 slow reps', secs: 30, how: 'Put your hands on your hips and keep your knees soft. Push your hips back with a long back, then stand tall.', avoid: ['back'], pose: [{ h: [120, 87], a: 0, f: wide(118, 123), d: [[122, 82], [124, 82]], t: 90 }, { h: [100, 92], a: 62, H: 55, f: wide(118, 123), d: [[106, 85], [108, 85]], t: 90 }] },
  { id: 'calfwarm', from: 'calf', name: 'Calf raise', amount: '10 slow reps', secs: 25, how: 'Hold a wall, rise onto your toes and lower slowly.' },
  { id: 'anklerocks', name: 'Ankle rocks', amount: '8 each side', secs: 35, how: 'Stand with one foot forward. Glide that knee over your toes with the heel down, then come back.', avoid: ['knees'], pose: [{ h: [108, 92], a: 0, f: wide(136, 84), d: [[112, 86], [114, 86]], t: [90, 100] }, { h: [126, 101], a: 4, f: [[136, 154], [86, 150]], d: [[132, 94], [134, 94]], t: [90, 125] }] },
  { id: 'sideshift', name: 'Side-to-side lunge', amount: '6 each side', secs: 35, how: 'Stand with your feet wide. Move slowly from one bent knee to the other, staying high.', avoid: ['knees'], sp: 3.4, pose: [{ ...FRONT, h: [110, 104], a: 0, f: wide(86, 154), d: [[100, 84], [120, 84]] }, { ...FRONT, h: [130, 104], a: 0, f: wide(86, 154), d: [[120, 84], [140, 84]] }] },
  { id: 'easyhang', name: 'Supported hang', amount: '2 × 10 seconds', secs: 35, how: 'Hold the bar with your toes on the floor or a sturdy chair. Keep your arms straight and pull your shoulders down, away from your ears.', gear: 'bar', avoid: ['shoulders'], prop: ['bar', 128, 20], pose: [{ h: [123, 115.5], a: 0, f: [[108, 154], [111, 155]], d: [[127, 20], [129, 20]], t: 140 }, { h: [123, 112], a: 0, l: .927, f: [[108, 154], [111, 155]], d: [[127, 20], [129, 20]], t: 140 }] },
  { id: 'scappush', name: 'Shoulder-blade push-up', amount: '8 slow reps', secs: 25, how: 'Lean on a wall with straight arms. Let your chest sink between your shoulder blades, then push away.', avoid: ['wrists', 'shoulders'], prop: ['wall', 164], pose: [{ h: [101, 92], a: 15, f: wide(84, 87), d: [[162, 50], [162, 52]], t: 90, c: 5 }, { h: [101, 92], a: 15, f: wide(84, 87), d: [[162, 50], [162, 52]], t: 90, c: -7 }] },
  { id: 'easypush', from: 'inclinepush', name: 'Easy incline push-up', amount: '6 slow reps', secs: 25, how: 'Put your hands on a wall or kitchen counter, bend your elbows and push away.' },
  { id: 'catcowwarm', from: 'catcow', name: 'Cat-cow', amount: '6 slow breaths', secs: 40, how: 'On hands and knees, round your back, then let it dip.' },
  { id: 'wristwarm', from: 'wristprep', name: 'Wrist rocks', amount: '10 slow reps', secs: 30, how: 'On hands and knees, rock your shoulders gently over your hands and back.' },
  { id: 'bridgewarm', from: 'bridge', name: 'Glute bridge', amount: '8 slow reps', secs: 30, how: 'Lie with your knees bent, press through your heels and lift your hips.' },
  { id: 'frogrock', from: 'frog', name: 'Frog rocks', amount: '60 seconds', secs: 60, how: 'Kneel on something soft with your knees wide and your back gently arched. Rock slowly forward and back, and breathe slowly.' },
  { id: 'halfflow', name: 'Moving half split', amount: '5 each side', secs: 45, how: 'Kneel with one foot in front. Shift your hips back to straighten that leg, then glide forward. Do not hold.', avoid: ['knees'], sp: 3.4, pose: [{ h: [112, 126], a: 4, f: [[148, 154], [58, 153]], d: [[136, 116], [138, 116]], t: [90, -90] }, { h: [90, 119], a: 42, H: 46, f: [[148, 153], [58, 153]], d: [[136, 118], [138, 119]], t: [15, -90] }] },
].map(d => { const e = d.from && EXERCISES.find(x => x.id === d.from); return [d.id, { avoid: [], ...(e ? { pose: e.pose, sp: e.sp, avoid: e.avoid, prop: d.id === 'easypush' ? e.prop : undefined } : {}), ...d }]; }));

// [exercises, how much they need it, drills, what to do in the exercise itself]. Rank 0 needs no separate warm-up.
const WARM = {}; for (const [ids, rank, drills, cue] of [
  ['walk treadmill bike rower ski', 0, '', 'Take the first two minutes easy. They count toward your time.'],
  ['hill', 0, '', 'Walk two easy minutes on the flat first.'],
  ['row1k ski1k', 0, '', 'Do two easy minutes first, then start the distance.'],
  ['catcow child sidebend butterfly cobra fold hamstring lowlunge downdog walldog blockbridge blockfold wristprep halfsplit heelpress leglift couch kneepress frog cossack straddle pancake halfstraddle', 0, '', 'Ease into the first hold. If this is your first move today, march on the spot for a minute first.'],
  ['squat lunge stepup inclinepush calf bridge onelegbridge sideleg superman deadbug birddog bandrow pullapart', 0, '', 'Make the first three reps slow and small.'],
  ['wallsit plank sideplank hollow', 0, '', 'Start the first hold in an easier position.'],
  ['oneleg march hinge', 0, '', 'Stay near a wall for the first set.'],
  ['halfsun sunsal', 0, '', 'Do the first round slowly, with small movements and soft knees. It is a warm-up in itself.'],
  ['chairpose warrior2 seatedtwist figfour quadstand', 0, '', 'Ease into the first hold. If this is your first move today, march on the spot for a minute first.'],
  ['treepose', 0, '', 'Stay near a wall for the first set.'],
  ['warrior3', 3, 'brisk hiphinge', ''], ['dancer', 3, 'brisk legswings armcircles', 'Then hold a gentle standing thigh stretch for 15 seconds on each side.'],
  ['yogisquat', 2, 'brisk easysquat anklerocks', ''], ['pigeon', 1, 'brisk halfflow', 'Start upright with your hip on a cushion.'],
  ['crowlift crow sidecrow', 7, 'wristwarm scappush easysquat', 'Then rock forward and back twice with both feet down. If your wrists are sore, skip this today.'],
  ['curl pushdown lateral', 0, '', 'If this is your first upper-body lift today, do 8 very light reps first.'],
  ['pushup', 3, 'scappush easypush', ''],
  ['jacks highknees', 2, 'brisk calfwarm', 'Do the first set at half speed.'],
  ['boxing', 2, 'brisk armcircles', 'Throw slow, light punches in the first set.'],
  ['climbers', 2, 'brisk scappush', 'Step slowly for the first 10 seconds.'],
  ['racemix', 5, 'easywalk legswings easysquat', 'Do two or three easy reps of each station you plan to use.'], ['broadburpee', 5, 'brisk scappush easysquat', 'Then do 2 slow reps, stepping instead of jumping.'],
  ['fastsquat stick', 4, 'brisk easysquat anklerocks', 'Do the first two reps at half speed.'], ['pogo aswitch', 5, 'brisk calfwarm anklerocks', 'Start with 10 small bounces that barely leave the floor.'],
  ['squatjump broadjump skater splitjump onehop tuckjump', 6, 'brisk legswings easysquat calfwarm anklerocks', 'Then do 2 easy reps at half effort. If your knees, shins or Achilles are sore, skip the jumps today.'],
  ['fastpush pushoff', 5, 'brisk armcircles scappush easypush', 'Then do 2 easy reps at half speed.'],
  ['carry', 3, 'brisk hiphinge', ''], ['loadlunge squatpress', 5, 'brisk easysquat anklerocks', ''],
  ['walkrun run runkm', 4, 'easywalk legswings', 'Make the first running minutes your slowest.'],
  ['rope', 4, 'brisk calfwarm anklerocks', 'Keep the first set slow and low.'], ['ropelong', 4, 'brisk calfwarm anklerocks', ''],
  ['gobletsquat backsquat legpress splitsquat', 5, 'brisk easysquat', ''], ['sledpush', 5, 'brisk easysquat calfwarm', ''], ['deadlift rdl sledpull cablepull', 5, 'brisk hiphinge', ''], ['hipthrust', 5, 'brisk bridgewarm', ''],
  ['bench dbpress floorpress', 4, 'armcircles scappush', ''], ['dbrow pulldown cablerow skirope', 3, 'armcircles', ''],
  ['hang', 4, 'easyhang', ''],
  ['negpull pullup c2b', 7, 'brisk armcircles easyhang', 'Then do 2 easy reps with your feet on a chair.'],
  ['kneeraise legraise', 7, 'brisk armcircles easyhang', 'Then do 3 small bent-knee raises.'],
  ['tucklever lever', 7, 'brisk armcircles easyhang', 'Then do one 3-second tuck with your hips low.'],
  ['bardip', 7, 'brisk armcircles scappush easypush', 'Then do 2 shallow dips, or dips with your feet helping.'],
  ['negmu muscleup', 9, 'brisk armcircles easyhang scappush easypush', 'Then do 2 easy pull-ups and 2 easy dips, and rest for a minute.'],
  ['flaglean tuckflag onelegflag straddleflag flag', 8, 'brisk armcircles scappush wristwarm', 'Then do one 5-second lean on each side with your feet down, and rest.'],
  ['boxpike wallwalk wallhold toepull handstand', 7, 'wristwarm scappush armcircles', 'Then do one easier hold of about half your usual time. If your wrists are sore, skip this today.'],
  ['lsit', 7, 'wristwarm scappush armcircles', 'Then do one short hold with your feet on the floor. If your wrists are sore, skip this today.'],
  ['boxpistol pistol', 6, 'brisk easysquat anklerocks', 'Then do 2 easy reps on each side to a high seat, or holding on to something.'],
  ['fullbridge', 6, 'brisk armcircles catcowwarm wristwarm bridgewarm', 'Then do one gentle half-lift.'],
  ['splithigh splitblock splitcushion split', 1, 'brisk legswings halfflow', 'Do this last in the day. Start with a high, supported 15 seconds on each side.'],
  ['sideblock sidepulse sideflow sidesplit', 1, 'brisk sideshift frogrock', 'Do this last in the day. Start with your hips high for 15 seconds.'],
]) for (const id of ids.split(' ')) WARM[id] = { rank, drills: drills ? drills.split(' ') : [], cue };

// The drills for some exercises: hardest first, no repeats, at most six, without anything you avoid or lack.
function drillsFor(ids, place, quests = []) {
  const skip = d => !safe(DRILLS[d]) || denied(DRILLS[d].from) || lacks(DRILLS[d], place).length || d === 'wristwarm' && quests.includes('wristprep') || ['brisk', 'easywalk'].includes(d) && quests.some(i => ['walk', 'treadmill', 'bike'].includes(i));
  const all = [...new Set([...ids].sort((a, b) => WARM[b].rank - WARM[a].rank).flatMap(i => WARM[i].drills))].filter(d => !skip(d)), walks = all.includes('easywalk');
  const pick = all.filter(d => !(walks && d === 'brisk')).slice(0, 6), order = Object.keys(DRILLS);
  return pick.sort((a, b) => order.indexOf(a) - order.indexOf(b));
}
const minutes = ds => Math.max(1, Math.round(ds.reduce((a, d) => a + DRILLS[d].secs + 5, 0) / 60));
// Lighter practice sets before a heavy one, in weights that exist.
function lightSets(ex, kg) {
  if (!ex.load || !WARM[ex.id].rank) return '';
  if (ex.sled) return `Then do one easy lane with ${kg ? `about ${showW(roundLoad(ex, kg / 2))} ${uW()}` : 'the empty sled'}.`;
  if (ex.unit === 'sec') return `Then carry ${kg ? `${showW(roundLoad(ex, kg / 2))} ${uW()} in each hand` : 'about half the weight you plan to use'} for 20 seconds.`;
  const two = ['backsquat', 'deadlift', 'bench'].includes(ex.id), bar = emptyBar(ex);
  if (!kg) return `Then do 8 easy reps at about half the weight you plan to use${two ? ', and 4 at about three quarters' : ''}.`;
  if (bar && kg <= bar + .05) return 'The empty bar is today\'s weight, so go straight in after that.';
  const half = roundLoad(ex, kg / 2), most = roundLoad(ex, kg * .75), say = w => bar && w <= bar + .05 ? 'with the empty bar' : `at ${showW(w)} ${uW()}`;
  return half >= kg - .05 ? 'Then do a few reps without weight.' : `Then do 8 easy reps ${say(half)}${two && most > half + .05 && most < kg - .05 ? `, and 4 ${say(most)}` : ''}.`;
}
const drillList = ds => `<ul class="drills">${ds.map(d => `<li>${figure(DRILLS[d], .7)}<span><b>${DRILLS[d].name}</b><small>${DRILLS[d].amount}</small></span></li>`).join('')}</ul>`;

// In a guide: what to do before this one exercise.
function warmGuide(ex, day, kg) {
  const w = WARM[ex.id], ds = drillsFor([ex.id], placeOf(day)), then = [lightSets(ex, kg), w.cue].filter(Boolean).join(' ');
  if (!w.rank) return `<h2>Warm-up</h2><p>${w.cue} Nothing more is needed.</p>`;
  return `<h2>Warm up first</h2>${ds.length ? `${H.days[day]?.warm?.done ? '<p>You did the day\'s warm-up. If you are still warm, go on.</p>' : ''}${drillList(ds)}` : ''}<p>${ds.length ? then : then.replace(/^Then do/, 'Do')}</p>${ds.length ? `<button data-w="${ex.id}">Show me, about ${minutes(ds)} min</button>` : ''}`;
}
// On Today: one warm-up for every quest still to do.
function warmCard(day, left, quests) {
  if (!left.length) return '';
  const ds = drillsFor(left, placeOf(day), quests), done = H.days[day]?.warm?.done;
  if (!ds.length) return '<p class="soft warmnote">No separate warm-up needed today. Just start slowly.</p>';
  return `<div class="warm${done ? ' done' : ''}"><div><h3>${done ? 'Warmed up ✓' : 'Warm up first'}</h3><small>${done ? 'If you take a long break, do it again before the next hard quest.' : `About ${minutes(ds)} min for today's quests: ${ds.map(d => DRILLS[d].name.toLowerCase()).join(', ')}. Skip it if you are already warm.`}</small></div><button ${done ? '' : 'class="go"'} data-warm>${done ? 'Do it again' : 'Show me'}</button></div>`;
}

// Step through the drills one at a time. back: the guide to return to.
let W = null;
function openWarm(ids, day, back) { W = { ids, day, back, i: 0 }; drawWarm(); if (!dlg.open) dlg.showModal(); }
function drawWarm() {
  const d = DRILLS[W.ids[W.i]], last = W.i === W.ids.length - 1;
  dlg.innerHTML = `<section class="hero"><div class="band"><div class="row" style="justify-content:space-between"><h2>${d.name}</h2><button data-w="close">${W.back ? 'Back' : 'Close'}</button></div><div class="stage" data-anim="${d.id}"></div></div></section>
  <section class="band work"><p>Warm-up, ${W.i + 1} of ${W.ids.length}</p><div class="count" style="font-size:40px">${d.amount}</div><p style="max-width:45ch;margin-inline:auto">${d.how}</p><button class="go big" data-w="next">${last ? 'Done' : 'Next'}</button>${W.i ? '<button class="plain" data-w="prev">Previous</button>' : ''}<p class="soft">Stay easy. You should end up warm, not tired. Stop if anything hurts sharply.</p></section>`;
  dlg.scrollTop = 0; $('[data-w=next]', dlg).focus(); animateFigures();
}
function warmClick(act) {
  if (!W) return openWarm(drillsFor([act], placeOf(P.day)), P.day, act);
  if (act === 'next' && W.i < W.ids.length - 1) { W.i++; return drawWarm(); }
  if (act === 'prev') { W.i--; return drawWarm(); }
  const { day, back } = W, finished = act === 'next'; W = null;
  if (back) return openPlayer(back, true);
  document.body.append(toastEl); dlg.close();
  if (finished) { Store.put(day, 'warm', { done: true }); toast('Warm. On to your quests'); }
}
