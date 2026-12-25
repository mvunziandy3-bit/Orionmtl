
/* Lecture, bibliothèque et confort */
(()=>{const get=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}},put=(k,v)=>localStorage.setItem(k,JSON.stringify(v));
const work=()=>works.findIndex(w=>w[0]===detailTitle.textContent),num=()=>parseInt(chapter.value.replace(/\D/g,''),10),total=()=>parseInt(String(works[work()]?.[1]||'').replace(/\D/g,''),10)||0;
const active=()=>document.getElementById('reader').classList.contains('active'),key=()=>detailTitle.textContent+'|'+num();
const full=document.createElement('button');full.type='button';full.textContent='⛶ Full screen';full.className=pWidth.children[0].className.replace(/\b(active|on|sel)\b/g,'');full.id='fullScreenBtn';
const hideGear=()=>{gear.style.visibility=panel.getBoundingClientRect().width&&getComputedStyle(panel).visibility!=='hidden'?'hidden':''};setInterval(hideGear,200);pWidth.appendChild(full);
full.onclick=e=>{e.stopPropagation();document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.().catch(()=>{})};
const next=document.createElement('button');next.id='nextCh';next.type='button';next.textContent='Next chapter →';lecteur.after(next);
next.onclick=()=>{openChapter(num()+1);scrollTo(0,0)};
/* reprise à la dernière page */
let restoring=false;
new MutationObserver(()=>{const at=get('labPage',{})[key()];if(!at||!pages.length)return;restoring=true;setTimeout(()=>{if(mode.value==='single')navigate(at-current);else lecteur.children[at]?.scrollIntoView();restoring=false},300)}).observe(lecteur,{childList:true});
setInterval(()=>{if(!active()||document.hidden){next.style.display='none';return}
next.style.display=pages.length&&num()<total()?'block':'none';
const read=get('labChapterRead',{}),list=new Set(read[detailTitle.textContent]||[]);if(!list.has(num())){list.add(num());read[detailTitle.textContent]=[...list];put('labChapterRead',read)}
put('labTime',get('labTime',0)+1);
if(restoring||!pages.length)return;let at=current;if(mode.value!=='single'){at=[...lecteur.children].findIndex(e=>e.getBoundingClientRect().bottom>120)}
if(at>=0){const all=get('labPage',{});all[key()]=at;put('labPage',all)}},1000);
/* fiche : marques de lecture et note personnelle */
const extra=document.createElement('div');extra.id='seriesExtra';extra.innerHTML='<button type="button" class="secondary">Mark all as read</button><textarea placeholder="Your private note about this series" aria-label="Personal note"></textarea>';
seriesStatus.closest('#detail > *')?.after(extra);
const [all,note]=extra.children;
function mark(){const done=new Set(get('labChapterRead',{})[detailTitle.textContent]||[]);detail.querySelectorAll('button,.chapter').forEach(e=>{if(e.id==='fLast'||e.id==='fFirst'||e===all)return;const m=e.textContent.match(/^\s*Chapter (\d+)/);if(m)e.classList.toggle('is-read',done.has(+m[1]))})}
all.onclick=()=>{const r=get('labChapterRead',{});r[detailTitle.textContent]=Array.from({length:total()},(_,i)=>i+1);put('labChapterRead',r);mark()};
note.oninput=()=>{const n=get('labNotes',{});n[detailTitle.textContent]=note.value;put('labNotes',n)};
let shown='';setInterval(()=>{if(!detail.classList.contains('active')){shown='';return}if(shown!==detailTitle.textContent){shown=detailTitle.textContent;note.value=get('labNotes',{})[shown]||''}mark()},500);
/* favoris : filtre par statut */
const sort=document.getElementById('labFavoriteSort');
if(sort){const f=document.createElement('select');f.setAttribute('aria-label','Filter by status');f.add(new Option('All statuses','all'));[['reading','Currently reading'],['completed','Completed'],['paused','On hold'],['plan','Plan to read']].forEach(([v,t])=>f.add(new Option(t,v)));sort.after(f);
const apply=()=>{const st=get('orionStatuses',{});[...favoritesGrid.children].forEach(c=>c.style.display=f.value==='all'||st[c.dataset.workIndex]===f.value?'':'none')};
f.onchange=apply;new MutationObserver(apply).observe(favoritesGrid,{childList:true})}
/* réglages : thème clair, taille des affiches, statistiques */
const look=()=>{document.documentElement.classList.toggle('light',get('labTheme','dark')==='light');document.documentElement.dataset.size=get('labSize','normal')};look();
const grid=document.querySelector('#labSettings .lab-settings-grid');if(!grid)return;
const c=document.createElement('section');c.className='lab-setting-card';c.innerHTML='<h3>Display and stats</h3><label class="set-row">Theme<select><option value="dark">Dark</option><option value="light">Light</option></select></label><label class="set-row">Poster size<select><option value="small">Small</option><option value="normal">Normal</option><option value="large">Large</option></select></label><p class="muted"></p>';grid.prepend(c);
const [theme,size]=c.querySelectorAll('select'),stats=c.querySelector('p');theme.value=get('labTheme','dark');size.value=get('labSize','normal');
theme.onchange=()=>{put('labTheme',theme.value);look()};size.onchange=()=>{put('labSize',size.value);look()};
setInterval(()=>{if(!labSettings.classList.contains('active'))return;const chapters=Object.values(get('labChapterRead',{})).reduce((n,l)=>n+l.length,0),done=Object.values(get('orionStatuses',{})).filter(v=>v==='completed').length;stats.textContent='Chapters read: '+chapters+' · Series completed: '+done+' · Reading time: '+Math.round(get('labTime',0)/60)+' min'},1000);
})();
