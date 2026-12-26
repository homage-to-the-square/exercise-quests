// The strength and cardio trees. One exercise can appear at several milestones, so each line is:
//   id, exercise, target per set, x, y, moves it builds on, typical weeks [new to this, already fit], then
//   for weights: [higher, lower] target as a share of body weight (dumbbells: for one dumbbell)      for cardio: a name
// Load targets and weeks are judgment, checked against strength tables and beginner plans. Edit them freely.
const TREES = { cal: { name: 'Calisthenics', hub: [620, 540], size: [1210, 1120] }, strength: { name: 'Strength', hub: [600, 540], size: [1200, 1170] }, cardio: { name: 'Cardio', hub: [560, 480], size: [1190, 860] } };
for (const [id, ex, n, x, y, needs, weeks, w] of [
  ['floor1', 'floorpress', 10, 470, 460, [], [4, 1], [.15, .1]], ['pushdown1', 'pushdown', 10, 475, 335, ['floor1'], [8, 3], [.28, .2]], ['bench1', 'bench', 8, 350, 400, ['floor1'], [12, 3], [.5, .33]], ['bench2', 'bench', 8, 340, 275, ['bench1', 'pushdown1'], [36, 16], [.7, .43]], ['benchbig', 'bench', 5, 210, 180, ['bench2'], [36, 30], [.9, .55]],
  ['press1', 'dbpress', 10, 600, 410, [], [4, 0], [.1, .06]], ['lateral1', 'lateral', 12, 715, 320, ['press1'], [8, 3], [.065, .04]], ['press2', 'dbpress', 10, 595, 285, ['press1'], [12, 3], [.15, .095]], ['press3', 'dbpress', 8, 660, 185, ['press2', 'lateral1'], [26, 14], [.225, .14]], ['pressbig', 'dbpress', 8, 530, 90, ['press3'], [38, 26], [.275, .17]],
  ['row1', 'dbrow', 10, 740, 460, [], [3, 0], [.125, .08]], ['curl1', 'curl', 10, 860, 370, ['row1'], [10, 3], [.11, .07]], ['row2', 'dbrow', 10, 875, 490, ['row1'], [12, 4], [.2, .13]], ['row3', 'dbrow', 8, 990, 400, ['row2', 'curl1'], [24, 14], [.275, .175]], ['rowbig', 'dbrow', 8, 1080, 280, ['row3'], [36, 26], [.35, .225]],
  ['pulldown1', 'pulldown', 10, 755, 590, [], [4, 0], [.35, .25]], ['pulldown2', 'pulldown', 10, 895, 625, ['pulldown1'], [24, 8], [.55, .4]], ['pulldownbig', 'pulldown', 8, 1060, 640, ['pulldown2'], [40, 28], [.75, .55]],
  ['goblet1', 'gobletsquat', 10, 460, 600, [], [3, 0], [.15, .12]], ['goblet2', 'gobletsquat', 10, 335, 640, ['goblet1'], [6, 2], [.3, .22]], ['legpress1', 'legpress', 10, 465, 735, [], [6, 2], [1.4, 1]], ['squat1', 'backsquat', 8, 230, 730, ['goblet2'], [4, 2], [.6, .4]], ['squat2', 'backsquat', 5, 330, 835, ['squat1', 'legpress1'], [15, 10], [1, .7]], ['squatbig', 'backsquat', 5, 210, 945, ['squat2'], [32, 24], [1.25, .85]],
  ['rdl1', 'rdl', 10, 605, 680, [], [3, 0], [.15, .12]], ['rdl2', 'rdl', 10, 590, 805, ['rdl1'], [5, 2], [.25, .2]], ['deadlift1', 'deadlift', 5, 490, 900, ['rdl2'], [4, 2], [.75, .55]], ['deadlift2', 'deadlift', 5, 610, 965, ['deadlift1'], [12, 8], [1.2, .8]], ['deadliftbig', 'deadlift', 5, 480, 1055, ['deadlift2'], [30, 22], [1.5, 1]],
  ['hipthrust1', 'hipthrust', 10, 735, 745, ['rdl1'], [3, 1], [.5, .4]], ['hipthrust2', 'hipthrust', 10, 830, 835, ['hipthrust1'], [10, 6], [1, .8]], ['hipthrustbig', 'hipthrust', 8, 960, 925, ['hipthrust2'], [18, 13], [1.3, 1.1]],
  ['walk30', 'walk', 30, 560, 360, [], [2, 0], 'Brisk walk 30 min'], ['run1', 'walkrun', 60, 445, 295, ['walk30'], [1, 0], 'Run 5 × 1 min'], ['run3', 'walkrun', 180, 450, 170, ['run1'], [3, 1], 'Run 5 × 3 min'], ['run10', 'run', 10, 575, 130, ['run3'], [2, 1], 'Run 10 min'], ['run20', 'run', 20, 695, 180, ['run10'], [2, 1], 'Run 20 min'], ['run5k', 'run', 40, 820, 110, ['run20'], [8, 7], ''], ['run60', 'run', 60, 960, 200, ['run5k'], [5, 4], 'Run 60 min'], ['run10k', 'run', 80, 1080, 110, ['run60'], [5, 4], ''],
  ['jacks60', 'jacks', 60, 695, 420, [], [3, 0], 'Jumping jacks 3 × 60 sec'], ['rope60', 'rope', 60, 820, 380, ['jacks60'], [4, 2], 'Jump rope 5 × 60 sec'], ['rope4', 'ropelong', 4, 940, 430, ['rope60'], [4, 2], 'Jump rope 4 min'], ['rope10', 'ropelong', 10, 1080, 390, ['rope4'], [5, 3], ''],
  ['bike20', 'bike', 20, 665, 570, [], [2, 0], 'Bike 20 min'], ['bike45', 'bike', 45, 775, 640, ['bike20'], [5, 4], 'Bike 45 min'], ['bike90', 'bike', 90, 910, 690, ['bike45'], [6, 4], ''],
  ['row10', 'rower', 10, 440, 560, [], [2, 0], 'Row 10 min'], ['row20', 'rower', 20, 325, 620, ['row10'], [4, 2], 'Row 20 min'], ['row30', 'rower', 30, 200, 690, ['row20'], [4, 3], ''],
]) TREE[id] = [n, x, y, needs, { ex, weeks, ...(typeof w === 'string' ? { tree: 'cardio', name: w } : { tree: 'strength', w }) }];

Object.assign(QUESTS, {
  benchbig: { name: 'Bench press', day: 0, note: 'Always set the safety bars or have a spotter. The bar counts toward the weight.' },
  pressbig: { name: 'Shoulder press', day: 1, note: 'Dumbbells are all you need, if yours go heavy enough. The weight is for one dumbbell.' },
  rowbig: { name: 'Dumbbell row', day: 1, note: 'Dumbbells are all you need, if yours go heavy enough. The weight is for one dumbbell. If your lower back tires first, rest one hand on a bench or sturdy chair and row one side at a time.' },
  pulldownbig: { name: 'Lat pulldown', day: 0, note: 'The same number can feel lighter or heavier on another machine, so stick to one and treat the target as approximate.' },
  squatbig: { name: 'Back squat', day: 0, note: 'Always set the safety bars. Progress slows a lot after the first few months, and that is normal. No leg press, or a very different one? Mark it as done.' },
  deadliftbig: { name: 'Deadlift', day: 1, note: 'Add weight only while your back stays flat. Lifting straps are fine if your grip gives out first.' },
  hipthrustbig: { name: 'Hip thrust', day: 0, note: 'Use a thick bar pad and a bench that cannot slide. Count a rep only when your hips reach level without arching your lower back.' },
  run5k: { name: '5 km run', day: 1, note: 'The target is 40 minutes without stopping, which is 5 km at an easy 8:00 per km. If you reach 5 km sooner, tap "I can already do this". Only one run a week is a long one, and it grows by about a tenth at a time, because big jumps in a single run are linked to more injuries.' },
  run10k: { name: '10 km run', day: 1, note: 'The target is 80 minutes, which is 10 km at 8:00 per km. The time includes the 5 km questline. Walk breaks are a normal way to build up. If you reach 10 km sooner, tap "I can already do this".' },
  rope10: { name: '10-minute jump rope', day: 0, note: 'Without a rope, make the same small hops and turn your wrists. Trips are fine if you restart straight away. Shins and calves adapt slowly, so leave a day between rope sessions.' },
  bike90: { name: 'Long bike ride', day: 0, note: 'The target is 90 minutes, roughly 20 to 28 km at a beginner\'s pace. An outdoor ride counts too: open the guide and log it. Only one ride a week is a long one.' },
  row30: { name: '5 km row', day: 1, note: 'The target is 30 minutes without stopping, which is 5 km at an easy 3:00 per 500 m. Keep the stroke rate low, around 18 to 24, and stop if your lower back hurts.' },
});
const KIDS = {}; for (const id in TREE) for (const p of TREE[id][3]) (KIDS[p] ||= []).push(id);
const SHORT = { floorpress: 'Floor press', pushdown: 'Pushdown', bench: 'Bench', dbpress: 'Shoulder press', lateral: 'Lateral raise', dbrow: 'Row', curl: 'Curl', pulldown: 'Pulldown', gobletsquat: 'Goblet squat', legpress: 'Leg press', backsquat: 'Squat', rdl: 'Romanian deadlift', deadlift: 'Deadlift', hipthrust: 'Hip thrust' };

const emptyBar = (ex, lb = imperial()) => !ex.bar ? 0 : lb ? 45 / 2.2046226 : 20;
// The nearest weight that exists, in kg.
function roundLoad(ex, kg, lb = imperial()) {
  const one = ex.hold === 'each' || ex.hold === 'one', step = lb ? (one ? 2.5 : 5) : one ? 1 : 2.5, k = lb ? 2.2046226 : 1, min = emptyBar(ex, lb) * k || step;
  return Math.max(min, Math.round(kg * k / step) * step) / k;
}
// Weight target in kg, rounded to a size that exists, or null until body weight and target set are chosen.
function loadGoal(id, s = settings()) {
  const w = TREE[id][4]?.w, ex = exOf(id); if (!w || !s.bw || !s.scale) return null;
  return roundLoad(ex, s.bw * w[s.scale === 'low' ? 1 : 0], s.units === 'imperial');
}
const nodeName = id => { const o = TREE[id][4], kg = loadGoal(id); return QUESTS[id]?.name || o?.name || (o ? `${SHORT[o.ex]} ${kg ? showW(kg) + '\u00a0' + uW() : o.w[settings().scale === 'low' ? 1 : 0] + '× body'}` : EX[id].name); };
