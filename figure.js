// Draws the coach. A pose gives hip, torso angle, feet and hands; knees and elbows are solved
// so that limbs never change length.
//   h hip [x,y] · a torso angle (0 up, 90 right) · f ankles · d hands · t toe direction
//   k/e knee and elbow bend side · H head angle · c spine curve (positive rounds the back)
//   l torso length, below 1 when leaning toward the viewer
const LEG = 34, ARM = 24, TORSO = 48;
const rad = d => d * Math.PI / 180;
const two = v => Array.isArray(v) ? v : [v, v];
function joint(A, B, len, s) {
  let dx = B[0] - A[0], dy = B[1] - A[1], D = Math.hypot(dx, dy) || .01;
  const ux = dx / D, uy = dy / D, d = Math.min(D, len * 2 - .01), h = Math.sqrt(Math.max(0, len * len - d * d / 4));
  return { j: [A[0] + ux * d / 2 + s * h * uy, A[1] + uy * d / 2 - s * h * ux], end: [A[0] + ux * d, A[1] + uy * d] };
}
function mix(p, q, t) {
  const m = (x, y) => Array.isArray(x) ? x.map((v, i) => m(v, y[i])) : x + (y - x) * t;
  const full = o => ({ h: o.h, a: o.a, H: o.H ?? o.a, c: o.c || 0, l: o.l || 1, f: o.f, d: o.d, t: two(o.t), k: o.k || [1, 1], e: o.e || [-1, -1] });
  const P = full(p), Q = full(q), out = {};
  for (const k in P) out[k] = m(P[k], Q[k]);
  return out;
}
// Two poses go back and forth. More than two form a loop.
function poseAt(ex, t) { const p = ex.pose, n = p.length, k = t * n; return n === 2 ? mix(p[0], p[1], t) : mix(p[Math.floor(k) % n], p[(Math.floor(k) + 1) % n], k % 1); }
function figureInner(ex, t, kit) {
  const o = poseAt(ex, t), n = v => v.toFixed(1), P = p => n(p[0]) + ' ' + n(p[1]);
  const u = [Math.sin(rad(o.a)), -Math.cos(rad(o.a))], neck = [o.h[0] + u[0] * TORSO * o.l, o.h[1] + u[1] * TORSO * o.l];
  const mid = [(o.h[0] + neck[0]) / 2 + u[1] * o.c * 2, (o.h[1] + neck[1]) / 2 - u[0] * o.c * 2];
  const head = [neck[0] + Math.sin(rad(o.H)) * 17, neck[1] - Math.cos(rad(o.H)) * 17];
  const leg = i => {
    const { j, end } = joint(o.h, o.f[i], LEG, o.k[i]), a = rad(o.t[i]);
    const toe = [end[0] + Math.sin(a) * 11, end[1] - Math.cos(a) * 11], half = [(o.h[0] + j[0] * 2) / 3, (o.h[1] + j[1] * 2) / 3];
    return `<g class="${i ? 'far' : 'near'}"><path class="skin" d="M${P(o.h)}L${P(j)}L${P(end)}"/><path class="short" d="M${P(o.h)}L${P(half)}"/><path class="shoe" d="M${P(end)}L${P(toe)}"/></g>`;
  };
  const arm = i => { const { j, end } = joint(neck, o.d[i], ARM, o.e[i]); return `<path class="skin arm ${i ? 'far' : 'near'}" d="M${P(neck)}L${P(j)}L${P(end)}"/>`; };
  // Weights, handles and cables follow the hands (or shoulders, hips and feet).
  const hand = i => joint(neck, o.d[i], ARM, o.e[i]).end, ring = (p, r) => `<circle class="plate" cx="${n(p[0])}" cy="${n(p[1])}" r="${r}"/>`, bell = p => `<path class="bell" d="M${n(p[0] - 7)} ${n(p[1])}h14"/>`;
  const gear = () => { const a = hand(0), b = hand(1), f = joint(o.h, o.f[0], LEG, o.k[0]).end, k = Math.hypot(f[0] - o.h[0], f[1] - o.h[1]), s = [(f[0] - o.h[0]) / k, (f[1] - o.h[1]) / k], c = [f[0] + s[0] * 9, f[1] + s[1] * 9];
    return { each: () => bell(b) + bell(a), one: () => ring(a, 9), plate: () => ring(a, 17), back: () => ring([neck[0] - 5, neck[1] + 3], 17), hip: () => ring([o.h[0], o.h[1] - 13], 15), handle: () => ring(a, 4), band: () => `<path class="cable" d="M${P(a)}L${P(b)}"/>`, rope: () => `<ellipse class="cable" fill="none" cx="120" cy="${n((a[1] + b[1]) / 2 + 6)}" rx="${n(Math.abs(b[0] - a[0]) / 2 + 4)}" ry="88"/>`, sled: () => `<path class="sled" d="M${n(c[0] - s[1] * 24)} ${n(c[1] + s[0] * 24)}L${n(c[0] + s[1] * 24)} ${n(c[1] - s[0] * 24)}"/>` }[ex.hold]?.() || ''; };
  const cable = ex.cable ? `<path class="cable" d="M${P(hand(0))}L${P(ex.cable)}"/>` : '';
  const H = o.H.toFixed(1), front = o.k[0] < 0;   // front view: arms go behind the head
  const [kind, x, y, w] = ex.prop || [];
  const prop = { wall: `<rect class="wall" x="${x}" y="-60" width="12" height="221"/>`, box: `<rect class="wall" x="${x}" y="${y}" width="${w}" height="${161 - y}" rx="3"/>`, bar: `<path class="post" d="M${x} ${y}V160"/><circle class="grip" cx="${x}" cy="${y}" r="5"/>`, pole: `<path class="pole" d="M${x} -40V160"/>`, sled: `<path class="post" d="M${x} ${y}V146"/><rect class="wall" x="${x - 8}" y="146" width="54" height="15" rx="3"/><rect class="wall" x="${x + 8}" y="124" width="26" height="24" rx="3"/>` }[kind] || '';
  return `${prop}<ellipse class="shade" cx="${n(kind === 'bar' || kind === 'pole' ? 122 : (o.h[0] + neck[0] + o.f[0][0]) / 3)}" cy="162" rx="58" ry="4"/>` +
    cable + arm(1) + leg(1) + `<path class="top" d="M${P(o.h)}Q${P(mid)} ${P(neck)}"/>` + leg(0) + (front ? arm(0) : '') +
    `<g transform="translate(${P(head)})rotate(${H})"><circle class="face" r="12"/><path class="hair" d="M-12 0A12 12 0 0 1 11 -5L-11 -1Z"/><path class="band" d="M-11.6 -1.5L11.4 -4"/></g>` + (front ? '' : arm(0)) + gear();
}
// icon: the moment of a flow to show when it stands still
// The first view: from the side, or straight from the front for moves that go sideways (FACING, in view.js).
const firstInner = (ex, t) => FACING.has(ex.id) ? cornerInner(ex, t, 90) : figureInner(ex, t);
const figure = (ex, t = 1, cls = '') => `<svg class="fig ${cls}" viewBox="${FACING.has(ex.id) ? frame(ex, 90) : ex.vb || '4 -22 232 190'}" role="img" aria-label="${ex.name} position">${firstInner(ex, t > .9 ? ex.icon ?? t : t)}</svg>`;

const still = matchMedia('(prefers-reduced-motion: reduce)');
let raf = 0;
// Animate every [data-anim] element on screen; with reduced motion, show start and finish instead.
function animateFigures() {
  cancelAnimationFrame(raf);
  const list = [...document.querySelectorAll('[data-anim]')].map(el => ({ el, ex: EXERCISES.find(e => e.id === el.dataset.anim) || DRILLS[el.dataset.anim] })), both = settings().views === 2;
  for (const { el, ex } of list) el.innerHTML = (still.matches ? [0, ex.pose.length > 2 ? ex.icon ?? .5 : 1] : [0]).map(t => figure(ex, t) + (both ? corner(ex, t) : '')).join('');
  if (still.matches || !list.length) return;
  const svgs = list.flatMap(({ el, ex }) => [...el.children].map((svg, i) => ({ svg, ex, draw: i % 2 && both ? cornerInner : firstInner }))), t0 = performance.now();
  const tick = now => {
    for (const { svg, ex, draw } of svgs) {
      const at = Math.max(0, now - t0) / 1000 / (ex.sp || 2.6), c = -Math.cos(at * 2 * Math.PI), k = Math.max(-1, Math.min(1, c * 1.25));
      svg.innerHTML = draw(ex, ex.pose.length > 2 ? at % 1 : (Math.sin(k * Math.PI / 2) + 1) / 2);
    }
    raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);
}
still.addEventListener('change', animateFigures);
