const paths = {
  layers:'<path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 12 9 5 9-5M3 16l9 5 9-5"/>',
  grid:'<rect x="3" y="3" width="8" height="8" rx="2"/><rect x="13" y="3" width="8" height="8" rx="2"/><rect x="3" y="13" width="8" height="8" rx="2"/><rect x="13" y="13" width="8" height="8" rx="2"/>',
  user:'<circle cx="12" cy="8" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/>',
  settings:'<circle cx="12" cy="12" r="3"/><path d="m9 3-.6 2.4-2 .9-2.1-1.1-2 3.5 1.8 1.6v2.4L2.3 14l2 3.5 2.1-1.1 2 .9L9 20h4l.6-2.7 2-.9 2.1 1.1 2-3.5-1.8-1.3v-2.4l1.8-1.6-2-3.5-2.1 1.1-2-.9L13 3Z"/>',
  calendar:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18"/>',
  check:'<path d="m5 12 4 4L19 6"/>',
  list:'<rect x="4" y="3" width="16" height="18" rx="3"/><path d="m7 9 1.5 1.5L11 8m2 2h4m-10 5 1.5 1.5L11 14m2 2h4"/>',
  target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  plane:'<path d="m21 3-7.5 18-3.2-7.3L3 10.5 21 3ZM10.3 13.7 21 3"/>',
  coin:'<circle cx="12" cy="12" r="9"/><path d="M15 8.5c-1-1.4-5-1.5-5 1s4 1.5 4 4-4 2.5-5 1m3-8v11"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  left:'<path d="m15 6-6 6 6 6"/>',right:'<path d="m9 6 6 6-6 6"/>',
  edit:'<path d="m4 20 4-.8L20 7l-3-3L5 16l-1 4Zm11-14 3 3"/>',
  close:'<path d="m6 6 12 12M18 6 6 18"/>',
  spark:'<path d="m12 2 2.3 7.7L22 12l-7.7 2.3L12 22l-2.3-7.7L2 12l7.7-2.3L12 2Z"/>',
  heart:'<path d="M12 20.5s-7.5-4.9-9.3-9.4C1.4 7.4 3.7 4 7 4c2 0 3.7 1.1 5 3 1.3-1.9 3-3 5-3 3.3 0 5.6 3.4 4.3 7.1-1.8 4.5-9.3 9.4-9.3 9.4Z"/>',
  film:'<rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M7 4v16M17 4v16M3 9h4M3 15h4M17 9h4M17 15h4"/>',
  star:'<path d="m12 3 2.7 5.9 6.3.8-4.6 4.4 1.2 6.3L12 17.6 6.4 20.4l1.2-6.3L3 9.7l6.3-.8L12 3Z"/>',
  search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-3.6-3.6"/>',
  menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',
  tune:'<path d="M4 7h16M4 17h16"/><circle cx="9" cy="7" r="2.2"/><circle cx="15" cy="17" r="2.2"/>'
};
function icon(name,size=20){return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name]||paths.target}</svg>`;}
const esc = v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const dateKey=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const START_DATE='2027-01-01';
const realToday=()=>dateKey(new Date());
const baselineToday=()=>realToday()<START_DATE?START_DATE:realToday();
const parseKey=k=>new Date(k+'T12:00:00');
const addDays=(key,n)=>{const [y,m,d]=key.split('-').map(Number);return dateKey(new Date(y,m-1,d+n));};
let state, scope='shared', member='me', selected=parseKey(baselineToday()), modal=null, toastTimer, pending=false, connected=true;
const formatDate=(d,opts)=>d.toLocaleDateString(undefined,opts);
function spaceLabel(key){
 return key==='settings'?'Settings':key==='shared'?'Shared space':key==='me'?'His':key==='partner'?'Hers':key==='treasury'?'Treasury':key==='achievements'?'Achievements':key==='movies'?'Movies':'Hers';
}
const titleFor=()=>spaceLabel(scope);
function memberName(i){
 const n=state.names[i];
 return n===(i===0?'Me':'Partner')?(i===0?'His':'Hers'):n;
}
let cachedArt;
function art(){
  if(cachedArt)return cachedArt;
  let curves='';
  function point(u,v){
    const r=84+29*Math.cos(v), x=r*Math.cos(u), y=r*Math.sin(u)*.54+29*Math.sin(v)*.88;
    return [182+x,115+y];
  }
  for(let j=0;j<76;j++){
    const v=2*Math.PI*j/76;let d='';
    for(let k=0;k<=120;k++){const p=point(2*Math.PI*k/120,v);d+=(k?'L':'M')+p[0].toFixed(1)+' '+p[1].toFixed(1);}
    curves+=`<path d="${d}Z" stroke="url(#line)" stroke-width="1.1" opacity="${(.48+.43*Math.sin(Math.PI*j/76)**2).toFixed(2)}"/>`;
  }
  for(let j=0;j<96;j++){
    const u=2*Math.PI*j/96;let d='';
    for(let k=0;k<=44;k++){const p=point(u,2*Math.PI*k/44);d+=(k?'L':'M')+p[0].toFixed(1)+' '+p[1].toFixed(1);}
    curves+=`<path d="${d}Z" stroke="#b2a0ff" stroke-width=".55" opacity=".34"/>`;
  }
  return cachedArt = `<svg class="heroart" viewBox="0 0 360 230" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="line" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#7563ea"/><stop offset=".35" stop-color="#d6caff"/><stop offset=".62" stop-color="#9983ff"/><stop offset="1" stop-color="#5b53bf"/></linearGradient><radialGradient id="halo"><stop stop-color="#9a80ff" stop-opacity=".38"/><stop offset="1" stop-color="#8168ff" stop-opacity="0"/></radialGradient></defs><ellipse cx="185" cy="110" rx="170" ry="110" fill="url(#halo)"/><g transform="rotate(-24 182 115)" fill="none">${curves}</g><g fill="#c7b8ff" opacity=".65"><circle cx="45" cy="45" r="1.3"/><circle cx="305" cy="40" r="1.4"/><circle cx="320" cy="178" r="1"/><circle cx="72" cy="185" r="1"/></g></svg>`;
}
function navItem(key,label,ico){return `<button class="navitem ${scope===key?'active':''}" data-nav="${key}" ${scope===key?'aria-current="page"':''}><span class="navicon">${icon(ico,19)}</span>${esc(label)}${scope===key?`<span class="navarrow">${icon('right',15)}</span>`:''}</button>`;}
function render(){
 if(!state)return;
 const shared=scope==='shared', key=dateKey(selected);
 const trackerMember = shared ? member : (scope==='me'?'me':scope==='partner'?'partner':member);
 const visibleHabits = shared
   ? state.habits.filter(h=>!h.scope||h.scope==='shared')
   : state.habits.filter(h=>h.scope===scope);
 const done=visibleHabits.filter(h=>state.checks[key]?.[trackerMember]?.[h.id]).length;
  const goals=state.goals.filter(g=>g.scope===scope);
  const initials=n=>n.slice(0,1).toUpperCase();
  document.querySelector('#app').innerHTML=`<div class="shell"><button class="drawer-scrim" data-menu-close aria-label="Close workspace menu"></button>
  <aside class="sidebar">
  <div class="brand"><div class="brandname">Lunara</div><small>Planning workspace</small></div>
  <div class="navlabel">Workspace</div>
  ${navItem('shared','Shared space','grid')}${navItem('me',spaceLabel('me'),'user')}${navItem('partner',spaceLabel('partner'),'user')}
  <div class="navlabel">Sections</div>
  ${navItem('treasury','Treasury','coin')}${navItem('achievements','Achievements','spark')}${navItem('movies','Movies','film')}
  <div class="sidebottom"><button class="letterlink" data-letter>${icon('heart',17)} A letter for you</button>${navItem('settings','Settings','tune')}
  <div class="sideprofile"><div class="avatarstack"><span class="avatar">${esc(initials(memberName(0)))}</span><span class="avatar">${esc(initials(memberName(1)))}</span></div><div><strong>Our workspace</strong><small>2 members</small></div></div></div>
  </aside>
  <main class="main"><header class="topbar"><button class="hamburger" data-menu-open aria-label="Open workspace menu">${icon('menu',21)}</button><div class="crumb">${icon('layers',16)}<span>Workspace</span>${icon('right',13)}<b>${esc(titleFor())}</b></div>
  <div class="topright"><span class="sync"><i class="dot" style="${connected?'':'background:#d08b43;box-shadow:none'}"></i>${connected?'Synced':'Offline'}</span></div></header>
  <div class="content${scope==='settings'?' settings-mode':''}">${scope==='settings'?settingsPage():scope==='treasury'?treasuryPage():scope==='achievements'?achievementsPage():scope==='movies'?moviesPage():`<div class="intro"><div><div class="eyebrow">${shared?'Workspace overview':'Personal workspace'}</div><h1>${esc(titleFor())}</h1><p>${shared?'Your daily rhythms and long-term plans, in one place.':'A focused space for your individual plans and milestones.'}</p></div>
  <div class="introactions"><button class="btn letter" data-letter>${icon('heart',16)} A letter for you</button><button class="btn primary" data-modal="goal">${icon('plus',17)} Add goal</button></div></div>
  <section class="hero ${shared?'hero-shared':'hero-personal'}"><div class="herotext"><h2>${shared?'Shared progress, every day.':'Your goals, in focus.'}</h2><p>${shared?'Build better routines together and turn your plans into milestones.':'Keep your personal ambitions visible and track each step forward.'}</p>
  <div class="herometrics"><span>${icon('target',17)} ${goals.length} ${goals.length===1?'goal':'goals'}</span>${shared?`<span>${icon('list',17)} ${visibleHabits.length} daily habits</span>`:`<span>${icon('check',17)} ${goals.filter(g=>g.status==='Complete').length} completed</span>`}</div></div>${art()}</section>
 ${shared?`<div class="sectiongrid">${habitPanel(done,key,visibleHabits,trackerMember,true)}${goalPanel(goals)}</div>`:`<div class="sectiongrid">${habitPanel(done,key,visibleHabits,trackerMember,false)}${goalPanel(goals)}</div>`}
 `}</div></main></div>`;
}
function settingsPage(){
  return `<div class="settings-heading"><div><div class="eyebrow">Workspace preferences</div><h1>Settings</h1><p>Shape the way Lunara works for both of you.</p></div><span class="settings-status"><i class="dot"></i> Workspace live</span></div>
  <section class="panel settingspanel"><div class="panelhead"><div class="paneltitle"><span class="tileicon">${icon('user',19)}</span><div><h2>Members</h2><small>Names shown across your shared workspace</small></div></div></div>
  <form id="settings-form"><p class="muted">These names appear in the daily tracker and member selector.</p>
  <div class="fieldrow">${field('His display name','name0',memberName(0),'text','required maxlength="24"')}${field('Hers display name','name1',memberName(1),'text','required maxlength="24"')}</div>
  <div class="actions"><button class="btn primary" type="submit">Save changes</button></div></form></section>`;
}
const formatAmount=n=>Number(n||0).toLocaleString(undefined,{maximumFractionDigits:2});
function treasuryPage(){
  const items=(state.treasury||[]).slice().reverse();
  const total=items.reduce((s,c)=>s+Number(c.amount||0),0);
  const mine=items.filter(c=>c.member==='me').reduce((s,c)=>s+Number(c.amount||0),0);
  const theirs=total-mine;
  return `<div class="intro"><div><div class="eyebrow">Shared savings</div><h1>Treasury</h1><p>The money we both put in, every now and then.</p></div>
  <button class="btn primary" data-modal="contribution">${icon('plus',17)} Add contribution</button></div>
  <section class="hero hero-treasury"><div class="herotext"><h2>Our shared savings.</h2><p>Every contribution from both of you, kept together in one place.</p>
  <div class="herometrics"><span>${icon('coin',17)} ${esc(formatAmount(total))} saved</span><span>${icon('list',17)} ${items.length} ${items.length===1?'contribution':'contributions'}</span></div></div>${art()}</section>
  <div class="personalpanel"><section class="panel"><div class="panelhead"><div class="paneltitle"><span class="tileicon">${icon('coin',19)}</span><h2>Contribution log</h2></div><div class="panelmeta">${esc(memberName(0))} ${esc(formatAmount(mine))} · ${esc(memberName(1))} ${esc(formatAmount(theirs))}</div></div>
  <div class="habitlist">${items.length?items.map(c=>{
    const idx=c.member==='me'?0:1;
    return `<div class="habit"><span class="contribamount">+ ${esc(formatAmount(c.amount))}</span><div class="habitbody"><strong>${esc(c.note||'Treasury contribution')}</strong><small>${esc(formatDate(parseKey(c.date),{month:'short',day:'numeric',year:'numeric'}))}</small></div><span class="chip ${idx===0?'health':'finance'}">${esc(memberName(idx))}</span><button class="iconbtn" data-edit-contribution="${esc(c.id)}" aria-label="Edit contribution">${icon('edit',15)}</button></div>`;
  }).join(''):'<div class="empty">Add your first contribution to start the treasury.</div>'}</div></section></div>`;
}
function achievementCard(g){
  const due=g.due?`${icon('calendar',13)} Target · ${esc(formatDate(new Date(g.due+'T12:00:00'),{month:'short',day:'numeric',year:'numeric'}))}`:'';
  return `<article class="goalcard"><div class="goalvisual">${goalArt(g.category)}<span class="goalstatus">${esc(g.status)}</span></div>
  <h3 class="goalname">${esc(g.title)}</h3><p>${esc(g.detail||g.category)}</p>
  <div class="goaldue"><span class="chip">${esc(spaceLabel(g.scope))}</span>${due}</div>
  <div class="goalprogress"><span>${esc(g.target)} ${esc(g.unit)}</span><button data-edit-goal="${esc(g.id)}">Review ${icon('right',11)}</button></div>
  <div class="track"><div class="fill" style="width:100%"></div></div></article>`;
}
function achievementsPage(){
  const done=state.goals.filter(g=>g.status==='Complete');
  return `<div class="intro"><div><div class="eyebrow">Milestones</div><h1>Achievements</h1><p>The goals we've accomplished so far.</p></div></div>
  <section class="hero hero-achievements"><div class="herotext"><h2>Goals we've accomplished.</h2><p>Every milestone reached, kept here as a reminder of what you built together.</p>
  <div class="herometrics"><span>${icon('check',17)} ${done.length} ${done.length===1?'achievement':'achievements'}</span><span>${icon('target',17)} ${state.goals.length} total goals</span></div></div>${art()}</section>
  <div class="personalpanel"><section class="panel"><div class="panelhead"><div class="paneltitle"><span class="tileicon">${icon('spark',19)}</span><h2>Completed goals</h2></div></div>
  <div class="personalgrid">${done.length?done.map(g=>achievementCard(g)).join(''):'<div class="empty">No achievements yet. Mark a goal as Complete to see it here.</div>'}</div></section></div>`;
}
const POSTER_TONES={
 Romance:['#f8d8e5','#d699b5','#6d3552'],Drama:['#e4deff','#a596df','#3b336b'],Comedy:['#fbe7c6','#e0b56d','#7a531e'],
 Thriller:['#d8dceb','#8791b3','#262c45'],'Sci-Fi':['#d3e6f7','#6e9cc9','#233e66'],Animation:['#d8f1e4','#7ac5a2','#27634b'],
 Action:['#f7dcd4','#d18b74','#6c3528'],Documentary:['#e2eee8','#8cb5a3','#325847'],Other:['#e5dfff','#a497df','#4b3f80']
};
let movieTab='diary', movieQuery='', movieResults=[], movieConfigured=null, movieSearchError='', movieSearchTimer;
let modalMovieResults=[], modalMovieConfigured=null, modalMovieSearchError='', modalMovieTimer;
function moviePoster(m){
  if(m.poster){
    const src=String(m.poster).startsWith('http')?m.poster:'https://image.tmdb.org/t/p/w342'+m.poster;
    return `<img class="movieposterimg" src="${esc(src)}" alt="" loading="lazy">`;
  }
  const first=Object.keys(POSTER_TONES).find(k=>String(m.genre||'').toLowerCase().includes(k.toLowerCase()));
  const [c1,c2,ink]=POSTER_TONES[first]||POSTER_TONES.Other;
  return `<div class="movieposter" style="--p1:${c1};--p2:${c2};--pink:${ink}"><span class="postermark">${icon('film',18)}</span><strong>${esc(String(m.title||'Film').split(/\s+/).filter(Boolean).slice(0,3).join(' '))}</strong>${m.year?`<small>${esc(m.year)}</small>`:''}</div>`;
}
function starRow(rating){
  return `<span class="stars" aria-label="${rating} out of 5 stars">${Array.from({length:5},(_,i)=>{
    const rem=Number(rating)-i;
    if(rem>=1)return `<span class="star full">${icon('star',14)}</span>`;
    if(rem>=0.5)return `<span class="star half"><span class="starempty">${icon('star',14)}</span><span class="starfill">${icon('star',14)}</span></span>`;
    return `<span class="star empty">${icon('star',14)}</span>`;
  }).join('')}</span>`;
}
function ratingPicker(value=0){
  const current=Number(value)||0;
  const opts=[0.5,1,1.5,2,2.5,3,3.5,4,4.5,5].map(v=>`<option value="${v}" ${current===v?'selected':''}>${v} / 5</option>`).join('');
  return `<div class="field">Rating
  <div class="ratingpicker" data-rating="${current}">
    <div class="ratingstars" role="radiogroup" aria-label="Rating">
      ${[1,2,3,4,5].map(n=>`<label class="starpick ${current>=n?'lit':''}"><input class="starinput" type="radio" name="ratingStar" value="${n}" ${current===n?'checked':''}><span class="staricon" aria-hidden="true">${icon('star',26)}</span><span class="sr-only">${n} star${n>1?'s':''}</span></label>`).join('')}
    </div>
    <label class="ratingselectwrap"><span class="sr-only">Rating value</span><select class="ratingselect" name="rating" data-rating-select><option value="0"${current===0?' selected':''}>Select rating</option>${opts}</select></label>
  </div></div>`;
}
function movieAttrs(m){
  return `data-title="${esc(m.title)}" data-year="${esc(m.year||'')}" data-director="${esc(m.director||'')}" data-genre="${esc(m.genre||'Other')}" data-tmdb-id="${esc(m.tmdbId||'')}" data-poster="${esc(m.poster||'')}" data-overview="${esc((m.overview||'').slice(0,320))}" data-release-date="${esc(m.releaseDate||'')}" data-runtime="${esc(m.runtime||'')}" data-vote-average="${esc(m.voteAverage||'')}"`;
}
function movieFromButton(b){
  return {tmdbId:b.dataset.tmdbId?Number(b.dataset.tmdbId):null,title:b.dataset.title||'',year:b.dataset.year?Number(b.dataset.year):null,director:b.dataset.director||'',genre:b.dataset.genre||'Other',poster:b.dataset.poster||'',overview:b.dataset.overview||'',releaseDate:b.dataset.releaseDate||'',runtime:b.dataset.runtime?Number(b.dataset.runtime):null,voteAverage:b.dataset.voteAverage?Number(b.dataset.voteAverage):null};
}
async function movieFromTMDB(base){
  if(!base.tmdbId || !window.LunaraTMDB?.configured())return base;
  try{
    const d=await window.LunaraTMDB.details(base.tmdbId);
    if(d.title)return {...base,...d,tmdbId:base.tmdbId};
  }catch{}
  return base;
}
function modalMoviePreviewHtml(m){
  if(!(m.poster||m.overview||m.tmdbId||m.title)) return '';
  return `<div class="modalMovie"><div class="movieposterwrap small">${moviePoster(m)}</div><div><strong>${esc(m.title||'Selected movie')}</strong>${m.year?` <span>${esc(m.year)}</span>`:''}${m.overview?`<p>${esc(m.overview.slice(0,220))}</p>`:''}</div></div>`;
}
function fillMovieLogForm(m){
  const form=document.querySelector('#editform'); if(!form) return;
  const set=(name,val)=>{const el=form.querySelector(`[name="${name}"]`); if(el) el.value=val??'';};
  set('tmdbId',m.tmdbId||''); set('poster',m.poster||''); set('overview',m.overview||'');
  set('releaseDate',m.releaseDate||''); set('runtime',m.runtime||''); set('voteAverage',m.voteAverage||'');
  set('title',m.title||''); set('year',m.year||''); set('director',m.director||''); set('genre',m.genre||'');
  const preview=document.querySelector('#movie-log-preview');
  if(preview) preview.innerHTML=modalMoviePreviewHtml(m);
}
async function searchModalMovies(q){
  const box=document.querySelector('#modal-movie-results');
  if(!q.trim()){ if(box) box.innerHTML='<div class="searchhint">Search TMDB to fill details, or enter them manually below.</div>'; return; }
  if(box) box.innerHTML='<div class="searchhint">Searching TMDB…</div>';
  try{
    const d=await window.LunaraTMDB.search(q.trim());
    modalMovieConfigured=d.configured!==false; modalMovieResults=d.results||[]; modalMovieSearchError='';
  }catch(e){modalMovieSearchError=e.message||'Could not reach the movie database'; modalMovieResults=[];}
  if(!box) return;
  if(modalMovieConfigured===false){box.innerHTML='<div class="searchhint">TMDB search unavailable. You can still enter details manually.</div>';return;}
  if(modalMovieSearchError){box.innerHTML=`<div class="searchhint">Movie search error: ${esc(modalMovieSearchError)}</div>`;return;}
  if(!modalMovieResults.length){box.innerHTML=`<div class="searchhint">No TMDB matches for "${esc(q.trim())}". You can still save manually.</div>`;return;}
  box.innerHTML=`<div class="modalMovieList">${modalMovieResults.slice(0,6).map(m=>`<button type="button" class="modalMoviePick" data-pick-tmdb="${esc(m.tmdbId||'')}" ${movieAttrs(m)}><span class="modalMoviePickPoster">${moviePoster(m)}</span><span class="modalMoviePickBody"><strong>${esc(m.title)}</strong><span>${esc(m.year||'')}${m.director?` · ${esc(m.director)}`:''}${m.genre?` · ${esc(m.genre)}`:''}</span></span></button>`).join('')}</div>`;
}
async function movieAction(b, kind){
  const m=await movieFromTMDB(movieFromButton(b));
  if(kind==='watchlist'){
    if(await action({type:'watchlist',item:m}))notify('Added to watchlist');
  } else openModal('movieLog',null,m);
}
async function searchMovies(){
  try{
    const d=await window.LunaraTMDB.search(movieQuery.trim());
    movieConfigured=d.configured!==false;
    movieResults=d.results||[];
    movieSearchError='';
  }catch(e){movieSearchError=e.message||'Could not reach the movie database';}
  const box=document.querySelector('#search-results');
  if(box)box.innerHTML=searchResultsHtml();
}
function diaryView(log){
  if(!log.length)return '<div class="empty">No movies logged yet. Log a film you watched together to start your diary.</div>';
  return `<div class="moviegrid">${log.map(m=>`<article class="moviecard"><div class="movieposterwrap">${moviePoster(m)}</div><div class="moviecardbody">
  <div class="moviecardtop"><h3>${esc(m.title)}</h3>${m.year?`<span>${esc(m.year)}</span>`:''}</div>
  <div class="movierating">${starRow(m.rating)}<b>${esc(m.rating)}</b>${m.rewatch?'<span class="chip">Rewatch</span>':''}</div>
  <div class="moviemeta">${icon('calendar',12)} ${esc(formatDate(parseKey(m.watchedOn),{month:'short',day:'numeric',year:'numeric'}))}${m.director?` · ${esc(m.director)}`:''}${m.runtime?` · ${esc(m.runtime)} min`:''}</div>
  ${m.overview?`<p class="movieoverview">${esc(m.overview.slice(0,160))}${m.overview.length>160?'…':''}</p>`:''}
  ${m.review?`<p class="moviereview">${esc(m.review)}</p>`:''}
  <div class="moviecardactions"><button data-edit-movie-log="${esc(m.id)}">${icon('edit',14)} Edit log</button></div></div></article>`).join('')}</div>`;
}
function watchlistView(watch){
  if(!watch.length)return '<div class="empty">Your watchlist is empty. Search for a movie and save it for your next movie night.</div>';
  return `<div class="moviegrid">${watch.map(m=>`<article class="moviecard"><div class="movieposterwrap">${moviePoster(m)}</div><div class="moviecardbody">
  <div class="moviecardtop"><h3>${esc(m.title)}</h3>${m.year?`<span>${esc(m.year)}</span>`:''}</div>
  <div class="moviemeta">${esc(m.genre||'Other')}${m.director?` · ${esc(m.director)}`:''}${m.runtime?` · ${esc(m.runtime)} min`:''}</div>
  ${m.overview?`<p class="movieoverview">${esc(m.overview.slice(0,150))}${m.overview.length>150?'…':''}</p>`:''}
  <div class="moviecardactions"><button class="btn primary btnsmall" data-log-movie ${movieAttrs(m)}>${icon('check',14)} Log movie</button><button class="iconbtn" data-delete-watchlist="${esc(m.id)}" aria-label="Remove from watchlist">${icon('close',15)}</button></div></div></article>`).join('')}</div>`;
}
function searchResultsHtml(){
  if(movieConfigured===false)return `<div class="empty"><strong>Live movie search needs a TMDB key.</strong><p>Add <code>TMDB_TOKEN</code> to <code>public/config.js</code> to search millions of films with real posters and details.</p><button class="btn primary" data-modal="movieLog">${icon('plus',16)} Log a movie manually</button></div>`;
  if(movieConfigured===null)return '<div class="empty">Loading movie database…</div>';
  if(movieSearchError)return `<div class="empty">Movie database error: ${esc(movieSearchError)}</div>`;
  if(!movieResults.length)return `<div class="empty">No match for "${esc(movieQuery.trim())}".<div><button class="btn primary" data-custom-movie="${esc(movieQuery.trim())}">${icon('plus',16)} Add as a custom movie</button></div></div>`;
  const inWatchlist=new Set((state.watchlist||[]).map(m=>m.title.toLowerCase()));
  return `<div class="moviegrid">${movieResults.map(m=>`<article class="moviecard"><div class="movieposterwrap">${moviePoster(m)}</div><div class="moviecardbody">
  <div class="moviecardtop"><h3>${esc(m.title)}</h3>${m.year?`<span>${esc(m.year)}</span>`:''}</div>
  <div class="moviemeta">${esc(m.genre||'Other')}${m.runtime?` · ${esc(m.runtime)} min`:''}${m.voteAverage?` · ★ ${Number(m.voteAverage).toFixed(1)}`:''}</div>
  ${m.overview?`<p class="movieoverview">${esc(m.overview.slice(0,150))}${m.overview.length>150?'…':''}</p>`:''}
  <div class="moviecardactions"><button class="btn primary btnsmall" data-log-movie ${movieAttrs(m)}>${icon('check',14)} Log</button>${inWatchlist.has(m.title.toLowerCase())?'<span class="chip">In watchlist</span>':`<button class="btn secondary btnsmall" data-watchlist-add ${movieAttrs(m)}>${icon('plus',14)} Watchlist</button>`}</div></div></article>`).join('')}</div>
  ${movieQuery.trim()?`<div class="searchmore"><button class="btn secondary" data-custom-movie="${esc(movieQuery.trim())}">${icon('plus',15)} Can't find it? Add "${esc(movieQuery.trim())}"</button></div>`:''}`;
}
function moviesPage(){
  const log=(state.movieLog||[]).slice().reverse();
  const watch=(state.watchlist||[]).slice().reverse();
  const avg=log.length?(log.reduce((s,m)=>s+Number(m.rating),0)/log.length).toFixed(1):'—';
  return `<div class="intro"><div><div class="eyebrow">Our movie nights</div><h1>Movies</h1><p>Every film we've watched together, and everything we want to see next.</p></div>
  <button class="btn primary" data-modal="movieLog">${icon('plus',17)} Log a movie</button></div>
  <section class="hero hero-movies"><div class="herotext"><h2>Our little cinema.</h2><p>Rate the films we've seen, keep a diary of movie nights, and save the ones we can't wait to watch.</p>
  <div class="herometrics"><span>${icon('film',17)} ${log.length} watched</span><span>${icon('star',17)} ${avg} avg rating</span><span>${icon('list',17)} ${watch.length} in watchlist</span></div></div>${art()}</section>
  <div class="personalpanel"><section class="panel moviespanel"><div class="movietabs">${[['diary','Diary',log.length],['watchlist','Watchlist',watch.length],['search','Search',null]].map(([k,l,n])=>`<button class="movietab ${movieTab===k?'active':''}" data-movietab="${k}">${l}${n!==null?` <span>${n}</span>`:''}</button>`).join('')}</div>
  <div class="moviebody">${movieTab==='diary'?diaryView(log):movieTab==='watchlist'?watchlistView(watch):`<div class="searchbar">${icon('search',17)}<input id="movie-search" type="search" placeholder="Search TMDB by title..." value="${esc(movieQuery)}" autocomplete="off"></div><div id="search-results">${searchResultsHtml()}</div>`}</div></section></div>`;
}
function openCalendar(id){
  const h=state.habits.find(x=>x.id===id);if(!h)return;
  const now=new Date();
  const month=realToday()<START_DATE?new Date(2027,0,1):new Date(now.getFullYear(),now.getMonth(),1);
  const calMember = h.scope==='me'||h.scope==='partner' ? h.scope : member;
  modal={kind:'calendar',id,month,member:calMember};
  paintCalendar();
}
function paintCalendar(){
  if(modal?.kind!=='calendar')return;
  const h=state.habits.find(x=>x.id===modal.id);
  if(!h){closeModal();return;}
  const {month,member:m}=modal, today=realToday(), first=new Date(month.getFullYear(),month.getMonth(),1);
  const count=new Date(month.getFullYear(),month.getMonth()+1,0).getDate();
  let completed=0,missed=0,days='';
  for(let i=0;i<(first.getDay()+6)%7;i++)days+='<div class="calblank"></div>';
  for(let n=1;n<=count;n++){
    const d=new Date(month.getFullYear(),month.getMonth(),n), key=dateKey(d);
    const value=state.checks[key]?.[m]?.[h.id];
    let status='untracked';
    if(key<START_DATE)status='untracked';
    else if(value===true){status='completed';completed++;}
    else if(value===false || (key<today && key>=(h.created||START_DATE))){status='missed';missed++;}
    else if(key===today)status='pending';
    else if(key>today)status='future';
    days+=`<button class="calday ${status} ${key===today?'istoday':''}" data-cal-date="${key}" ${key<START_DATE?'disabled':''} aria-label="${key}, ${status}">${n}<span></span></button>`;
  }
  const prev=new Date(month.getFullYear(),month.getMonth()-1,1);
  const prevDisabled=dateKey(prev)<START_DATE;
  const next=new Date(month.getFullYear(),month.getMonth()+1,1);
  const maxMonth=new Date(Math.max(new Date().getFullYear(),2027),11,1);
  const nextDisabled=next>maxMonth;
  const locked=h.scope==='me'||h.scope==='partner';
  document.querySelector('#modal-root').innerHTML=`<div class="modalback"><div class="modal calendarModal" role="dialog" aria-modal="true" aria-labelledby="calendar-title">
  <div class="modalhead"><div><div class="eyebrow">Habit history</div><h2 id="calendar-title">${esc(h.title)}</h2></div><button class="iconbtn" data-close aria-label="Close calendar">${icon('close',18)}</button></div>
  <div class="memberbar calmember"><span>Tracking for</span>${locked?`<span class="chip">${esc(memberName(m==='me'?0:1))}</span>`:`<div class="segments">${['me','partner'].map((v,i)=>`<button class="${m===v?'selected':''}" data-cal-member="${v}">${esc(memberName(i))}</button>`).join('')}</div>`}</div>
  <div class="calhead"><button class="iconbtn" data-cal-month="-1" aria-label="Previous month" ${prevDisabled?'disabled':''}>${icon('left',18)}</button><strong>${esc(formatDate(month,{month:'long',year:'numeric'}))}</strong><button class="iconbtn" data-cal-month="1" aria-label="Next month" ${nextDisabled?'disabled':''}>${icon('right',18)}</button></div>
  <div class="calgrid">${['M','T','W','T','F','S','S'].map(d=>`<div class="calweekday">${d}</div>`).join('')}${days}</div>
  <div class="calstats"><div><b>${completed}</b><span>Completed</span></div><div><b>${missed}</b><span>Missed</span></div><div><b>${completed+missed?Math.round(completed/(completed+missed)*100):0}%</b><span>Completion</span></div></div>
  <div class="callegend"><span><i class="legendcompleted"></i>Completed</span><span><i class="legendmissed"></i>Missed</span><span><i class="legendpending"></i>Pending</span></div>
  <p class="calhint">Select any day from Jan 1, 2027 to mark it complete (green) or missed (red). Select again to switch.</p></div></div>`;
}
function habitPanel(done,key,visibleHabits,trackerMember=member,showMemberBar=true){
  const today=key===realToday();
  return `<section class="panel"><div class="panelhead"><div class="paneltitle"><span class="tileicon">${icon('list',19)}</span><h2>Daily tracker</h2></div><button class="iconbtn" data-modal="habit" aria-label="Add daily habit" title="Add habit">${icon('plus',19)}</button></div>
  <div class="daybar"><span>${today?'Today · ':''}${esc(formatDate(selected,{weekday:'short',month:'short',day:'numeric',year:'numeric'}))}</span><div class="daycontrols"><button class="iconbtn" data-day="-1" aria-label="Previous day" ${key<=START_DATE?'disabled':''}>${icon('left',15)}</button><button class="iconbtn" data-day="1" aria-label="Next day">${icon('right',15)}</button>${key===baselineToday()?'':`<button class="iconbtn" data-today title="${realToday()<START_DATE?'Return to Jan 1, 2027':'Return to today'}" aria-label="Return to today">${icon('calendar',15)}</button>`}</div></div>
 ${showMemberBar?`<div class="memberbar"><span>Tracking for</span><div class="segments">${['me','partner'].map((m,i)=>`<button class="${trackerMember===m?'selected':''}" data-member="${m}" aria-pressed="${trackerMember===m}">${esc(memberName(i))}</button>`).join('')}</div></div>`:`<div class="memberbar"><span>Tracking for</span><span class="chip">${esc(memberName(trackerMember==='me'?0:1))}</span></div>`}
 <div class="habitlist">${visibleHabits.length?visibleHabits.map(h=>{
 const checked=!!state.checks[key]?.[trackerMember]?.[h.id];
 return `<div class="habit"><button class="check ${checked?'done':''}" data-check="${esc(h.id)}" aria-label="${checked?'Uncheck':'Check'} ${esc(h.title)}" aria-pressed="${checked}">${checked?icon('check',16):''}</button><div class="habitbody"><button class="habitlink" data-calendar="${esc(h.id)}" title="View calendar">${esc(h.title)}</button><small>${esc(h.detail||'Daily habit')}</small></div><span class="chip ${h.category.toLowerCase()}">${esc(h.category)}</span><button class="iconbtn" data-edit-habit="${esc(h.id)}" aria-label="Edit ${esc(h.title)}">${icon('edit',15)}</button></div>`;
 }).join(''):`<div class="empty">${showMemberBar?'Add a shared habit to start your daily tracker.':'Add a habit for this person to start their daily tracker.'}</div>`}</div>
 <div class="panelfoot"><div class="progresslabel"><span>Daily completion</span><b>${done} / ${visibleHabits.length}</b></div><div class="track"><div class="fill" style="width:${visibleHabits.length?done/visibleHabits.length*100:0}%"></div></div></div></section>`;
}
const GOAL_CATEGORIES=['Travel','Finance','Health','Personal','Other'];
function goalArt(category){
  const key=GOAL_CATEGORIES.includes(category)?category:'Other';
  return `<img class="goalcover" src="goal-${key.toLowerCase()}.svg" alt="" aria-hidden="true">`;
}
function goalPanel(goals,personal=false){
  return `<section class="panel"><div class="panelhead"><div class="paneltitle"><span class="tileicon blue">${icon('target',19)}</span><h2>Vision board</h2></div><button class="iconbtn" data-modal="goal" aria-label="Add goal" title="Add goal">${icon('plus',19)}</button></div>
  <div class="${personal?'personalgrid':'goalstack'}">${goals.length?goals.map(g=>{
  const pct=Math.round(g.current/g.target*100);
  return `<article class="goalcard"><div class="goalvisual">${goalArt(g.category)}<span class="goalstatus">${esc(g.status)}</span></div>
 <h3 class="goalname">${esc(g.title)}</h3><p>${esc(g.detail||g.category)}</p>${g.due?`<div class="goaldue">${icon('calendar',13)} Target · ${esc(formatDate(new Date(g.due+'T12:00:00'),{month:'short',day:'numeric',year:'numeric'}))}</div>`:''}
 <div class="goalprogress"><span>${esc(g.current)} / ${esc(g.target)} ${esc(g.unit)}</span><button data-edit-goal="${esc(g.id)}">Update ${icon('right',11)}</button></div>
 <div class="track"><div class="fill" style="width:${pct}%"></div></div></article>`;
 }).join(''):'<div class="empty">Your board is ready. Add a goal to get started.</div>'}</div></section>`;
}
function notify(msg){const el=document.querySelector('#toast');el.textContent=msg;el.style.display='block';clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.style.display='none',3000);}
async function action(a){
 if(pending)return false;
 pending=true;
 try{const data=await window.LunaraStore.apply(a);state=data;connected=true;render();return true;}
 catch(e){notify(e.message||'Could not save');return false;}finally{pending=false;}
}
async function refresh(){
 if(pending)return;
  try{const data=await window.LunaraStore.read();const changed=!state||state.revision!==data.revision||!connected;state=data;connected=true;if(changed && !(scope==='settings' && document.activeElement?.closest('#settings-form')))render();}
 catch(e){if(connected){connected=false;if(state)render();}if(!state)document.querySelector('#app').innerHTML=`<div class="empty">Unable to connect to the workspace. Retrying…<div class="searchhint">${esc(e.message||'Connection failed')}</div></div>`;}
}
function field(label,name,value='',type='text',extra=''){return `<label class="field">${label}<input name="${name}" type="${type}" value="${esc(value)}" ${extra}></label>`;}
function select(label,name,values,value){return `<label class="field">${label}<select name="${name}">${values.map(v=>{const pair=Array.isArray(v)?v:[v,v];return `<option value="${esc(pair[0])}" ${pair[0]===value?'selected':''}>${esc(pair[1])}</option>`;}).join('')}</select></label>`;}
function openModal(kind,id,prefill={}){
 modal={kind,id};let title,fields,del=false;
 if(kind==='names'){
 title='Workspace settings';fields=field('His display name','name0',memberName(0),'text','required maxlength="24"')+field('Hers display name','name1',memberName(1),'text','required maxlength="24"');
  }else if(kind==='habit'){
  const defaultScope=(scope==='me'||scope==='partner'||scope==='shared')?scope:'shared';
  const h=state.habits.find(x=>x.id===id)||{title:'',category:'Health',detail:'',scope:defaultScope};del=!!id;title=id?'Edit habit':'Add daily habit';
  fields=field('Habit name','title',h.title,'text','required maxlength="120"')+select('Task owner','scope',[['shared','Both of us'],['me',spaceLabel('me')],['partner',spaceLabel('partner')]],h.scope||defaultScope)+select('Category','category',['Health','Finance','Focus','Home','Other'],h.category)+field('Daily reminder','detail',h.detail,'text','maxlength="160"');
  }else if(kind==='contribution'){
  const c=(state.treasury||[]).find(x=>x.id===id)||{date:baselineToday(),member,amount:'',note:''};del=!!id;title=id?'Edit contribution':'Add contribution';
  fields=`<div class="fieldrow">${field('Amount','amount',c.amount,'number','required min="0.01" step="any"')}${field('Date','date',c.date,'date',`min="${START_DATE}" required`)}</div>`+select('Contributed by','member',[['me',memberName(0)],['partner',memberName(1)]],c.member)+field('Note','note',c.note||'','text','maxlength="160"');
  }else if(kind==='movieLog'){
  const m={title:'',year:'',director:'',genre:'',watchedOn:baselineToday(),rating:0,review:'',rewatch:false,...prefill,...(state.movieLog||[]).find(x=>x.id===id)};
  del=!!id;title=id?'Edit movie log':'Log a movie';
  const showSearch=!id && !m.tmdbId;
  const preview=(m.poster||m.overview||m.tmdbId)?`<div class="modalMovie"><div class="movieposterwrap small">${moviePoster(m)}</div><div><strong>${esc(m.title||'Selected movie')}</strong>${m.year?` <span>${esc(m.year)}</span>`:''}${m.overview?`<p>${esc(m.overview.slice(0,220))}</p>`:''}</div></div>`:'';
  fields=(showSearch?`<label class="field">Find on TMDB<div class="searchbar modalsearchbar">${icon('search',16)}<input id="modal-movie-search" type="search" placeholder="Search by movie title..." value="${esc(m.title||'')}" autocomplete="off"></div></label><div id="modal-movie-results" class="modalMovieResults">${m.title?'<div class="searchhint">Type to search TMDB and select a movie.</div>':'<div class="searchhint">Search TMDB to fill details, or enter them manually below.</div>'}</div>`:'')
   +`<div id="movie-log-preview">${preview}</div>`
   +`<input type="hidden" name="tmdbId" value="${esc(m.tmdbId||'')}"><input type="hidden" name="poster" value="${esc(m.poster||'')}"><input type="hidden" name="overview" value="${esc(m.overview||'')}"><input type="hidden" name="releaseDate" value="${esc(m.releaseDate||'')}"><input type="hidden" name="runtime" value="${esc(m.runtime||'')}"><input type="hidden" name="voteAverage" value="${esc(m.voteAverage||'')}">`
   +field('Movie title','title',m.title,'text','required maxlength="200"')
   +`<div class="fieldrow">${field('Year','year',m.year||'','number','min="1888" max="2100"')}${field('Watched on','watchedOn',m.watchedOn||baselineToday(),'date',`min="${START_DATE}" required`)}</div>`
   +`<div class="fieldrow">${field('Director','director',m.director||'','text','maxlength="120"')}${field('Genre','genre',m.genre||'','text','maxlength="120"')}</div>`
   +ratingPicker(m.rating||0)
   +`<label class="field">Review<textarea name="review" rows="3" maxlength="500" placeholder="What did you think?">${esc(m.review||'')}</textarea></label>`
   +`<label class="checkfield"><input type="checkbox" name="rewatch" ${m.rewatch?'checked':''}> Rewatch</label>`;
  }else{
  const g=state.goals.find(x=>x.id===id)||{title:'',scope,category:'Personal',detail:'',current:0,target:1,unit:'milestone',status:'Active',due:Math.max(new Date().getFullYear(),2027)+'-12-31'};del=!!id;title=id?'Update goal':'Add a goal';
  fields=field('Goal name','title',g.title,'text','required maxlength="120"')+select('Space','scope',[['shared','Shared space'],['me',spaceLabel('me')],['partner',spaceLabel('partner')]],g.scope)+select('Category','category',GOAL_CATEGORIES,g.category)+field('Description','detail',g.detail,'text','maxlength="160"')+`<div class="fieldrow">${field('Progress','current',g.current,'number','required min="0" step="any"')}${field('Target','target',g.target,'number','required min="0.01" step="any"')}</div>`+field('Unit','unit',g.unit,'text','required maxlength="30"')+field('Target date','due',g.due||'','date',`min="${START_DATE}"`)+select('Status','status',['Active','Exploring','Complete'],g.status);
 }
 document.querySelector('#modal-root').innerHTML=`<div class="modalback"><div class="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title"><div class="modalhead"><h2 id="modal-title">${title}</h2><button class="iconbtn" data-close aria-label="Close">${icon('close',18)}</button></div>
 <form id="editform">${fields}<div class="actions">${del?'<button type="button" class="btn danger" data-delete>Delete</button>':''}<button type="button" class="btn secondary" data-close>Cancel</button><button class="btn primary" type="submit">Save</button></div></form></div></div>`;
 document.querySelector('#editform input')?.focus();
}
const letterParagraphs=[
 'I wished for 2026 to treat me better and keep me happy, but it went ahead and gave me something far more magical than I could\'ve ever wished for. YOU.',
 'I never imagined a journey like ours existed, or that someone could love me this much. I\'m grateful for so many things this year, but above everything, I\'m most grateful for you.',
 'Thank you for coming into my life, for keeping me happy, for making my inner child smile, for caring for me, and for understanding me a little better every single day. Most importantly, thank you for simply existing.',
 'Loveeeee you to the moon and back! Happiestttt New Year, my loveeee!',
 'May 2027 bring us endless happiness, good health, countless memories, bring us closer than ever, and let us achieve, grow and have the best time together. Here\'s to another magical year of us!'
];
function openLetter(){
  modal={kind:'letter'};
  document.querySelector('#modal-root').innerHTML=`<div class="modalback"><div class="modal letterModal" role="dialog" aria-modal="true" aria-labelledby="letter-title">
  <div class="letterhead"><div><div class="eyebrow">A note from my heart</div><h2 id="letter-title">For ${esc(memberName(1))}, my love</h2></div><button class="iconbtn" data-close aria-label="Close letter">${icon('close',18)}</button></div>
  <div class="letterpaper">${letterParagraphs.map(p=>`<p>${esc(p)}</p>`).join('')}<div class="lettersign">Forever yours, ${esc(memberName(0))}</div></div>
  <div class="letterfoot"><button class="btn primary" data-close>${icon('heart',15)} With all my love</button></div></div></div>`;
  document.querySelector('.letterModal [data-close]')?.focus();
}
function closeModal(){modal=null;document.querySelector('#modal-root').innerHTML='';}
document.addEventListener('click',async e=>{
 const b=e.target.closest('button');if(!b)return;
 // rating handled by native inputs
 if(!state||pending)return;
 if(b.hasAttribute('data-menu-open')){document.body.classList.add('menu-open');return;}
 if(b.hasAttribute('data-menu-close')){document.body.classList.remove('menu-open');return;}
  if(b.dataset.nav){document.body.classList.remove('menu-open');scope=b.dataset.nav;selected=parseKey(baselineToday());render();}
  else if(b.dataset.calendar)openCalendar(b.dataset.calendar);
  else if(b.dataset.calMember&&modal?.kind==='calendar'){modal.member=b.dataset.calMember;paintCalendar();}
  else if(b.dataset.calMonth&&modal?.kind==='calendar'){const next=new Date(modal.month.getFullYear(),modal.month.getMonth()+Number(b.dataset.calMonth),1);const maxMonth=new Date(Math.max(new Date().getFullYear(),2027),11,1);if(dateKey(next)>=START_DATE&&next<=maxMonth){modal.month=next;paintCalendar();}}
  else if(b.dataset.calDate&&modal?.kind==='calendar'){const date=b.dataset.calDate,id=modal.id,m=modal.member;await action({type:'check',date,id,member:m,checked:state.checks[date]?.[m]?.[id]!==true});paintCalendar();}
  else if(b.dataset.modal)openModal(b.dataset.modal);
  else if(b.hasAttribute('data-letter'))openLetter();
  else if(b.hasAttribute('data-close'))closeModal();
  else if(b.dataset.day){const next=addDays(dateKey(selected),Number(b.dataset.day));if(next>=START_DATE){selected=parseKey(next);render();}}
  else if(b.hasAttribute('data-today')){selected=parseKey(baselineToday());render();}
 else if(b.dataset.member){member=b.dataset.member;render();}
 else if(b.dataset.check){const id=b.dataset.check,key=dateKey(selected);const m=(scope==='me'||scope==='partner')?scope:member;await action({type:'check',id,date:key,member:m,checked:!state.checks[key]?.[m]?.[id]});}
  else if(b.dataset.editHabit)openModal('habit',b.dataset.editHabit);
  else if(b.dataset.editGoal)openModal('goal',b.dataset.editGoal);
  else if(b.dataset.editContribution)openModal('contribution',b.dataset.editContribution);
  else if(b.dataset.movietab){movieTab=b.dataset.movietab;render();if(movieTab==='search')searchMovies();}
  else if(b.dataset.pickTmdb&&modal?.kind==='movieLog'){
    const picked=await movieFromTMDB(movieFromButton(b));
    fillMovieLogForm(picked);
    const box=document.querySelector('#modal-movie-results');
    if(box) box.innerHTML=`<div class="searchhint selected">Selected: ${esc(picked.title)}${picked.year?` (${esc(picked.year)})`:''}. You can edit details before saving.</div>`;
  }
  else if(b.hasAttribute('data-watchlist-add'))await movieAction(b,'watchlist');
  else if(b.hasAttribute('data-log-movie'))await movieAction(b,'log');
  else if(b.dataset.customMovie){movieTab='search';movieQuery=b.dataset.customMovie;render();searchMovies();openModal('movieLog',null,{title:b.dataset.customMovie});}
  else if(b.dataset.editMovieLog)openModal('movieLog',b.dataset.editMovieLog);
  else if(b.dataset.deleteWatchlist){
    if(b.dataset.confirm!=='yes'){b.dataset.confirm='yes';b.textContent='Confirm';return;}
    if(await action({type:'delete',kind:'watchlist',id:b.dataset.deleteWatchlist}))notify('Removed from watchlist');
  }
  else if(b.hasAttribute('data-delete')&&modal){
    if(b.dataset.confirm!=='yes'){b.dataset.confirm='yes';b.textContent='Confirm delete';return;}
    const kind=modal.kind==='contribution'?'treasury':modal.kind;
    if(await action({type:'delete',kind,id:modal.id})){closeModal();notify('Deleted');}
  }
});
document.addEventListener('submit',async e=>{
 if(e.target.id==='settings-form'){
  e.preventDefault();const f=Object.fromEntries(new FormData(e.target));
  if(await action({type:'names',names:[f.name0,f.name1]}))notify('Settings saved');
  return;
 }
 if(e.target.id!=='editform'||!modal)return;e.preventDefault();
 const f=Object.fromEntries(new FormData(e.target));let a;
 if(modal.kind==='names')a={type:'names',names:[f.name0,f.name1]};
  else if(modal.kind==='habit')a={type:'habit',item:{...f,id:modal.id}};
  else if(modal.kind==='contribution')a={type:'contribute',item:{...f,id:modal.id,amount:Number(f.amount)}};
  else if(modal.kind==='movieLog'){
    if(!Number(f.rating)){notify('Please choose a star rating');return;}
    a={type:'movieLog',item:{...f,id:modal.id,year:f.year?Number(f.year):null,rating:Number(f.rating),rewatch:!!f.rewatch,tmdbId:f.tmdbId?Number(f.tmdbId):null,runtime:f.runtime?Number(f.runtime):null,voteAverage:f.voteAverage?Number(f.voteAverage):null}};
  }
  else {if(Number(f.current)>Number(f.target)){notify('Progress cannot exceed the target');return;}a={type:'goal',item:{...f,id:modal.id,current:Number(f.current),target:Number(f.target)}};}
 if(await action(a)){closeModal();notify('Changes saved');}
});
document.addEventListener('input',e=>{
 if(e.target.id==='movie-search'){
   movieQuery=e.target.value;
   clearTimeout(movieSearchTimer);
   movieSearchTimer=setTimeout(searchMovies,280);
   return;
 }
 if(e.target.id==='modal-movie-search' && modal?.kind==='movieLog'){
   clearTimeout(modalMovieTimer);
   const q=e.target.value;
   modalMovieTimer=setTimeout(()=>searchModalMovies(q),280);
 }
});
document.addEventListener('change',e=>{
 if(modal?.kind!=='movieLog') return;
 if(e.target.matches('[data-rating-select]')){
   const picker=e.target.closest('.ratingpicker');
   const value=Number(e.target.value||0);
   picker.dataset.rating=String(value);
   picker.querySelectorAll('.starpick').forEach((lab,i)=>{lab.classList.toggle('lit',value>=i+1); const radio=lab.querySelector('input'); if(radio) radio.checked=(value===i+1);});
 }
 if(e.target.matches('input[name="ratingStar"]')){
   const picker=e.target.closest('.ratingpicker');
   const value=Number(e.target.value||0);
   const select=picker.querySelector('[data-rating-select]');
   if(select) select.value=String(value);
   picker.dataset.rating=String(value);
   picker.querySelectorAll('.starpick').forEach((lab,i)=>lab.classList.toggle('lit',value>=i+1));
 }
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&modal)closeModal();});
refresh();setInterval(refresh,5000);
