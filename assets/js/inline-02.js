
const works=[["Orion Chronicles","Chapter 28","ORION"],["The Forgotten Kingdom","Chapter 16","KINGDOM"],["The Dragon Awakens","Chapter 42","DRAGON"],["The Red Stars","Chapter 09","STARS"],["After the Last Moon","Chapter 21","MOON"]];
const workMeta=[
 {type:"Manhua",status:"Ongoing",genres:["Action","Fantasy","Martial Arts"]},
 {type:"Manhwa",status:"Ongoing",genres:["Action","Adventure","Reincarnation"]},
 {type:"Manhua",status:"Ongoing",genres:["Fantasy","Martial Arts","Adventure"]},
 {type:"Manga",status:"Ongoing",genres:["Romance","Drama","Fantasy"]},
 {type:"Manhwa",status:"Ongoing",genres:["Drama","Fantasy","Romance"]}
];
let selectedBookmarks=new Set(),selectedHistory=new Set();
const escapeHtml=window.OrionBackupSecurity.escapeHtml;
const orionReadArray=(key)=>{try{const value=JSON.parse(localStorage.getItem(key)||'[]');return Array.isArray(value)?value:[]}catch{return []}};
let favorites=orionReadArray('orionFavorites'); let readingHistory=orionReadArray('orionHistory'); let authMode='signin'; let comicType='All';
function card(w,i,inLibrary=false){const saved=favorites.includes(i);return `<article class="card" data-work-index="${i}" onclick="openDetail(${i})">${inLibrary?`<input class="selection-check" type="checkbox" aria-label="Select ${w[0]}" ${selectedBookmarks.has(i)?'checked':''} onclick="event.stopPropagation();toggleBookmarkSelection(${i},this.checked)">`:''}<button class="card-save ${saved?'saved':''}" onclick="event.stopPropagation();toggleFavorite(${i})" aria-label="Bookmark"><svg viewBox="0 0 24 24"><path d="M6 3.8h12a1 1 0 0 1 1 1V21l-7-4.4L5 21V4.8a1 1 0 0 1 1-1Z"/></svg></button><div class="cover">${w[2]}</div><div class="info"><span class="tag">${workMeta[i].type.toUpperCase()}</span><strong>${w[0]}</strong><small>${w[1]}</small></div></article>`}
let latestVisible=4,popularPeriod='week';
// Date d'ajout de chaque série, dans l'ordre de "works" (dates d'exemple à remplacer)
const ADDED=['2026-12-20','2026-11-10','2026-10-05','2026-09-15','2026-08-01'],NEW_DAYS=30;
const addedAt=i=>Date.parse(ADDED[i])||0,isNewSeries=i=>Date.now()-addedAt(i)<NEW_DAYS*864e5;
function readStore(k){try{return JSON.parse(localStorage.getItem(k))||{}}catch(e){return {}}}
// Popularité = vues de la période + 3 points par étoile
function popularOrder(period){const views=readStore('orionViews'),notes=readStore('orionRatings'),since=period==='week'?Date.now()-7*864e5:period==='month'?Date.now()-30*864e5:0;
const score=i=>(views[i]||[]).filter(t=>t>=since).length+3*(notes[i]||0);return works.map((_,i)=>i).sort((x,y)=>score(y)-score(x)||x-y)}
function addView(i){const v=readStore('orionViews');(v[i]=v[i]||[]).push(Date.now());try{localStorage.setItem('orionViews',JSON.stringify(v))}catch(e){}}
function posterCard(i,isNew=false){return card(works[i],i).replace('class="card"','class="card poster"').replace('<div class="info">',(isNew?'<span class="new-badge">NEW</span>':'')+'<div class="info">')}
const ROWS=10,DEMO_SLOTS=true; // DEMO_SLOTS=false pour retirer les affiches d’exemple
let latestPage=1;
function renderLatest(){const PER_PAGE=ROWS*2;const total=Math.max(1,Math.ceil(works.length/PER_PAGE));latestPage=Math.min(Math.max(latestPage,1),total);const start=(latestPage-1)*PER_PAGE;
updates.innerHTML=works.slice(start,start+PER_PAGE).map((w,k)=>posterCard(start+k,isNewSeries(start+k))).join('');
if(DEMO_SLOTS&&total===1)updates.innerHTML+=Array.from({length:PER_PAGE-works.length},(_,k)=>`<article class="card poster demo"><div class="cover"></div><div class="info"><span class="tag">SAMPLE</span><strong>Series ${works.length+k+1}</strong></div></article>`).join('');
const nums=[...new Set([1,latestPage-1,latestPage,latestPage+1,total])].filter(n=>n>=1&&n<=total).sort((a,b)=>a-b);
const btn=(label,page,off,on)=>`<button class="${on?'active':''}" ${off?'disabled':''} onclick="goLatestPage(${page})">${label}</button>`;
pager.innerHTML=btn('Previous',latestPage-1,latestPage===1)+nums.map(n=>btn(n,n,false,n===latestPage)).join('')+btn('Next',latestPage+1,latestPage===total)}
function goLatestPage(n){latestPage=n;renderLatest();latestScroll.scrollIntoView({block:'start'})}
function scrollComicRail(id,direction){const rail=document.getElementById(id);if(rail)rail.scrollBy({left:direction*Math.max(rail.clientWidth*.8,180),behavior:'smooth'})}
function setPopularPeriod(period){popularPeriod=period;document.querySelectorAll('.popular-tabs button').forEach(b=>b.classList.toggle('active',b.dataset.period===period));renderPopular()}
function renderPopular(){popularGrid.innerHTML=popularOrder(popularPeriod).map(i=>posterCard(i)).join('')}
function render(){
renderLatest();renderPopular();homeFavoritesGrid.innerHTML=favorites.map(i=>works[i]?card(works[i],i):'').join('');homeFavoritesEmpty.style.display=favorites.length?'none':'block';
catalogueGrid.innerHTML=works.map((w,i)=>card(w,i)).join('');
chapterList.innerHTML=[3,2,1].map(n=>`<div class="chapter"><button class="plain" onclick="openChapter(${n})">Chapter ${String(n).padStart(2,'0')}</button><small>Available</small></div>`).join('');
favoritesGrid.innerHTML=favorites.map(i=>works[i]?card(works[i],i,true):'').join('');
emptyFavorites.style.display=favorites.length?'none':'block';favoriteCount.textContent=favorites.length;
historyList.innerHTML=readingHistory.map((x,i)=>{if(readingHistory.findIndex(y=>y.title===x.title)!==i)return '';const k=works.findIndex(w=>w[0]===x.title),total=k<0?0:parseInt(works[k][1].replace(/\D/g,''),10),done=total?Math.min(100,parseInt(x.chapter.replace(/\D/g,''),10)/total*100):0;
return `<div class="history-row"><input type="checkbox" aria-label="Select ${escapeHtml(x.title)}" ${selectedHistory.has(i)?'checked':''} onchange="toggleHistorySelection(${i},this.checked)"><span class="h-thumb h${k<0?0:k%5}"></span><span class="history-main"><b role="button" tabindex="0" style="cursor:pointer" onclick="openDetail(${k})" onkeydown="if(event.key==='Enter')openDetail(${k})">${escapeHtml(x.title)}</b><small><em>${escapeHtml(x.chapter)}</em> ${new Date(x.time).toLocaleDateString('en-GB',{day:'numeric',month:'short'})}</small><span class="h-bar"><i style="width:${done}%"></i></span></span><button class="h-go" aria-label="Continue ${escapeHtml(x.title)}" onclick="continueHistory(${i})">▶</button></div>`}).join('');
emptyHistory.style.display=readingHistory.length?'none':'block';
}
function toggleFavorite(i){favorites=favorites.includes(i)?favorites.filter(x=>x!==i):[...favorites,i];localStorage.setItem('orionFavorites',JSON.stringify(favorites));render();notify(favorites.includes(i)?'Added to your list':'Removed from your list')}

function show(id){if(id==='detail')fiche();if(id!=='catalogue')advancedSearch.hidden=true;if(id==='reader')readerTitle.textContent=detailTitle.textContent;if(id==='reader'&&typeof detailTitle!=='undefined'&&detailTitle.textContent)recordHistory();document.querySelectorAll('.view').forEach(x=>x.classList.toggle('active',x.id===id));toggleMenu(false);if(id==='favorites')render();window.scrollTo(0,0)}
function toggleMenu(force){const open=typeof force==='boolean'?force:!sideDrawer.classList.contains('open');if(open)toggleComics(true);sideDrawer.classList.toggle('open',open);drawerScrim.classList.toggle('open',open);document.body.style.overflow=open?'hidden':''}
function navigateDrawer(id){show(id)}
function toggleComics(force){const closed=comicSubmenu.classList.toggle('closed',force);comicsToggle.querySelector('.drawer-chevron').textContent=closed?'⌄':'⌃';comicsToggle.setAttribute('aria-expanded',!closed)}
function filterComicType(type){comicType=type;filterType.value=type;runAdvancedSearch()}
function toggleSearch(){searchRow.classList.toggle('open');if(searchRow.classList.contains('open'))search.focus()}

function runSearch(){runAdvancedSearch();advancedSearch.hidden=false}
function runAdvancedSearch(){const q=search.value.trim().toLowerCase(),type=filterType.value,genre=filterGenre.value,status=filterStatus.value,order=filterOrder.value;show('catalogue');const rank=popularOrder('all');const indices=works.map((_,i)=>i).sort((a,b)=>order==='popular'?(rank.indexOf(a)-rank.indexOf(b)):order==='az'?works[a][0].localeCompare(works[b][0]):order==='za'?works[b][0].localeCompare(works[a][0]):order==='added'?(addedAt(b)-addedAt(a)):(a-b));const cards=new Map([...catalogueGrid.children].map(el=>[Number(el.dataset.workIndex),el]));indices.forEach(i=>{const el=cards.get(i);if(el)catalogueGrid.appendChild(el)});[...catalogueGrid.children].forEach(el=>{const i=Number(el.dataset.workIndex);const title=(works[i]?.[0]||'').toLowerCase();const genres=(workMeta[i]?.genres||[]).map(x=>String(x).toLowerCase());const textOK=!q||title.includes(q)||genres.some(g=>g.includes(q));const typeOK=type==='All'||workMeta[i]?.type===type;const genreOK=genre==='All'||genres.includes(genre.toLowerCase());const statusOK=status==='All'||workMeta[i]?.status===status;el.style.display=textOK&&typeOK&&genreOK&&statusOK?'':'none'})}
function resetAdvancedSearch(){search.value='';filterType.value='All';filterGenre.value='All';filterStatus.value='All';filterOrder.value='default';runAdvancedSearch()}
function toggleBookmarkSelection(i,checked){checked?selectedBookmarks.add(i):selectedBookmarks.delete(i)}
function selectAllBookmarks(checked){selectedBookmarks=new Set(checked?favorites:[]);render()}
function deleteSelectedBookmarks(){if(!selectedBookmarks.size){notify('Select at least one bookmark');return}favorites=favorites.filter(i=>!selectedBookmarks.has(i));selectedBookmarks.clear();localStorage.setItem('orionFavorites',JSON.stringify(favorites));render();notify('Selected bookmarks deleted')}
function toggleHistorySelection(i,checked){checked?selectedHistory.add(i):selectedHistory.delete(i)}
function selectAllHistory(checked){selectedHistory=new Set(checked?readingHistory.map((_,i)=>i):[]);render()}
function deleteSelectedHistory(){if(!selectedHistory.size){notify('Select at least one history item');return}const gone=new Set([...selectedHistory].map(i=>readingHistory[i]?.title));readingHistory=readingHistory.filter(x=>!gone.has(x.title));selectedHistory.clear();localStorage.setItem('orionHistory',JSON.stringify(readingHistory));render();notify('Selected history items deleted')}
function continueHistory(i){const item=readingHistory[i];if(item){detailTitle.textContent=item.title;fiche();openChapter(parseInt(item.chapter.replace(/\D/g,''),10))}}
function switchLibraryTab(tab){document.querySelectorAll('.library-tab').forEach(b=>b.classList.toggle('active',b.dataset.tab===tab));bookmarksPanel.hidden=tab!=='bookmarks';historyPanel.hidden=tab!=='history'}
function recordHistory(){const x={title:detailTitle.textContent,chapter:chapter.value,time:Date.now()};readingHistory=[x,...readingHistory.filter(y=>y.title!==x.title||y.chapter!==x.chapter)].slice(0,100);localStorage.setItem('orionHistory',JSON.stringify(readingHistory));render()}
function switchAuthMode(){showCodeStep(false);authMode=authMode==='signin'?'signup':'signin';authTitle.textContent=authMode==='signin'?'Sign in':'Create account';authSwitch.textContent=authMode==='signin'?'Create an account':'I already have an account'}
const AUTH_API=''; // adresse de votre serveur (routes /send-code et /verify-code). Vide = mode démo
let demoCode='';
function showCodeStep(on){codeStep.hidden=!on;authContinue.hidden=on;authCode.value=''}
async function authPost(path,body){const r=await fetch(AUTH_API+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});if(!r.ok)throw new Error()}
async function submitAuth(){const email=authEmail.value.trim();if(!/^\S+@\S+\.\S+$/.test(email)||!authPassword.value){authMessage.textContent='Enter a valid email and your password.';return}
if(!AUTH_API){demoCode=String(Math.floor(100000+Math.random()*900000));showCodeStep(true);authMessage.textContent='Demo mode: no email is sent. Test code: '+demoCode;return}
try{await authPost('/send-code',{email,password:authPassword.value,mode:authMode});showCodeStep(true);authMessage.textContent='We sent a code to '+email+'.'}catch(e){authMessage.textContent='Could not send the code. Try again.'}}
async function verifyCode(){const code=authCode.value.trim();
if(!AUTH_API){authMessage.textContent=code===demoCode?'Code correct (demo only, you are not signed in).':'Wrong code.';return}
try{await authPost('/verify-code',{email:authEmail.value.trim(),code});authMessage.textContent='Email verified.';showCodeStep(false)}catch(e){authMessage.textContent='Wrong or expired code.'}}
function openDetail(i){addView(i);renderPopular();detailTitle.textContent=works[i][0];detailCover.textContent=works[i][2];show('detail')}
let pages=[],sourceFiles=[],current=0,worker=null;
const reader=document.getElementById('lecteur');
function draw(){reader.innerHTML='';pages.forEach((url,i)=>{let d=document.createElement('div');d.className='page';d.dataset.index=i;let im=document.createElement('img');im.src=url;im.alt='Page '+(i+1);im.onerror=()=>{let msg=d.querySelector('.image-error-message');if(!msg){msg=document.createElement('div');msg.className='image-error-message';msg.style.cssText='padding:24px;background:#241d20;color:#fff;border:1px solid #6b343b;margin:8px auto;max-width:420px';msg.innerHTML='<button class="secondary" aria-label="Reload page" style="font-size:34px">↻</button><br>Tap to reload';msg.querySelector('button').onclick=ev=>{ev.stopPropagation();const f=sourceFiles[i];if(f){URL.revokeObjectURL(url);url=pages[i]=URL.createObjectURL(f)}msg.remove();im.src=url};d.appendChild(msg)}};im.onload=()=>d.querySelector('.image-error-message')?.remove();d.appendChild(im);reader.appendChild(d)});applyMode();updatePage()}
function reloadImages(){if(!pages.length){notify('No images to reload. Import pages first.');return}if(sourceFiles.length){pages.forEach(url=>{try{URL.revokeObjectURL(url)}catch(e){}});pages=sourceFiles.map(file=>URL.createObjectURL(file));draw();notify('Reloaded '+pages.length+' image(s).')}else{[...reader.querySelectorAll('img')].forEach(img=>{const original=img.getAttribute('src');img.src='';requestAnimationFrame(()=>img.src=original)});notify('Retrying to load.')}}
function applyMode(){
 const single=mode.value==='single';
 reader.classList.toggle('single-mode',single);
 [...reader.children].forEach((el,i)=>el.style.display=single&&i!==current?'none':'block');
 if(single)window.scrollTo({top:Math.max(0,reader.getBoundingClientRect().top+window.scrollY-8),behavior:'auto'});
}
function updatePage(){pageCount.textContent=pages.length?`Page ${current+1} / ${pages.length}`:'No pages imported';applyMode()}
function navigate(step){
 if(!pages.length)return;
 const next=Math.max(0,Math.min(pages.length-1,current+step));
 if(next===current)return;
 current=next;applyMode();updatePage();
}
mode.addEventListener('change',updatePage);
fichier.addEventListener('change',e=>{pages.forEach(URL.revokeObjectURL);sourceFiles=[...e.target.files].sort((a,b)=>a.name.localeCompare(b.name,undefined,{numeric:true}));pages=sourceFiles.map(f=>URL.createObjectURL(f));current=0;draw();show('reader')});
window.boutonOcr?.addEventListener('click',async()=>{const p=reader.children[current];const img=p?.querySelector('img');panneauOcr.hidden=false;resultatOcr.value='';if(!img){progression.textContent='Import pages first.';return}if(typeof Tesseract==='undefined'){progression.textContent='Tesseract.js did not load. Check your connection.';return}boutonOcr.disabled=true;try{if(!worker)worker=await Tesseract.createWorker('chi_sim',1,{logger:m=>progression.textContent=m.status+' : '+Math.round((m.progress||0)*100)+' %'});const result=await worker.recognize(img);p.querySelectorAll('.zone').forEach(z=>z.remove());const lines=[];for(const line of result.data.lines){const t=line.text.replace(/ /g,'').trim();if(!t||line.confidence<40)continue;const b=line.bbox,z=document.createElement('div');z.className='zone';z.style.left=b.x0/img.naturalWidth*100+'%';z.style.top=b.y0/img.naturalHeight*100+'%';z.style.width=(b.x1-b.x0)/img.naturalWidth*100+'%';z.style.height=(b.y1-b.y0)/img.naturalHeight*100+'%';z.textContent=lines.length+1;p.appendChild(z);lines.push((lines.length+1)+'. '+t)}resultatOcr.value=lines.join('\n');progression.textContent=lines.length+' area(s) detected.'}catch(err){progression.textContent='OCR error: '+err.message}finally{boutonOcr.disabled=false}});
translationFile.addEventListener('change',e=>{const f=e.target.files[0];if(!f)return;translationPreview.src=URL.createObjectURL(f);translationPreview.style.display='block';translationStatus.textContent='Selected image: '+f.name+'.'});
search.addEventListener('input',()=>runSearch());
render();
