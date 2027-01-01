// Moves you do not want, and what to do instead. For each move: others that train the same thing, closest first.
const SUBS = Object.fromEntries(`squat: wallsit stepup gobletsquat lunge|pushup: inclinepush floorpress dbpress|lunge: stepup squat bridge|bridge: hipthrust superman hinge|superman: birddog bridge|wallsit: squat chairpose stepup|calf: rope|plank: deadbug birddog hollow|deadbug: birddog plank hollow|birddog: deadbug superman plank
jacks: highknees boxing rope|highknees: jacks climbers boxing|climbers: highknees boxing jacks|walk: bike treadmill boxing|boxing: jacks highknees climbers|fold: blockfold hamstring walldog|hamstring: fold blockfold walldog|lowlunge: quadstand couch blockbridge|catcow: cobra child seatedtwist|child: catcow walldog|downdog: walldog hamstring blockfold|walldog: downdog hamstring fold|butterfly: frog cossack straddle|cobra: blockbridge catcow superman|sidebend: seatedtwist child|oneleg: treepose march|hinge: rdl warrior3 oneleg|march: oneleg hinge
hang: carry bandrow dbrow|negpull: pulldown bandrow dbrow|pullup: pulldown bandrow dbrow|c2b: pullup pulldown bandrow|bardip: pushup|hollow: deadbug plank|kneeraise: hollow deadbug|legraise: kneeraise hollow|tucklever: hollow dbrow bandrow|boxpistol: stepup lunge|boxpike: downdog dbpress|wallwalk: boxpike|wallhold: boxpike wallwalk|toepull: wallhold crow
halfsplit: hamstring fold walldog|heelpress: leglift hinge|leglift: heelpress hollow|couch: lowlunge quadstand|kneepress: couch leglift|splithigh: halfsplit lowlunge|splitblock: splithigh halfsplit|splitcushion: splitblock splithigh|frog: butterfly cossack yogisquat|cossack: straddle frog butterfly|straddle: cossack butterfly|pancake: straddle halfstraddle|halfstraddle: pancake cossack|sideblock: frog cossack|sidepulse: pancake sideblock|sideflow: sidepulse pancake|sideplank: carry|flaglean: sideplank|tuckflag: flaglean|onelegflag: tuckflag|straddleflag: onelegflag
gobletsquat: squat legpress backsquat|rdl: hinge hipthrust bridge|backsquat: gobletsquat legpress squat|legpress: backsquat gobletsquat squat|hipthrust: bridge rdl|bench: floorpress pushup|dbpress: pushup lateral|dbrow: cablerow bandrow|pulldown: cablerow bandrow dbrow|cablerow: dbrow bandrow|curl: dbrow pulldown|pushdown: floorpress pushup|lateral: dbpress pullapart|treadmill: walk bike|rower: bike treadmill walk|bike: treadmill walk rower|bandrow: dbrow cablerow|pullapart: bandrow superman|blockbridge: lowlunge cobra|blockfold: fold hamstring walldog|stepup: lunge squat|inclinepush: pushup floorpress|deadlift: rdl hipthrust|floorpress: pushup bench
walkrun: bike walk|run: bike rower walk|runkm: bike rower walk|rope: jacks highknees|ropelong: jacks bike|halfsun: fold catcow|sunsal: halfsun|chairpose: wallsit squat|warrior2: lunge wallsit|warrior3: hinge oneleg|treepose: oneleg march|yogisquat: frog squat|crowlift: boxpike plank|seatedtwist: sidebend catcow|quadstand: lowlunge couch|figfour: pigeon butterfly|pigeon: figfour
broadburpee: climbers highknees|carry: hang dbrow|loadlunge: lunge stepup gobletsquat|squatpress: gobletsquat dbpress|ski: rower bike|row1k: rower ski bike|ski1k: ski rower bike|sledpush: legpress backsquat gobletsquat|sledpull: cablerow dbrow rdl|onelegbridge: bridge hipthrust|sideleg: bridge oneleg|splitsquat: stepup lunge gobletsquat|hill: treadmill legpress stepup|cablepull: cablerow dbrow rdl|skirope: pulldown rower|racemix: run bike
fastsquat: squat stepup|stick: fastsquat|pogo: stick calf|aswitch: pogo highknees|squatjump: fastsquat stick|broadjump: squatjump fastsquat|skater: squatjump stick|splitjump: squatjump|onehop: aswitch skater|tuckjump: squatjump|fastpush: inclinepush pushup|pushoff: fastpush`.split(/[|\n]/).map(l => l.split(': ')).map(([id, to]) => [id, to.split(' ')]));

// Each move has its own entry, so two devices never undo each other: { on, sub, subs: { substitute: [[first day, last day], …] } }. Work counts for a step only on the days the substitute was in use, and what it earned stays.
const skips = () => Object.fromEntries(Store.all().filter(e => e.day === 'profile' && e.key.startsWith('nope:') && e.d?.subs).map(e => [e.key.slice(5), e.d]));
const denied = id => !!settings().nope[id]?.on, subOf = id => denied(id) && settings().nope[id].sub || null;
const subsFor = id => (SUBS[id] || []).filter(s => !denied(s) && ['home', 'gym'].some(p => allowed(EX[s], p)));
// Substitutes for power moves that are ordinary moves themselves. They join the power sessions instead of the daily mix, unless another questline needs them.
let quick = null;   // read once per data change
const powerSubs = () => quick ||= (() => {
  const subs = goalOn('power') ? Object.keys(settings().nope).filter(k => EX[k]?.power).map(subOf).filter(s => s && !EX[s].power) : [], on = new Set(subs.length ? settings().goals.filter(g => QUESTS[g] && !QUESTS[g].power).flatMap(path).map(i => rawEx(i).id) : []);
  return subs.filter(s => !on.has(s));
})();
const isPower = id => !!EX[id]?.power || powerSubs().includes(id);
const close = (subs = {}, keep, t) => Object.fromEntries(Object.entries(subs).map(([s, spans]) => [s, spans.map(([a, b]) => b || s === keep ? [a, b].filter(Boolean) : [a, t])]));
function deny(id, sub) {
  const days = [...new Set([today(), cur])].map(day => [day, plan(day)]);   // read the lists before the setting changes them
  const old = settings().nope, all = { ...old }, t = today(), link = (k, s) => { const subs = close(all[k]?.subs, s, t); if (s && !subs[s]?.some(x => !x[1])) subs[s] = [...(subs[s] || []), [t]]; all[k] = { on: true, sub: s || null, subs }; };
  link(id, sub);
  for (const k in all) if (k !== id && all[k].on && all[k].sub === id) link(k, sub === k ? null : sub);   // it was standing in for another move, so pass that on
  for (const k in all) if (all[k] !== old[k]) Store.put('profile', 'nope:' + k, all[k]);
  for (const [day, p] of days) {
    if (!p.ids.includes(id) || H.days[day]?.q[id]) continue;
    const ok = i => i && !p.ids.includes(i) && allowed(EX[i], placeOf(day)), alt = ok(sub) && rested(sub, day) ? sub : like(id, day).find(ok);
    Store.put(day, 'plan', { ...p, ids: p.ids.map(i => i === id ? alt : i).filter(Boolean) });
  }
}
const allow = id => Store.put('profile', 'nope:' + id, { on: false, sub: null, subs: close(settings().nope[id]?.subs, null, today()) });

// The question that "Not for me" opens, inside the exercise window.
function askDeny(id) {
  clearInterval(ticker); P = W = null; const ex = EX[id], on = new Set(Object.keys(QUESTS).filter(goalOn).flatMap(path)), steps = [...on].filter(i => rawEx(i) === ex && !mastered(i)), swap = steps.some(canSub) && subsFor(id).length, race = steps.length && [...Object.keys(QUESTS)].find(g => QUESTS[g].lead && goalOn(g) && path(g).some(i => steps.includes(i))), later = ' Later steps build on it, so take those slowly.', goal = steps.find(i => QUESTS[i]);
  const text = goal ? `This is what your ${QUESTS[goal].name} questline is about, so without it the questline cannot finish. You could also stop it on the Skills page.` : swap ? 'It is a step in one of your questlines. Reaching the target of what you pick will count for that step.' + later : race ? `Your ${QUESTS[race].name} questline needs it, so it cannot finish while you skip this.` : steps.length ? 'It is a step in one of your questlines. That step will be left out, and the next ones stay open.' + later : 'It will not come up in your quests again until you bring it back.';
  dlg.setAttribute('aria-label', `Skip ${ex.name}?`);
  dlg.innerHTML = `<section class="band"><div class="row" style="justify-content:space-between"><h2>Skip ${esc(ex.name)}?</h2><button data-w="cancel">Cancel</button></div><p style="margin:12px 0">${text}</p>${subsFor(id).length ? '<h3>Do this instead</h3>' : '<p>No other move here trains quite the same thing.</p>'}<ul class="quests">${subsFor(id).map(s => `<li><button class="open" style="grid-column:1/4" data-w="deny" data-id="${id}" data-sub="${s}">${figure(EX[s], .95)}<span><h3>${EX[s].name}</h3><small>${EX[s].works}${gearOf(EX[s]).length ? `<br>${gearOf(EX[s]).map(g => GEAR[g]).join(', ')}` : ''}</small></span></button></li>`).join('')}</ul><button style="margin-top:14px" data-w="deny" data-id="${id}">Just skip it, no substitute</button></section>`;
  if (!dlg.open) dlg.showModal(); dlg.scrollTop = 0; $('[data-w=cancel]', dlg).focus();
}
function denyClick(b) {
  const { id, sub } = b.dataset; deny(id, sub); document.body.append(toastEl); dlg.close(); toast(sub ? `${EX[id].name} is out, ${EX[sub].name} ${rested(sub, today()) ? 'is in' : 'takes over after its rest days'}` : `${EX[id].name} will not come up again`);
}
const viewSkipped = () => { const l = Object.keys(settings().nope).filter(id => EX[id] && denied(id)); return `<section class="band"><h2>Moves you skip</h2>${l.length ? `<ul class="log" style="margin-top:12px">${l.map(id => `<li><div><h3>${EX[id].name}</h3><p>${subOf(id) ? 'Instead: ' + EX[subOf(id)].name : 'No substitute'}</p></div><button data-deny="${id}" aria-label="Change what replaces ${EX[id].name}">Change</button><button class="plain" data-allow="${id}" aria-label="Bring back ${EX[id].name}">Bring back</button></li>`).join('')}</ul>` : '<p style="margin-top:8px">None. Tap "Not for me" on a quest or a guide to swap a move for one that trains the same thing.</p>'}</section>`; };
