// Skill moves for the tree in tree.js, and the lift log's exercise list.
// prop draws equipment: ['bar', x, y] · ['pole', x] · ['wall', x] · ['box', x, y, width]
const BAR = ['bar', 128, 20];
const HANG = { h: [122, 116], a: 0, f: [[102, 146], [105, 147]], d: [[127, 20], [129, 20]], t: 230 };
const PULLED = { h: [108, 68], a: 6, H: 0, f: [[92, 100], [95, 101]], d: [[128, 20], [130, 20]], t: 230 };
const MUBAR = ['bar', 130, 10], MUVB = '-24 -78 288 246';
const MULOW = { h: [122, 106], a: 2, f: [[104, 138], [107, 139]], d: [[130, 10], [131, 10]], t: 230 };
const MUHIGH = { h: [118, 9], a: 9, f: [[108, 75], [111, 76]], d: [[130, 10], [131, 10]], t: 170 };
const BAR2 = ['bar', 146, 20], LEVERHANG = { h: [146, 116], a: 0, k: [1, 1], f: [[128, 147], [130, 148]], d: [[146, 20], [147, 20]], t: 230 };
const LEVERTUCK = { h: [98, 68], a: 90, k: [-1, -1], f: [[78, 42], [80, 42]], d: [[146, 20], [147, 20]], t: -60 };
const GRIP = [[190, 128], [190, 60]], POLE = ['pole', 190];
const SIDEWAYS = { h: [108, 94], a: 90, d: GRIP, t: -90 };
const TUCK = { ...SIDEWAYS, f: [[114, 124], [116, 122]], t: 200 };
const WALL = ['wall', 60];
const ONWALL = { h: [94, 60], a: 173, f: [[84, -7], [86, -7]], d: [[104, 156], [106, 156]], t: -10 };

EXERCISES.push(
  { id: 'hang', name: 'Dead hang', cat: 'strength', skill: 1, gear: 'bar', unit: 'sec', sets: 3, rest: 60, base: [10, 20, 30], step: 5, avoid: ['shoulders'], works: 'Grip and shoulders', prop: BAR, sp: 5,
    how: ['Grip the bar just outside shoulder width.', 'Hang with straight arms and calm breathing.', 'Pull your shoulders slightly down, away from your ears.', 'Step down before your grip fails.'],
    watch: 'Shoulders stay gently active instead of being jammed by your ears.', easier: 'Keep your toes on a chair to take some weight.', harder: 'Shrug your shoulder blades down and up with straight arms.', pose: [HANG, { ...HANG, h: [122, 111] }] },
  { id: 'negpull', name: 'Slow-lower pull-up', cat: 'strength', skill: 1, gear: 'bar', unit: 'reps', sets: 3, rest: 90, base: [2, 3, 4], step: 1, avoid: ['shoulders'], works: 'Back and biceps', prop: BAR, sp: 6,
    how: ['Step on a chair so your chin starts above the bar.', 'Take your feet off and hold for a second.', 'Lower for three to five seconds until your arms are straight.', 'Step back up. Do not pull yourself up.'],
    watch: 'End the set when you can no longer control the drop.', easier: 'Keep one foot lightly on the chair.', harder: 'Lower for eight seconds.', pose: [PULLED, HANG] },
  { id: 'pullup', name: 'Pull-up', cat: 'strength', skill: 1, gear: 'bar', unit: 'reps', sets: 3, rest: 120, base: [1, 3, 6], step: 1, avoid: ['shoulders'], works: 'Back and biceps', prop: BAR, sp: 3.2,
    how: ['Start from a dead hang, palms facing away.', 'Pull your shoulder blades down first.', 'Drive your elbows to your ribs until your chin clears the bar.', 'Lower all the way to straight arms.'],
    watch: 'No kicking. Full range beats extra reps.', easier: 'Loop a strong band under one foot.', harder: 'Pause for two seconds at the top.', pose: [HANG, PULLED] },
  { id: 'c2b', name: 'Chest-to-bar pull-up', cat: 'strength', skill: 1, gear: 'bar', unit: 'reps', sets: 3, rest: 120, base: [1, 2, 3], step: 1, avoid: ['shoulders'], works: 'Explosive pulling', prop: BAR, sp: 2.6,
    how: ['Start from a still hang.', 'Pull as fast as you can.', 'Lean back slightly and bring the bar to your chest.', 'Lower with control.'],
    watch: 'Speed comes from the pull, not from swinging your legs.', easier: 'Use a light band and keep the speed.', harder: 'Pull the bar to your lower ribs.', pose: [HANG, { h: [100, 57], a: 14, H: 0, f: [[92, 92], [95, 93]], d: [[128, 20], [130, 20]], t: 230 }] },
  { id: 'bardip', name: 'Straight-bar dip', cat: 'strength', skill: 1, gear: 'bar', unit: 'reps', sets: 3, rest: 120, base: [2, 4, 7], step: 1, avoid: ['shoulders', 'wrists'], works: 'Chest, triceps and shoulders', prop: ['bar', 130, 70],
    how: ['Support yourself on top of a bar with straight arms.', 'Lean your chest forward over the bar.', 'Lower until the bar touches your lower chest.', 'Press back up to locked arms.'],
    watch: 'Stop higher if the front of your shoulder pinches.', easier: 'Only do the slow lowering part.', harder: 'Pause with the bar at your chest.', pose: [{ h: [118, 69], a: 10, f: [[98, 130], [101, 131]], d: [[130, 70], [131, 70]], t: 200 }, { h: [110, 98], a: 34, f: [[80, 134], [83, 136]], d: [[130, 70], [131, 70]], t: 220 }] },
  { id: 'negmu', name: 'Slow-lower muscle-up', cat: 'strength', skill: 1, gear: 'bar', unit: 'reps', sets: 3, rest: 150, base: [1, 1, 2], step: 1, avoid: ['shoulders', 'wrists'], works: 'The transition over the bar', prop: MUBAR, vb: MUVB, sp: 7,
    how: ['Start in a straight-arm support on top of the bar.', 'Lower into the bottom of the dip, bar tight to your body.', 'Roll your elbows slowly behind and under the bar.', 'Lower the rest of the way to a hang.'],
    watch: 'The roll-over is the hard part, so go slowest there. A thumb-over grip helps.', easier: 'Use a low bar with your feet on the floor.', harder: 'Pause for two seconds halfway through the roll-over.', pose: [MUHIGH, MULOW] },
  { id: 'muscleup', name: 'Muscle-up', cat: 'strength', skill: 1, gear: 'bar', unit: 'reps', sets: 3, rest: 180, base: [1, 1, 1], step: 1, avoid: ['shoulders', 'wrists'], works: 'Whole upper body', prop: MUBAR, vb: MUVB, sp: 3.6,
    how: ['Hang with a thumb-over grip and lean back a little.', 'Pull hard toward your lower chest.', 'As the bar passes your chest, throw your chest over it.', 'Press out to straight arms.'],
    watch: 'Both elbows go over together. Stop if one side lags or your shoulder hurts.', easier: 'Use a band, or jump from a box.', harder: 'Start each rep from a dead stop.', pose: [MULOW, MUHIGH] },
  { id: 'hollow', name: 'Hollow hold', cat: 'strength', skill: 1, unit: 'sec', sets: 3, rest: 40, base: [10, 20, 35], step: 5, avoid: [], works: 'The body line behind most of the big skills', sp: 5,
    how: ['Lie on your back with arms overhead.', 'Press your lower back into the floor.', 'Lift your shoulders and straight legs a little.', 'Hold a shallow banana shape and breathe.'],
    watch: 'If your lower back lifts, raise your legs higher.', easier: 'Bend your knees toward your chest.', harder: 'Rock gently without losing the shape.', pose: [{ h: [112, 152], a: -90, f: [[178, 153], [178, 153]], d: [[18, 150], [18, 151]], t: 60 }, { h: [112, 152], a: -72, H: -62, f: [[177, 136], [177, 137]], d: [[22, 116], [23, 118]], t: 60, c: 4 }] },

  { id: 'kneeraise', name: 'Hanging knee raise', cat: 'strength', skill: 1, gear: 'bar', unit: 'reps', sets: 3, rest: 75, base: [4, 7, 10], step: 1, avoid: ['shoulders'], works: 'Lower abs and hip flexors', prop: BAR, sp: 3,
    how: ['Hang from the bar with active shoulders.', 'Curl your knees up toward your chest.', 'Tip your pelvis up at the top.', 'Lower slowly without swinging.'],
    watch: 'If you swing, pause at the bottom before each rep.', easier: 'Lie on the floor and curl your knees in.', harder: 'Hold the top for two seconds.', pose: [HANG, { ...HANG, f: [[150, 141], [152, 141]], t: 110 }] },
  { id: 'legraise', name: 'Hanging leg raise', cat: 'strength', skill: 1, gear: 'bar', unit: 'reps', sets: 3, rest: 90, base: [2, 4, 7], step: 1, avoid: ['shoulders', 'back'], works: 'Whole front of the core', prop: BAR, sp: 3.4,
    how: ['Hang still with straight legs.', 'Lift your legs together to hip height.', 'Round your lower back slightly at the top.', 'Lower for three seconds.'],
    watch: 'Go back to bent knees if your lower back arches or aches.', easier: 'Bend your knees a little.', harder: 'Lift your toes toward the bar.', pose: [HANG, { ...HANG, f: [[189, 108], [189, 110]], t: 20 }] },
  { id: 'lsit', name: 'L-sit on blocks', cat: 'strength', skill: 1, unit: 'sec', sets: 4, rest: 75, base: [4, 7, 10], step: 1, avoid: ['wrists', 'shoulders'], works: 'Abs, hip flexors and triceps', prop: ['box', 100, 142, 22], sp: 5,
    how: ['Sit between two sturdy blocks with your hands on them.', 'Lock your arms and push your shoulders down.', 'Lift your hips, then your straight legs.', 'Hold with your toes pointed.'],
    watch: 'Use blocks that cannot slide or tip.', easier: 'Keep your knees tucked to your chest.', harder: 'Lift your heels above your hips.', pose: [{ h: [108, 151], a: 2, f: [[175, 154], [175, 154]], d: [[111, 142], [113, 142]], t: 60 }, { h: [110, 142], a: 0, f: [[177, 139], [177, 140]], d: [[111, 142], [113, 142]], t: 70 }] },

  { id: 'tucklever', name: 'Tuck front lever', cat: 'strength', skill: 1, gear: 'bar', unit: 'sec', sets: 4, rest: 90, base: [3, 5, 8], step: 1, avoid: ['shoulders'], works: 'Lats and core', prop: BAR2, sp: 4.5,
    how: ['Hang with straight arms.', 'Pull your shoulders down and back.', 'Lift your hips until your back is level, knees tucked.', 'Hold, then lower slowly.'],
    watch: 'Arms stay straight. Bent elbows turn it into a row.', easier: 'Keep your hips lower.', harder: 'Move your knees away from your chest.', pose: [LEVERHANG, LEVERTUCK] },
  { id: 'lever', name: 'Front lever', cat: 'strength', skill: 1, gear: 'bar', unit: 'sec', sets: 4, rest: 150, base: [1, 2, 3], step: 1, avoid: ['shoulders'], works: 'Whole back and core', prop: BAR2, sp: 5,
    how: ['Start in a steady tuck front lever.', 'Extend one leg, then the other.', 'Squeeze your glutes and point your toes.', 'Hold one straight, level line.'],
    watch: 'Tuck again as soon as your hips drop.', easier: 'Keep one knee tucked.', harder: 'Lower into it slowly from upside down.', pose: [LEVERTUCK, { ...LEVERTUCK, f: [[31, 66], [31, 68]], t: -90 }] },
  { id: 'boxpistol', name: 'One-leg sit to chair', cat: 'strength', skill: 1, unit: 'reps', sets: 3, side: 1, rest: 60, base: [3, 5, 7], step: 1, avoid: ['knees'], works: 'One-leg strength', prop: ['box', 68, 134, 40],
    how: ['Stand on one leg in front of a sturdy chair.', 'Hold the other leg out ahead.', 'Sit back slowly until you touch the seat.', 'Stand up on the same leg.'],
    watch: 'Keep your heel down and your knee over your toes.', easier: 'Use a higher seat or both hands on a support.', harder: 'Use a lower seat.', pose: [{ h: [118, 87], a: 4, f: [[162, 136], [121, 154]], d: [[158, 60], [160, 62]], t: [60, 90] }, { h: [92, 125], a: 28, H: 12, f: [[158, 128], [122, 154]], d: [[160, 90], [162, 92]], t: [40, 90] }] },
  { id: 'pistol', name: 'Pistol squat', cat: 'strength', skill: 1, unit: 'reps', sets: 3, side: 1, rest: 90, base: [1, 2, 3], step: 1, avoid: ['knees'], works: 'Leg strength, ankles and balance',
    how: ['Stand on one leg, arms reaching forward.', 'Extend the other leg in front.', 'Lower all the way with your heel flat.', 'Drive back up without touching down.'],
    watch: 'Stop higher if your heel lifts or your knee hurts.', easier: 'Hold a door frame, or stand on a small wedge.', harder: 'Pause for two seconds at the bottom.', pose: [{ h: [118, 87], a: 4, f: [[162, 136], [121, 154]], d: [[158, 60], [160, 62]], t: [60, 90] }, { h: [98, 136], a: 36, H: 12, f: [[164, 138], [122, 154]], d: [[168, 92], [170, 94]], t: [40, 90] }] },
  { id: 'fullbridge', name: 'Full backbend', cat: 'flex', skill: 1, unit: 'sec', sets: 3, rest: 60, base: [5, 10, 15], step: 5, avoid: ['wrists', 'shoulders', 'back'], works: 'Shoulders, spine and hips', sp: 5,
    how: ['Lie on your back, feet flat and hands beside your ears.', 'Press your hips up first.', 'Push through your hands and lift your head clear.', 'Lower slowly, chin tucked.'],
    watch: 'Spread the bend over your shoulders and hips, not only your lower back.', easier: 'Put your hands on a low, stable step.', harder: 'Straighten your legs a little.', pose: [{ h: [118, 150], a: -90, f: [[160, 154], [162, 154]], d: [[56, 156], [58, 156]], t: 90 }, { h: [124, 98], a: -115, H: -165, c: -7, f: [[160, 154], [162, 154]], d: [[66, 157], [68, 157]], t: 90 }] },

  { id: 'wristprep', name: 'Wrist rocks', cat: 'flex', skill: 1, unit: 'reps', sets: 2, base: [10, 12, 15], step: 1, avoid: ['wrists'], works: 'Wrists, ready for handstands', sp: 3.2,
    how: ['Kneel on hands and knees, fingers forward.', 'Rock your shoulders slowly past your hands.', 'Return, then turn your fingers out to the sides.', 'Repeat with light pressure.'],
    watch: 'A stretch is fine. Sharp pain in the wrist is not.', easier: 'Put less weight on your hands.', harder: 'Lift your palms while your fingertips stay down.', pose: [QUAD, { ...QUAD, h: [112, 122], a: 76, d: [[138, 156], [140, 156]] }] },
  { id: 'boxpike', name: 'Box pike hold', cat: 'strength', skill: 1, unit: 'sec', sets: 3, rest: 60, base: [10, 20, 30], step: 5, avoid: ['wrists', 'shoulders'], works: 'Stacked shoulders', prop: ['box', 44, 106, 42], sp: 5,
    how: ['Put your feet on a sturdy box or sofa, hands on the floor.', 'Walk your hands in until your hips are above them.', 'Push the floor away and lift your shoulders to your ears.', 'Look at your hands and hold.'],
    watch: 'Arms stay locked and hips stay over your hands.', easier: 'Use a lower box or do a downward dog.', harder: 'Lift one leg toward the ceiling.', pose: [{ h: [122, 64], a: 170, f: [[70, 100], [73, 101]], d: [[134, 158], [136, 158]], t: 170 }, { h: [128, 61], a: 180, f: [[70, 100], [73, 101]], d: [[128, 157], [130, 157]], t: 170 }] },
  { id: 'wallwalk', name: 'Wall walk', cat: 'strength', skill: 1, unit: 'reps', sets: 3, rest: 90, base: [1, 2, 3], step: 1, avoid: ['wrists', 'shoulders'], works: 'Shoulders and confidence upside down', prop: WALL, sp: 6,
    how: ['Start in a push-up position, feet against the wall.', 'Walk your feet up as your hands walk in.', 'Stop at an angle you can control.', 'Walk back out slowly to the floor.'],
    watch: 'Save enough strength to walk back down.', easier: 'Go only halfway up.', harder: 'Hold for ten seconds at the top.', pose: [{ h: [143, 126], a: 72, f: [[77, 144], [79, 144]], d: [[190, 156], [192, 156]], t: 180 }, { h: [98, 62], a: 163, f: [[81, -4], [83, -4]], d: [[120, 156], [122, 156]], t: -10 }] },
  { id: 'wallhold', name: 'Chest-to-wall handstand', cat: 'balance', skill: 1, unit: 'sec', sets: 3, rest: 75, base: [10, 20, 30], step: 5, avoid: ['wrists', 'shoulders'], works: 'Your handstand line', prop: WALL, sp: 5,
    how: ['Wall walk up until your hands are near the wall.', 'Touch the wall with only the tops of your toes.', 'Push tall, squeeze your glutes and pull your ribs in.', 'Walk your hands out to come down.'],
    watch: 'Come down before your arms start to bend.', easier: 'Keep your hands further from the wall.', harder: 'Bring your hands to a hand-width from the wall.', pose: [ONWALL, { ...ONWALL, h: [93, 59] }] },
  { id: 'toepull', name: 'Toe pulls off the wall', cat: 'balance', skill: 1, unit: 'sec', sets: 5, rest: 60, base: [2, 3, 5], step: 1, avoid: ['wrists', 'shoulders'], works: 'Balancing with your fingers', prop: WALL, sp: 4,
    how: ['Hold a chest-to-wall handstand.', 'Press your fingertips into the floor.', 'Let your toes float off the wall without kicking.', 'Count the free seconds, then touch down softly.'],
    watch: 'Balance comes from your fingers, not from bending your hips.', easier: 'Peel off one foot at a time.', harder: 'Start a little further from the wall.', pose: [ONWALL, { h: [100, 59], a: 176, f: [[100, -9], [102, -9]], d: [[104, 156], [106, 156]], t: 0 }] },
  { id: 'handstand', name: 'Freestanding handstand', cat: 'balance', skill: 1, unit: 'sec', sets: 5, rest: 60, base: [3, 5, 8], step: 1, avoid: ['wrists', 'shoulders'], works: 'Whole-body balance', sp: 5,
    how: ['Clear the space around you on a flat, non-slip floor.', 'Step forward, plant your hands and kick up gently.', 'Stack hips over shoulders and legs over hips.', 'If you tip over, turn one hand and step down sideways.'],
    watch: 'Practise the sideways step-down first, so falling is never a surprise.', easier: 'Kick up with a wall behind you.', harder: 'Hold still with your legs together.', pose: [{ h: [108, 82], a: 145, f: [[58, 40], [106, 149]], d: [[150, 156], [152, 156]], t: [-60, 90] }, { h: [148, 60], a: 178, f: [[148, -8], [150, -8]], d: [[150, 156], [152, 156]], t: 0 }] },

  { id: 'halfsplit', name: 'Half split', cat: 'flex', skill: 1, unit: 'sec', sets: 2, side: 1, base: [25, 35, 45], step: 5, avoid: ['knees'], works: 'Hamstrings', sp: 5,
    how: ['From a low lunge, shift your hips back over your knee.', 'Straighten the front leg, toes up.', 'Hinge forward with a long back.', 'Hold and breathe out slowly.'],
    watch: 'Keep both hips facing forward.', easier: 'Bend the front knee and rest your hands on blocks.', harder: 'Press the heel into the floor for five seconds, relax, go deeper.', pose: [{ h: [92, 119], a: 15, f: [[148, 153], [58, 153]], d: [[118, 116], [120, 117]], t: [15, -90] }, { h: [90, 119], a: 56, f: [[148, 153], [56, 153]], d: [[146, 137], [148, 138]], t: [15, -90], c: 4 }] },
  { id: 'splitblock', name: 'Supported front split', cat: 'flex', skill: 1, unit: 'sec', sets: 2, side: 1, base: [20, 30, 40], step: 5, avoid: ['knees', 'back'], works: 'Hamstrings and hip flexors together', prop: ['box', 118, 134, 24], sp: 6,
    how: ['Warm up first with lunges and half splits.', 'Put your hands on blocks or thick books.', 'Slide the front heel forward and the back knee back.', 'Stop at a strong but calm stretch and hold.'],
    watch: 'Let your hips sink straight down instead of twisting open.', easier: 'Put a firm cushion under the front thigh.', harder: 'Use lower blocks.', pose: [{ h: [110, 120], a: 8, f: [[168, 154], [52, 153]], d: [[130, 130], [132, 130]], t: [35, -90] }, { h: [110, 134], a: 8, f: [[174, 154], [46, 153]], d: [[130, 131], [132, 131]], t: [35, -90] }] },
  { id: 'split', name: 'Front split', cat: 'flex', skill: 1, unit: 'sec', sets: 2, side: 1, base: [10, 15, 20], step: 5, avoid: ['knees', 'back'], works: 'Full hip range', sp: 6,
    how: ['Go in warm, after your lunges and half splits.', 'Slide down slowly with your hands beside you.', 'Square your hips to the front.', 'Sit tall. Lift your arms once you reach the floor.'],
    watch: 'Never drop or bounce. Behind-the-knee or sit-bone pain means stop.', easier: 'Sit on a cushion or yoga block.', harder: 'Press both legs into the floor while you hold.', pose: [{ h: [112, 140], a: 6, f: [[177, 154], [46, 154]], d: [[136, 134], [96, 136]], t: [35, -90] }, { h: [112, 149], a: 0, f: [[179, 154], [45, 154]], d: [[110, 54], [116, 54]], t: [35, -90] }] },

  { id: 'cossack', name: 'Side lunge stretch', cat: 'flex', skill: 1, unit: 'sec', sets: 2, side: 1, base: [20, 30, 40], step: 5, avoid: ['knees'], works: 'Inner thighs, one side at a time', sp: 5,
    how: ['Stand with your feet very wide.', 'Bend one knee and sit your hips toward that foot.', 'Keep the other leg straight.', 'Keep the bent foot flat and hold.'],
    watch: 'The bent knee points the same way as its toes.', easier: 'Hold a chair and stay higher.', harder: 'Sit lower and turn the straight leg toes up.', pose: [{ ...FRONT, h: [118, 102], a: 0, f: [[74, 154], [162, 154]], d: [[108, 82], [128, 82]] }, { ...FRONT, h: [97, 124], a: 6, f: [[84, 154], [158, 154]], d: [[92, 104], [112, 104]] }] },
  { id: 'straddle', name: 'Seated straddle', cat: 'flex', skill: 1, unit: 'sec', sets: 2, base: [25, 35, 45], step: 5, avoid: ['back'], works: 'Inner thighs and hamstrings', sp: 6,
    how: ['Sit with your legs wide and straight.', 'Point your knees and toes at the ceiling.', 'Tip your pelvis forward and walk your hands out.', 'Hold with a long back and breathe out slowly.'],
    watch: 'Do not let your knees roll inward.', easier: 'Sit on a folded towel with your legs less wide.', harder: 'Lower your chest closer to the floor.', pose: [{ ...FRONT, h: [120, 145], a: 0, f: [[54, 153], [186, 153]], d: [[100, 138], [140, 138]], t: [-25, 25] }, { ...FRONT, h: [120, 145], a: 0, l: .5, f: [[54, 153], [186, 153]], d: [[92, 155], [148, 155]], t: [-25, 25] }] },
  { id: 'sideblock', name: 'Supported side split', cat: 'flex', skill: 1, unit: 'sec', sets: 2, base: [20, 30, 40], step: 5, avoid: ['knees', 'back'], works: 'Inner thighs under light load', prop: ['box', 100, 124, 40], sp: 6,
    how: ['Warm up first with side lunges and a straddle.', 'Put your hands on a low, stable bench or blocks.', 'Slide your feet apart slowly.', 'Stop at a strong but calm stretch and hold.'],
    watch: 'Pain on the inside of your knee means come up.', easier: 'Use a higher support.', harder: 'Press both feet into the floor for five seconds, relax, go deeper.', pose: [{ ...FRONT, h: [120, 110], a: 0, l: .8, f: [[66, 151], [174, 151]], d: [[106, 122], [134, 122]] }, { ...FRONT, h: [120, 126], a: 0, l: .6, f: [[58, 153], [182, 153]], d: [[106, 122], [134, 122]] }] },
  { id: 'sidesplit', name: 'Side split', cat: 'flex', skill: 1, unit: 'sec', sets: 2, base: [10, 15, 20], step: 5, avoid: ['knees', 'back'], works: 'Full inner-thigh range', sp: 6,
    how: ['Go in warm, after your straddle and supported split.', 'Slide down slowly with your hands on the floor.', 'Keep your knees and toes pointing the same way.', 'Sit tall once your hips reach the floor.'],
    watch: 'Never drop or bounce. Pinching deep in the hip means stop. Some hip shapes limit this one.', easier: 'Sit on a cushion or yoga block.', harder: 'Press both legs into the floor while you hold.', pose: [{ ...FRONT, h: [120, 136], a: 0, l: .8, f: [[55, 154], [185, 154]], d: [[102, 142], [138, 142]], t: [-60, 60] }, { ...FRONT, h: [120, 149], a: 0, f: [[52, 154], [188, 154]], d: [[74, 90], [166, 90]], t: [-60, 60] }] },

  { id: 'sideplank', name: 'Side plank', cat: 'strength', skill: 1, unit: 'sec', sets: 2, side: 1, rest: 40, base: [15, 25, 35], step: 5, avoid: ['wrists', 'shoulders'], works: 'The side body that holds a flag', sp: 4,
    how: ['Put one hand under your shoulder and stack your feet.', 'Lift your hips into a straight line.', 'Push the floor away.', 'Reach your top arm up.'],
    watch: 'Hips stay high and stacked, not rolled forward.', easier: 'Use your forearm or bend your lower knee.', harder: 'Lift your top leg.', pose: [{ h: [100, 143], a: 66, f: [[36, 152], [38, 151]], d: [[148, 157], [142, 96]], t: 180 }, { h: [102, 131], a: 74, f: [[36, 152], [38, 151]], d: [[149, 157], [150, 71]], t: 180 }] },
  { id: 'flaglean', name: 'Flag lean, feet down', cat: 'strength', skill: 1, gear: 'pole', unit: 'sec', sets: 2, side: 1, rest: 90, base: [8, 12, 15], step: 2, avoid: ['shoulders', 'wrists'], works: 'Push and pull grip', prop: POLE, sp: 5,
    how: ['Grip a fixed pole: top hand high, bottom hand low.', 'Lock both arms.', 'Push hard with the bottom hand and pull with the top.', 'Lean away with your feet still on the floor.'],
    watch: 'Test that the pole is anchored first. Never use a loose, thin or painted-slick pole.', easier: 'Stand closer to the pole.', harder: 'Take weight off your feet until only your toes touch.', pose: [{ h: [130, 98], a: 32, f: [[118, 154], [122, 154]], d: GRIP, t: -90 }, { h: [112, 116], a: 66, f: [[58, 154], [62, 155]], d: GRIP, t: -90 }] },
  { id: 'tuckflag', name: 'Tuck flag', cat: 'strength', skill: 1, gear: 'pole', unit: 'sec', sets: 3, side: 1, rest: 120, base: [2, 3, 4], step: 1, avoid: ['shoulders', 'wrists'], works: 'First full bodyweight flag', prop: POLE, sp: 4,
    how: ['Set your flag grip and lock your arms.', 'Hop lightly and pull your knees to your chest.', 'Bring your hips up level with your shoulders.', 'Hold, then lower your feet with control.'],
    watch: 'The bottom arm must stay straight. If it bends, go back a step.', easier: 'Hold with your hips lower.', harder: 'Bring your thighs to a right angle with your body.', pose: [{ h: [118, 112], a: 62, f: [[96, 154], [100, 154]], d: GRIP, t: -90 }, TUCK] },
  { id: 'onelegflag', name: 'One-leg flag', cat: 'strength', skill: 1, gear: 'pole', unit: 'sec', sets: 3, side: 1, rest: 120, base: [2, 3, 4], step: 1, avoid: ['shoulders', 'wrists'], works: 'Longer lever', prop: POLE, sp: 4.5,
    how: ['Start in a steady tuck flag.', 'Extend one leg straight out.', 'Keep your hips level with your shoulders.', 'Tuck again before you come down.'],
    watch: 'Alternate the extended leg between sets.', easier: 'Extend the leg only halfway.', harder: 'Straighten the tucked leg a little too.', pose: [TUCK, { ...SIDEWAYS, f: [[41, 90], [114, 122]], t: [-90, 200] }] },
  { id: 'straddleflag', name: 'Straddle flag', cat: 'strength', skill: 1, gear: 'pole', unit: 'sec', sets: 3, side: 1, rest: 150, base: [2, 2, 3], step: 1, avoid: ['shoulders', 'wrists'], works: 'Near-full flag strength', prop: POLE, sp: 4.5,
    how: ['Lift into a tuck flag.', 'Open both legs wide and straight.', 'Squeeze your glutes and side body.', 'Hold a flat line from shoulders to hips.'],
    watch: 'Keep your chest facing sideways, not down.', easier: 'Bend your knees slightly.', harder: 'Bring your legs closer together.', pose: [TUCK, { ...SIDEWAYS, f: [[50, 60], [50, 128]], t: [-65, -115] }] },
  { id: 'flag', name: 'Human flag', cat: 'strength', skill: 1, gear: 'pole', unit: 'sec', sets: 3, side: 1, rest: 180, base: [1, 2, 3], step: 1, avoid: ['shoulders', 'wrists'], works: 'The whole side of your body', prop: POLE, sp: 5,
    how: ['Set your grip and lock both arms.', 'Lift through the straddle.', 'Bring your legs together, straight and level.', 'Hold, open to a straddle and come down softly.'],
    watch: 'Come down while you still have control.', easier: 'Hold it at an upward angle.', harder: 'Add one second at a time.', pose: [{ ...SIDEWAYS, f: [[50, 60], [50, 128]], t: [-65, -115] }, { ...SIDEWAYS, f: [[40, 93], [40, 96]], t: -90 }] },
);

// Lift log. Types: wr weight and reps · r reps · t seconds · d distance and minutes
const LIFTS = Object.fromEntries([
  ['wr', 'Back squat, Front squat, Deadlift, Romanian deadlift, Sumo deadlift, Bench press, Incline bench press, Dumbbell bench press, Overhead press, Dumbbell shoulder press, Barbell row, Dumbbell row, Lat pulldown, Seated cable row, Leg press, Leg curl, Leg extension, Hip thrust, Goblet squat, Bulgarian split squat, Dumbbell lunge, Biceps curl, Hammer curl, Triceps pushdown, Skull crusher, Lateral raise, Face pull, Chest fly, Standing calf raise, Kettlebell swing, Weighted pull-up, Weighted dip, Shrug, Farmer carry'],
  ['r', 'Pull-up, Chin-up, Push-up, Parallel bar dip, Inverted row, Hanging leg raise, Sit-up, Burpee, Box jump, Pistol squat'],
  ['t', 'Forearm plank, Dead hang, L-sit, Freestanding handstand, Human flag'],
  ['d', 'Run, Cycle, Swim, Rowing machine, Walk, Hike'],
].flatMap(([t, s]) => s.split(', ').map(n => [n, t])));
