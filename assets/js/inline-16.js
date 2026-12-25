
(()=>{
  'use strict';
  const $=id=>document.getElementById(id);
  const safe=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}};
  const save=(key,value)=>localStorage.setItem(key,JSON.stringify(value));
  const state={
    chapterRead:safe('labChapterRead',{}),
    notify:safe('labNotify',{enabled:true,favoritesOnly:true}),
    home:safe('labHome',{resume:true,popular:true,latest:true,favorites:true}),
    reader:safe('labReader',{background:'#08090d',gap:0}),
    last:safe('labLastRead',null)
  };
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const getIndex=()=>Math.max(0,works.findIndex(w=>w[0]===($('detailTitle')?.textContent||'')));
  const getChapter=()=>$('chapter')?.value||'Chapter 01';
  const chaptersFor=i=>Math.max(1,parseInt(String(works[i]?.[1]||'Chapter 1').replace(/\D/g,''),10)||1);
  const progressFor=title=>{const h=readingHistory.find(x=>x.title===title);if(!h)return 0;const i=works.findIndex(w=>w[0]===title),n=parseInt(String(h.chapter).replace(/\D/g,''),10)||1;return Math.min(100,Math.round(n/chaptersFor(Math.max(0,i))*100))};

  // Prototype parallèle : espace de reprise de lecture.
  const home=$('home');
  const resume=document.createElement('section');resume.className='home-section lab-resume';resume.id='labResumeSection';resume.innerHTML='<div class="head"><h2>Continue Reading</h2><span class="lab-kicker">YOUR PROGRESS</span></div><div id="labResumeContent"></div>';
  const hero=home?.querySelector('.hero');if(hero)hero.insertAdjacentElement('afterend',resume);
  function renderResume(){const box=$('labResumeContent');if(!box)return;const list=readingHistory.filter(x=>works.some(w=>w[0]===x.title)).sort((a,b)=>(b.time||0)-(a.time||0));if(!list.length){box.innerHTML='<p class="lab-empty">Your reading progress will appear here after you open a chapter.</p>';return}box.innerHTML=list.slice(0,3).map(h=>{const i=works.findIndex(w=>w[0]===h.title),pct=progressFor(h.title);return `<article class="lab-resume-card"><div class="lab-mini-cover">${esc(works[i][2])}</div><div class="lab-resume-main"><b>${esc(h.title)}</b><small>${esc(h.chapter)} · ${pct}% estimated progress</small><div class="lab-progress"><i style="width:${pct}%"></i></div></div><button class="primary" onclick="labContinue(${i},${parseInt(String(h.chapter).replace(/\D/g,''),10)||1})">Continue</button></article>`}).join('')}
  window.labContinue=(i,n)=>{if(!works[i])return;detailTitle.textContent=works[i][0];fiche();openChapter(n)};

  // Chapter read states are handled without bulk actions or per-chapter action buttons.
  const oldFiche=window.fiche;
  window.fiche=function(){oldFiche.apply(this,arguments)};
  const oldOpenChapter=window.openChapter;
  window.openChapter=function(n){const i=getIndex(),title=works[i]?.[0]||'';state.last={title,chapter:n,time:Date.now()};save('labLastRead',state.last);oldOpenChapter.apply(this,arguments);renderResume()};

  // Autocomplete local, sans service externe.
  const search=$('search');if(search){const pop=document.createElement('div');pop.id='labSuggestions';pop.className='lab-suggestions';search.insertAdjacentElement('afterend',pop);search.setAttribute('autocomplete','off');search.addEventListener('input',()=>{const q=search.value.trim().toLowerCase();if(!q){pop.hidden=true;return}const hits=works.map((w,i)=>({w,i})).filter(x=>x.w[0].toLowerCase().includes(q)||workMeta[x.i].genres.some(g=>g.toLowerCase().includes(q))).slice(0,5);pop.innerHTML=hits.map(x=>`<button type="button" onclick="labPickSearch(${x.i})"><b>${esc(x.w[0])}</b><small>${esc(workMeta[x.i].genres.join(' · '))}</small></button>`).join('');pop.hidden=!hits.length});document.addEventListener('click',e=>{if(!e.target.closest('#searchRow'))pop.hidden=true})}
  window.labPickSearch=i=>{if(!works[i])return;search.value=works[i][0];$('labSuggestions').hidden=true;show('detail');detailTitle.textContent=works[i][0];fiche()};

  // Personnalisation du lecteur (fond + espacement).
  const readerTools=$('readerTools');if(readerTools&&!$('labReaderSettings')){const wrap=document.createElement('div');wrap.className='lab-reader-settings';wrap.innerHTML='<button type="button" class="secondary" id="labReaderSettings">Reader display</button><div id="labReaderPanel" hidden><label>Background <input id="labReaderBg" type="color"></label><label>Page gap <input id="labReaderGap" type="range" min="0" max="32" value="0"></label><button class="plain" id="labReaderReset">Reset</button></div>';readerTools.appendChild(wrap);const apply=()=>{document.documentElement.style.setProperty('--lab-reader-bg',state.reader.background);document.documentElement.style.setProperty('--lab-reader-gap',state.reader.gap+'px');$('labReaderBg').value=state.reader.background;$('labReaderGap').value=state.reader.gap};$('labReaderSettings').onclick=()=>$('labReaderPanel').hidden=!$('labReaderPanel').hidden;$('labReaderBg').oninput=e=>{state.reader.background=e.target.value;save('labReader',state.reader);apply()};$('labReaderGap').oninput=e=>{state.reader.gap=+e.target.value;save('labReader',state.reader);apply()};$('labReaderReset').onclick=()=>{state.reader={background:'#08090d',gap:0};save('labReader',state.reader);apply()};apply()}

  // Préférences de notifications locales et personnalisation de l'accueil.
  const drawer=$('sideDrawer');if(drawer){const b=document.createElement('button');b.className='drawer-item';b.innerHTML='<span class="drawer-icon">✦</span> Feature Lab settings';b.onclick=()=>{toggleMenu(false);$('labSettings').hidden=false;show('labSettings')};drawer.appendChild(b)}
  const settings=document.createElement('section');settings.id='labSettings';settings.className='view';settings.innerHTML=`<div class="head"><div><h2>Feature Lab</h2><small class="muted">Experimental features · Separate prototype</small></div><button class="secondary" onclick="show('home')">← Back home</button></div><div class="lab-settings-grid"><section class="lab-setting-card"><h3>Homepage layout</h3><p class="muted">Choose which sections appear on the home page.</p>${[['resume','Continue Reading'],['popular','Popular Comics'],['latest','Latest Update'],['favorites','Your Favorites']].map(([k,v])=>`<label class="lab-toggle"><input type="checkbox" data-home="${k}" ${state.home[k]?'checked':''}> ${v}</label>`).join('')}</section><section class="lab-setting-card"><h3>Chapter notifications</h3><p class="muted">Prototype-only preferences. Real alerts need a chapter update source.</p><label class="lab-toggle"><input type="checkbox" id="labNotifyEnabled" ${state.notify.enabled?'checked':''}> Enable notifications</label><label class="lab-toggle"><input type="checkbox" id="labNotifyFavorites" ${state.notify.favoritesOnly?'checked':''}> Followed comics only</label><p class="lab-note">No push notifications are sent by this offline prototype.</p></section><section class="lab-setting-card"><h3>Library tools</h3><p class="muted">Favorites, reading history and personal ratings are stored on this device.</p><button class="secondary" onclick="show('favorites')">Open library</button></section><section class="lab-setting-card"><h3>Data and privacy</h3><p class="muted">This is a local prototype. No account sync or shared ratings are active.</p><button class="secondary" id="labResetPrefs">Reset settings</button></section></div>`;document.querySelector('main.wrap')?.appendChild(settings);
  settings.querySelectorAll('[data-home]').forEach(input=>input.onchange=()=>{state.home[input.dataset.home]=input.checked;save('labHome',state.home);applyHome()});$('labNotifyEnabled').onchange=e=>{state.notify.enabled=e.target.checked;save('labNotify',state.notify)};$('labNotifyFavorites').onchange=e=>{state.notify.favoritesOnly=e.target.checked;save('labNotify',state.notify)};$('labResetPrefs').onclick=()=>{state.home={resume:true,popular:true,latest:true,favorites:true};state.notify={enabled:true,favoritesOnly:true};state.reader={background:'#08090d',gap:0};state.chapterRead={};save('labHome',state.home);save('labNotify',state.notify);save('labReader',state.reader);save('labChapterRead',state.chapterRead);location.reload()};
  function applyHome(){const map={resume:'labResumeSection',popular:null,latest:null,favorites:null};Object.entries(state.home).forEach(([k,on])=>{let el=map[k]&&$(map[k]);if(!el&&k==='popular')el=home.querySelector('.home-section:has(#popularGrid)');if(!el&&k==='latest')el=home.querySelector('.home-section:has(#updates)');if(!el&&k==='favorites')el=home.querySelector('.home-section:has(#homeFavoritesGrid)');if(el)el.hidden=!on})}
  applyHome();

  // État de suivi dans les notifications (démonstration uniquement).
  const notifButton=document.querySelector('.notify-btn');if(notifButton){const oldClick=notifButton.onclick;notifButton.addEventListener('click',()=>{if(!state.notify.enabled)setTimeout(()=>{const body=$('modalBody');if(body)body.insertAdjacentHTML('afterbegin','<p class="lab-note">Notifications are disabled in Feature Lab settings.</p>')},0)})}

  // Mise à jour de l'espace de reprise lorsque l'historique change.
  const oldRender=window.render;window.render=function(){oldRender.apply(this,arguments);renderResume()};renderResume();
})();

