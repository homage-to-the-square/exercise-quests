// Moves for the aesthetics tree. The fields are the same as in exercises.js and gym.js.
EXERCISES.push(
  { id: 'onelegbridge', name: 'One-leg glute bridge', cat: 'strength', skill: 1, unit: 'reps', sets: 3, side: 1, rest: 45, base: [6, 8, 12], step: 1, gear: 'mat', avoid: [], works: 'Glutes, one side at a time',
    how: ['Lie with one knee bent and that foot flat.', 'Hold the other leg straight out, level with your thigh.', 'Press through your heel until your hips are level.', 'Squeeze for a second, then lower slowly.'],
    watch: 'Keep both sides of your hips at the same height.', easier: 'Keep both feet down and shift most of your weight to one.', harder: 'Rest your shoulders on a sturdy bench for a longer range.',
    pose: [{ h: [118, 150], a: -90, f: [[180, 119], [162, 154]], d: [[116, 156], [116, 156]], t: [30, 90] }, { h: [112, 127.5], a: -118, H: -92, f: [[175, 93], [162, 154]], d: [[114, 156], [114, 156]], t: [30, 90] }] },
  { id: 'sideleg', name: 'Side-lying leg raise', cat: 'strength', skill: 1, unit: 'reps', sets: 3, side: 1, rest: 30, base: [10, 14, 18], step: 2, gear: 'mat', avoid: [], works: 'The upper, outer glutes', sp: 3,
    how: ['Lie on your side with your legs straight and your head on your arm.', 'Point your top toes slightly down.', 'Lift the top leg, leading with your heel.', 'Pause, then lower it slowly.'],
    watch: 'Do not roll backward. Height matters less than feeling it in the side of your hip.', easier: 'Bend both knees and lift only the top knee.', harder: 'Loop a band around your thighs, or hold the top for two seconds.',
    pose: [{ h: [100, 147], a: 84, H: 70, f: [[28, 146], [28, 153]], d: [[126, 154], [166, 150]], t: 180 }, { h: [100, 147], a: 84, H: 70, f: [[38, 110], [28, 153]], d: [[126, 154], [166, 150]], t: [205, 180] }] },
  { ...LOAD, id: 'splitsquat', inc: 1, name: 'Split squat, back foot up', pat: 'legs', skill: 1, side: 1, base: [6, 8, 10], gear: ['dumbbells', 'chair'], hold: 'each', avoid: ['knees'], works: 'Glutes and thighs', sp: 3.2, prop: ['box', 42, 124, 36],
    how: ['Stand a long step in front of a sturdy chair or bench and rest the top of one foot on it.', 'Hold a dumbbell in each hand and lean forward slightly.', 'Lower until your front thigh is about level.', 'Push through the whole front foot to stand up.'],
    watch: 'A longer step works the glutes more. Keep the front heel down.', easier: 'Leave out the weights, or keep your back foot on the floor.', harder: 'Take three seconds to lower.',
    pose: [{ h: [112, 90], a: 8, f: [[138, 154], [68, 120]], d: [[122, 88], [124, 89]], t: [90, 200] }, { h: [104, 118], a: 20, f: [[138, 154], [68, 120]], d: [[128, 116], [130, 117]], t: [90, 200] }] },
);
