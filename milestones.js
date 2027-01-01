// The strength, cardio, yoga, power and events trees. One exercise can appear at several milestones, so each line is:
//   id, exercise, target per set, x, y, moves it builds on, typical weeks [new to this, already fit], then
//   for weights: target as a share of body weight (dumbbells: for one dumbbell)      for cardio: a name,
//   or { name, km, min } for a distance to cover in one go, within min minutes if given. Its target per set is then the easy session to practise with.
// Load targets and weeks are judgment, checked against strength tables and beginner plans. Edit them freely.
const TREES = { cal: { name: 'Calisthenics', hub: [620, 540], size: [1210, 1185] }, strength: { name: 'Strength', hub: [742, 729], size: [1613, 1485] }, cardio: { name: 'Cardio', hub: [623, 568], size: [1171, 1127] }, yoga: { name: 'Yoga', hub: [529, 465], size: [1148, 921] }, power: { name: 'Power', hub: [110, 400], size: [940, 700] },
  // private: shown only when you are signed in
  looks: { name: 'Aesthetics', private: 1, hub: [560, 470], size: [1170, 1090], also: { bridge: [690, 270], rdl1: [690, 510], rdl2: [830, 580], hipthrust1: [820, 480], hipthrust2: [940, 470], pulldown1: [440, 390], pulldown2: [320, 360], row1: [440, 500], row2: [320, 480], press1: [450, 280], press2: [340, 240], lateral1: [440, 165], lateral2: [310, 130],
    curl1: [330, 590], curl2: [210, 640], floor1: [540, 610], pushdown1: [420, 700], pushdown2: [300, 760], bench1: [600, 720], bench2: [600, 850], pushup: [730, 780] } },
  // also: steps from the other trees that this one builds on, and where to draw them here
  events: { name: 'Events', hub: [117, 622], size: [860, 1144], also: { walk30: [105, 450], run1: [100, 287], run3: [218, 135], row10: [214, 568], row1: [326, 605], row2: [439, 652], rdl1: [287, 713], rdl2: [402, 760], legpress1: [389, 868], squat: [277, 923], lunge: [447, 1014] } } };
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
  ['walk30', 'walk', 30, 653, 440, [], [2, 0], 'Brisk walk 30 min'],
  ['run1', 'walkrun', 60, 770, 441, ['walk30'], [1, 0], 'Run 5 × 1 min'], ['run3', 'walkrun', 180, 779, 331, ['run1'], [3, 1], 'Run 5 × 3 min'],
  ['run10', 'run', 10, 773, 218, ['run3'], [2, 1], 'Run 10 min'], ['run20', 'run', 20, 659, 290, ['run10'], [2, 1], 'Run 20 min'], ['run5k', 'run', 40, 527, 294, ['run20'], [8, 7], ''], ['run60', 'run', 60, 548, 147, ['run5k'], [5, 4], 'Run 60 min'], ['run10k', 'run', 80, 416, 110, ['run60'], [5, 4], ''], ['run30a', 'run', 60, 533, 438, ['run5k'], [20, 12], { name: '5 km in 30 min', km: 5, min: 30 }], ['run26', 'run', 60, 420, 491, ['run30a'], [26, 18], { name: '5 km in 26 min', km: 5, min: 26 }], ['run23', 'run', 60, 307, 490, ['run26'], [42, 32], { name: '5 km in 23 min', km: 5, min: 23 }], ['run5kfast', 'run', 60, 179, 533, ['run23'], [72, 62], { km: 5, min: 20 }], ['run105', 'run', 105, 286, 150, ['run10k'], [8, 6], 'Run 105 min'], ['half', 'run', 135, 351, 267, ['run105'], [14, 10], { name: 'Half marathon', km: 21.1 }], ['half150', 'run', 120, 352, 377, ['half', 'run26'], [48, 34], { name: 'Half marathon in 1 h 50', km: 21.1, min: 110 }], ['runhalf', 'run', 120, 221, 344, ['half150'], [80, 65], { km: 21.1, min: 95 }],
  ['jacks60', 'jacks', 60, 713, 550, [], [3, 0], 'Jumping jacks 3 × 60 sec'],
  ['rope60', 'rope', 60, 827, 594, ['jacks60'], [4, 2], 'Jump rope 5 × 60 sec'],
  ['rope4', 'ropelong', 4, 941, 587, ['rope60'], [4, 2], 'Jump rope 4 min'], ['rope10', 'ropelong', 10, 1071, 604, ['rope4'], [5, 3], ''], ['rope15', 'ropelong', 15, 1052, 458, ['rope10'], [6, 4], 'Jump rope 15 min'], ['rope20', 'ropelong', 20, 921, 464, ['rope15'], [8, 6], 'Jump rope 20 min'], ['rope25', 'ropelong', 25, 892, 348, ['rope20'], [8, 6], 'Jump rope 25 min'], ['rope30', 'ropelong', 30, 1023, 313, ['rope25'], [10, 8], ''],
  ['bike20', 'bike', 20, 712, 663, [], [2, 0], 'Bike 20 min'], ['bike45', 'bike', 45, 599, 665, ['bike20'], [5, 4], 'Bike 45 min'], ['bike90', 'bike', 90, 622, 812, ['bike45'], [6, 4], ''], ['bike120', 'bike', 120, 494, 783, ['bike90'], [5, 4], 'Ride 2 hours'], ['bike180', 'bike', 180, 491, 901, ['bike120'], [10, 7], 'Ride 3 hours'], ['ride100', 'bike', 240, 605, 956, ['bike180'], [12, 8], { name: 'Ride 100 km', km: 100 }], ['bike100fast', 'bike', 180, 735, 997, ['ride100'], [80, 62], { km: 100, min: 195 }], ['ride40a', 'bike', 90, 752, 794, ['bike90'], [14, 8], { name: '40 km in 96 min', km: 40, min: 96 }], ['ride40b', 'bike', 90, 864, 772, ['ride40a'], [40, 30], { name: '40 km in 80 min', km: 40, min: 80 }], ['bike40fast', 'bike', 90, 993, 786, ['ride40b'], [80, 65], { km: 40, min: 68 }],
  ['row10', 'rower', 10, 533, 552, [], [2, 0], 'Row 10 min'], ['row20', 'rower', 20, 484, 667, ['row10'], [4, 2], 'Row 20 min'], ['row30', 'rower', 30, 355, 640, ['row20'], [4, 3], ''], ['row25', 'rower', 30, 381, 784, ['row30'], [10, 6], { name: 'Row 5 km in 25 min', km: 5, min: 25 }], ['row22', 'rower', 30, 260, 788, ['row25'], [20, 12], { name: 'Row 5 km in 22:30', km: 5, min: 22.5 }], ['row2015', 'rower', 30, 229, 903, ['row22'], [40, 28], { name: 'Row 5 km in 20:15', km: 5, min: 20.25 }], ['row5kfast', 'rower', 30, 359, 936, ['row2015'], [80, 65], { km: 5, min: 18.25 }], ['row45', 'rower', 45, 226, 678, ['row30'], [8, 6], 'Row 45 min'], ['row60', 'rower', 60, 110, 733, ['row45'], [8, 6], 'Row 60 min'], ['row10kfast', 'rower', 60, 100, 880, ['row60', 'row2015'], [100, 75], { km: 10, min: 40 }],
]) TREE[id] = [n, x, y, needs, { ex, weeks, ...(typeof w === 'number' ? { tree: 'strength', w } : { tree: 'cardio', ...(w.km ? w : { name: w }) }) }];

// Yoga: the same fields. The weeks are judgment too, as hardly any studies time these poses.
for (const [id, ex, n, x, y, needs, weeks, name] of [
  ['yfold', 'fold', 45, 432, 310, [], [2, 0], 'Forward fold 45 sec'], ['halfsun', 'halfsun', 8, 546, 245, ['yfold'], [2, 1], 'Half sun salutation × 8'], ['ydog', 'downdog', 45, 545, 358, [], [3, 1], 'Downward dog 45 sec'], ['ycobra', 'cobra', 30, 657, 419, [], [2, 0], 'Cobra 30 sec'], ['sunsal3', 'sunsal', 3, 660, 288, ['halfsun', 'ydog', 'ycobra'], [2, 1], 'Sun salutation × 3'], ['sunsal6', 'sunsal', 6, 663, 156, ['sunsal3'], [3, 2], 'Sun salutation × 6'], ['sunsalbig', 'sunsal', 10, 792, 110, ['sunsal6'], [4, 3], ''],
  ['yoneleg', 'oneleg', 30, 694, 528, [], [1, 0], 'One-leg stand 30 sec'], ['tree30', 'treepose', 30, 806, 437, ['yoneleg'], [3, 1], 'Tree pose 30 sec'], ['treebig', 'treepose', 60, 801, 293, ['tree30'], [4, 2], ''],
  ['quad45', 'quadstand', 45, 806, 545, ['yoneleg'], [2, 1], 'Thigh stretch 45 sec'], ['dancer10', 'dancer', 10, 919, 494, ['tree30', 'quad45'], [5, 3], 'Dancer 10 sec'], ['dancerbig', 'dancer', 30, 1048, 499, ['dancer10'], [10, 7], ''],
  ['chair45', 'chairpose', 45, 581, 535, [], [3, 1], 'Chair pose 45 sec'], ['warrior60', 'warrior2', 60, 639, 644, ['chair45'], [4, 2], 'Warrior II 60 sec'], ['yhinge', 'hinge', 10, 751, 653, ['yoneleg'], [3, 1], 'One-leg hinge × 10'], ['warrior10', 'warrior3', 10, 674, 761, ['warrior60', 'yhinge'], [3, 2], 'Warrior III 10 sec'], ['warriorbig', 'warrior3', 30, 542, 791, ['warrior10'], [6, 4], ''],
  ['ywrist', 'wristprep', 15, 526, 644, [], [2, 0], 'Wrist rocks × 15'], ['ysquat', 'yogisquat', 60, 469, 536, [], [6, 3], 'Yogi squat 60 sec'], ['crowlift10', 'crowlift', 10, 413, 646, ['ywrist', 'ysquat'], [4, 2], 'Crow, one foot 10 sec'], ['crow5', 'crow', 5, 300, 676, ['crowlift10'], [4, 2], 'Crow 5 sec'], ['crowbig', 'crow', 20, 171, 705, ['crow5'], [8, 5], ''],
  ['twist45', 'seatedtwist', 45, 357, 527, [], [2, 0], 'Seated twist 45 sec'], ['sidecrow3', 'sidecrow', 3, 228, 559, ['crowbig', 'twist45'], [8, 5], 'Side crow 3 sec'], ['sidecrowbig', 'sidecrow', 10, 100, 517, ['sidecrow3'], [10, 7], ''],
  ['four60', 'figfour', 60, 432, 418, [], [3, 1], 'Lying figure four 60 sec'], ['pigeon45', 'pigeon', 45, 319, 351, ['four60'], [5, 3], 'Pigeon 45 sec'], ['pigeonbig', 'pigeon', 90, 190, 321, ['pigeon45'], [6, 4], ''],
]) TREE[id] = [n, x, y, needs, { ex, weeks, tree: 'yoga', name }];

// Hyrox: the last field is the share of the race weight, for one dumbbell each in the carry, or a name.
const RACE = { carry: { men: 24, women: 16 }, loadlunge: { men: 20, women: 10 }, squatpress: { men: 6, women: 4 }, sledpush: { men: 152, women: 102 }, sledpull: { men: 103, women: 78 } };   // kg, open division, 2026/27. Sleds include the sled itself
for (const [id, ex, n, x, y, needs, weeks, o, kit, like, was] of [
  ['broad6', 'broadburpee', 6, 212, 244, [], [3, 1], 'Burpee jumps 3\u00a0×\u00a06'], ['broad15', 'broadburpee', 15, 345, 327, ['broad6'], [10, 6], 'Burpee jumps 3\u00a0×\u00a015'],
  ['carry1', 'carry', 45, 233, 352, [], [4, 1], .5], ['carry2', 'carry', 60, 473, 419, ['carry1'], [14, 6], 1],
  ['lunge1', 'loadlunge', 16, 613, 880, ['lunge'], [4, 2], .5], ['lunge2', 'loadlunge', 34, 628, 725, ['lunge1'], [14, 8], 1],
  ['wall1', 'squatpress', 12, 501, 906, ['squat'], [4, 2], .7], ['wall2', 'squatpress', 25, 515, 760, ['wall1'], [12, 7], 1],
  ['row1k', 'row1k', 1000, 438, 544, ['row10'], [4, 2], 'Row 1,000\u00a0m', , 'row20'],
  // kit: [equipment, whether this step is for a gym that has it, the station]. Only one version of a station is in play.
  ['ski5', 'ski', 5, 237, 460, [], [2, 1], 'SkiErg 5\u00a0min', ['skierg', true, 'ski']], ['ski1k', 'ski1k', 1000, 361, 435, ['ski5'], [4, 2], 'SkiErg 1,000\u00a0m', ['skierg', true, 'ski'], , ['ski', 10]],
  ['skirope', 'skirope', 30, 311, 432, [], [6, 3], 'Rope pulldown 4\u00a0×\u00a030', ['skierg', false, 'ski']],
  ['sledpush1', 'sledpush', 12.5, 742, 728, ['legpress1'], [4, 2], .5, ['sled', true, 'push']], ['sledpush2', 'sledpush', 12.5, 784, 568, ['sledpush1'], [14, 8], 1, ['sled', true, 'push']],
  ['hill', 'hill', 90, 724, 779, ['legpress1'], [6, 3], 'Steep march 4\u00a0×\u00a090\u00a0sec', ['sled', false, 'push']],
  ['sledpull1', 'sledpull', 12.5, 683, 625, ['row2', 'rdl2'], [4, 2], .5, ['sled', true, 'pull']], ['sledpull2', 'sledpull', 12.5, 684, 512, ['sledpull1'], [14, 8], 1, ['sled', true, 'pull']],
  ['cablepull', 'cablepull', 20, 670, 623, ['row2', 'rdl2'], [6, 3], 'Heavy rope pull 4\u00a0×\u00a020', ['sled', false, 'pull']],
  // Runs by distance, because the race is eight runs of 1 km. like: the step in the cardio tree that covers the same ground.
  ['rk1', 'runkm', 1, 358, 110, ['run3'], [2, 1], 'Run 1\u00a0km', , 'run10'], ['rk3', 'runkm', 3, 484, 195, ['rk1'], [3, 1], 'Run 3\u00a0km', , 'run20'], ['rk5', 'runkm', 5, 616, 285, ['rk3'], [7, 6], 'Run 5\u00a0km', , 'run5k'], ['rk8', 'runkm', 8, 586, 429, ['rk5'], [6, 5], 'Run 8\u00a0km', , 'run60'],
  ['mix20', 'racemix', 2, 357, 219, ['rk3', 'broad6'], [4, 2], 'Race rounds 2\u00a0×\u00a01\u00a0km'], ['mix35', 'racemix', 3.5, 487, 311, ['mix20', 'rk5', 'broad15'], [8, 5], 'Race rounds 3.5\u00a0×\u00a01\u00a0km'],
  ['hyrox', 'racemix', 5, 570, 577, ['mix35', 'rk8', 'carry2', 'lunge2', 'wall2', 'ski1k', 'row1k', 'legpress1', 'row2', 'rdl2', 'sledpush2', 'sledpull2', 'skirope', 'hill', 'cablepull'], [8, 6], ''],
]) TREE[id] = [n, x, y, needs, { ex, weeks, tree: 'events', kit, like, was, ...(typeof o === 'number' ? { race: o } : { name: o }) }];

// Aesthetics: mostly steps from the other trees, pointed at one part of the body. The last field is a share of body weight or a name.
for (const [id, ex, n, x, y, needs, weeks, o] of [
  ['bridge1', 'onelegbridge', 12, 820, 260, ['bridge'], [6, 3], 'One-leg bridge 3\u00a0×\u00a012'], ['sideleg', 'sideleg', 20, 700, 390, [], [6, 3], 'Side leg raise 3\u00a0×\u00a020'],
  ['split1', 'splitsquat', 8, 710, 610, [], [4, 2], .08], ['split2', 'splitsquat', 10, 830, 700, ['split1'], [16, 8], .18],
  ['glutes', 'hipthrust', 12, 1060, 440, ['hipthrust2', 'rdl2', 'split2', 'bridge1', 'sideleg'], [20, 14], 1.25],
  ['vshape', 'lateral', 15, 90, 330, ['pulldown2', 'row2', 'press2', 'lateral2'], [18, 12], .1],
  ['arms', 'curl', 12, 170, 800, ['curl2', 'pushdown2'], [16, 11], .165],
  ['chest', 'bench', 10, 600, 990, ['bench2', 'pushup'], [16, 12], .75],
]) TREE[id] = [n, x, y, needs, { ex, weeks, tree: 'looks', ...(typeof o === 'number' ? { w: o } : { name: o }) }];
// Questlines that train with weights, so a gym day serves them first.
const lifting = g => ['strength', 'looks'].includes(treeOf(g));

// Power: small sets of crisp reps. The targets stay put for good, because the point is to keep power, not to pile up jumps.
for (const [id, n, x, y, needs, weeks] of [
  ['fastsquat', 8, 235, 310, [], [2, 1]], ['stick', 5, 355, 230, ['fastsquat'], [2, 1]], ['pogo', 15, 440, 90, ['stick'], [4, 1]], ['squatjump', 5, 490, 260, ['stick'], [3, 1]],
  ['skater', 10, 570, 165, ['squatjump'], [3, 1]], ['broadjump', 3, 640, 290, ['squatjump'], [2, 1]], ['splitjump', 8, 600, 420, ['squatjump'], [4, 2]], ['aswitch', 10, 575, 50, ['pogo'], [3, 1]], ['onehop', 5, 700, 110, ['aswitch', 'skater'], [4, 2]],
  ['fastpush', 8, 240, 500, [], [3, 1]], ['pushoff', 5, 480, 560, ['fastpush'], [6, 3]], ['power', 5, 810, 330, ['broadjump', 'splitjump', 'onehop', 'pushoff'], [3, 2]],
]) TREE[id] = [n, x, y, needs, { ex: id === 'power' ? 'tuckjump' : id, weeks, tree: 'power', name: '' }];

Object.assign(QUESTS, {
  power: { name: 'Lasting power', power: 1, done: 'Lasting power complete! Now a little keeps it.', note: 'You get one or two short moves about every third day, on top of your usual quests. Once you have mastered them all, leave the questline on: the same small dose keeps coming, with the moves taking turns, and the targets stop growing. After the squat jump, the check-in also asks for a broad jump about once a month, so you can see whether your power is holding.' },
  hyrox: { name: 'Hyrox', day: 1, lead: ['walk', 'walkrun', 'runkm', 'racemix'], eta: 'Race-ready ETA', done: 'You are ready for a Hyrox!', note: 'The target is five rounds of a 1 km run and a station. The race has eight. Coaches rarely suggest rehearsing the whole race, because it takes days to recover from. Once you are here, spend 8 to 12 weeks practising on a real sled about once a week, then race. If your gym has a sled or a SkiErg, tick it in Setup. Until then you train those stations with moves any gym can offer. Doubles share the stations, and a relay of four means 2 km and two stations each, so either makes a good first race.' },
  glutes: { name: 'Bigger glutes', day: 0, eta: 'Rough ETA', note: 'The target is hip thrusts for 12 with 1.25 times your body weight, which is a strength mark. Nobody can promise a size. In a nine-week study, hip thrusts and squats grew the glutes about equally, so what matters is adding weight or reps over months. Eat enough, with plenty of protein. Losing weight fast at the same time slows muscle growth.' },
  vshape: { name: 'Wider back and shoulders', day: 1, eta: 'Rough ETA', note: 'Pulldowns and rows widen the back, and lateral raises widen the shoulders. Together they make the waist look smaller. Lift lateral raises slowly, and never swing them.' },
  arms: { name: 'Bigger arms', day: 0, eta: 'Rough ETA', note: 'The triceps are the larger part of the upper arm, so pushdowns matter as much as curls. Rows, pulldowns and presses train the arms too.' },
  chest: { name: 'Bigger chest', day: 1, eta: 'Rough ETA', note: 'Lower the bar slowly and use the full range. This builds muscle under the chest. It cannot choose where you lose fat.' },
  sunsalbig: { name: 'Sun salutations', day: 1, note: 'The target is ten rounds in a row at the pace of your breath, which takes about ten minutes. Drop your knees in the plank whenever you need to. It still counts.' },
  treebig: { name: 'Tree pose', day: 1, note: 'Put your foot above or below the knee, never against the side of it. Practise next to a wall.' },
  dancerbig: { name: 'Dancer pose', day: 0, note: 'How high the foot goes depends on your build, so only the time counts. A towel around the foot is fine.' },
  warriorbig: { name: 'Warrior III', day: 1, note: 'One straight line counts for more than height. Rest your fingertips on a chair while you learn it.' },
  crowbig: { name: 'Crow pose', day: 0, note: 'Keep a cushion in front of your head. Most people first balance for a second or two and build from there. Take a day between crow sessions if your wrists feel tired.' },
  sidecrowbig: { name: 'Side crow', day: 0, after: 'crowbig', note: 'Train both sides, even if one is easier. Stop for sharp wrist, shoulder or back pain.' },
  pigeonbig: { name: 'Pigeon pose', day: 0, note: 'The stretch belongs in your hip. Any pain in the front knee means stop, and the lying figure four trains the same area with less strain on the knee.' },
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
  run5kfast: { name: '5 km in 20 min', day: 1, after: 'run5k', note: 'Most runs stay easy. Once a week, run a faster session instead: after ten easy minutes, try 5 × 3 minutes hard with 2 minutes easy between. Time yourself over 5 km every four to six weeks at most. Stop for limping, bone pain in one spot, chest pain or faintness.' },
  runhalf: { name: 'Half marathon in 1 h 35', day: 1, after: 'run10k', note: 'One long run a week, growing by a tenth at most, and a shorter one every fourth week. Take a drink and something to eat on runs beyond 90 minutes, and ease off for a week before the big one.' },
  rope30: { name: '30-minute jump rope', day: 0, after: 'rope10', note: 'At most three sessions a week, never on back-to-back days, on a mat or wooden floor. At the first sore shin or Achilles tendon, halve the time for a week. Quick restarts after a trip are fine.' },
  bike40fast: { name: '40 km in 68 min', day: 0, after: 'bike90', note: 'Do timed rides on quiet, legal roads or a closed track, never racing lights or traffic. Kilometres shown by gym bikes differ too much to compare. Ride one harder session a week and keep the rest easy.' },
  bike100fast: { name: '100 km in 3 h 15', day: 0, after: 'bike90', note: 'One long ride a week. Eat and drink every half hour once you pass 90 minutes. Knee pain or numb hands usually means the bike needs adjusting. Count moving time only.' },
  row5kfast: { name: '5 km row in 18:15', day: 1, after: 'row30', note: 'Push with your legs first and never round your back when tired. Row one harder session a week, such as 5 × 4 minutes with 2 minutes easy between, and not on the day after heavy squats or deadlifts. Stop for back or rib pain.' },
  row10kfast: { name: '10 km row in 40 min', day: 1, after: 'row30', note: 'Keep long rows easy, at 18 to 22 strokes a minute, and stand up for a moment every 15 to 20 minutes while you build up.' },
  bike90: { name: 'Long bike ride', day: 0, note: 'The target is 90 minutes, roughly 20 to 28 km at a beginner\'s pace. An outdoor ride counts too: open the guide and log it. Only one ride a week is a long one.' },
  row30: { name: '5 km row', day: 1, note: 'The target is 30 minutes without stopping, which is 5 km at an easy 3:00 per 500 m. Keep the stroke rate low, around 18 to 24, and stop if your lower back hurts.' },
});
const KIDS = {}; for (const id in TREE) for (const p of TREE[id][3]) (KIDS[p] ||= []).push(id);
const SHORT = { floorpress: 'Floor press', pushdown: 'Pushdown', bench: 'Bench', dbpress: 'Shoulder press', lateral: 'Lateral raise', dbrow: 'Row', curl: 'Curl', splitsquat: 'Split squat', pulldown: 'Pulldown', gobletsquat: 'Goblet squat', legpress: 'Leg press', backsquat: 'Squat', rdl: 'Romanian deadlift', deadlift: 'Deadlift', hipthrust: 'Hip thrust', carry: 'Carry', loadlunge: 'Lunge', squatpress: 'Squat to press', sledpush: 'Sled push', sledpull: 'Sled pull', cablepull: 'Heavy rope pull', skirope: 'Rope pulldown' };

// Distance steps count from the Lifts page, under these names.
const TIMED = { run: 'Run', bike: 'Cycle', rower: 'Rowing machine', row1k: 'Rowing machine', runkm: 'Run' };
const emptyBar = (ex, lb = imperial()) => !ex.bar ? 0 : lb ? 45 / 2.2046226 : 20;
// The nearest weight that exists, in kg.
function roundLoad(ex, kg, lb = imperial()) {
  const one = ex.hold === 'each' || ex.hold === 'one', step = lb ? (one ? 2.5 : 5) : one || ex.sled ? 1 : 2.5, k = lb ? 2.2046226 : 1, min = emptyBar(ex, lb) * k || step;
  return Math.max(min, Math.round(kg * k / step) * step) / k;
}
// Weight target in kg, rounded to a size that exists, or null until body weight is entered.
function loadGoal(id, s = settings()) {
  const { w, race } = TREE[id][4] || {}, ex = exOf(id);
  if (race) return roundLoad(ex, RACE[ex.id][s.race] * race, s.units === 'imperial');
  if (!w || !s.bw) return null;
  // Early sessions may be logged under the lower targets the app once offered, about 0.6 of these. They keep counting.
  return roundLoad(ex, s.bw * w * (s.scale === 'low' ? .6 : 1), s.units === 'imperial');
}
const nodeName = id => { const o = TREE[id][4], kg = loadGoal(id); return standIn(id) && !mastered(id) ? `${exOf(id).name} (for ${rawEx(id).name.toLowerCase()})` : QUESTS[id]?.name || o?.name || (o && treeOf(id) !== 'power' ? `${SHORT[o.ex]}${o.race ? ` ${exOf(id).sets}\u00a0×\u00a0${TREE[id][0]}${{ sec: '\u00a0sec', m: '\u00a0m' }[exOf(id).unit] || ''},` : ''} ${kg ? showW(kg) + '\u00a0' + uW() : o.w + '× body'}` : EX[id].name); };
