
(()=>{
 'use strict';
 const $=id=>document.getElementById(id);
 const read=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}};
 const write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){console.warn('ORION local save failed',e)}};
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const getTitle=()=> $('detailTitle')?.textContent||'';
 const workIndex=title=>works.findIndex(w=>w[0]===title);
 const chapterNumber=v=>parseInt(String(v??'').replace(/\D/g,''),10)||1;
 let chapterRead=read('labChapterRead',{});

 // A chapter becomes read when it is opened. The chapter list communicates this only through a subdued grey style.
 const previousFiche=window.fiche;
 window.fiche=function(){previousFiche.apply(this,arguments);refreshChapterStates();enhanceDetail()};
 function refreshChapterStates(){
   const title=getTitle(),done=chapterRead[title]||[];
   const list=$('fList');if(!list)return;
   list.querySelectorAll('button[onclick*="openChapter("]').forEach(btn=>{
     const m=btn.getAttribute('onclick')?.match(/openChapter\((\d+)\)/);if(!m)return;
     const n=Number(m[1]),isRead=done.includes(n);
     btn.classList.toggle('lab-chapter-read',isRead);
     btn.querySelectorAll('.lab-read-state').forEach(x=>x.remove());
     btn.setAttribute('aria-label',`Chapter ${n}${isRead?', read':', unread'}`);
   });
   const tools=list.querySelector('.lab-chapter-tools');if(tools)tools.remove();
 }
 const previousOpenChapter=window.openChapter;
 window.openChapter=function(n){
   const title=getTitle();if(title){chapterRead[title]=[...new Set([...(chapterRead[title]||[]),Number(n)])].sort((a,b)=>a-b);write('labChapterRead',chapterRead)}
   const result=previousOpenChapter.apply(this,arguments);
   setTimeout(()=>{refreshChapterStates();renderResumeEnhanced()},0);
   return result;
 };

 // Continue Reading: exact saved chapter/page progress where available, with a useful fallback estimate.
 function resumeData(title){
   const h=readingHistory.find(x=>x.title===title);if(!h)return {h:null,pct:0,page:null};
   const i=workIndex(title),total=Math.max(1,parseInt(String(works[i]?.[1]||'1').replace(/\D/g,''),10)||1);
   const n=chapterNumber(h.chapter),ratio=Number(h.pageRatio);
   const pct=Math.min(100,Math.max(0,Math.round(((n-1+(Number.isFinite(ratio)?ratio:0))/total)*100)));
   return {h,pct,page:Number.isFinite(Number(h.page))?Number(h.page):null};
 }
 function renderResumeEnhanced(){
   const box=$('labResumeContent');if(!box)return;
   const list=readingHistory.filter(x=>workIndex(x.title)>=0).sort((a,b)=>(b.time||0)-(a.time||0));
   if(!list.length){box.innerHTML='<p class="lab-empty">Your reading progress will appear here after you open a chapter.</p>';return}
   box.innerHTML=list.filter((x,i,a)=>a.findIndex(y=>y.title===x.title)===i).slice(0,4).map(h=>{const i=workIndex(h.title),d=resumeData(h.title),n=chapterNumber(h.chapter);return `<article class="lab-resume-card"><div class="lab-mini-cover">${esc(works[i]?.[2]||'ORION')}</div><div class="lab-resume-main"><b>${esc(h.title)}</b><small>${esc(h.chapter)}${d.page!==null?' · Page '+(d.page+1):''} · ${d.pct}% progress</small><div class="lab-progress"><i style="width:${d.pct}%"></i></div></div><button class="primary" onclick="labContinue(${i},${n})">Resume</button></article>`}).join('');
 }
 window.labContinue=(i,n)=>{if(!works[i])return;detailTitle.textContent=works[i][0];fiche();openChapter(n)};

 // Library controls: searchable/sortable favorites and date-grouped reading history.
 const bookmarkPanel=$('bookmarksPanel'),historyPanel=$('historyPanel');
 if(bookmarkPanel&&!$('labFavoriteTools')){
   const bar=document.createElement('div');bar.id='labFavoriteTools';bar.className='lab-library-tools';bar.innerHTML='<input id="labFavoriteSearch" type="search" placeholder="Search your favorites…" aria-label="Search favorites"><select id="labFavoriteSort" aria-label="Sort favorites"><option value="default">Default order</option><option value="az">Title A–Z</option><option value="za">Title Z–A</option><option value="rating">Highest personal rating</option><option value="most">Most chapters</option><option value="few">Fewest chapters</option></select>';
   bookmarkPanel.insertBefore(bar,bookmarkPanel.firstChild);
   $('labFavoriteSearch').addEventListener('input',applyFavoriteTools);$('labFavoriteSort').addEventListener('change',applyFavoriteTools);
 }
 function applyFavoriteTools(){
   const grid=$('favoritesGrid');if(!grid)return;
   const q=($('labFavoriteSearch')?.value||'').toLowerCase(),sort=$('labFavoriteSort')?.value||'default';
   const cards=[...grid.children];cards.sort((a,b)=>{
     const ia=Number(a.dataset.workIndex),ib=Number(b.dataset.workIndex),ta=works[ia]?.[0]||'',tb=works[ib]?.[0]||'';
     if(sort==='az')return ta.localeCompare(tb);if(sort==='za')return tb.localeCompare(ta);
     if(sort==='most'||sort==='few'){const count=i=>parseInt(String(works[i]?.[1]||'').replace(/\D/g,''),10)||0;return sort==='most'?count(ib)-count(ia):count(ia)-count(ib)}
     if(sort==='rating'){const r=read('orionRatings',{});return (Number(r[ib])||0)-(Number(r[ia])||0)}return favorites.indexOf(ia)-favorites.indexOf(ib);
   }).forEach(el=>{grid.appendChild(el);const i=Number(el.dataset.workIndex),title=works[i]?.[0]||'';el.hidden=!!q&&!title.toLowerCase().includes(q)});
 }
 function groupHistory(){
   const list=$('historyList');if(!list)return;
   const rows=[...list.querySelectorAll('.history-row')];if(!rows.length)return;
   rows.forEach((row,i)=>{const item=readingHistory[i];if(item){row.dataset.historyDate=new Date(item.time||0).toDateString();const main=row.querySelector('.history-main');if(main&&!main.querySelector('.lab-history-state')){const title=item.title,chapter=chapterNumber(item.chapter),isRead=(chapterRead[title]||[]).includes(chapter);const state=document.createElement('em');state.className='lab-history-state';state.textContent=isRead?'Read':'In progress';main.querySelector('small')?.appendChild(state)}}});
   let last='';rows.forEach(row=>{const key=row.dataset.historyDate||'Unknown date';if(key!==last){const heading=document.createElement('div');heading.className='lab-history-day';const d=new Date(key);heading.textContent=key==='Unknown date'?key:d.toLocaleDateString('en-US',{weekday:'long',day:'numeric',month:'long',year:'numeric'});row.before(heading);last=key}});
 }
 const baseRender=window.render;
 if(typeof baseRender==='function')window.render=function(){const r=baseRender.apply(this,arguments);applyFavoriteTools();groupHistory();renderResumeEnhanced();return r};

 // Comic details: meaningful reading progress and clear local-rating semantics.
 function enhanceDetail(){
   const title=getTitle(),i=workIndex(title);if(i<0)return;
   const stats=$('fStats');if(stats&&!$('labDetailProgress')){
     const panel=document.createElement('div');panel.id='labDetailProgress';panel.className='lab-detail-progress';stats.insertAdjacentElement('afterend',panel);
   }
   const d=resumeData(title),readCount=(chapterRead[title]||[]).length,total=Math.max(1,parseInt(String(works[i][1]).replace(/\D/g,''),10)||1);
   if($('labDetailProgress'))$('labDetailProgress').innerHTML=`<b>Reading progress</b><div class="lab-progress"><i style="width:${d.pct}%"></i></div><small>${d.h?esc(d.h.chapter)+' · ':''}${d.pct}% estimated · ${readCount} of ${total} chapters marked read</small>`;
   const ratingBox=document.querySelector('#detail .box');if(ratingBox&&!ratingBox.querySelector('.lab-rating-note')){const note=document.createElement('p');note.className='lab-rating-note';note.textContent='Your rating is saved on this device. The displayed average reflects local ratings only; no public community rating service is connected.';ratingBox.appendChild(note);const line=ratingBox.querySelector('div:last-of-type');if(line&&line.firstChild&&line.firstChild.nodeType===3)line.firstChild.textContent='Your rating: ';}
 }

 // Advanced-search preferences persist and remain combinable.
 const filterIds=['filterType','filterStatus','filterOrder','filterGenre'];
 filterIds.forEach(id=>{const el=$(id);if(!el)return;const stored=read('labSearchFilters',{});if(stored[id]&&[...el.options].some(o=>o.value===stored[id]))el.value=stored[id];el.addEventListener('change',()=>{const data={};filterIds.forEach(k=>{if($(k))data[k]=$(k).value});write('labSearchFilters',data)})});
 const search=$('search');if(search){const q=read('labSearchQuery','');if(q)search.value=q;search.addEventListener('input',()=>write('labSearchQuery',search.value));}
 const reset=window.resetAdvancedSearch;
 window.resetAdvancedSearch=function(){if(typeof reset==='function')reset.apply(this,arguments);filterIds.forEach(id=>{if($(id))$(id).selectedIndex=0});if(search)search.value='';write('labSearchFilters',{});write('labSearchQuery','')};

 // Reader settings: live preview and persistent fit/transition preferences.
 const readerTools=$('readerTools');
 if(readerTools&&!$('labReaderFit')){
   const wrap=document.querySelector('.lab-reader-settings');
   const panel=$('labReaderPanel');
   if(panel){const fit=document.createElement('label');fit.innerHTML='Image fit <select id="labReaderFit"><option value="contain">Fit width</option><option value="auto">Original size</option></select>';panel.insertBefore(fit,panel.firstChild);const transition=document.createElement('label');transition.innerHTML='Page transition <select id="labReaderTransition"><option value="none">None</option><option value="fade">Fade</option></select>';panel.insertBefore(transition,fit.nextSibling);
     const preview=document.createElement('div');preview.className='lab-reader-preview';preview.innerHTML='<i id="labReaderPreviewSwatch"></i><span>Live preview · Reader appearance</span>';panel.insertBefore(preview,fit.nextSibling);
     const prefs=read('labReaderExtra',{fit:'contain',transition:'none'});$('labReaderFit').value=prefs.fit;$('labReaderTransition').value=prefs.transition||'none';const applyTransition=()=>{const value=$('labReaderTransition').value;document.querySelectorAll('#lecteur img').forEach(img=>{img.style.transition=value==='fade'?'opacity .22s ease':'none'});write('labReaderExtra',{...read('labReaderExtra',{fit:'contain'}),transition:value})};$('labReaderTransition').addEventListener('change',applyTransition);applyTransition();
     const applyFit=()=>{const value=$('labReaderFit').value;document.querySelectorAll('#lecteur img').forEach(img=>{img.style.width=value==='contain'?'100%':'auto';img.style.maxWidth='100%'});write('labReaderExtra',{fit:value})};$('labReaderFit').addEventListener('change',applyFit);applyFit();
     const updatePreview=()=>{const swatch=$('labReaderPreviewSwatch');if(swatch)swatch.style.background=$('labReaderBg')?.value||'#08090d'};$('labReaderBg')?.addEventListener('input',updatePreview);updatePreview();
   }
 }

 // Home layout order is user-controlled and survives reloads.
 const home=$('home');
 if(home){
   const order=read('labHomeOrder',['labResumeSection','popularGrid','updates','homeFavoritesGrid']);
   function applyOrder(){const sections=[...home.querySelectorAll(':scope > .home-section')];const byKey={labResumeSection:$('labResumeSection'),popularGrid:home.querySelector('.home-section:has(#popularGrid)'),updates:home.querySelector('.home-section:has(#updates)'),homeFavoritesGrid:home.querySelector('.home-section:has(#homeFavoritesGrid)')};order.forEach(k=>{const el=byKey[k];if(el)home.appendChild(el)});}
   applyOrder();
   const settings=$('labSettings'),layout=settings?.querySelector('.lab-setting-card');
   if(layout&&!layout.querySelector('.lab-home-order')){
     const title=document.createElement('p');title.className='lab-note';title.textContent='Section order';layout.appendChild(title);
     const keys=[['labResumeSection','Continue Reading'],['popularGrid','Popular Comics'],['updates','Latest Update'],['homeFavoritesGrid','Your Favorites']];
     keys.forEach(([key,label])=>{const row=document.createElement('div');row.className='lab-home-order';row.innerHTML=`<span style="flex:1">${label}</span><button type="button" class="secondary" aria-label="Move ${label} up">↑</button><button type="button" class="secondary" aria-label="Move ${label} down">↓</button>`;const [up,down]=row.querySelectorAll('button');up.disabled=order.indexOf(key)===0;down.disabled=order.indexOf(key)===order.length-1;up.onclick=()=>{const n=order.indexOf(key);if(n>0){[order[n-1],order[n]]=[order[n],order[n-1]];write('labHomeOrder',order);applyOrder();location.reload()}};down.onclick=()=>{const n=order.indexOf(key);if(n<order.length-1){[order[n+1],order[n]]=[order[n],order[n+1]];write('labHomeOrder',order);applyOrder();location.reload()}};layout.appendChild(row)});
   }
 }

 // Notification read states and direct navigation to the related comic.
 const modal=$('orionModal'),noticeRead=read('labNoticeRead',{});
 function enhanceNotices(){
   const body=$('modalBody');if(!body||$('modalTitle')?.textContent!=='Notifications')return;
   const rows=[...body.querySelectorAll('.notice-row')];if(!rows.length)return;
   rows.forEach((row,i)=>{
     const title=row.querySelector('b')?.textContent||'',isRead=!!noticeRead[i+'|'+title];row.classList.add('lab-notice-row');if(isRead)row.classList.add('is-read');
     if(!row.querySelector('[data-lab-notice-read]')){const dot=document.createElement('span');dot.className='lab-notice-dot';row.prepend(dot);const b=document.createElement('button');b.type='button';b.className='secondary';b.dataset.labNoticeRead='1';b.textContent=isRead?'Read':'Mark read';b.onclick=()=>{noticeRead[i+'|'+title]=true;write('labNoticeRead',noticeRead);row.classList.add('is-read');b.textContent='Read'};row.appendChild(b)}
     row.style.cursor='pointer';row.addEventListener('click',e=>{if(e.target.closest('button'))return;const idx=workIndex(title);if(idx>=0){noticeRead[i+'|'+title]=true;write('labNoticeRead',noticeRead);const chapterMatch=(row.textContent||'').match(/chapter\s*0*(\d+)/i);modal.hidden=true;detailTitle.textContent=works[idx][0];show('detail');fiche();if(chapterMatch)openChapter(Number(chapterMatch[1]))}});
   });
 }
 if(modal){new MutationObserver(()=>setTimeout(enhanceNotices,0)).observe(modal,{childList:true,subtree:true});}
 const oldModalOpen=window.openModal;if(typeof oldModalOpen==='function')window.openModal=function(){const r=oldModalOpen.apply(this,arguments);setTimeout(enhanceNotices,0);return r};

 // Notification preference feedback remains explicit: this offline prototype cannot fetch external chapter updates.
 const notifyToggle=$('labNotifyEnabled');if(notifyToggle)notifyToggle.addEventListener('change',()=>{const dot=document.querySelector('.notify-dot');if(dot)dot.style.opacity=notifyToggle.checked?'1':'.35'});

 // Refresh derived displays after data changes from the reader.
 window.addEventListener('storage',e=>{if(['orionHistory','labChapterRead','orionFavorites'].includes(e.key)){chapterRead=read('labChapterRead',{});renderResumeEnhanced();if($('detail')?.classList.contains('active'))enhanceDetail()}});
 renderResumeEnhanced();refreshChapterStates();enhanceDetail();
})();
