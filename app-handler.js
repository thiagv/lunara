const fs = require('node:fs');
const path = require('node:path');
const envFile = path.join(__dirname,'.env');
if (fs.existsSync(envFile)) process.loadEnvFile(envFile);
const cloud = process.env.STRIDE_STORAGE === 'supabase' ? require('./cloud') : null;
if (cloud && (!process.env.SUPABASE_URL || !process.env.SUPABASE_SECRET_KEY)) {
  throw Error('Supabase URL and secret key are required in .env.');
}
const root = path.join(__dirname, 'public');
const dataFile = path.join(__dirname, 'workspace.json');
const START_DATE = '2027-01-01';
const year = Math.max(new Date().getFullYear(), 2027);
const initial = {
  names: ['His', 'Hers'],
  habits: [
    {id:'h1', title:'Fresh fruit or vegetable juice', category:'Health', detail:'One glass a day', scope:'shared'},
    {id:'h2', title:'Sleep before 1:30 AM', category:'Health', detail:'Daily bedtime', scope:'shared'},
    {id:'h3', title:'Set aside savings', category:'Finance', detail:'Daily money check-in', scope:'shared'}
  ],
  goals: [
    {id:'g1', scope:'shared', title:'Take a trip together', category:'Travel', detail:'Plan a getaway before year end', due:year+'-12-31', current:0, target:1, unit:'trip', status:'Active'},
    {id:'g2', scope:'shared', title:'Gold savings for our mothers', category:'Finance', detail:'Explore a monthly gold scheme', due:year+'-12-31', current:0, target:12, unit:'months', status:'Exploring'}
  ],
  checks: {},
  treasury: [],
  movieLog: [],
  watchlist: [],
  revision: 0
};
let db = null;
if (!cloud) {
  const { DatabaseSync } = require('node:sqlite');
  db = new DatabaseSync(path.join(__dirname, 'stride.sqlite'));
  db.exec(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS workspace (id INTEGER PRIMARY KEY, name0 TEXT NOT NULL, name1 TEXT NOT NULL, revision INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS habits (id TEXT PRIMARY KEY, title TEXT NOT NULL, category TEXT NOT NULL, detail TEXT NOT NULL, created TEXT NOT NULL, scope TEXT NOT NULL DEFAULT 'shared');
    CREATE TABLE IF NOT EXISTS goals (id TEXT PRIMARY KEY, scope TEXT NOT NULL, title TEXT NOT NULL, category TEXT NOT NULL, detail TEXT NOT NULL, due TEXT, current REAL NOT NULL, target REAL NOT NULL, unit TEXT NOT NULL, status TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS checks (date TEXT NOT NULL, member TEXT NOT NULL, habit TEXT NOT NULL, checked INTEGER NOT NULL, PRIMARY KEY(date, member, habit));
    CREATE TABLE IF NOT EXISTS treasury (id TEXT PRIMARY KEY, date TEXT NOT NULL, member TEXT NOT NULL, amount REAL NOT NULL, note TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS movie_log (id TEXT PRIMARY KEY, title TEXT NOT NULL, year INTEGER, director TEXT NOT NULL, genre TEXT NOT NULL, watched_on TEXT NOT NULL, rating REAL NOT NULL, review TEXT NOT NULL, rewatch INTEGER NOT NULL, created TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS watchlist (id TEXT PRIMARY KEY, title TEXT NOT NULL, year INTEGER, director TEXT NOT NULL, genre TEXT NOT NULL, added_on TEXT NOT NULL);
  `);
  if (!db.prepare("SELECT 1 FROM pragma_table_info('habits') WHERE name='scope'").get()) {
    db.exec("ALTER TABLE habits ADD COLUMN scope TEXT NOT NULL DEFAULT 'shared'");
  }
  function ensureColumns(table, cols) {
    const existing = new Set(db.prepare(`SELECT name FROM pragma_table_info('${table}')`).all().map(r=>r.name));
    for (const [name, def] of Object.entries(cols)) if (!existing.has(name)) db.exec(`ALTER TABLE ${table} ADD COLUMN ${name} ${def}`);
  }
  const movieExtra = {tmdb_id:'INTEGER', poster:'TEXT', overview:'TEXT', release_date:'TEXT', runtime:'INTEGER', vote_average:'REAL'};
  ensureColumns('movie_log', movieExtra);
  ensureColumns('watchlist', movieExtra);
}
function todayKey() {
  const d = new Date();
  const key = d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
  return key < START_DATE ? START_DATE : key;
}
function save() {
  if (!db) return;
  db.exec('BEGIN IMMEDIATE');
  try {
    db.prepare('INSERT OR REPLACE INTO workspace VALUES (1, ?, ?, ?)').run(state.names[0],state.names[1],state.revision);
    db.exec('DELETE FROM habits; DELETE FROM goals; DELETE FROM checks; DELETE FROM treasury; DELETE FROM movie_log; DELETE FROM watchlist;');
    const habit = db.prepare('INSERT INTO habits (id,title,category,detail,created,scope) VALUES (?, ?, ?, ?, ?, ?)');
    for (const h of state.habits) habit.run(h.id,h.title,h.category,h.detail,h.created || todayKey(),h.scope || 'shared');
    const goal = db.prepare('INSERT INTO goals VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)');
    for (const g of state.goals) goal.run(g.id,g.scope,g.title,g.category,g.detail,g.due || null,g.current,g.target,g.unit,g.status);
    const check = db.prepare('INSERT INTO checks VALUES (?, ?, ?, ?)');
    for (const [date, members] of Object.entries(state.checks)) for (const member of ['me','partner'])
      for (const [habit, checked] of Object.entries(members[member] || {})) check.run(date,member,habit,checked?1:0);
    const contribution = db.prepare('INSERT INTO treasury VALUES (?, ?, ?, ?, ?)');
    for (const c of state.treasury || []) contribution.run(c.id,c.date,c.member,c.amount,c.note || '');
    const logged = db.prepare('INSERT INTO movie_log VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)');
    for (const m of state.movieLog || []) logged.run(m.id,m.title,m.year || null,m.director || '',m.genre || '',m.watchedOn,m.rating,m.review || '',m.rewatch ? 1 : 0,m.created || m.watchedOn,m.tmdbId || null,m.poster || '',m.overview || '',m.releaseDate || '',m.runtime || null,m.voteAverage || null);
    const watch = db.prepare('INSERT INTO watchlist VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)');
    for (const w of state.watchlist || []) watch.run(w.id,w.title,w.year || null,w.director || '',w.genre || '',w.addedOn || todayKey(),w.tmdbId || null,w.poster || '',w.overview || '',w.releaseDate || '',w.runtime || null,w.voteAverage || null);
    db.exec('COMMIT');
  } catch (e) { db.exec('ROLLBACK'); throw e; }
}
function load() {
  const w = db.prepare('SELECT * FROM workspace WHERE id=1').get();
  const checks = {};
  for (const row of db.prepare('SELECT * FROM checks').all()) {
    checks[row.date] ||= {};
    checks[row.date][row.member] ||= {};
    checks[row.date][row.member][row.habit] = !!row.checked;
  }
  const mapMovie=r=>({...r,tmdbId:r.tmdb_id,releaseDate:r.release_date,voteAverage:r.vote_average});
  return {names:[w.name0,w.name1],revision:w.revision,habits:db.prepare('SELECT * FROM habits ORDER BY rowid').all(),
    goals:db.prepare('SELECT * FROM goals ORDER BY rowid').all(),checks,
    treasury:db.prepare('SELECT * FROM treasury ORDER BY rowid').all(),
    movieLog:db.prepare('SELECT * FROM movie_log ORDER BY rowid').all().map(mapMovie),
    watchlist:db.prepare('SELECT * FROM watchlist ORDER BY rowid').all().map(mapMovie)};
}
let state = null;
if (db) {
  if (!db.prepare('SELECT id FROM workspace WHERE id=1').get()) {
    state = fs.existsSync(dataFile) ? JSON.parse(fs.readFileSync(dataFile,'utf8')) : initial;
    for (const h of state.habits) {
      const dates = Object.entries(state.checks).filter(([,m])=>m.me?.[h.id] !== undefined || m.partner?.[h.id] !== undefined).map(([d])=>d).sort();
      h.created ||= dates[0] || todayKey();
      if (h.created < START_DATE) h.created = START_DATE;
    }
    save();
  }
  state = load();
}
const types = {'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.svg':'image/svg+xml'};
function json(res, code, obj) {
  res.writeHead(code, {'Content-Type':'application/json','Cache-Control':'no-store'});
  res.end(JSON.stringify(obj));
}
function validText(v, max=120) {return typeof v === 'string' && v.trim().length > 0 && v.length <= max;}
function mutate(a) {
  if (a.type === 'check') {
    if (!state.habits.some(h=>h.id===a.id) || !/^\d{4}-\d{2}-\d{2}$/.test(a.date) || a.date < START_DATE || typeof a.checked !== 'boolean' || !['me','partner'].includes(a.member)) throw Error('Invalid check');
    const habit = state.habits.find(h=>h.id===a.id);
    if (habit.scope && habit.scope !== 'shared' && habit.scope !== a.member) throw Error('This task belongs to the other member');
    if (a.date < habit.created) habit.created = a.date;
    state.checks[a.date] ||= {};
    state.checks[a.date][a.member] ||= {};
    state.checks[a.date][a.member][a.id] = a.checked;
  } else if (a.type === 'habit') {
    const h = a.item;
    if (!h || !validText(h.title) || !['Health','Finance','Focus','Home','Other'].includes(h.category) || !['shared','me','partner'].includes(h.scope || 'shared') || typeof h.detail !== 'string' || h.detail.length > 160) throw Error('Invalid habit');
    const item = {id: h.id || require('node:crypto').randomUUID(), title:h.title.trim(), category:h.category, detail:h.detail.trim(), scope:h.scope || 'shared', created:state.habits.find(x=>x.id===h.id)?.created || todayKey()};
    const i=state.habits.findIndex(x=>x.id===item.id);
    if (i<0) state.habits.push(item); else state.habits[i]=item;
  } else if (a.type === 'goal') {
    const g = a.item;
    if (!g || !validText(g.title) || !['shared','me','partner'].includes(g.scope) || !['Travel','Finance','Health','Personal','Other'].includes(g.category) || !validText(g.unit,30) || typeof g.detail !== 'string' || g.detail.length>160 || !Number.isFinite(g.target) || g.target<=0 || !Number.isFinite(g.current) || g.current<0 || g.current>g.target || !['Active','Exploring','Complete'].includes(g.status)) throw Error('Invalid goal');
    if (g.due && (!/^\d{4}-\d{2}-\d{2}$/.test(g.due) || g.due < START_DATE)) throw Error('Invalid date');
    const item = {...g, id:g.id || require('node:crypto').randomUUID(), title:g.title.trim()};
    const i=state.goals.findIndex(x=>x.id===item.id);
    if(i<0) state.goals.push(item); else state.goals[i]=item;
  } else if (a.type === 'contribute') {
    const c = a.item;
    if (!c || !/^\d{4}-\d{2}-\d{2}$/.test(c.date) || c.date < START_DATE || !['me','partner'].includes(c.member) || typeof c.note !== 'string' || c.note.length > 160 || !Number.isFinite(c.amount) || c.amount <= 0) throw Error('Invalid contribution');
    state.treasury ||= [];
    const item = {id: c.id || require('node:crypto').randomUUID(), date:c.date, member:c.member, amount:c.amount, note:c.note.trim()};
    const i = state.treasury.findIndex(x=>x.id===item.id);
    if (i<0) state.treasury.push(item); else state.treasury[i]=item;
  } else if (a.type === 'movieLog') {
    const m = a.item;
    if (!m || !validText(m.title,200) || !/^\d{4}-\d{2}-\d{2}$/.test(m.watchedOn) || m.watchedOn < START_DATE || !Number.isFinite(Number(m.rating)) || Number(m.rating) < 0.5 || Number(m.rating) > 5 || typeof m.review !== 'string' || m.review.length > 500 || (m.year && (!Number.isInteger(Number(m.year)) || Number(m.year) < 1888 || Number(m.year) > 2100))) throw Error('Invalid movie');
    state.movieLog ||= [];
    const item = {id: m.id || require('node:crypto').randomUUID(), title:m.title.trim(), year:m.year?Number(m.year):null, director:typeof m.director==='string'?m.director.trim().slice(0,120):'', genre:typeof m.genre==='string'?m.genre.trim().slice(0,120):'Other', watchedOn:m.watchedOn, rating:Number(m.rating), review:m.review.trim(), rewatch:!!m.rewatch, created:state.movieLog.find(x=>x.id===m.id)?.created || todayKey(), tmdbId:m.tmdbId?Number(m.tmdbId):null, poster:typeof m.poster==='string'?m.poster.trim().slice(0,300):'', overview:typeof m.overview==='string'?m.overview.trim().slice(0,1000):'', releaseDate:typeof m.releaseDate==='string'?m.releaseDate.trim().slice(0,20):'', runtime:m.runtime?Number(m.runtime):null, voteAverage:m.voteAverage?Number(m.voteAverage):null};
    const i = state.movieLog.findIndex(x=>x.id===item.id);
    if (i<0) state.movieLog.push(item); else state.movieLog[i]=item;
    state.watchlist = (state.watchlist||[]).filter(w=>w.title.toLowerCase()!==item.title.toLowerCase());
  } else if (a.type === 'watchlist') {
    const w = a.item;
    if (!w || !validText(w.title,200) || (w.year && (!Number.isInteger(Number(w.year)) || Number(w.year) < 1888 || Number(w.year) > 2100))) throw Error('Invalid movie');
    state.watchlist ||= [];
    const item = {id: w.id || require('node:crypto').randomUUID(), title:w.title.trim(), year:w.year?Number(w.year):null, director:typeof w.director==='string'?w.director.trim().slice(0,120):'', genre:typeof w.genre==='string'?w.genre.trim().slice(0,120):'Other', addedOn:todayKey(), tmdbId:w.tmdbId?Number(w.tmdbId):null, poster:typeof w.poster==='string'?w.poster.trim().slice(0,300):'', overview:typeof w.overview==='string'?w.overview.trim().slice(0,1000):'', releaseDate:typeof w.releaseDate==='string'?w.releaseDate.trim().slice(0,20):'', runtime:w.runtime?Number(w.runtime):null, voteAverage:w.voteAverage?Number(w.voteAverage):null};
    if (!state.watchlist.some(x=>x.id===item.id || x.title.toLowerCase()===item.title.toLowerCase())) state.watchlist.push(item);
  } else if (a.type === 'delete') {
    if(a.kind==='habit') {state.habits=state.habits.filter(x=>x.id!==a.id); for(const day of Object.values(state.checks)) for(const member of ['me','partner']) if(day[member]) delete day[member][a.id];}
    else if(a.kind==='goal') state.goals=state.goals.filter(x=>x.id!==a.id);
    else if(a.kind==='treasury') state.treasury=(state.treasury||[]).filter(x=>x.id!==a.id);
    else if(a.kind==='movieLog') state.movieLog=(state.movieLog||[]).filter(x=>x.id!==a.id);
    else if(a.kind==='watchlist') state.watchlist=(state.watchlist||[]).filter(x=>x.id!==a.id);
    else throw Error('Invalid kind');
  } else if (a.type === 'names') {
    if(!Array.isArray(a.names) || a.names.length!==2 || !a.names.every(n=>validText(n,24))) throw Error('Invalid names');
    state.names=a.names.map(n=>n.trim());
  } else throw Error('Unknown action');
  state.revision++;
  if (!cloud) {
    save();
    state = load();
  }
}
let queue = Promise.resolve();
function serialized(fn) {
  const result = queue.then(fn);
  queue = result.catch(()=>{});
  return result;
}
async function cloudState() {
  const row = await cloud.read();
  if (!row) throw Error('Cloud workspace not initialized. Run node migrate-cloud.js first.');
  return row.data;
}
async function cloudMutate(action) {
  for (let attempt=0; attempt<3; attempt++) {
    state = await cloudState();
    const revision = state.revision;
    mutate(action);
    if (await cloud.update(state,revision)) return state;
  }
  throw Error('Workspace changed elsewhere. Please try again.');
}
const TMDB_TOKEN = (process.env.TMDB_TOKEN || '').trim();
const TMDB_API_KEY = (process.env.TMDB_API_KEY || '').trim();
const tmdbReady = () => Boolean(TMDB_TOKEN || TMDB_API_KEY);
let genrePromise = null;
async function tmdbRequest(endpoint, params={}) {
  const u = new URL('https://api.themoviedb.org/3'+endpoint);
  for (const [k,v] of Object.entries(params)) if (v!==undefined && v!==null && v!=='') u.searchParams.set(k,String(v));
  const headers = {accept:'application/json'};
  if (TMDB_TOKEN) headers.Authorization = 'Bearer '+TMDB_TOKEN;
  else u.searchParams.set('api_key', TMDB_API_KEY);
  for (let attempt=0; attempt<3; attempt++) {
    try {
      const r = await fetch(u, {headers});
      if (!r.ok) throw Object.assign(Error('TMDB request failed (HTTP '+r.status+')'),{status:r.status});
      return await r.json();
    } catch (e) { if (e.status || attempt===2) throw e; }
  }
}
async function genreNames(ids=[]) {
  if (!genrePromise) genrePromise = tmdbRequest('/genre/movie/list',{language:'en-US'}).then(d=>Object.fromEntries((d.genres||[]).map(g=>[g.id,g.name]))).catch(()=>({}));
  const map = await genrePromise;
  return ids.map(id=>map[id]).filter(Boolean).join(', ');
}
function mapMovie(m, genres='') {
  return {tmdbId:m.id, title:m.title||m.original_title||'Untitled', year:m.release_date?Number(m.release_date.slice(0,4)):null,
    releaseDate:m.release_date||'', poster:m.poster_path||'', overview:(m.overview||'').slice(0,1000),
    director:m.director||'', genre:genres||(Array.isArray(m.genres)?m.genres.map(g=>g.name).join(', '):''),
    runtime:m.runtime||null, voteAverage:m.vote_average||null};
}
function handle(req,res) {
  const url = new URL(req.url,'http://localhost');
  if(url.pathname==='/api/info' && req.method==='GET') return json(res,200,{storage:cloud?'Supabase':'SQLite',tmdb:tmdbReady()});
  if(url.pathname==='/api/movies/config' && req.method==='GET') return json(res,200,{configured:tmdbReady()});
  if(url.pathname==='/api/movies/search' && req.method==='GET') {
    if (!tmdbReady()) return json(res,200,{configured:false,results:[]});
    const q=(url.searchParams.get('q')||'').trim().slice(0,100);
    tmdbRequest(q?'/search/movie':'/movie/popular', q?{query:q,include_adult:false,language:'en-US',page:1}:{language:'en-US',page:1})
      .then(async d=>json(res,200,{configured:true,results:await Promise.all((d.results||[]).slice(0,20).map(async m=>mapMovie(m,await genreNames(m.genre_ids))))}))
      .catch(e=>json(res,502,{error:e.message,configured:true}));
    return;
  }
  if(url.pathname==='/api/movies/details' && req.method==='GET') {
    const id=Number(url.searchParams.get('id'));
    if (!Number.isInteger(id) || id<=0) return json(res,400,{error:'Invalid movie id'});
    if (!tmdbReady()) return json(res,503,{error:'TMDB is not configured'});
    tmdbRequest('/movie/'+id,{append_to_response:'credits',language:'en-US'})
      .then(d=>json(res,200,mapMovie({...d,director:(d.credits?.crew||[]).find(c=>c.job==='Director')?.name||''})))
      .catch(e=>json(res,502,{error:e.message}));
    return;
  }
  if(url.pathname==='/api/state' && req.method==='GET') {
    if (!cloud) return json(res,200,state);
    serialized(cloudState).then(data=>json(res,200,data)).catch(e=>json(res,503,{error:e.message}));
    return;
  }
  if(url.pathname==='/api/action' && req.method==='POST') {
    let body='';
    req.on('data',chunk=>{body+=chunk; if(body.length>20000) req.destroy();});
    req.on('end',()=>{
      let action;
      try {action=JSON.parse(body);} catch {return json(res,400,{error:'Invalid request'});}
      if (cloud) {
        serialized(()=>cloudMutate(action)).then(data=>json(res,200,data)).catch(e=>json(res,400,{error:e.message}));
      } else {
        try {mutate(action);json(res,200,state);} catch(e){json(res,400,{error:e.message});}
      }
    });
    return;
  }
  const file = path.join(root, url.pathname==='/' ? 'index.html' : path.basename(url.pathname));
  fs.readFile(file,(err,data)=>{
    if(err){res.writeHead(404);return res.end('Not found');}
    res.writeHead(200,{'Content-Type':types[path.extname(file)] || 'application/octet-stream'});
    res.end(data);
  });
}
module.exports = { handle, isCloud: () => !!cloud, isTmdb: () => tmdbReady() };
