// The most times a week each move comes up. Coaching custom and judgment, so edit freely. New moves need a line here too.
// Lowering slowly, heavy pulls from the floor and hard landings need the longest rest. Easy stretches and balance need none.
const OFTEN = Object.fromEntries(Object.entries({
  2: 'sledpush sledpull negpull negmu deadlift broadburpee racemix skater squatjump broadjump splitjump onehop tuckjump pushoff',
  3: `squat pushup inclinepush lunge stepup wallsit pullup c2b muscleup bardip kneeraise legraise tucklever lever boxpistol pistol boxpike wallwalk flaglean tuckflag onelegflag straddleflag flag
    gobletsquat rdl backsquat legpress hipthrust bench floorpress dbpress dbrow pulldown cablerow bandrow curl pushdown lateral carry squatpress loadlunge hill cablepull skirope onelegbridge splitsquat
    fullbridge heelpress leglift kneepress pancake sidepulse sideflow walkrun run runkm rope ropelong fastsquat fastpush stick pogo aswitch`,
  4: `bridge superman calf pullapart hang hollow lsit sideplank chairpose warrior2 crow crowlift sidecrow wallhold toepull handstand jacks highknees climbers rower ski row1k ski1k sideleg
    halfsplit couch splithigh splitblock splitcushion split frog cossack straddle halfstraddle sideblock sidesplit pigeon`,
  5: 'plank deadbug birddog boxing hinge warrior3 dancer yogisquat sunsal',
  7: 'walk treadmill bike oneleg march treepose wristprep fold hamstring lowlunge catcow child downdog walldog butterfly cobra sidebend blockbridge blockfold halfsun seatedtwist quadstand figfour',
}).flatMap(([n, ids]) => ids.split(/\s+/).map(id => [id, +n])));

const apart = id => Math.floor(7 / OFTEN[id]);   // days from one time to the next: 3 for twice a week, 2 for three times
// Nearly the same work, so together they get a day off in between and at most three days a week.
const KIN = Object.fromEntries(['deadlift rdl', 'bench floorpress', 'walkrun run runkm racemix', 'rope ropelong'].map(x => x.split(' ')).flatMap(ids => ids.map(id => [id, ids])));
const logged = (id, r) => Object.values(r.l).some(l => [EX[id].name, TIMED[id]].some(n => n?.toLowerCase() === l.name.toLowerCase()));
// Days since each time you did any of these in the week before a day, as a quest or on the Lifts page. 0 is a set logged that day.
const lately = (ids, day) => [0, 1, 2, 3, 4, 5, 6].filter(i => { const r = H.days[shift(day, -i)]; return r && ids.some(id => i && r.q[id] || logged(id, r)); });
const rested = (id, day) => { if (OFTEN[id] === 7) return true; const l = lately([id], day), k = KIN[id] ? lately(KIN[id], day) : []; return l.length < OFTEN[id] && !(l[0] < apart(id)) && k.length < 3 && !(k[0] < 2); };
const howOften = id => OFTEN[id] === 7 ? 'Any day is fine.' : `Up to ${OFTEN[id]} times a week${{ 2: ', with at least two days off in between', 3: ', not two days in a row' }[OFTEN[id]] || ''}.${KIN[id] ? ` ${KIN[id].filter(i => i !== id).map(i => EX[i].name).join(' and ')} use${KIN[id].length > 2 ? '' : 's'} the same muscles, so they share their rest days.` : ''}`;
// For the guide: when a move you did a lot lately comes back.
function restNote(id, day) {
  if (day !== today() || rested(id, day)) return ''; let n = 1; while (!rested(id, shift(day, n))) n++;
  return ` You have done ${KIN[id] ? 'this kind of work' : 'it'} enough lately, so let it rest until ${n === 1 ? 'tomorrow' : nice(shift(day, n), { weekday: 'long' })}.`;
}
