// The second camera. The side poses are lifted into 3D (x forward, y down, z toward the side camera), elbows and knees are
// solved again so limbs keep their length, and the coach is filmed from the front corner, slightly above.
//   WIDE: half the distance between the hands and between the feet, how far elbows and knees point outward (degrees)
const WIDE_DEFAULT = [13, 9, 15, 12];
const WIDE = {
  squat: [11, 15, 10, 32], gobletsquat: [4, 16, 20, 34], backsquat: [23, 16, 25, 32], wallsit: [12, 11], pushup: [22, 7, 48], climbers: [16, 8], plank: [13, 7, 0], inclinepush: [20, 7, 45], superman: [18, 11], birddog: [13, 9, 0], calf: [15, 8],
  bridge: [19, 12, 40], hipthrust: [22, 14, 30], blockbridge: [19, 12, 40], fullbridge: [17, 13, 5], fold: [11, 8], downdog: [16, 11], cobra: [15, 7, 5], child: [13, 14, 10, 40], boxing: [6, 11, 10], oneleg: [46, 5], hinge: [30, 5], split: [13, 3], lowlunge: [6, 7], halfsplit: [14, 6], splitblock: [17, 3], splithigh: [17, 4], splitcushion: [17, 3], heelpress: [14, 6], leglift: [14, 8], couch: [9, 8], kneepress: [16, 8, 40], frog: [12, 36, 40, 42], lunge: [4, 8],
  hang: [20, 5], negpull: [21, 5, 35], pullup: [21, 5, 35], c2b: [23, 5, 35], kneeraise: [20, 5], legraise: [20, 4], tucklever: [18, 5], lever: [18, 4], bardip: [20, 5, 20], negmu: [20, 5, 25], muscleup: [20, 5, 25], lsit: [18, 4, 5], hollow: [10, 4],
  boxpike: [17, 8], wallwalk: [17, 6], wallhold: [17, 5], toepull: [17, 5], handstand: [16, 4], wristprep: [13, 9, 0],
  walldog: [15, 9], aswitch: [14, 6], fastsquat: [11, 13, 10, 28], stick: [16, 10], pogo: [15, 8], squatjump: [16, 10], broadjump: [16, 10], tuckjump: [15, 9], splitjump: [16, 8], onehop: [15, 5], fastpush: [20, 7, 45], pushoff: [22, 7, 48],
  broadburpee: [16, 8, 30, 25], carry: [21, 6, 5], loadlunge: [4, 8], squatpress: [5, 16, 20, 34], ski: [13, 9, 15], ski1k: [13, 9, 15], row1k: [7, 8, 15, 15], sledpush: [15, 8, 20], sledpull: [6, 10, 20], cablepull: [6, 10, 20], onelegbridge: [19, 10, 40], sideleg: [10, 5], splitsquat: [20, 7], skirope: [13, 9, 15],
  hiphinge: [15, 9, 60], legswings: [15, 6, 60], anklerocks: [15, 8, 60], armcircles: [15, 7], scappush: [16, 8], easyhang: [20, 6],
  sunsal: [15, 7], halfsun: [13, 7], chairpose: [14, 8], warrior3: [13, 4], quadstand: [14, 5], dancer: [14, 5], crow: [15, 9, 25, 35], crowlift: [15, 9, 25, 35], figfour: [9, 7, 15, 35], pigeon: [13, 6, 20, 60],
  bench: [27, 17, 60, 15], floorpress: [22, 14, 50, 10], dbpress: [18, 11, 55], pulldown: [29, 13, 55], cablerow: [6, 9, 15], bandrow: [8, 6, 15], curl: [16, 10, 0], pushdown: [7, 10, 0], dbrow: [15, 10, 15], rdl: [13, 10, 0], deadlift: [18, 10, 0, 12], legpress: [20, 13, 10, 25], rower: [7, 8, 15, 15], bike: [16, 7, 15, 5], stepup: [15, 8], blockfold: [12, 8],
};
const SIDE_ON = ['sideplank', 'sideleg', 'flaglean', 'tuckflag', 'onelegflag', 'straddleflag', 'flag'];   // chest faces the side camera
const REACH = { pancake: [[40, 40], [66, 66]], halfstraddle: [[50, 50], [40, 40]], sidepulse: [[44, 44], [42, 42]], sideflow: [[46, 46], [20, 20]], sidecrow: [[45, 45], [45, 45]], yogisquat: [[20, 20], [20, 20]], seatedtwist: [[14, 14], [14, 4]], pullapart: [[34, 34], [16, 16]], straddle: [[14, 14], [58, 58]], butterfly: [[12, 12], [16, 16]], cossack: [[20, 20], [20, 20]], sideblock: [[10, 10], [10, 10]], sidesplit: [[14, 14], [0, 0]] };   // front poses: how far forward the hands are
const AHEAD = { straddle: 42, pancake: 42, halfstraddle: 34, sideflow: [0, 42], butterfly: 22, seatedtwist: 20 };                                                    // front poses: how far forward the feet are
const OUT = ['warrior2', 'treepose', 'yogisquat', 'seatedtwist'];                                    // front poses: knees point out to the sides
const PAIRED = ['lsit', 'blockfold', 'splitblock', 'splithigh'];                                                // one block on each side
const DEEP = { bench: 13, hipthrust: 34, bike: 5, treadmill: 24, rower: 7, row1k: 7, hill: 24, sideblock: 14, blockbridge: 10, stepup: 19, splitsquat: 19, inclinepush: 24, boxpike: 24 };
const PITCH = 15 * Math.PI / 180, CP = Math.cos(PITCH), SP = Math.sin(PITCH);
let CY, SY;   // where the camera stands: 52 degrees is the front corner, 90 is straight in front
const aim = deg => { CY = Math.cos(rad(deg)); SY = Math.sin(rad(deg)); };
aim(52);
const film = ([x, y, z]) => { const X = (x - 120) * CY - z * SY, D = z * CY + (x - 120) * SY; return [120 + X, 160 + (y - 160) * CP + D * SP, D * CP - (y - 160) * SP]; };
const v3 = { add: (a, b, k = 1) => a.map((v, i) => v + b[i] * k), dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len: a => Math.hypot(...a) };
v3.unit = a => { const l = v3.len(a) || 1; return a.map(v => v / l); };
// Joint between A and B, bending toward "pole"; the far end moves in if it is out of reach.
function bend(A, B, len, pole) {
  const dir = v3.unit(v3.add(B, A, -1)), d = Math.min(v3.len(v3.add(B, A, -1)), len * 2 - .01), h = Math.sqrt(Math.max(0, len * len - d * d / 4)), p = v3.unit(v3.add(pole, dir, -v3.dot(pole, dir)));
  return { j: v3.add(v3.add(A, dir, d / 2), p, h), end: v3.add(A, dir, d) };
}
function body(ex, t) {
  const o = poseAt(ex, t), front = o.k[0] !== o.k[1], side = SIDE_ON.includes(ex.id), [hw, fw, ef, kf] = WIDE_DEFAULT.map((v, i) => (WIDE[ex.id] || WIDE[ex.from])?.[i] ?? v);
  const sin = Math.sin(rad(o.a)), cos = Math.cos(rad(o.a)), lerp = (a, b) => a + (b - a) * t, S = i => i ? -1 : 1;
  const P = {};
  if (front) {
    const W = (x, y, f = 0) => [120 + f, y, 120 - x], lean = Math.sqrt(1 - Math.min(1, o.l) ** 2) * TORSO;
    P.hip = W(o.h[0], o.h[1]); P.neck = W(o.h[0] + sin * TORSO * o.l, o.h[1] - cos * TORSO * o.l, lean); P.up = v3.unit(v3.add(P.neck, P.hip, -1)); P.crown = v3.unit([lean / TORSO, -Math.cos(rad(o.H)) * o.l, -Math.sin(rad(o.H))]); P.wide = [0, -sin, cos]; P.face = v3.unit([1, lean / TORSO, 0]);
    P.arms = [0, 1].map(i => { const A = v3.add(P.neck, P.wide, S(i) * 12), r = REACH[ex.id], B = W(o.d[i][0], o.d[i][1], r ? lerp(r[0][i], r[1][i]) : 4); return { A, ...bend(A, B, ARM, [r ? -.3 : -.2, .5, S(i)]) }; });
    P.legs = [0, 1].map(i => { const A = v3.add(P.hip, P.wide, S(i) * 7), B = W(o.f[i][0], o.f[i][1], lerp(...two(AHEAD[ex.id] || 0))), g = bend(A, B, LEG, AHEAD[ex.id] || OUT.includes(ex.id) ? [0, ['straddle', 'pancake', 'sideflow'].includes(ex.id) ? -1 : 0, S(i)] : [1, 0, S(i) * .9]), up = Math.abs(o.t[i]) < 70; return { A, ...g, toe: up ? [.35, -.9, S(i) * .25] : o.t[i] === 180 ? [.2, 1, 0] : [.85, 0, S(i) * .5] }; });
  } else {
    P.hip = [...o.h, 0]; P.up = [sin, -cos, 0]; P.neck = v3.add(P.hip, P.up, TORSO * o.l); P.crown = [Math.sin(rad(o.H)), -Math.cos(rad(o.H)), 0]; P.wide = side ? [cos, sin, 0] : [0, 0, 1]; P.face = side ? [0, 0, 1] : [Math.cos(rad(o.H)), Math.sin(rad(o.H)), 0];
    const pole = (a, b, s, flare, i) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, f = rad(flare); return side ? [s * dy / l, -s * dx / l, .2] : [s * dy / l * Math.cos(f), -s * dx / l * Math.cos(f), S(i) * Math.sin(f)]; };
    P.arms = [0, 1].map(i => { const A = v3.add(P.neck, P.wide, S(i) * 12), B = [...o.d[i], side ? 0 : S(i) * hw]; return { A, ...bend(A, B, ARM, pole(P.neck, o.d[i], o.e[i], ef, i)) }; });
    P.legs = [0, 1].map(i => { const A = v3.add(P.hip, P.wide, S(i) * 7), B = [...o.f[i], side ? 0 : S(i) * fw], a = rad(o.t[i]); return { A, ...bend(A, B, LEG, pole(P.hip, o.f[i], o.k[i], kf, i)), toe: v3.unit([Math.sin(a), -Math.cos(a), side ? .3 : S(i) * .22]) }; });
  }
  P.mid = v3.add(v3.add(P.hip, P.neck).map(v => v / 2), front ? [0, 0, 0] : [-cos * o.c * 1.0, -sin * o.c * 1.0, 0]);
  P.head = v3.add(P.neck, P.crown, 17);
  return P;
}
function cornerInner(ex, t, deg = 52) {
  aim(deg);
  const b = body(ex, t), n = v => v.toFixed(1), at = p => { const q = film(p); return n(q[0]) + ' ' + n(q[1]); }, line = (...ps) => 'M' + ps.map(at).join('L'), depth = (...ps) => ps.reduce((s, p) => s + film(p)[2], 0) / ps.length;
  const parts = [], put = (d, svg, x) => parts.push({ d, svg, x }), poly = (cls, ps) => `<path class="solid ${cls}" d="${line(...ps)}Z"/>`, far = i => i ? 'far' : 'near';
  b.legs.forEach((g, i) => { const half = v3.add(g.A, g.j, 2).map(v => v / 3), toe = v3.add(g.end, g.toe, 11);
    put(depth(g.A, g.j) - 3, `<g class="${far(i)}"><path class="skin" d="${line(g.A, g.j)}"/><path class="short" d="${line(g.A, half)}"/></g>`, (g.A[0] + g.j[0]) / 2);
    put(depth(g.j, g.end), `<g class="${far(i)}"><path class="skin" d="${line(g.j, g.end)}"/><path class="shoe" d="${line(g.end, toe)}"/></g>`, (g.j[0] + g.end[0]) / 2); });
  b.arms.forEach((g, i) => { put(depth(g.A, g.j) + 1, `<path class="skin ${far(i)}" d="${line(g.A, g.j)}"/>`, g.j[0]); put(depth(g.j, g.end) + 2, `<path class="skin ${far(i)}" d="${line(g.j, g.end)}"/>`, g.end[0]); });
  const sh = [1, -1].map(s => v3.add(b.neck, b.wide, s * 9)), hp = [1, -1].map(s => v3.add(b.hip, b.wide, s * 5)), md = [1, -1].map(s => v3.add(b.mid, b.wide, s * 7));
  put(depth(b.neck, b.hip), `<path class="trunk" d="${line(sh[0], md[0], hp[0], hp[1], md[1], sh[1])}Z"/>`, b.mid[0]);
  // head: a ball with a cap of hair, tipped toward the back of the head
  const h = film(b.head), cam = p => { const a = film(v3.add([120, 160, 0], p)); return [a[0] - 120, a[1] - 160, a[2]]; }, top = v3.unit(v3.add(b.crown, b.face, -.45)), s1 = v3.unit(v3.add(b.wide, top, -v3.dot(b.wide, top))), s2 = [top[1] * s1[2] - top[2] * s1[1], top[2] * s1[0] - top[0] * s1[2], top[0] * s1[1] - top[1] * s1[0]];
  const ringAt = (c, r) => Array.from({ length: 25 }, (_, i) => { const a = i / 12 * Math.PI, p = cam(v3.add(v3.add(top.map(v => v * c), s1, r * Math.cos(a)), s2, r * Math.sin(a)).map(v => v * 12)); return p; });
  // the cap ends at the band, so what shows is the visible part of the band closed over the crown along the edge of the head
  const band = ringAt(.12, .993), loop = band.slice(0, 24), gap = loop.findIndex((p, i) => p[2] >= 0 && loop[(i + 23) % 24][2] < 0), seen = gap < 0 ? loop.filter(p => p[2] >= 0) : [...loop.slice(gap), ...loop.slice(0, gap)].filter(p => p[2] >= 0), hair = [...seen];
  if (gap >= 0) { const c = cam(top), ang = p => Math.atan2(p[1], p[0]), turn = a => (a % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI), from = ang(seen[seen.length - 1]), over = turn(ang(c) - from), all = turn(ang(seen[0]) - from), arc = over <= all ? all : all - 2 * Math.PI; for (let k = 0; k <= 12; k++) hair.push([12 * Math.cos(from + arc * k / 12), 12 * Math.sin(from + arc * k / 12)]); }
  let run = '', on = false; for (const p of [...band, ...band]) { if (p[2] > 0) { run += (on ? 'L' : 'M') + n(p[0]) + ' ' + n(p[1]); on = true; } else on = false; }
  put(h[2] + 1, `<g transform="translate(${n(h[0])} ${n(h[1])})"><circle class="face" r="12"/>${hair.length ? `<path class="hair solid" d="M${hair.map(p => n(p[0]) + ' ' + n(p[1])).join('L')}Z"/>` : ''}<path class="band" d="${run}"/></g>`, b.head[0]);
  // what the hands hold
  const H = b.arms.map(a => a.end), m = v3.add(H[0], H[1]).map(v => v / 2), rod = (c, w, cls) => `<path class="${cls}" d="${line(v3.add(c, [0, 0, w]), v3.add(c, [0, 0, -w]))}"/>`;
  const disc = (c, r) => `<path class="plate" d="M${Array.from({ length: 24 }, (_, i) => at(v3.add(c, [Math.cos(i * Math.PI / 12) * r, Math.sin(i * Math.PI / 12) * r, 0]))).join('L')}Z"/>`;
  const barbell = c => { put(depth(c) + 4, rod(c, 46, 'cable'), c[0]); for (const s of [1, -1]) { const e = v3.add(c, [0, 0, 44 * s]); put(depth(e) + 5, disc(e, 15), e[0]); } };
  const front = ex.pose[0].k?.[0] === -1 && ex.pose[0].k[1] === 1;
  ({ each: () => H.forEach(p => put(depth(p) + 4, front ? `<path class="bell" d="${line(v3.add(p, [7, 0, 0]), v3.add(p, [-7, 0, 0]))}"/>` : rod(p, 7, 'bell'), p[0])), one: () => put(depth(m) + 4, `<circle class="plate" cx="${n(film(m)[0])}" cy="${n(film(m)[1])}" r="9"/>`, m[0]), plate: () => barbell(m), back: () => barbell(v3.add(b.neck, [-6, 2, 0])), hip: () => barbell(v3.add(b.hip, [0, -13, 0])),
    handle: () => put(depth(m) + 4, `<path class="cable" d="${line(H[0], H[1])}"/>`, m[0]), band: () => put(depth(m) + 4, `<path class="cable" d="${line(H[0], H[1])}"/>`, m[0]),
    rope: () => { const c = (H[0][1] + H[1][1]) / 2 + 6, r = Math.abs(H[0][2] - H[1][2]) / 2 + 4, q = k => Array.from({ length: 13 }, (_, i) => [120 + 4, c + 86 * Math.sin(k + i * Math.PI / 12), r * Math.cos(k + i * Math.PI / 12)]); put(-1e3, `<path class="cable" d="${line(...q(Math.PI))}"/>`, 0); put(1e3, `<path class="cable" d="${line(...q(0))}"/>`, 999); },
    sled: () => { const L = b.legs[0], c = v3.add(L.end, b.legs[1].end).map(v => v / 2), d = v3.unit([c[0] - b.hip[0], c[1] - b.hip[1], 0]), p = v3.add(c, d, 9), u = [-d[1], d[0], 0], k = (a, z) => v3.add(v3.add(p, u, a), [0, 0, z]); put(1e3, `<path class="solid glass" d="${line(k(-22, 26), k(22, 26), k(22, -26), k(-22, -26))}Z"/>`, 999); } })[ex.hold]?.();
  if (ex.cable) put(depth(m) + 3, `<path class="cable" d="${line(m, [...ex.cable, 0])}"/>`, m[0]);
  // furniture: behind everything except the parts that are farther from the camera than it is
  const [kind, x, y, w] = ex.prop || [], back = [], block = (x0, x1, y0, z0, z1) => poly('wall', [[x0, y0, z1], [x1, y0, z1], [x1, y0, z0], [x0, y0, z0]]) + poly('wall dim', [[x0, y0, z1], [x1, y0, z1], [x1, 160, z1], [x0, 160, z1]]) + poly('wall dimmer', [[x1, y0, z1], [x1, y0, z0], [x1, 160, z0], [x1, 160, z1]]);
  let mine = null;
  if (kind === 'wall' && x > 120) put(1e3, `<path class="solid glass" d="${line([x, 5, 40], [x, 5, -40], [x, 160, -40], [x, 160, 40])}Z"/>`, 999);
  else if (kind === 'wall') back.push(poly('wall', [[x + 12, -50, 52], [x + 12, -50, -52], [x + 12, 160, -52], [x + 12, 160, 52]]));
  if (kind === 'bar') for (const s of [-1, 1]) back.push(`<path class="post" d="${line([x, y, 44 * s], [x, 160, 44 * s])}"/>`);
  if (kind === 'bar') put(depth(m) + 1.5, rod([x, y, 0], 44, 'rail'), x);
  if (kind === 'pole') put(depth([x, 90, 0]) - 30, `<path class="pole" d="${line([x, -40, 0], [x, 160, 0])}"/>`, x);
  if (kind === 'sled') { for (const s of [-1, 1]) put(depth([x, y, 15 * s]), `<path class="post" d="${line([x, y, 15 * s], [x, 146, 15 * s])}"/>`, x); back.push(block(x - 8, x + 46, 146, -24, 24) + block(x + 8, x + 34, 124, -14, 14)); }
  if (kind === 'box') { const z = DEEP[ex.id] || 18; mine = { x, svg: PAIRED.includes(ex.id) ? block(x, x + w, y, -24, -10) + block(x, x + w, y, 10, 24) : ex.id === 'bike' ? `<path class="pole" d="${line([x + 7, y, 0], [x + 7, 160, 0])}"/>` + block(x - 6, x + 20, y, -7, 7).split('<path').slice(0, 2).join('<path') + `<path class="post" d="${line([x + 7, 150, 0], [160, 150, 0], [160, 74, 0])}"/>` + rod([160, 74, 0], 18, 'post') : block(x, x + w, y, -z, z) }; }
  parts.sort((p, q) => p.d - q.d);
  const g = film([(b.hip[0] + b.neck[0] + b.legs[0].end[0]) / 3, 161, 0]), draw = l => l.map(p => p.svg).join('');
  const hidden = mine && !['bike', 'lsit', 'blockfold', 'splitblock', 'splithigh', 'splitcushion'].includes(ex.id) ? parts.filter(p => p.x < mine.x - 2 && ['stepup', 'inclinepush'].includes(ex.id)) : [];
  return `<ellipse class="shade" cx="${n(g[0])}" cy="${n(g[1])}" rx="52" ry="13"/>${back.join('')}${draw(hidden)}${mine ? mine.svg : ''}${draw(parts.filter(p => !hidden.includes(p)))}`;
}
// Frame both ends of the movement, at the same shape as the side view.
// Moves shown straight from the front in the first view. The diagonal view always stays.
const FACING = new Set('jacks skater rope ropelong lateral pullapart dbpress pulldown hang negpull pullup c2b sidebend oneleg butterfly frog cossack straddle pancake halfstraddle sideblock sidepulse sideflow sidesplit warrior2 treepose yogisquat seatedtwist armcircles sideshift easyhang frogrock'.split(' '));
const frames = {};
function frame(ex, deg = 52) {
  aim(deg);
  return frames[ex.id + deg] ||= (() => {
    const ps = (ex.pose.length > 2 ? ex.pose.map((_, i) => i / ex.pose.length) : [0, .25, .5, .75, 1]).flatMap(t => { const b = body(ex, t); return [b.head, b.hip, b.neck, ...b.arms.flatMap(a => [a.j, a.end]), ...b.legs.flatMap(l => [l.j, l.end])]; }), [kind, x, y, w] = ex.prop || [];
    if (kind === 'box') for (const X of [x, x + w]) for (const Z of [-20, 20]) ps.push([X, y, Z], [X, 160, Z]);
    if (kind === 'bar') ps.push([x, y, 44], [x, y, -44], [x, 160, 44], [x, 160, -44]);
    if (kind === 'pole') ps.push([x, 30, 0], [x, 160, 0]);
    if (ex.hold === 'rope') ps.push([120, -22, 0]);
    if (['plate', 'back', 'hip'].includes(ex.hold)) for (const t of [0, 1]) { const b = body(ex, t), c = ex.hold === 'plate' ? b.arms[0].end : ex.hold === 'back' ? b.neck : b.hip; for (const z of [-48, 48]) for (const r of [-15, 15]) ps.push([c[0], c[1] + r, z]); }
    const q = ps.map(film), pad = 18, x0 = Math.min(...q.map(p => p[0])) - pad, x1 = Math.max(...q.map(p => p[0])) + pad, y0 = Math.min(...q.map(p => p[1])) - pad, y1 = Math.max(...q.map(p => p[1]), 160) + pad;
    const W = Math.max(x1 - x0, (y1 - y0) * 232 / 190, 190), Ht = W * 190 / 232;
    return [(x0 + x1 - W) / 2, y1 - Ht + (Ht - (y1 - y0)) * .15, W, Ht].map(v => v.toFixed(0)).join(' ');
  })();
}
const corner = (ex, t = 1) => `<svg class="fig" viewBox="${frame(ex)}" role="img" aria-label="${ex.name} position, seen from the front corner">${cornerInner(ex, t)}</svg>`;
