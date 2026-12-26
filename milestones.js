// The strength and cardio trees. One exercise can appear at several milestones, so each line is:
//   id, exercise, target per set, x, y, moves it builds on, typical weeks [new to this, already fit], then
//   for weights: target as a share of body weight (dumbbells: for one dumbbell)      for cardio: a name
// Load targets and weeks are judgment, checked against strength tables and beginner plans. Edit them freely.
const TREES = { cal: { name: 'Calisthenics', hub: [620, 540], size: [1210, 1120] }, strength: { name: 'Strength', hub: [742, 729], size: [1613, 1485] }, cardio: { name: 'Cardio', hub: [560, 480], size: [1190, 860] } };
for (const [id, ex, n, x, y, needs, weeks, w] of [
  ['floor1', 'floorpress', 10, 614, 629, [], [4, 1], .15], ['floor2', 'floorpress', 10, 499, 646, ['floor1'], [16, 6], .21], ['floor3', 'floorpress', 10, 387, 685, ['floor2'], [40, 28], .3], ['floorstrong', 'floorpress', 10, 256, 648, ['floor3'], [95, 85], .41],
  ['pushdown1', 'pushdown', 10, 602, 508, ['floor1'], [8, 3], .28], ['pushdown2', 'pushdown', 10, 603, 373, ['pushdown1'], [20, 12], .37], ['pushdown3', 'pushdown', 10, 489, 311, ['pushdown2'], [44, 36], .5], ['pushdownstrong', 'pushdown', 10, 359, 276, ['pushdown3'], [75, 68], .65],
  ['bench1', 'bench', 8, 488, 538, ['floor1'], [12, 3], .5], ['bench2', 'bench', 8, 490, 429, ['bench1', 'pushdown1'], [36, 16], .7], ['benchbig', 'bench', 5, 359, 462, ['bench2'], [36, 30], .9], ['bench3', 'bench', 5, 231, 497, ['benchbig'], [44, 38], 1], ['bench4', 'bench', 5, 230, 387, ['bench3'], [60, 54], 1.12], ['benchstrong', 'bench', 5, 100, 422, ['bench4'], [80, 74], 1.25],
  ['press1', 'dbpress', 10, 727, 623, [], [4, 0], .1], ['press2', 'dbpress', 10, 714, 515, ['press1'], [12, 3], .15], ['press3', 'dbpress', 8, 748, 404, ['press2', 'lateral1'], [26, 14], .225], ['pressbig', 'dbpress', 8, 733, 257, ['press3'], [38, 26], .275], ['press4', 'dbpress', 8, 732, 110, ['pressbig'], [40, 34], .31], ['press5', 'dbpress', 8, 852, 110, ['press4'], [50, 44], .345], ['pressstrong', 'dbpress', 8, 981, 137, ['press5'], [62, 56], .38],
  ['lateral1', 'lateral', 12, 827, 513, ['press1'], [8, 3], .065], ['lateral2', 'lateral', 12, 861, 404, ['lateral1'], [26, 18], .09], ['lateral3', 'lateral', 12, 864, 293, ['lateral2'], [48, 40], .125], ['lateralstrong', 'lateral', 12, 992, 332, ['lateral3'], [75, 68], .165],
  ['row1', 'dbrow', 10, 839, 630, [], [3, 0], .125], ['row2', 'dbrow', 10, 953, 657, ['row1'], [12, 4], .2], ['row3', 'dbrow', 8, 1066, 620, ['row2', 'curl1'], [24, 14], .275], ['rowbig', 'dbrow', 8, 1197, 582, ['row3'], [36, 26], .35], ['row4', 'dbrow', 8, 1327, 619, ['rowbig'], [40, 32], .4], ['row5', 'dbrow', 8, 1381, 509, ['row4'], [52, 46], .46], ['rowstrong', 'dbrow', 8, 1513, 534, ['row5'], [70, 64], .53],
  ['curl1', 'curl', 10, 952, 549, ['row1'], [10, 3], .11], ['curl2', 'curl', 10, 1067, 510, ['curl1'], [22, 14], .145], ['curl3', 'curl', 10, 1124, 402, ['curl2'], [44, 36], .19], ['curlstrong', 'curl', 10, 1252, 378, ['curl3'], [80, 72], .25],
  ['pulldown1', 'pulldown', 10, 832, 738, [], [4, 0], .35], ['pulldown2', 'pulldown', 10, 948, 765, ['pulldown1'], [24, 8], .55], ['pulldownbig', 'pulldown', 8, 1082, 766, ['pulldown2'], [40, 28], .75], ['pulldown3', 'pulldown', 8, 1214, 771, ['pulldownbig'], [36, 32], .85], ['pulldown4', 'pulldown', 8, 1326, 806, ['pulldown3'], [50, 45], .97], ['pulldownstrong', 'pulldown', 8, 1458, 776, ['pulldown4'], [70, 64], 1.1],
  ['goblet1', 'gobletsquat', 10, 638, 742, [], [3, 0], .15], ['goblet2', 'gobletsquat', 10, 522, 755, ['goblet1'], [6, 2], .3], ['goblet3', 'gobletsquat', 10, 402, 797, ['goblet2'], [22, 15], .4], ['gobletstrong', 'gobletsquat', 10, 273, 832, ['goblet3'], [38, 30], .5],
  ['legpress1', 'legpress', 10, 687, 855, [], [6, 2], 1.4], ['legpress2', 'legpress', 10, 700, 969, ['legpress1'], [16, 10], 1.8], ['legpress3', 'legpress', 10, 650, 1092, ['legpress2'], [30, 22], 2.25], ['legpressstrong', 'legpress', 10, 522, 1133, ['legpress3'], [52, 42], 2.8],
  ['squat1', 'backsquat', 8, 575, 863, ['goblet2'], [4, 2], .6], ['squat2', 'backsquat', 5, 587, 972, ['squat1', 'legpress1'], [15, 10], 1], ['squatbig', 'backsquat', 5, 446, 944, ['squat2'], [32, 24], 1.25], ['squat3', 'backsquat', 5, 317, 983, ['squatbig'], [45, 36], 1.4], ['squat4', 'backsquat', 5, 238, 1094, ['squat3'], [60, 52], 1.55], ['squatstrong', 'backsquat', 5, 366, 1136, ['squat4'], [90, 80], 1.75],
  ['rdl1', 'rdl', 10, 801, 847, [], [3, 0], .15], ['rdl2', 'rdl', 10, 814, 983, ['rdl1'], [5, 2], .25], ['rdl3', 'rdl', 10, 883, 1091, ['rdl2'], [14, 8], .32], ['rdl4', 'rdl', 10, 996, 1146, ['rdl3'], [26, 18], .4], ['rdlstrong', 'rdl', 10, 1129, 1132, ['rdl4'], [44, 34], .5],
  ['deadlift1', 'deadlift', 5, 768, 1097, ['rdl2'], [4, 2], .75], ['deadlift2', 'deadlift', 5, 746, 1207, ['deadlift1'], [12, 8], 1.2], ['deadliftbig', 'deadlift', 5, 755, 1355, ['deadlift2'], [30, 22], 1.5], ['deadlift3', 'deadlift', 5, 884, 1330, ['deadliftbig'], [40, 32], 1.65], ['deadlift4', 'deadlift', 5, 1003, 1283, ['deadlift3'], [55, 47], 1.8], ['deadliftstrong', 'deadlift', 5, 1133, 1316, ['deadlift4'], [90, 78], 2],
  ['hipthrust1', 'hipthrust', 10, 915, 873, ['rdl1'], [3, 1], .5], ['hipthrust2', 'hipthrust', 10, 926, 981, ['hipthrust1'], [10, 6], 1], ['hipthrustbig', 'hipthrust', 8, 1055, 948, ['hipthrust2'], [18, 13], 1.3], ['hipthrust3', 'hipthrust', 8, 1183, 929, ['hipthrustbig'], [26, 20], 1.5], ['hipthrust4', 'hipthrust', 8, 1296, 971, ['hipthrust3'], [40, 32], 1.75], ['hipthruststrong', 'hipthrust', 8, 1428, 986, ['hipthrust4'], [64, 54], 2],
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
  // The strong versions: what a dedicated lifter reaches after several years. after: listed once that questline is done.
  benchstrong: { name: 'Strong bench press', day: 0, after: 'benchbig', note: 'Always set the safety bars or have a spotter, and stop each set with a rep in hand. Back off if the front of your shoulder hurts.' },
  pressstrong: { name: 'Strong shoulder press', day: 1, after: 'pressbig', note: 'The weight is for one dumbbell, and the last steps go beyond most home sets. Bring the dumbbells up from your knees one at a time. Sitting with back support counts.' },
  rowstrong: { name: 'Strong dumbbell row', day: 1, after: 'rowbig', note: 'The weight is for one dumbbell, and the last steps go beyond most home sets. Row one side at a time with your free hand on a bench. Straps are fine.' },
  pulldownstrong: { name: 'Strong lat pulldown', day: 0, after: 'pulldownbig', note: 'Pull to your upper chest without swinging, with the thigh pads locked down. Compare only on one machine. If the stack runs out, weighted pull-ups are the natural swap, so mark the step as done.' },
  squatstrong: { name: 'Strong back squat', day: 0, after: 'squatbig', note: 'Always set the safety bars. End a set when your depth or back position slips. Stalls of several weeks are normal at this level.' },
  deadliftstrong: { name: 'Strong deadlift', day: 1, after: 'deadliftbig', note: 'Go heavy about once a week, and end the set when your back is no longer flat. Straps are fine.' },
  hipthruststrong: { name: 'Strong hip thrust', day: 0, after: 'hipthrustbig', note: 'Use a thick bar pad and a bench that cannot slide. Count a rep only at full hip height without arching your lower back.' },
  floorstrong: { name: 'Strong floor press', day: 0, note: 'The weight is for one dumbbell. Getting heavy dumbbells into place is the risky part, so roll back with them from your hips or ask someone to hand them over.' },
  pushdownstrong: { name: 'Strong triceps', day: 0, note: 'Keep your elbows by your sides. If you have to lean onto the bar, it is too heavy. Compare only on one machine.' },
  lateralstrong: { name: 'Strong side shoulders', day: 1, note: 'The weight is for one dumbbell, lifted without a swing. Each dumbbell size is a big jump here, so build up to 15 reps before you go heavier.' },
  curlstrong: { name: 'Strong biceps', day: 1, note: 'The weight is for one dumbbell, lifted without leaning back. Ease off if the inside of your elbow aches.' },
  legpressstrong: { name: 'Strong leg press', day: 0, note: 'Sleds differ a lot, so stay on one machine and treat the target as approximate. Do not let your hips curl off the seat or lock your knees hard.' },
  rdlstrong: { name: 'Strong Romanian deadlift', day: 1, note: 'The weight is for one dumbbell, and the last steps go beyond most home sets. Stop at a hamstring stretch with a flat back. Straps are fine.' },
  gobletstrong: { name: 'Strong goblet squat', day: 0, note: 'Your arms and upper back give out before your legs. If your upper back rounds, move on to back squats.' },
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
// Weight target in kg, rounded to a size that exists, or null until body weight is entered.
function loadGoal(id, s = settings()) {
  const w = TREE[id][4]?.w, ex = exOf(id); if (!w || !s.bw) return null;
  return roundLoad(ex, s.bw * w, s.units === 'imperial');
}
const nodeName = id => { const o = TREE[id][4], kg = loadGoal(id); return QUESTS[id]?.name || o?.name || (o ? `${SHORT[o.ex]} ${kg ? showW(kg) + '\u00a0' + uW() : o.w + '× body'}` : EX[id].name); };
