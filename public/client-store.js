(function () {
  const cfg = window.LUNARA_CONFIG || {};
  const base = String(cfg.SUPABASE_URL || '').replace(/\/$/, '') + '/rest/v1/stride_workspaces';
  const key = cfg.SUPABASE_ANON_KEY || '';
  const workspaceId = 'stride';
  const START_DATE = '2027-01-01';

  const configured = () => Boolean(cfg.SUPABASE_URL && key);
  const todayKey = () => {
    const d = new Date();
    const k = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    return k < START_DATE ? START_DATE : k;
  };
  const headers = () => ({
    apikey: key,
    Authorization: 'Bearer ' + key,
    'Content-Type': 'application/json',
    Prefer: 'return=representation'
  });
  const validText = (v, max = 120) => typeof v === 'string' && v.trim().length > 0 && v.length <= max;
  const uid = () => (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random().toString(16).slice(2));

  async function read() {
    if (!configured()) throw Error('Supabase browser configuration is missing');
    const r = await fetch(base + '?id=eq.' + workspaceId + '&select=data,revision', { headers: headers(), cache: 'no-store' });
    if (!r.ok) throw Error('Supabase request failed (HTTP ' + r.status + '). Check anon access and RLS policies.');
    const rows = await r.json();
    return rows[0] ? rows[0].data : null;
  }

  function mutate(state, a) {
    if (a.type === 'check') {
      if (!state.habits.some(h => h.id === a.id) || !/^\d{4}-\d{2}-\d{2}$/.test(a.date) || a.date < START_DATE || typeof a.checked !== 'boolean' || !['me', 'partner'].includes(a.member)) throw Error('Invalid check');
      const habit = state.habits.find(h => h.id === a.id);
      if (habit.scope && habit.scope !== 'shared' && habit.scope !== a.member) throw Error('This task belongs to the other member');
      if (a.date < habit.created) habit.created = a.date;
      state.checks[a.date] ||= {};
      state.checks[a.date][a.member] ||= {};
      state.checks[a.date][a.member][a.id] = a.checked;
    } else if (a.type === 'habit') {
      const h = a.item;
      if (!h || !validText(h.title) || !['Health', 'Finance', 'Focus', 'Home', 'Other'].includes(h.category) || !['shared', 'me', 'partner'].includes(h.scope || 'shared') || typeof h.detail !== 'string' || h.detail.length > 160) throw Error('Invalid habit');
      const item = { id: h.id || uid(), title: h.title.trim(), category: h.category, detail: h.detail.trim(), scope: h.scope || 'shared', created: state.habits.find(x => x.id === h.id)?.created || todayKey() };
      const i = state.habits.findIndex(x => x.id === item.id);
      if (i < 0) state.habits.push(item); else state.habits[i] = item;
    } else if (a.type === 'goal') {
      const g = a.item;
      if (!g || !validText(g.title) || !['shared', 'me', 'partner'].includes(g.scope) || !['Travel', 'Finance', 'Health', 'Personal', 'Other'].includes(g.category) || !validText(g.unit, 30) || typeof g.detail !== 'string' || g.detail.length > 160 || !Number.isFinite(Number(g.target)) || Number(g.target) <= 0 || !Number.isFinite(Number(g.current)) || Number(g.current) < 0 || Number(g.current) > Number(g.target) || !['Active', 'Exploring', 'Complete'].includes(g.status)) throw Error('Invalid goal');
      if (g.due && (!/^\d{4}-\d{2}-\d{2}$/.test(g.due) || g.due < START_DATE)) throw Error('Invalid date');
      const item = { ...g, id: g.id || uid(), title: g.title.trim(), current: Number(g.current), target: Number(g.target) };
      const i = state.goals.findIndex(x => x.id === item.id);
      if (i < 0) state.goals.push(item); else state.goals[i] = item;
    } else if (a.type === 'contribute') {
      const c = a.item;
      if (!c || !/^\d{4}-\d{2}-\d{2}$/.test(c.date) || c.date < START_DATE || !['me', 'partner'].includes(c.member) || typeof c.note !== 'string' || c.note.length > 160 || !Number.isFinite(Number(c.amount)) || Number(c.amount) <= 0) throw Error('Invalid contribution');
      state.treasury ||= [];
      const item = { id: c.id || uid(), date: c.date, member: c.member, amount: Number(c.amount), note: (c.note || '').trim() };
      const i = state.treasury.findIndex(x => x.id === item.id);
      if (i < 0) state.treasury.push(item); else state.treasury[i] = item;
    } else if (a.type === 'movieLog') {
      const m = a.item;
      if (!m || !validText(m.title, 200) || !/^\d{4}-\d{2}-\d{2}$/.test(m.watchedOn) || m.watchedOn < START_DATE || !Number.isFinite(Number(m.rating)) || Number(m.rating) < 0.5 || Number(m.rating) > 5 || typeof m.review !== 'string' || m.review.length > 500 || (m.year && (!Number.isInteger(Number(m.year)) || Number(m.year) < 1888 || Number(m.year) > 2100))) throw Error('Invalid movie');
      state.movieLog ||= [];
      const item = { id: m.id || uid(), title: m.title.trim(), year: m.year ? Number(m.year) : null, director: typeof m.director === 'string' ? m.director.trim().slice(0, 120) : '', genre: typeof m.genre === 'string' ? m.genre.trim().slice(0, 120) : 'Other', watchedOn: m.watchedOn, rating: Number(m.rating), review: (m.review || '').trim(), rewatch: !!m.rewatch, created: state.movieLog.find(x => x.id === m.id)?.created || todayKey(), tmdbId: m.tmdbId ? Number(m.tmdbId) : null, poster: typeof m.poster === 'string' ? m.poster.trim().slice(0, 300) : '', overview: typeof m.overview === 'string' ? m.overview.trim().slice(0, 1000) : '', releaseDate: typeof m.releaseDate === 'string' ? m.releaseDate.trim().slice(0, 20) : '', runtime: m.runtime ? Number(m.runtime) : null, voteAverage: m.voteAverage ? Number(m.voteAverage) : null };
      const i = state.movieLog.findIndex(x => x.id === item.id);
      if (i < 0) state.movieLog.push(item); else state.movieLog[i] = item;
      state.watchlist = (state.watchlist || []).filter(w => w.title.toLowerCase() !== item.title.toLowerCase());
    } else if (a.type === 'watchlist') {
      const w = a.item;
      if (!w || !validText(w.title, 200) || (w.year && (!Number.isInteger(Number(w.year)) || Number(w.year) < 1888 || Number(w.year) > 2100))) throw Error('Invalid movie');
      state.watchlist ||= [];
      const item = { id: w.id || uid(), title: w.title.trim(), year: w.year ? Number(w.year) : null, director: typeof w.director === 'string' ? w.director.trim().slice(0, 120) : '', genre: typeof w.genre === 'string' ? w.genre.trim().slice(0, 120) : 'Other', addedOn: todayKey(), tmdbId: w.tmdbId ? Number(w.tmdbId) : null, poster: typeof w.poster === 'string' ? w.poster.trim().slice(0, 300) : '', overview: typeof w.overview === 'string' ? w.overview.trim().slice(0, 1000) : '', releaseDate: typeof w.releaseDate === 'string' ? w.releaseDate.trim().slice(0, 20) : '', runtime: w.runtime ? Number(w.runtime) : null, voteAverage: w.voteAverage ? Number(w.voteAverage) : null };
      if (!state.watchlist.some(x => x.id === item.id || x.title.toLowerCase() === item.title.toLowerCase())) state.watchlist.push(item);
    } else if (a.type === 'delete') {
      if (a.kind === 'habit') { state.habits = state.habits.filter(x => x.id !== a.id); for (const day of Object.values(state.checks)) for (const member of ['me', 'partner']) if (day[member]) delete day[member][a.id]; }
      else if (a.kind === 'goal') state.goals = state.goals.filter(x => x.id !== a.id);
      else if (a.kind === 'treasury') state.treasury = (state.treasury || []).filter(x => x.id !== a.id);
      else if (a.kind === 'movieLog') state.movieLog = (state.movieLog || []).filter(x => x.id !== a.id);
      else if (a.kind === 'watchlist') state.watchlist = (state.watchlist || []).filter(x => x.id !== a.id);
      else throw Error('Invalid kind');
    } else if (a.type === 'names') {
      if (!Array.isArray(a.names) || a.names.length !== 2 || !a.names.every(n => validText(n, 24))) throw Error('Invalid names');
      state.names = a.names.map(n => n.trim());
    } else throw Error('Unknown action');
    state.revision++;
  }

  let queue = Promise.resolve();
  function serialized(fn) {
    const result = queue.then(fn);
    queue = result.catch(() => {});
    return result;
  }
  function apply(action) {
    return serialized(async () => {
      for (let attempt = 0; attempt < 3; attempt++) {
        const state = await read();
        if (!state) throw Error('Cloud workspace not initialized');
        const revision = state.revision;
        mutate(state, action);
        const r = await fetch(base + '?id=eq.' + workspaceId + '&revision=eq.' + revision, { method: 'PATCH', headers: headers(), body: JSON.stringify({ data: state, revision: state.revision }) });
        if (!r.ok) throw Error('Supabase update failed (HTTP ' + r.status + '). Check anon access and RLS policies.');
        const rows = await r.json();
        if (rows.length > 0) return state;
      }
      throw Error('Workspace changed elsewhere. Please try again.');
    });
  }

  window.LunaraStore = { configured, read, apply };
})();
