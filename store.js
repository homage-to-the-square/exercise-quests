// Data layer. Every change is saved in this browser first, then synced to Supabase if configured.
// One entry = one row: (day, key) -> data. The newest edit of an entry wins.
const Store = (() => {
  const sb = SUPABASE_URL && SUPABASE_KEY ? supabase.createClient(SUPABASE_URL, SUPABASE_KEY) : null;
  const ls = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); return true; } catch { return false; } }, del: k => { try { localStorage.removeItem(k); } catch {} } };
  let uid = sb ? ls.get('dq:uid') : null, state = read(), listeners = [], status = 'local', broken = false, running = false, again = false, timer = 0;

  function name(u = uid) { return 'dq:data:' + (u || 'guest'); }
  function read(u) { try { return JSON.parse(ls.get(name(u))) || { e: {}, cursor: null }; } catch { return { e: {}, cursor: null }; } }
  function absorb(from) {            // merge entries another tab may have written
    for (const k in from.e) if (!state.e[k] || from.e[k].t > state.e[k].t) state.e[k] = from.e[k];
  }
  function save() { absorb(read()); broken = !ls.set(name(), JSON.stringify(state)); if (broken) setStatus('nostorage'); }
  function emit(changed = true) { listeners.forEach(f => f(changed)); }
  function setStatus(s) { if (broken && s !== 'synced') s = 'nostorage'; if (s !== status) { status = s; emit(false); } }

  function get(day, key) { return state.e[day + '|' + key]?.d; }
  // auto: a value the app filled in by itself. It gets the oldest possible time, so any real choice beats it.
  function put(day, key, d, auto) {
    const k = day + '|' + key;
    state.e[k] = { d, t: auto ? 1 : Math.max(Date.now(), (state.e[k]?.t || 0) + 1), dirty: 1 };
    save(); emit();
    clearTimeout(timer); timer = setTimeout(sync, 600);
  }
  const all = () => Object.entries(state.e).map(([k, v]) => { const i = k.indexOf('|'); return { day: k.slice(0, i), key: k.slice(i + 1), d: v.d }; });
  const dirty = () => Object.values(state.e).filter(v => v.dirty).length;

  async function sync() {
    if (!sb || !uid) return;
    if (running) { again = true; return; }
    running = true;
    const me = uid;
    try {
      const { data: { session } } = await sb.auth.getSession();
      if (!session || session.user.id !== me) { setStatus(navigator.onLine ? 'signedout' : 'offline'); return; }
      setStatus('syncing');
      const out = Object.entries(state.e).filter(([, v]) => v.dirty);
      for (let i = 0; i < out.length; i += 300) {
        const part = out.slice(i, i + 300), sent = part.map(([, v]) => v.t);
        const { error } = await sb.from('entries').upsert(part.map(([k, v]) => { const j = k.indexOf('|'); return { user_id: me, day: k.slice(0, j), key: k.slice(j + 1), data: v.d, edited_at: new Date(v.t).toISOString() }; }), { onConflict: 'user_id,day,key' });
        if (error) throw error;
        if (uid !== me) return;
        part.forEach(([k], n) => { if (state.e[k]?.t === sent[n]) delete state.e[k].dirty; });
      }
      // Pull what changed since last time, with a five-minute overlap.
      let since = state.cursor ? new Date(Date.parse(state.cursor) - 3e5).toISOString() : '1970-01-01T00:00:00Z';
      let newest = state.cursor, changed = false;
      for (;;) {                       // each page starts at the last row's time, so rows that move cannot be skipped
        const { data, error } = await sb.from('entries').select('day,key,data,edited_at,saved_at').gte('saved_at', since).order('saved_at').order('day').order('key').limit(1000);
        if (error) throw error;
        if (uid !== me) return;
        for (const r of data) {
          const k = r.day + '|' + r.key, t = Date.parse(r.edited_at), mine = state.e[k];
          if (!mine || t > mine.t || (t === mine.t && !mine.dirty && JSON.stringify(r.data) !== JSON.stringify(mine.d))) { state.e[k] = { d: r.data, t }; changed = true; }
          if (!newest || r.saved_at > newest) newest = r.saved_at;
        }
        if (data.length < 1000 || data[data.length - 1].saved_at === since) break;
        since = data[data.length - 1].saved_at;
      }
      state.cursor = newest;
      save(); setStatus('synced'); if (changed) emit();
    } catch (e) {
      console.warn('Sync failed', e);
      setStatus(navigator.onLine ? 'error' : 'offline');
    } finally {
      running = false;
      if (again) { again = false; sync(); }
    }
  }

  function enter(id) {
    if (uid === id) return sync();
    const guest = read(null);
    uid = id; ls.set('dq:uid', id); state = read();
    const mine = Object.keys(guest.e);
    if (mine.length) {               // bring along anything logged before signing in; the account's own settings and plans win
      for (const k of mine) { const g = { ...guest.e[k], dirty: 1 }; if (k.startsWith('profile|') || k.endsWith('|plan')) g.t = 1; if (!state.e[k] || g.t > state.e[k].t) state.e[k] = g; }
      if (ls.set(name(), JSON.stringify(state))) ls.del(name(null));
    }
    emit(); return sync();
  }
  async function signIn(email, password) {
    const { data, error } = await sb.auth.signInWithPassword({ email, password });
    if (error) throw error;
    await enter(data.user.id);
  }
  async function signOut() {
    await sync();
    if (dirty()) throw new Error('Some changes have not synced yet. Reconnect, then sign out.');
    await sb.auth.signOut({ scope: 'local' });
    ls.del(name()); ls.del('dq:uid'); uid = null; state = read(); status = 'local'; emit();
  }
  if (sb) {
    sb.auth.getSession().then(({ data }) => { if (data.session) enter(data.session.user.id); else if (uid) setStatus(navigator.onLine ? 'signedout' : 'offline'); });
    addEventListener('online', sync);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) sync(); });
    setInterval(() => { if (!document.hidden) sync(); }, 60000);
  }
  addEventListener('storage', e => {
    if (sb && (e.key === 'dq:uid' || e.key === null) && ls.get('dq:uid') !== uid) return location.reload();   // signed in or out in another tab
    if (e.key === name()) { absorb(read()); emit(); } });
  return { get, put, all, sync, signIn, signOut, dirty, on: f => listeners.push(f), get status() { return status; }, get cloud() { return !!sb; }, get user() { return uid; } };
})();
