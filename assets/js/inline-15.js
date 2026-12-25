
(()=>{
  const $=id=>document.getElementById(id);
  const safeRead=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}};
  const labels={reading:'Currently reading',completed:'Completed',paused:'On hold',plan:'Plan to read'};
  const library=$('favorites');
  if(library){
    const tabs=library.querySelector('.library-tabs');
    const panel=document.createElement('div');panel.id='orionStatusPanel';panel.hidden=true;
    panel.innerHTML='<div class="orion-status-toolbar"><label for="orionStatusFilter">Reading status</label><select id="orionStatusFilter"><option value="all">All statuses</option><option value="reading">Currently reading</option><option value="completed">Completed</option><option value="plan">Plan to read</option><option value="paused">On hold</option></select></div><div id="orionStatusList"></div><p id="orionStatusEmpty" class="muted" hidden>No comics in this status yet. Set a status from a comic details page.</p>';
    if(tabs){const b=document.createElement('button');b.className='library-tab';b.dataset.tab='status';b.textContent='Reading status';tabs.appendChild(b);library.insertBefore(panel,tabs.nextElementSibling);
      b.addEventListener('click',()=>switchTab('status'));tabs.querySelectorAll('[data-tab]').forEach(x=>{if(x.dataset.tab!=='status')x.addEventListener('click',()=>switchTab(x.dataset.tab))});
    }
    function switchTab(which){tabs.querySelectorAll('.library-tab').forEach(x=>x.classList.toggle('active',x.dataset.tab===which));$('bookmarksPanel').hidden=which!=='bookmarks';$('historyPanel').hidden=which!=='history';panel.hidden=which!=='status';if(which==='status')renderStatuses()}
    $('orionStatusFilter').addEventListener('change',renderStatuses);
    function renderStatuses(){
      const statuses=safeRead('orionStatuses',{}),progress=safeRead('orionProgress',{}),history=safeRead('orionHistory',[]),filter=$('orionStatusFilter').value;
      const items=Object.entries(statuses).filter(([i,status])=>status&&status!=='none'&&(filter==='all'||filter===status));
      $('orionStatusList').innerHTML=items.map(([idx,status])=>{
        const i=Number(idx),w=works[i];if(!w)return '';const h=history.find(x=>x.title===w[0]);const ch=h?.chapter||'Not started';const p=progress[w[0]+'::'+ch];const pct=p?Math.round((p.ratio||0)*100):0;
        return `<article class="orion-status-row"><div class="orion-status-cover">${String(w[2]||'ORION').slice(0,3)}</div><div class="orion-status-copy"><b>${escapeText(w[0])}</b><span class="orion-status-pill">${labels[status]||status}</span><small>${escapeText(ch)}</small><div class="orion-status-track"><i style="width:${pct}%"></i></div></div><button class="secondary" type="button" data-open-work="${i}">Open</button></article>`;
      }).join('');
      $('orionStatusEmpty').hidden=items.length>0;
      $('orionStatusList').querySelectorAll('[data-open-work]').forEach(b=>b.addEventListener('click',()=>{const i=Number(b.dataset.openWork);if(works[i]){detailTitle.textContent=works[i][0];show('detail')}}));
    }
    function escapeText(v){return String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
    const oldRender=window.render;if(typeof oldRender==='function')window.render=function(){const r=oldRender.apply(this,arguments);if(!panel.hidden)renderStatuses();return r};
    $('seriesStatus')?.addEventListener('change',renderStatuses);
    const statusSelectObserver=new MutationObserver(()=>{if($('seriesStatus'))$('seriesStatus').addEventListener('change',renderStatuses)});
    statusSelectObserver.observe($('detail'),{childList:true,subtree:true});
    const stStyle=document.createElement('style');stStyle.textContent=`
      .orion-status-toolbar{display:flex;align-items:center;justify-content:space-between;gap:12px;margin:14px 0;color:var(--muted)}
      .orion-status-toolbar select{max-width:220px;background:var(--panel);color:var(--txt);border:1px solid var(--line);border-radius:9px;padding:9px}
      .orion-status-row{display:grid;grid-template-columns:58px minmax(0,1fr) auto;align-items:center;gap:12px;padding:12px 0;border-bottom:1px solid var(--line)}
      .orion-status-cover{height:72px;border-radius:8px;display:grid;place-items:center;background:linear-gradient(145deg,var(--orion-pink,#ed167d),#211522);font-weight:900;color:white}
      .orion-status-copy{display:flex;min-width:0;flex-direction:column;gap:5px}.orion-status-copy b{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.orion-status-copy small{color:var(--muted)}
      .orion-status-pill{align-self:flex-start;padding:3px 8px;border-radius:20px;background:color-mix(in srgb,var(--orion-pink,#ed167d) 17%,transparent);color:var(--orion-pink,#ed167d);font-size:11px}
      .orion-status-track{height:4px;background:var(--line);border-radius:8px;overflow:hidden}.orion-status-track i{display:block;height:100%;background:var(--orion-pink,#ed167d)}
      @media(max-width:520px){.orion-status-row{grid-template-columns:48px minmax(0,1fr)}.orion-status-row>button{grid-column:2;justify-self:start}.orion-status-cover{height:62px}}
    `;document.head.appendChild(stStyle);
  }

  // Persist vertical reading position as well as the selected page/mode on every meaningful reader change.
  const stateKey='orionLastSessionV2';
  const save=()=>{try{const active=$('reader')?.classList.contains('active');if(!active)return;const st={view:'reader',title:$('readerTitle')?.textContent||$('detailTitle')?.textContent||'',chapter:$('chapter')?.selectedIndex??0,page:window.__orionCurrentPage||0,scrollY:window.scrollY||0,mode:$('mode')?.value||'vertical',time:Date.now()};localStorage.setItem(stateKey,JSON.stringify(st))}catch{}};
  let saveTimer=0;window.addEventListener('scroll',()=>{if($('reader')?.classList.contains('active')){clearTimeout(saveTimer);saveTimer=setTimeout(save,250)}},{passive:true});
  ['chapter','mode'].forEach(id=>$(id)?.addEventListener('change',()=>setTimeout(save,50)));
  const oldNav=window.navigate;if(typeof oldNav==='function')window.navigate=function(){const r=oldNav.apply(this,arguments);save();preloadAround();return r};
  const oldUpdate=window.updatePage;if(typeof oldUpdate==='function')window.updatePage=function(){const r=oldUpdate.apply(this,arguments);save();preloadAround();return r};
  const oldShow=window.show;if(typeof oldShow==='function')window.show=function(id){const r=oldShow.apply(this,arguments);if(id==='reader')setTimeout(save,80);return r};
  window.addEventListener('pagehide',save);

  // Reader image loading: decode asynchronously, defer off-screen pages and prefetch only adjacent pages.
  function optimizeReaderImages(){const imgs=[...($('lecteur')?.querySelectorAll('img')||[])];imgs.forEach((img,i)=>{img.decoding='async';img.loading=(i===0||i===(window.__orionCurrentPage||0))?'eager':'lazy';if(i===0||i===(window.__orionCurrentPage||0))img.fetchPriority='high'});preloadAround()}
  function preloadAround(){const imgs=[...($('lecteur')?.querySelectorAll('img')||[])],current=Number(window.__orionCurrentPage)||0;[current-1,current+1].forEach(i=>{const src=imgs[i]?.currentSrc||imgs[i]?.src;if(src){const im=new Image();im.decoding='async';im.src=src}});imgs.forEach((img,i)=>{if(i===current||i===current+1){img.loading='eager';img.fetchPriority=i===current?'high':'auto'}else img.loading='lazy'})}
  const oldDraw=window.draw;if(typeof oldDraw==='function')window.draw=function(){const r=oldDraw.apply(this,arguments);optimizeReaderImages();return r};
  const reader=$('lecteur');if(reader){new MutationObserver(()=>optimizeReaderImages()).observe(reader,{childList:true});optimizeReaderImages()}
})();
