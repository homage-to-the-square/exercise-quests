// Lift log, long-term comparison and video slots. Uses helpers from app.js.
const slug = s => s.trim().toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '').slice(0, 45);
const TYPES = { wr: 'Weight and reps', r: 'Reps only', t: 'Time held', d: 'Distance and time' };
const e1rm = s => s.r <= 1 ? s.w * s.r : s.w * (1 + s.r / 30);              // Epley estimate of a one-rep max
const wOut = kg => +(imperial() ? kg * 2.2046226 : kg).toFixed(1), kmOut = km => +(imperial() ? km / 1.609344 : km).toFixed(2);
const uD = () => imperial() ? 'mi' : 'km';
const metric = { wr: s => e1rm(s), r: s => s.r, t: s => s.s, d: s => s.km };
const unitOf = t => ({ wr: uW(), r: 'reps', t: 'sec', d: uD() })[t], shown = (t, v) => t === 'wr' ? wOut(v) : t === 'd' ? kmOut(v) : Math.round(v);
const setText = (t, s) => ({ wr: () => `${wOut(s.w)} ${uW()} × ${s.r}`, r: () => s.r + ' reps', t: () => s.s + ' sec', d: () => `${kmOut(s.km)} ${uD()}${s.min ? ' in ' + s.min + ' min' : ''}` })[t]();

// One series per exercise: the best set of each day, from the lift log and from daily quests together.
function strengthHistory() {
  const out = {}, add = (name, type, day, v) => { const k = slug(name) + '|' + type, o = out[k] ||= { k, name, type, by: {} }; if (v > 0) o.by[day] = Math.max(o.by[day] || 0, v); };
  for (const day in H.days) {
    const r = H.days[day];
    for (const l of Object.values(r.l)) for (const s of l.sets) add(l.name, l.type, day, metric[l.type](s));
    for (const id in r.q) if (EX[id].load) { if (r.q[id].w) add(EX[id].name, 'wr', day, e1rm({ w: r.q[id].w, r: r.q[id].target })); } else if (EX[id].unit !== 'min') add(EX[id].name, EX[id].unit === 'reps' ? 'r' : 't', day, r.q[id].target);
  }
  return Object.values(out).map(o => ({ ...o, pts: Object.keys(o.by).sort().map(d => ({ d, v: o.by[d] })) })).filter(o => o.pts.length);
}
const SPANS = { week: [7, 7], month: [30, 30], year: [365, 30] };
// Best set in the latest window against the best in an equally long window one span earlier.
// With under a year of data, "year" falls back to the first 30 days you logged.
function compare(o, span) {
  const [back, len] = SPANS[span], t = today(), best = (from, to) => { const p = o.pts.filter(p => p.d > from && p.d <= to); return p.length ? { v: Math.max(...p.map(x => x.v)), n: p.length, from: p[0].d } : null; };
  const now = best(shift(t, -len), t);
  let then = best(shift(t, -back - (span === 'year' ? len / 2 : len)), shift(t, -back + (span === 'year' ? len / 2 : 0))), first = false;
  if (!then && span === 'year') { const s = o.pts.find(p => p.d > shift(t, -back)); if (s && shift(s.d, 29) <= shift(t, -len)) { then = best(shift(s.d, -1), shift(s.d, 29)); first = true; } }
  return { now, then, first, pct: now && then ? (now.v / then.v - 1) * 100 : null };
}
let span = 'month', chartKey = null;
function comparison() {
  const hist = strengthHistory(); if (!hist.length) return '<section class="band"><h2>Am I getting better?</h2><p class="soft" style="margin-top:8px">Log a lift or finish a quest and it will appear here.</p></section>';
  const rows = hist.map(o => ({ o, c: compare(o, span) })).filter(r => r.c.now || r.c.then).sort((a, b) => (b.c.pct ?? -999) - (a.c.pct ?? -999)), both = rows.filter(r => r.c.pct != null);
  const cell = (o, c) => c ? `${shown(o.type, c.v)} ${unitOf(o.type)}<br><small>${c.n} session${c.n > 1 ? 's' : ''}</small>` : '<small>None</small>';
  const pick = hist.find(o => o.k === chartKey) || hist.slice().sort((a, b) => b.pts.length - a.pts.length)[0]; chartKey = pick.k;
  LINES.lift = { s: () => pick.pts.map(p => ({ d: p.d, v: shown(pick.type, p.v) })), u: () => unitOf(pick.type), raw: true };
  const up = both.filter(r => r.c.pct > 2).length, down = both.filter(r => r.c.pct < -2).length;
  return `<section class="band"><h2>Am I getting better?</h2>${picks('span', [['week', 'Week'], ['month', 'Month'], ['year', 'Year']], span)}
    <p style="margin:12px 0">${both.length ? `${up} up, ${both.length - up - down} about the same, ${down} down.` : 'Not enough history for this comparison yet.'} <span class="soft">${{ week: 'Last 7 days against the 7 before.', month: 'Last 30 days against the 30 before.', year: 'Last 30 days against the same time last year, or your first 30 days if you started since.' }[span]}</span></p>
    <table><thead><tr><th>Exercise<th>Then<th>Now<th>Change</thead><tbody>${rows.map(({ o, c }) => `<tr><td>${esc(o.name)}<td>${cell(o, c.then)}<td>${cell(o, c.now)}<td><b>${c.pct == null ? '' : (c.pct > 2 ? '▲ ' : c.pct < -2 ? '▼ ' : '') + (c.pct > 0 ? '+' : '') + c.pct.toFixed(0) + '%'}</b>`).join('')}</tbody></table>
    <details><summary>How this is measured</summary><p style="max-width:65ch">Each number is your best single set in the window. For weighted lifts, weight and reps are combined into an estimated one-rep max: weight × (1 + reps ÷ 30). For example, 60 × 10 gives 80. It is a rough estimate, and gets rougher above about 10 reps. Changes within 2% count as the same. A window with more sessions gives you more chances at a high best, so compare the session counts too. Quest numbers are the reps or seconds you confirmed.</p></details></section>
  <section class="band"><h2>One exercise over time</h2><label style="display:block;max-width:420px;margin-top:10px">Exercise<select id="liftpick">${hist.slice().sort((a, b) => a.name.localeCompare(b.name)).map(o => `<option value="${esc(o.k)}" ${o.k === chartKey ? 'selected' : ''}>${esc(o.name)}${o.type === 'wr' ? ' (est. one-rep max)' : ''}</option>`).join('')}</select></label><p class="read" id="read-lift" style="margin-top:12px"></p><svg class="chart" data-line="lift" role="img" aria-label="${esc(pick.name)} over time"></svg></section>`;
}

/* ---------- log a lift ---------- */
let L = null;
const blank = () => ({ day: today(), from: null, touched: false, name: '', type: 'wr', sets: [{}] });
const known = () => { const m = { ...LIFTS }; for (const r of Object.values(H.days)) for (const l of Object.values(r.l)) m[l.name] = l.type; return m; };
const lastTime = (id, before) => { const d = Object.keys(H.days).filter(d => d < before && H.days[d].l[id]).sort().pop(); return d && { d, ...H.days[d].l[id] }; };
// Form text for a stored set. raw keeps the exact stored numbers, so unedited values never pick up rounding.
const toDraft = s => ({ raw: s, w: s.w != null ? String(wOut(s.w)) : '', r: s.r != null ? String(s.r) : '', s: s.s != null ? String(s.s) : '', km: s.km != null ? String(kmOut(s.km)) : '', min: s.min != null ? String(s.min) : '' });
const fromDraft = d => {
  const num = (k, out, back) => d[k] === '' || d[k] == null ? null : d.raw?.[k] != null && String(out(d.raw[k])) === d[k] ? d.raw[k] : back(+d[k]), same = x => x;
  return { w: num('w', wOut, x => imperial() ? x / 2.2046226 : x), r: num('r', same, same), s: num('s', same, same), km: num('km', kmOut, x => imperial() ? x * 1.609344 : x), min: num('min', same, same) };
};
const FIELDS = { wr: () => [['w', uW()], ['r', 'reps']], r: () => [['r', 'reps']], t: () => [['s', 'seconds']], d: () => [['km', uD()], ['min', 'minutes']] };
function viewLifts() {
  L ||= blank();
  const last = L.name && lastTime(slug(L.name), L.day), fixed = known()[L.name], dayLog = H.days[L.day]?.l || {};
  const recent = [...new Set(Object.keys(H.days).sort().reverse().flatMap(d => Object.values(H.days[d].l).map(l => l.name)))].slice(0, 8);
  return `<section class="band"><h1>Lift log</h1><p style="margin:10px 0 18px">Track any exercise. Your last numbers fill in for you.</p>
  <form id="liftform" class="fields" style="max-width:620px" autocomplete="off"><div class="pair"><label>Exercise<input id="lname" type="text" list="liftlist" maxlength="60" placeholder="Bench press" value="${esc(L.name)}" required></label><label>Date<input id="lday" type="date" max="${today()}" value="${L.day}" required></label></div>
  <datalist id="liftlist">${Object.keys(known()).sort().map(n => `<option value="${esc(n)}">`).join('')}</datalist>
  ${recent.length ? `<div class="pick" style="margin:0">${recent.map(n => `<button type="button" data-lift="${esc(n)}">${esc(n)}</button>`).join('')}</div>` : ''}
  ${L.name && !fixed ? `<fieldset><legend>New exercise. What do you record?</legend>${picks('ltype', Object.entries(TYPES), L.type)}</fieldset>` : ''}
  ${last ? `<p>Last time, ${nice(last.d, { month: 'short', day: 'numeric', year: 'numeric' })}: ${last.sets.map(s => setText(last.type, s)).join(', ')}</p>` : ''}
  <div class="sets">${L.sets.map((s, i) => `<div><b>Set ${i + 1}</b>${FIELDS[L.type]().map(([k, u]) => `<label><input id="set-${i}-${k}" data-i="${i}" data-k="${k}" type="number" inputmode="decimal" min="0" step="any" value="${esc(s[k])}" aria-label="Set ${i + 1}, ${u}"> ${u}</label>`).join('')}<button type="button" class="plain" data-rmset="${i}" ${L.sets.length < 2 ? 'disabled' : ''} aria-label="Remove set ${i + 1}">Remove</button></div>`).join('')}</div>
  <div class="row"><button type="button" data-addset>Add set</button><button class="go">${L.from ? 'Save changes' : 'Save exercise'}</button>${L.from ? '<button type="button" class="plain" data-newlift>Cancel</button>' : ''}</div></form></section>
  <section class="band"><h2>${L.day === today() ? 'Logged today' : 'Logged ' + nice(L.day)}</h2>${Object.keys(dayLog).length ? `<ul class="log">${Object.entries(dayLog).map(([id, l]) => `<li><div><h3>${esc(l.name)}</h3><p>${l.sets.map(s => setText(l.type, s)).join(', ')}</p></div><button data-editlift="${esc(id)}">Edit</button><button class="plain" data-dellift="${esc(id)}">Delete</button></li>`).join('')}</ul>` : '<p class="soft" style="margin-top:8px">Nothing yet. Saving the same exercise twice in a day adds the new sets to it.</p>'}</section>`;
}
function chooseLift(name) {
  const m = known(), hit = Object.keys(m).find(n => slug(n) === slug(name)); L.name = hit || name.trim();
  if (hit) L.type = m[hit];
  if (L.touched) return;             // never replace numbers you typed
  const last = L.name && lastTime(slug(L.name), L.day); L.sets = last && last.type === L.type ? last.sets.map(toDraft) : [{}];
}
function saveLift() {
  const id = slug(L.name); if (!id) return toast('Name the exercise first');
  if (L.day > today() || !/^\d{4}-\d\d-\d\d$/.test(L.day)) return toast('Pick today or an earlier date');
  const sets = [];
  for (const s of L.sets) {
    const v = fromDraft(s), need = { wr: ['w', 'r'], r: ['r'], t: ['s'], d: ['km'] }[L.type];
    if (need.every(k => v[k] == null)) continue;
    if (need.some(k => !(v[k] > 0) && !(k === 'w' && v.w === 0)) || (v.min != null && !(v.min >= 0))) return toast('Fill in every box in a set, or remove the set');
    const o = {}; for (const [k] of FIELDS[L.type]()) if (v[k] != null) o[k] = v[k];
    sets.push(o);
  }
  if (!sets.length) return toast('Add at least one set');
  const old = H.days[L.day]?.l[id], before = strengthHistory().find(o => o.k === id + '|' + L.type), top = before ? Math.max(...before.pts.map(p => p.v)) : 0;
  const best = Math.max(...sets.map(metric[L.type])), moved = L.from && (L.from.id !== id || L.from.day !== L.day), merged = old && (!L.from || moved) && old.type === L.type ? old.sets.concat(sets) : sets, { day, name, type } = L;
  if (moved) Store.put(L.from.day, 'l:' + L.from.id, { gone: true });
  L = { ...blank(), day };
  const had = H.mastered; Store.put(day, 'l:' + id, { name, type, sets: merged });
  if (cheer(had, EXERCISES.find(e => e.name.toLowerCase() === name.toLowerCase()))) return;
  if (top && best > top * 1.0001) { party(); toast('New personal best!'); } else toast('Saved');
}
const goodSets = d => !d.gone && TYPES[d.type] && Array.isArray(d.sets) && d.sets.length;

/* ---------- video slot ---------- */
// Accepts a direct video file, Vimeo or YouTube link. Anything else is refused.
function parseVideo(raw) {
  let u; try { u = new URL(raw.trim()); } catch { return null; }
  if (u.protocol !== 'https:') return null;
  const h = u.hostname.replace(/^(www|m)\./, '');
  if (/\.(mp4|webm|ogv)$/i.test(u.pathname)) return { kind: 'file', src: u.href };
  if (h === 'vimeo.com' || h === 'player.vimeo.com') { const m = u.pathname.match(/\/(\d{6,12})(?:\/([0-9a-f]+))?/), k = m?.[2] || u.searchParams.get('h'); return m && { kind: 'vimeo', src: `https://player.vimeo.com/video/${m[1]}?dnt=1${k && /^[0-9a-f]+$/.test(k) ? '&h=' + k : ''}` }; }
  const y = h === 'youtu.be' ? u.pathname.slice(1) : ['youtube.com', 'youtube-nocookie.com'].includes(h) ? u.searchParams.get('v') || u.pathname.match(/^\/(?:shorts|embed)\/([^/]+)/)?.[1] : null;
  return y && /^[\w-]{11}$/.test(y) ? { kind: 'youtube', src: `https://www.youtube-nocookie.com/embed/${y}?rel=0&playsinline=1` } : null;
}
function videoSlot(ex) {
  const v = parseVideo(Store.get('profile', 'v:' + ex.id)?.url || ''), q = encodeURIComponent(ex.name + ' tutorial');
  if (v) return `<h2>Your video</h2><div class="video">${v.kind === 'file' ? `<video src="${esc(v.src)}" controls loop muted playsinline preload="metadata"></video>` : `<iframe src="${esc(v.src)}" title="${ex.name} video" loading="lazy" allow="fullscreen; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`}</div><button class="plain" data-p="unvideo">Remove video</button>`;
  return `<h2>Add a video</h2><p class="soft" style="margin:6px 0 10px">Found a clip you like? Save its link and it plays here on all your devices. Vimeo and direct .mp4 links are the cleanest. YouTube works but may show ads.</p><form id="vform" class="row"><input id="vurl" type="url" placeholder="https://vimeo.com/…" aria-label="Video link" required style="flex:1 1 220px;width:auto"><button>Save video</button></form><p class="row" style="margin-top:8px"><a href="https://vimeo.com/search?q=${q}" target="_blank" rel="noopener">Search Vimeo</a><a href="https://www.youtube.com/results?search_query=${q}" target="_blank" rel="noopener">Search YouTube</a></p>`;
}
