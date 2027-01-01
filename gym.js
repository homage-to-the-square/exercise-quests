// Equipment, and the moves that use weights, machines or bands.
//   gear: everything a move needs (see GEAR)        load: ask for a weight and remember it
//   pat: movement type, so a gym day covers the whole body        lvl: lowest starting level it is offered to
//   bar: a barbell, so never lighter than the empty bar      grow: longest session grows at most this much, once a week
//   inc: kg added after a set that felt too easy
//   hold / cable: equipment drawn on the coach (see figure.js)
const GEAR = { mat: 'Yoga mat', blocks: 'Yoga blocks', chair: 'Sturdy chair or box', dumbbells: 'Dumbbells', bands: 'Resistance band', bar: 'Pull-up bar', pole: 'Fixed, sturdy pole', sled: 'Weight sled', skierg: 'SkiErg (ski machine)', gym: 'Gym machines and barbells' };
const HOME_GEAR = Object.keys(GEAR).filter(g => !['gym', 'sled', 'skierg'].includes(g)), GYM_GEAR = Object.keys(GEAR).filter(g => !['pole', 'sled', 'skierg'].includes(g));
const gearOf = ex => [].concat(ex.gear || []);

// What the moves in exercises.js and skills.js need.
const NEEDS = { mat: 'bridge superman plank deadbug birddog hamstring lowlunge catcow child butterfly cobra hollow wristprep halfsplit splitblock split straddle sideplank fullbridge', blocks: 'splitblock sideblock lsit', chair: 'boxpike boxpistol' };
for (const g in NEEDS) for (const id of NEEDS[g].split(' ')) { const e = EXERCISES.find(e => e.id === id); e.gear = [...gearOf(e), g]; }

const HINGE = { h: [100, 91], a: 72, H: 62, f: [[118, 154], [123, 154]], t: 90 };
const RUN = [{ h: [120, 85], a: 12, f: [[146, 142], [84, 122]], d: [[104, 66], [152, 58]], t: [70, 140] }, { h: [120, 85], a: 12, f: [[84, 122], [146, 142]], d: [[152, 58], [104, 66]], t: [140, 70] }];
const HOP = [{ ...FRONT, h: [120, 88], a: 0, f: [[114, 154], [126, 154]], d: [[92, 76], [148, 76]] }, { ...FRONT, h: [120, 78], a: 0, f: [[114, 145], [126, 145]], d: [[92, 66], [148, 66]] }];
const LOAD = { cat: 'strength', unit: 'reps', sets: 3, rest: 90, base: [10, 10, 8], step: 1, load: 1, inc: 2.5 };
EXERCISES.push(
  { ...LOAD, id: 'gobletsquat', name: 'Goblet squat', pat: 'legs', gear: 'dumbbells', hold: 'one', avoid: ['knees'], works: 'Thighs, glutes and core',
    how: ['Hold one dumbbell upright against your chest.', 'Stand with feet about shoulder width.', 'Sit down between your knees with your chest tall.', 'Press through your whole foot to stand.'],
    watch: 'Keep the weight touching your chest.', easier: 'Squat down to a bench.', harder: 'Pause for two seconds at the bottom.', pose: [{ ...STAND, d: [[132, 52], [133, 53]] }, { h: [98, 126], a: 24, H: 10, f: [[118, 154], [123, 154]], d: [[130, 97], [131, 98]], t: 90 }] },
  { ...LOAD, id: 'rdl', name: 'Romanian deadlift', pat: 'legs', gear: 'dumbbells', hold: 'each', avoid: ['back'], works: 'Hamstrings and glutes', sp: 3.2,
    how: ['Stand tall with a dumbbell in each hand.', 'Soften your knees and push your hips straight back.', 'Slide the weights down your thighs, back flat.', 'Stop at a hamstring stretch, then stand tall.'],
    watch: 'It is a hip hinge, not a squat. Do not round your back.', easier: 'Lower only to your knees.', harder: 'Take three seconds to lower.', pose: [{ ...STAND, d: [[126, 85], [128, 85]] }, { ...HINGE, d: [[140, 123], [142, 123]] }] },
  { ...LOAD, id: 'backsquat', inc: 5, bar: 1, name: 'Back squat', pat: 'legs', gear: 'gym', lvl: 2, hold: 'back', rest: 150, base: [8, 8, 6], avoid: ['knees', 'back'], works: 'Thighs, glutes and trunk',
    how: ['Set the safety bars just below your lowest position.', 'Rest the bar on your upper back, not your neck.', 'Brace, then sit down between your hips.', 'Drive up with your chest and hips together.'],
    watch: 'Always use the safety bars or a spotter.', easier: 'Use an empty bar or goblet squats.', harder: 'Pause for two seconds at the bottom.', pose: [{ ...STAND, d: [[130, 44], [131, 45]] }, { h: [97, 126], a: 30, H: 12, f: [[118, 154], [123, 154]], d: [[131, 92], [132, 93]], t: 90 }] },
  { ...LOAD, id: 'legpress', inc: 5, name: 'Leg press', pat: 'legs', gear: 'gym', hold: 'sled', avoid: ['knees'], works: 'Thighs and glutes', prop: ['box', 66, 138, 42],
    how: ['Sit with your back and hips flat on the pads.', 'Put your feet shoulder width on the plate.', 'Lower until your knees are well bent.', 'Press away without locking your knees hard.'],
    watch: 'Stop before your hips curl off the seat.', easier: 'Use a shorter range.', harder: 'Take three seconds to lower.', pose: [{ h: [92, 130], a: -38, f: [[146, 93], [148, 94]], d: [[88, 128], [90, 130]], t: -10 }, { h: [92, 130], a: -38, f: [[122, 105], [124, 106]], d: [[88, 128], [90, 130]], t: -10 }] },
  { ...LOAD, id: 'hipthrust', inc: 5, bar: 1, name: 'Hip thrust', pat: 'legs', gear: 'gym', hold: 'hip', avoid: [], works: 'Glutes', prop: ['box', 34, 124, 40],
    how: ['Rest your shoulder blades on a bench.', 'Place a padded barbell across your hips.', 'Drive through your heels until your hips are level.', 'Squeeze for a second, then lower.'],
    watch: 'Tuck your chin and keep your ribs down.', easier: 'Use one dumbbell or no weight.', harder: 'Hold the top for three seconds.', pose: [{ h: [112, 144], a: -62, H: -40, f: [[156, 154], [158, 154]], d: [[104, 134], [106, 134]], t: 90 }, { h: [118, 119], a: -90, H: -65, f: [[156, 154], [158, 154]], d: [[108, 108], [110, 108]], t: 90 }] },
  { ...LOAD, id: 'bench', bar: 1, name: 'Bench press', pat: 'push', gear: 'gym', hold: 'plate', rest: 120, avoid: ['shoulders'], works: 'Chest, shoulders and triceps', prop: ['box', 52, 124, 84],
    how: ['Lie with your eyes under the bar, feet flat.', 'Pull your shoulder blades back and down.', 'Lower the bar to mid-chest, elbows slightly tucked.', 'Press up until your arms are straight.'],
    watch: 'Use safety bars or a spotter, and wrap your thumbs around the bar.', easier: 'Use the chest press machine or dumbbells.', harder: 'Pause for a second on your chest.', pose: [{ h: [126, 117], a: -90, f: [[152, 154], [154, 154]], d: [[80, 69], [81, 69]], t: 90 }, { h: [126, 117], a: -90, f: [[152, 154], [154, 154]], d: [[88, 100], [89, 100]], t: 90 }] },
  { ...LOAD, id: 'dbpress', name: 'Dumbbell shoulder press', pat: 'push', gear: 'dumbbells', hold: 'each', avoid: ['shoulders'], works: 'Shoulders and triceps',
    how: ['Hold the dumbbells at shoulder height.', 'Squeeze your glutes and brace your stomach.', 'Press straight up until your arms are straight.', 'Lower with control to your shoulders.'],
    watch: 'Do not lean back to finish a rep.', easier: 'Sit on a bench with back support.', harder: 'Press one arm at a time.', pose: [{ ...STAND, d: [[134, 34], [135, 34]] }, { ...STAND, d: [[123, -8], [126, -8]] }] },
  { ...LOAD, id: 'dbrow', name: 'Dumbbell row', pat: 'pull', gear: 'dumbbells', hold: 'each', avoid: ['back'], works: 'Upper back and biceps',
    how: ['Hinge forward with a flat back and soft knees.', 'Let the dumbbells hang under your shoulders.', 'Pull your elbows back toward your hips.', 'Lower slowly to straight arms.'],
    watch: 'Keep your body still. Do not jerk the weight.', easier: 'Rest one hand on a bench and row one side.', harder: 'Pause for a second at the top.', pose: [{ ...HINGE, d: [[144, 124], [146, 124]] }, { ...HINGE, d: [[122, 98], [124, 98]] }] },
  { ...LOAD, id: 'pulldown', name: 'Lat pulldown', pat: 'pull', gear: 'gym', hold: 'handle', cable: [130, -30], avoid: ['shoulders'], works: 'Back, building toward pull-ups', prop: ['box', 92, 127, 38],
    how: ['Lock your thighs under the pads.', 'Grip just outside shoulder width.', 'Pull the bar to your upper chest, elbows down.', 'Let it rise slowly to straight arms.'],
    watch: 'Pull in front of your face, never behind your neck.', easier: 'Use a closer, palms-up grip.', harder: 'Take three seconds on the way up.', pose: [{ h: [112, 119], a: 0, f: [[146, 154], [148, 154]], d: [[126, 25], [128, 25]], t: 90 }, { h: [112, 119], a: -6, f: [[146, 154], [148, 154]], d: [[128, 72], [130, 72]], t: 90 }] },
  { ...LOAD, id: 'cablerow', name: 'Seated cable row', pat: 'pull', gear: 'gym', hold: 'handle', cable: [214, 108], avoid: [], works: 'Mid back and biceps', prop: ['box', 62, 141, 42],
    how: ['Sit tall with your feet on the plate, knees soft.', 'Start with straight arms.', 'Pull the handle to your stomach.', 'Squeeze your shoulder blades, then reach forward slowly.'],
    watch: 'Move your arms, not your whole body.', easier: 'Use less weight and pause at your stomach.', harder: 'Hold each pull for two seconds.', pose: [{ h: [84, 133], a: 10, f: [[147, 146], [149, 146]], d: [[137, 104], [139, 104]], t: 20 }, { h: [84, 133], a: -3, f: [[147, 146], [149, 146]], d: [[102, 108], [104, 108]], t: 20 }] },
  { ...LOAD, id: 'curl', inc: 1, name: 'Biceps curl', pat: 'arms', gear: 'dumbbells', hold: 'each', rest: 60, avoid: [], works: 'Biceps',
    how: ['Stand tall, palms facing forward.', 'Keep your elbows by your ribs.', 'Curl the weights up to your shoulders.', 'Lower slowly to straight arms.'],
    watch: 'If you have to swing, the weight is too heavy.', easier: 'Curl one arm at a time.', harder: 'Take four seconds to lower.', pose: [{ ...STAND, d: [[124, 85], [126, 85]] }, { ...STAND, d: [[140, 54], [142, 54]] }] },
  { ...LOAD, id: 'pushdown', name: 'Triceps pushdown', pat: 'arms', gear: 'gym', hold: 'handle', cable: [150, -30], rest: 60, avoid: [], works: 'Triceps',
    how: ['Face the cable with elbows by your ribs.', 'Start with your forearms just above level.', 'Push down until your arms are straight.', 'Let it rise slowly.'],
    watch: 'Only your forearms move.', easier: 'Use a rope handle and less weight.', harder: 'Hold the bottom for two seconds.', pose: [{ ...STAND, d: [[143, 56], [145, 56]] }, { ...STAND, d: [[132, 83], [134, 83]] }] },
  { ...LOAD, id: 'lateral', inc: 1, name: 'Lateral raise', pat: 'arms', gear: 'dumbbells', hold: 'each', rest: 60, base: [12, 12, 12], avoid: ['shoulders'], works: 'Side shoulders',
    how: ['Hold light dumbbells by your sides.', 'Lift your arms out to the sides, elbows soft.', 'Stop at shoulder height.', 'Lower slowly.'],
    watch: 'Go light. Shrugging means the weight is too heavy.', easier: 'Bend your elbows more.', harder: 'Pause for a second at the top.', pose: [{ ...FRONT, h: [120, 86], a: 0, f: [[112, 154], [128, 154]], d: [[100, 80], [140, 80]] }, { ...FRONT, h: [120, 86], a: 0, f: [[112, 154], [128, 154]], d: [[73, 43], [167, 43]] }] },

  { id: 'treadmill', name: 'Incline treadmill walk', cat: 'cardio', unit: 'min', sets: 1, base: [8, 12, 18], step: 2, gear: 'gym', avoid: [], works: 'Heart and legs, easy on joints', prop: ['box', 58, 156, 124], sp: 1.2,
    how: ['Start flat and slow for a minute.', 'Raise the incline until your breathing picks up.', 'Walk tall and swing your arms.', 'Lower the incline for the last minute.'],
    watch: 'Holding the rails makes it much easier, so let go if you can.', easier: 'Use a lower incline.', harder: 'Add incline, not speed.', pose: [{ h: [120, 87], a: 8, f: [[144, 149], [98, 146]], d: [[104, 76], [148, 72]], t: [75, 125] }, { h: [120, 87], a: 8, f: [[98, 146], [144, 149]], d: [[148, 72], [104, 76]], t: [125, 75] }] },
  { id: 'rower', name: 'Rowing machine', cat: 'cardio', unit: 'min', sets: 1, base: [5, 8, 12], step: 1, gear: 'gym', hold: 'handle', cable: [206, 116], avoid: ['back'], works: 'Heart, legs and back', prop: ['box', 56, 150, 110], sp: 2.4,
    how: ['Strap in and slide forward with straight arms.', 'Push with your legs first.', 'Lean back slightly, then pull to your ribs.', 'Return in reverse: arms, body, legs.'],
    watch: 'Legs do most of the work. Do not yank with your back.', easier: 'Lower the damper and slow down.', harder: 'Row harder for ten strokes each minute.', pose: [{ h: [112, 140], a: 20, f: [[152, 142], [154, 142]], d: [[166, 112], [168, 112]], t: 20 }, { h: [87, 140], a: -14, f: [[152, 142], [154, 142]], d: [[98, 116], [100, 116]], t: 20 }] },
  { id: 'bike', grow: 1.2, name: 'Exercise bike', cat: 'cardio', unit: 'min', sets: 1, base: [8, 12, 18], step: 2, gear: 'gym', avoid: [], works: 'Heart and legs, low impact', prop: ['box', 92, 98, 14], sp: 1.1,
    how: ['Set the seat level with your hip bone.', 'Your knee stays slightly bent at the bottom.', 'Spin easily for a minute.', 'Add resistance until talking takes effort.'],
    watch: 'Rocking hips mean the seat is too high.', easier: 'Use less resistance.', harder: 'Go hard for 20 seconds each minute.', pose: [{ h: [100, 90], a: 28, H: 10, f: [[126, 148], [134, 116]], d: [[160, 72], [162, 73]], t: 90 }, { h: [100, 90], a: 28, H: 10, f: [[134, 116], [126, 148]], d: [[160, 72], [162, 73]], t: 90 }] },

  { id: 'bandrow', name: 'Seated band row', cat: 'strength', unit: 'reps', sets: 3, rest: 45, base: [10, 14, 18], step: 2, gear: ['bands', 'mat'], hold: 'handle', cable: [150, 146], avoid: [], works: 'Upper back and biceps',
    how: ['Sit with straight legs and loop the band around your feet.', 'Sit tall with straight arms.', 'Pull your hands to your ribs.', 'Return slowly.'],
    watch: 'Check the band for tears and keep it hooked on your feet.', easier: 'Use a lighter band.', harder: 'Shorten your grip on the band.', pose: [{ h: [84, 147], a: 8, f: [[151, 151], [152, 151]], d: [[134, 122], [136, 122]], t: 5 }, { h: [84, 147], a: -3, f: [[151, 151], [152, 151]], d: [[101, 122], [103, 122]], t: 5 }] },
  { id: 'pullapart', name: 'Band pull-apart', cat: 'strength', unit: 'reps', sets: 3, rest: 40, base: [10, 15, 20], step: 2, gear: 'bands', hold: 'band', avoid: [], works: 'Back of the shoulders',
    how: ['Hold a light band at chest height.', 'Keep your arms nearly straight.', 'Pull your hands apart until the band meets your chest.', 'Return slowly.'],
    watch: 'Keep your shoulders away from your ears.', easier: 'Hold the band wider.', harder: 'Pause for two seconds when open.', pose: [{ ...FRONT, h: [120, 86], a: 0, f: [[112, 154], [128, 154]], d: [[102, 54], [138, 54]] }, { ...FRONT, h: [120, 86], a: 0, f: [[112, 154], [128, 154]], d: [[73, 48], [167, 48]] }] },

  { id: 'blockbridge', name: 'Supported bridge on a block', cat: 'flex', unit: 'sec', sets: 2, base: [30, 45, 60], step: 5, gear: ['blocks', 'mat'], avoid: [], works: 'Front of the hips, lower back relaxed', prop: ['box', 100, 136, 18],
    how: ['Lie on your back with bent knees.', 'Lift your hips and slide a block under the flat bone at the base of your back.', 'Rest your weight on the block.', 'Breathe slowly and let your hips open.'],
    watch: 'The block goes under your pelvis, not your lower back.', easier: 'Use the block on its lowest side.', harder: 'Straighten one leg along the floor.', pose: [{ h: [112, 146], a: -88, f: [[150, 154], [152, 154]], d: [[88, 153], [90, 153]], t: 90 }, { h: [112, 129], a: -108, H: -90, f: [[150, 154], [152, 154]], d: [[96, 153], [98, 153]], t: 90 }] },
  { id: 'blockfold', name: 'Forward fold on blocks', cat: 'flex', unit: 'sec', sets: 2, base: [20, 30, 45], step: 5, gear: 'blocks', avoid: ['back'], works: 'Hamstrings and calves', prop: ['box', 116, 136, 18],
    how: ['Stand with a block in front of each foot.', 'Hinge at your hips with a long back.', 'Rest your hands on the blocks.', 'Straighten your knees only as far as is comfortable.'],
    watch: 'Keep a soft bend if you feel it behind your knees.', easier: 'Stand the blocks on their tallest side.', harder: 'Turn the blocks to their lowest side.', pose: [{ ...STAND, d: [[126, 85], [128, 85]] }, { h: [92, 88], a: 118, H: 110, f: [[102, 154], [106, 154]], d: [[124, 134], [126, 134]], t: 90 }] },
  { id: 'stepup', name: 'Chair step-up', cat: 'strength', unit: 'reps', sets: 3, rest: 45, base: [6, 9, 12], step: 1, side: 1, gear: 'chair', avoid: ['knees'], works: 'Thighs, glutes and balance', prop: ['box', 118, 126, 40],
    how: ['Put the chair or box against a wall so it cannot slide.', 'Place one whole foot on it.', 'Lean forward slightly and stand up tall.', 'Lower slowly with the same leg.'],
    watch: 'Push with the top foot. Do not bounce off the floor.', easier: 'Use a lower step.', harder: 'Take three seconds to lower.', pose: [{ h: [102, 90], a: 10, f: [[132, 125], [100, 154]], d: [[116, 82], [104, 86]], t: 90 }, { h: [134, 58], a: 2, f: [[134, 125], [128, 122]], d: [[140, 54], [130, 56]], t: 90 }] },
  { id: 'inclinepush', name: 'Incline push-up', cat: 'strength', unit: 'reps', sets: 3, rest: 45, base: [8, 12, 16], step: 1, gear: 'chair', avoid: ['wrists', 'shoulders'], works: 'Chest, shoulders and triceps', prop: ['box', 140, 122, 40],
    how: ['Put the chair or box against a wall so it cannot slide.', 'Place your hands on the edge, body in one line.', 'Lower your chest toward the edge.', 'Push back to straight arms.'],
    watch: 'Do not let your hips sag.', easier: 'Use a kitchen counter.', harder: 'Move to push-ups on the floor.', pose: [{ h: [107, 108], a: 56, f: [[52, 154], [54, 154]], d: [[150, 121], [152, 121]], t: 60 }, { h: [106, 119], a: 68, f: [[52, 154], [54, 154]], d: [[150, 121], [152, 121]], t: 60 }] },

  { ...LOAD, id: 'deadlift', inc: 5, name: 'Deadlift', pat: 'legs', gear: 'gym', lvl: 2, bar: 1, hold: 'plate', rest: 150, base: [8, 8, 6], avoid: ['back'], works: 'Glutes, hamstrings, back and grip',
    how: ['Stand with the bar over the middle of your feet.', 'Push your hips back, grip the bar, then bend your knees until your shins touch it.', 'Brace with a flat back and pull until the bar feels tight.', 'Push the floor away and stand tall, then lower the bar close to your legs.'],
    watch: 'Keep the bar against your legs. End the set if you cannot keep your back flat.', easier: 'Raise the bar on blocks, or use a trap bar.', harder: 'Lower the weight a little and pause for a second just below your knees.', pose: [{ h: [96, 116], a: 58, H: 48, f: [[118, 154], [123, 154]], d: [[133, 137], [135, 137]], t: 90 }, { ...STAND, d: [[127, 86], [129, 86]] }] },
  { ...LOAD, id: 'floorpress', name: 'Dumbbell floor press', pat: 'push', gear: 'dumbbells', hold: 'each', avoid: ['shoulders'], works: 'Chest, triceps and front shoulders',
    how: ['Sit with a dumbbell on each thigh, then lie back slowly with bent knees.', 'Press the dumbbells up over your chest until your arms are straight.', 'Lower until your upper arms gently touch the floor, elbows about 45 degrees from your sides.', 'Press back up. After the last rep, lower the weights to your sides.'],
    watch: 'Do not drop your elbows onto the floor.', easier: 'Press one light dumbbell with both hands.', harder: 'Pause for a second with your arms on the floor.', pose: [{ h: [122, 146], a: -88, f: [[158, 154], [160, 154]], d: [[78, 98], [80, 98]], t: 90 }, { h: [122, 146], a: -88, f: [[158, 154], [160, 154]], d: [[88, 126], [90, 126]], t: 90 }] },

  { id: 'walkrun', name: 'Walk/run intervals', cat: 'cardio', skill: 1, unit: 'sec', sets: 5, rest: 100, base: [60, 90, 120], step: 15, avoid: ['knees', 'impact'], works: 'Heart, legs and getting shins and calves used to running', sp: .7,
    how: ['Warm up with the easy walk below.', 'Run for the time shown, slowly enough to talk.', 'Walk for 90 seconds to two minutes, then repeat.', 'Walk for five minutes to finish.'],
    watch: 'Most people start too fast. Slow down before you cut the run short, and stop for sharp or worsening pain.', easier: 'Make each run 30 seconds, or walk fast instead.', harder: 'Shorten the walk breaks to one minute.', pose: RUN },
  { id: 'run', name: 'Easy run', cat: 'cardio', skill: 1, unit: 'min', sets: 1, base: [8, 12, 20], step: 2, grow: 1.1, avoid: ['knees', 'impact'], works: 'Heart, lungs and leg endurance', sp: .7,
    how: ['Warm up with the easy walk below.', 'Settle into a pace where you can speak in sentences.', 'Take short, quick, quiet steps.', 'Walk for five minutes to cool down.'],
    watch: 'Take a rest day between runs, and lengthen only one run a week.', easier: 'Add a one-minute walk break every five minutes.', harder: 'Run the last five minutes slightly faster.', pose: RUN },
  { id: 'rope', name: 'Jump rope rounds', cat: 'cardio', skill: 1, unit: 'sec', sets: 5, rest: 45, base: [20, 30, 45], step: 5, hold: 'rope', avoid: ['knees', 'impact'], works: 'Heart, calves and coordination', sp: .5,
    how: ['Stand tall with your elbows close to your ribs.', 'Turn the rope with your wrists, not your arms.', 'Hop just high enough to clear it.', 'Land softly on the balls of your feet with your knees slightly bent.'],
    watch: 'Sore shins or Achilles tendons mean you need more rest days.', easier: 'Make the same small hops without a rope, or step side to side.', harder: 'Alternate feet as if jogging.', pose: HOP },
  { id: 'ropelong', name: 'Steady jump rope', cat: 'cardio', skill: 1, unit: 'min', sets: 1, base: [2, 3, 5], step: 1, hold: 'rope', avoid: ['knees', 'impact'], works: 'Heart, calves and rhythm', sp: .5,
    how: ['Do two easy 30-second rounds to warm up.', 'Start slower than feels necessary.', 'Keep your hops low and your shoulders loose.', 'If you trip, restart straight away and keep the clock running.'],
    watch: 'Stop if your landings get loud, your calves cramp or your shins hurt.', easier: 'Hop without a rope, or rest for 15 seconds each minute.', harder: 'Switch between two-foot hops and alternating feet.', pose: HOP },
);
