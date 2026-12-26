
/* ORION 2.0 — amélioration progressive du prototype original */
(()=>{
  const $=id=>document.getElementById(id);
  const safeRead=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}};
  let statuses=safeRead('orionStatuses',{}), progress=safeRead('orionProgress',{}), notices=safeRead('orionNotices',[]), theme=safeRead('orionTheme',{accent:'#ed167d',glow:'#8d48ff',intensity:0});
  theme=window.OrionBackupSecurity.sanitizeTheme(theme);
  /* Keep the default palette aligned with the first reference screenshot. */
  if(theme.accent?.toLowerCase()==='#a855f7' && theme.glow?.toLowerCase()==='#a855f7' && Number(theme.intensity||0)===0){
    theme={...theme,accent:'#ed167d',glow:'#8d48ff'};
    try{localStorage.setItem('orionTheme',JSON.stringify(theme))}catch{}
  }
  if(typeof theme.intensity!=='number') theme.intensity=0;
  const style=document.createElement('style');
  style.textContent=`
  :root{--orion-pink:${theme.accent};--orion-glow:${theme.glow};--glow-strength:${theme.intensity/100};--glow-alpha:${theme.intensity}%;--accent:var(--orion-pink)}
  body{background:radial-gradient(ellipse at 50% -20%,#211326 0%,#090909 48%);}
  .wrap{max-width:1320px;margin-top:30px}
  .orion-header{box-shadow:0 10px 35px #0007}
  .orion-header .brand span{color:var(--orion-pink)}
  /* Ensure every remaining hard-coded pink accent follows the selected theme. */
  .search-row button,
  .card-save.saved,
  #favoriteCount,
  .favorite-count {
    background:var(--orion-pink) !important;
    border-color:var(--orion-pink) !important;
    color:#fff !important;
  }
  .search-row button:hover,
  .card-save.saved:hover {
    filter:brightness(1.08);
  }
  .orion-header .brand span {
    text-shadow:0 0 calc(var(--glow-strength) * 5px)
      color-mix(in srgb,var(--orion-pink) calc(var(--glow-strength) * 28%),transparent);
  }
  .hero{position:relative;overflow:hidden;border-color:#493044;background:linear-gradient(115deg,#20111e 0%,#15131c 56%,#111b20 100%);box-shadow:0 18px 55px #0005}
  .hero:after{content:'ϟ';position:absolute;right:4%;top:-45px;font-size:230px;line-height:1;color:#ed167d12;font-weight:1000;pointer-events:none}
  .hero>*{position:relative;z-index:1}.hero .primary{background:var(--orion-pink);color:#fff;box-shadow:0 7px 24px #ed167d40}
  .head{margin-top:34px}.head h2{letter-spacing:.1px}
  .card{border-radius:14px;background:linear-gradient(160deg,#19191f,#101014);transition:transform .2s,border-color .2s,box-shadow .2s;border-color:#29262e}
  .card:hover{transform:translateY(-5px);border-color:#8e3b70;box-shadow:0 15px 35px #0008}
  .cover{position:relative;height:220px;background-image:linear-gradient(0deg,#09090be8,transparent 65%),linear-gradient(145deg,#36566b,#171b2a);}
  .card:nth-child(2) .cover{background-image:linear-gradient(0deg,#09090be8,transparent 65%),linear-gradient(145deg,#654b39,#171b2a)}
  .card:nth-child(3) .cover{background-image:linear-gradient(0deg,#09090be8,transparent 65%),linear-gradient(145deg,#28585a,#171b2a)}
  .card:nth-child(4) .cover{background-image:linear-gradient(0deg,#09090be8,transparent 65%),linear-gradient(145deg,#554675,#171b2a)}
  .info{padding:13px}.info strong{margin:5px 0}
  .tag{color:#ffd5e9;background:#4b1734;border:1px solid #79345a}
  .feature-panel{background:linear-gradient(145deg,#17151c,#101014);border:1px solid #302a35;border-radius:14px;padding:17px;margin:20px 0}
  .feature-panel h3{margin:0 0 12px;font-size:17px}.continue-card{display:grid;grid-template-columns:76px 1fr auto;align-items:center;gap:14px;padding:12px;background:#0e0e12;border:1px solid #302a35;border-radius:11px;margin:8px 0}
  .mini-cover{height:88px;border-radius:8px;display:grid;place-items:center;font-weight:900;background:linear-gradient(145deg,#58334f,#15151c)}
  .progress-track{height:6px;background:#302b34;border-radius:9px;overflow:hidden;margin:8px 0}.progress-fill{height:100%;background:linear-gradient(90deg,var(--orion-pink),var(--orion-glow));border-radius:9px}
  .recommend-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}
  .recommend-item{background:#111116;border:1px solid #302a35;border-radius:10px;padding:13px;cursor:pointer}.recommend-item:hover{border-color:var(--orion-pink)}
  .status-select{max-width:220px;margin:10px 0;border-color:color-mix(in srgb,var(--orion-pink,#ed167d) 42%,#303030)}.status-select:focus{outline:none;border-color:var(--orion-pink,#ed167d);box-shadow:0 0 0 2px color-mix(in srgb,var(--orion-pink,#ed167d) 18%,transparent)}.pill-status{display:inline-flex;border:1px solid color-mix(in srgb,var(--orion-pink,#ed167d) 65%,#303030);background:color-mix(in srgb,var(--orion-pink,#ed167d) 22%,#141219);color:#fff;padding:4px 9px;border-radius:30px;font-size:11px}
  .notify-btn{position:relative}.notify-dot{position:absolute;right:4px;top:4px;width:9px;height:9px;border-radius:50%;background:var(--orion-pink);border:2px solid #171717}
  .orion-modal{position:fixed;z-index:80;inset:0;background:#000b;display:grid;place-items:center;padding:18px}.orion-modal[hidden]{display:none}.orion-modal-card{width:min(540px,100%);max-height:82vh;overflow:auto;background:#121116;border:1px solid #453344;border-radius:16px;padding:20px;box-shadow:0 25px 80px #000b}
  .orion-modal-card h2{margin:0 0 14px}.notice-row{padding:12px 0;border-bottom:1px solid #302a35}.notice-row:last-child{border:0}
  .reader-progress{height:3px;position:sticky;top:0;z-index:25;background:#29232d}.reader-progress>i{display:block;height:100%;width:0;background:linear-gradient(90deg,var(--orion-pink),var(--orion-glow))}
  .detail{border-radius:15px;border-color:#38303b}.detailcover{border-radius:10px;background:linear-gradient(145deg,#50334e,#17151d)}
  .secondary:hover,.plain:hover{border-color:var(--orion-pink);color:#fff}
  .primary{background:var(--orion-pink);color:#fff}
  /* Glow raffiné : halo court, discret et progressif, sans grandes nappes lumineuses. */
  .primary,.hero .primary,.appearance-actions .primary,
  .search-row button,.vio,.fiche .big,#fLast,#fFirst,
  #fList button,#panel button,#readerTools button,#readerTools select {
    transition: box-shadow .22s ease, border-color .22s ease, filter .22s ease;
    box-shadow:
      0 0 calc(var(--glow-strength) * 13px) color-mix(in srgb,var(--orion-glow) calc(var(--glow-strength) * 24%),transparent),
      0 2px calc(var(--glow-strength) * 7px) color-mix(in srgb,var(--orion-pink) calc(var(--glow-strength) * 18%),transparent);
  }
  .primary:hover,.hero .primary:hover,.appearance-actions .primary:hover,
  .search-row button:hover,.vio:hover,.fiche .big:hover,
  #fLast:hover,#fFirst:hover,#fList button:hover,
  #panel button:hover,#readerTools button:hover,#readerTools select:hover {
    border-color:color-mix(in srgb,var(--orion-pink) 65%,white);
    filter:brightness(1.045);
    box-shadow:
      0 0 calc(var(--glow-strength) * 16px) color-mix(in srgb,var(--orion-glow) calc(var(--glow-strength) * 27%),transparent),
      0 3px calc(var(--glow-strength) * 9px) color-mix(in srgb,var(--orion-pink) calc(var(--glow-strength) * 21%),transparent);
  }
  /* Les lignes de chapitres gardent une séparation nette : pas de halo sous chaque carte. */
  #fList button {
    box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--orion-pink) calc(var(--glow-strength) * 16%),transparent) !important;
  }
  #fList button:hover {
    box-shadow:
      inset 0 0 0 1px color-mix(in srgb,var(--orion-pink) calc(var(--glow-strength) * 48%),transparent),
      0 0 calc(var(--glow-strength) * 8px) color-mix(in srgb,var(--orion-glow) calc(var(--glow-strength) * 13%),transparent) !important;
  }
  #panel button.on {
    border-color:var(--orion-pink);
    box-shadow:
      inset 0 0 0 1px color-mix(in srgb,var(--orion-pink) 24%,transparent),
      0 0 calc(var(--glow-strength) * 12px) color-mix(in srgb,var(--orion-glow) calc(var(--glow-strength) * 20%),transparent) !important;
  }
  .card:hover,.recommend-item:hover,.theme-swatch.selected {
    box-shadow:0 10px 24px #0007,
      0 0 calc(var(--glow-strength) * 10px) color-mix(in srgb,var(--orion-glow) calc(var(--glow-strength) * 14%),transparent);
  }
  .preview-dot {
    box-shadow:0 0 calc(var(--glow-strength) * 9px) color-mix(in srgb,var(--orion-glow) calc(var(--glow-strength) * 28%),transparent);
  }
  .preview-cover {
    box-shadow:0 5px calc(var(--glow-strength) * 13px) color-mix(in srgb,var(--orion-glow) calc(var(--glow-strength) * 20%),transparent);
  }
  .progress-fill,.reader-progress>i {
    filter:drop-shadow(0 0 calc(var(--glow-strength) * 5px) color-mix(in srgb,var(--orion-glow) calc(var(--glow-strength) * 35%),transparent));
  }
  .orion-header .brand {transition:text-shadow .22s ease,filter .22s ease}
  .orion-header .brand span {
    color:var(--orion-pink);
    text-shadow:0 0 calc(var(--glow-strength) * 5px) color-mix(in srgb,var(--orion-pink) calc(var(--glow-strength) * 30%),transparent);
  }
  .search-row .search {
    border:1px solid color-mix(in srgb,var(--orion-pink) 30%,#303030);
    background:linear-gradient(135deg,color-mix(in srgb,var(--orion-pink) 5%,#192130),#192130);
    transition:border-color .22s,box-shadow .22s,background .22s;
  }
  .search-row .search:focus {
    outline:none;border-color:var(--orion-pink);
    box-shadow:0 0 calc(var(--glow-strength) * 12px) color-mix(in srgb,var(--orion-glow) calc(var(--glow-strength) * 20%),transparent);
  }
  .orion-header .round-action[aria-label="Search"]{transition:box-shadow .2s,border-color .2s}
  .orion-header .round-action[aria-label="Search"]:hover{border-color:var(--orion-pink);box-shadow:0 0 calc(var(--glow-strength)*25px) color-mix(in srgb,var(--orion-glow) var(--glow-alpha),transparent)}
  @media(max-width:700px){.cover{height:175px}.continue-card{grid-template-columns:60px 1fr}.continue-card .secondary{grid-column:2}.mini-cover{height:75px}.recommend-grid{grid-template-columns:1fr}}

  .orion-modal{backdrop-filter:blur(14px);background:rgba(4,4,8,.78);padding:22px}
  .orion-modal-card{width:min(540px,100%);max-height:min(88vh,760px);overflow:auto;border:1px solid #ffffff16!important;border-radius:24px!important;background:linear-gradient(155deg,#211b25,#111116 68%)!important;box-shadow:0 28px 100px #000b,0 0 55px #ed167d12!important;padding:25px!important}
  .orion-modal-card #modalTitle{font-size:22px;letter-spacing:-.5px;margin:0;font-weight:750}
  .orion-modal-card #modalClose{border-radius:12px;padding:9px 13px;border:1px solid #ffffff18;background:#ffffff08;color:#d8d0dc}
  .appearance-intro{display:flex;align-items:center;gap:14px;padding:17px;margin:18px 0 20px;border:1px solid #ffffff0d;border-radius:17px;background:linear-gradient(110deg,#ed167d18,#ffffff04)}
  .appearance-symbol{display:grid;place-items:center;width:46px;height:46px;flex:0 0 46px;border-radius:14px;background:var(--orion-pink);color:white;font-size:23px;box-shadow:0 8px 25px color-mix(in srgb,var(--orion-pink) var(--glow-alpha),transparent)}
  .appearance-intro strong{font-size:15px;color:#fff}.appearance-intro p{margin:4px 0 0;color:#a9a0ad;font-size:12px;line-height:1.5}
  .appearance-section{padding:17px 0;border-top:1px solid #ffffff10}.appearance-heading{display:flex;flex-direction:column;gap:4px;margin-bottom:14px}.appearance-heading span{font-size:13px;font-weight:700;color:#f5eff6}.appearance-heading small{font-size:11px;color:#918795}
  .theme-swatches{display:flex;align-items:center;gap:12px;flex-wrap:wrap}.theme-swatch{width:34px;height:34px;border:3px solid #27212b;border-radius:50%;background:var(--swatch);box-shadow:inset 0 0 0 1px #ffffff38;cursor:pointer;transition:transform .18s,border-color .18s}.theme-swatch:hover{transform:scale(1.1)}.theme-swatch.selected{border-color:#fff;outline:2px solid var(--swatch);outline-offset:2px}
  .custom-color{position:relative;width:34px;height:34px;display:grid;place-items:center;border:1px dashed #756879;border-radius:50%;color:#eee;cursor:pointer;overflow:hidden}.custom-color input{position:absolute;inset:-8px;width:50px;height:50px;opacity:0;cursor:pointer}.custom-color span{font-size:21px;pointer-events:none}
  .glow-control{display:flex;align-items:center;gap:12px;color:#a99eae;font-size:11px}.glow-control input[type=color]{width:40px;height:34px;padding:3px;border:1px solid #ffffff20;border-radius:10px;background:#ffffff0b;cursor:pointer}.glow-control span:last-child{margin-left:auto}.glow-range{display:grid;grid-template-columns:1fr auto;align-items:center;gap:10px;margin-top:14px}.glow-range input{grid-column:1/-1;width:100%;accent-color:var(--orion-pink);cursor:pointer}.glow-range output{font-size:12px;font-weight:750;color:#fff;min-width:42px;text-align:right}.glow-scale{display:flex;justify-content:space-between;color:#817785;font-size:10px}
  .appearance-preview{margin:15px 0 20px;padding:15px;border:1px solid #ffffff12;border-radius:16px;background:radial-gradient(ellipse at 5% 0%,color-mix(in srgb,var(--orion-pink) 17%,transparent),transparent 65%),#141219}.preview-top{display:flex;justify-content:space-between;align-items:center;color:#918795;font-size:9px;font-weight:800;letter-spacing:1.5px}.preview-dot{width:7px;height:7px;border-radius:50%;background:var(--orion-pink);box-shadow:0 0 12px var(--orion-pink)}.preview-content{display:flex;align-items:center;gap:13px;margin-top:15px}.preview-cover{width:55px;height:68px;display:grid;place-items:center;border-radius:9px;background:linear-gradient(145deg,var(--orion-pink),#211522 78%);font-size:30px;color:#fff;box-shadow:0 8px 24px color-mix(in srgb,var(--orion-pink) 22%,transparent)}.preview-copy{display:flex;flex-direction:column;gap:5px}.preview-copy b{font-size:13px;color:#f7f2f8}.preview-copy small{font-size:10px;color:#a79aaa}.preview-pill{align-self:flex-start;margin-top:4px;padding:5px 9px;border-radius:7px;background:var(--orion-pink);color:#fff;font-size:9px;font-weight:700}
  .appearance-actions{display:flex;justify-content:flex-end;gap:10px;padding-top:15px;border-top:1px solid #ffffff10}.appearance-actions button{min-height:42px;border-radius:12px;padding:0 16px}.appearance-actions .primary{background:var(--orion-pink);border-color:transparent;color:#fff;box-shadow:0 7px 22px color-mix(in srgb,var(--orion-pink) 28%,transparent)}.appearance-actions .primary span{margin-left:9px}
  @media(max-width:520px){.orion-modal{padding:12px}.orion-modal-card{padding:18px!important;border-radius:19px!important}.theme-swatches{gap:11px}}
  `;
  document.head.appendChild(style);

  // Les sections Continue Reading et Picked for You ont été retirées de l'accueil.
  const header=document.querySelector('.orion-header .top');
  if(header){
    const notif=document.createElement('button');notif.className='square-action notify-btn';notif.setAttribute('aria-label','Notifications');notif.innerHTML='<svg viewBox="0 0 24 24"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/></svg><i class="notify-dot"></i>';notif.onclick=()=>openModal('notifications');header.insertBefore(notif,header.querySelector('.header-spacer'));
  }
  const modal=document.createElement('div');modal.className='orion-modal';modal.hidden=true;modal.id='orionModal';modal.innerHTML='<div class="orion-modal-card"><div style="display:flex;justify-content:space-between;align-items:center;gap:12px"><h2 id="modalTitle">ORION</h2><button class="secondary" id="modalClose">Close ✕</button></div><div id="modalBody"></div></div>';document.body.appendChild(modal);
  $('modalClose').onclick=()=>modal.hidden=true;modal.addEventListener('click',e=>{if(e.target===modal)modal.hidden=true});
  function openModal(which){modal.hidden=false;if(which==='notifications'){
    $('modalTitle').textContent='Notifications';
    $('modalBody').innerHTML=(notices.length?notices.map(n=>`<div class="notice-row"><b>${escapeHtml(n.title)}</b><p class="muted" style="margin:4px 0">${escapeHtml(n.text)}</p><small>${new Date(n.time).toLocaleString('en-US')}</small></div>`).join(''):'<p class="muted">You are all caught up. New chapter alerts will appear here when updates are added to your library.</p>')+'<button class="secondary" id="clearNotices">Clear notifications</button>';
    $('clearNotices').onclick=()=>{notices=[];localStorage.setItem('orionNotices','[]');openModal('notifications');updateNoticeDot()};
  }else{
    $('modalTitle').textContent='Appearance settings';
    $('modalBody').innerHTML=`
      <div class="appearance-intro"><span class="appearance-symbol">✦</span><div><strong>Make ORION yours</strong><p>Adjust the colors and atmosphere of your reading space.</p></div></div>
      <section class="appearance-section"><div class="appearance-heading"><span>Accent color</span><small>Choose your signature color</small></div>
        <div class="theme-swatches" id="themeSwatches">
          <button type="button" class="theme-swatch" data-color="#ed167d" style="--swatch:#ed167d" aria-label="Orion pink"></button>
          <button type="button" class="theme-swatch" data-color="#a855f7" style="--swatch:#a855f7" aria-label="Violet"></button>
          <button type="button" class="theme-swatch" data-color="#528bff" style="--swatch:#528bff" aria-label="Blue"></button>
          <button type="button" class="theme-swatch" data-color="#22b8a5" style="--swatch:#22b8a5" aria-label="Teal"></button>
          <button type="button" class="theme-swatch" data-color="#e6a23c" style="--swatch:#e6a23c" aria-label="Amber"></button>
          <label class="custom-color" title="Custom color"><input id="accentPicker" type="color" value="${theme.accent}"><span>＋</span></label>
        </div>
      </section>
      <section class="appearance-section"><div class="appearance-heading"><span>Glow intensity</span><small>Set the ambient highlight</small></div>
        <div class="glow-control"><span>Glow color</span><input id="glowPicker" type="color" value="${theme.glow}" aria-label="Glow color"><span>Choose color</span></div>
        <div class="glow-range"><label for="glowIntensity">Glow power</label><output id="glowValue">${theme.intensity}%</output><input id="glowIntensity" type="range" min="0" max="100" step="1" value="${theme.intensity}" aria-label="Glow intensity"><div class="glow-scale"><span>Off</span><span>Subtle</span><span>Strong</span></div></div>
      </section>
      <div class="appearance-preview"><div class="preview-top"><span>LIVE PREVIEW</span><span class="preview-dot"></span></div><div class="preview-content"><div class="preview-cover">ϟ</div><div class="preview-copy"><b>Your reading space</b><small>Personalized for you</small><span class="preview-pill">Explore library</span></div></div></div>
      <div class="appearance-actions"><button class="secondary" id="resetTheme" type="button">Reset</button><button class="primary" id="saveTheme" type="button">Save changes <span>→</span></button></div>`;
    const accentInput=$('accentPicker'),glowInput=$('glowPicker'),intensityInput=$('glowIntensity');
    const preview=()=>{const a=accentInput.value,n=Number(intensityInput.value);document.documentElement.style.setProperty('--orion-pink',a);document.documentElement.style.setProperty('--orion-glow',glowInput.value);document.documentElement.style.setProperty('--glow-strength',String(n/100));document.documentElement.style.setProperty('--glow-alpha',n+'%');$('glowValue').textContent=n+'%';$('themeSwatches').querySelectorAll('.theme-swatch').forEach(b=>b.classList.toggle('selected',b.dataset.color.toLowerCase()===a.toLowerCase()));};
    $('themeSwatches').querySelectorAll('.theme-swatch').forEach(b=>b.onclick=()=>{accentInput.value=b.dataset.color;preview()});
    accentInput.oninput=preview;glowInput.oninput=preview;intensityInput.oninput=preview;preview();
    $('resetTheme').onclick=()=>{accentInput.value='#ed167d';glowInput.value='#8d48ff';intensityInput.value='0';preview()};
    $('saveTheme').onclick=()=>{theme={accent:accentInput.value,glow:glowInput.value,intensity:Number(intensityInput.value)};localStorage.setItem('orionTheme',JSON.stringify(theme));document.documentElement.style.setProperty('--orion-pink',theme.accent);document.documentElement.style.setProperty('--orion-glow',theme.glow);document.documentElement.style.setProperty('--glow-strength',String(theme.intensity/100));document.documentElement.style.setProperty('--glow-alpha',theme.intensity+'%');modal.hidden=true;notify('Appearance saved')};
  }}
  function escapeHtml(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
  function updateNoticeDot(){const dot=document.querySelector('.notify-dot');if(dot)dot.style.display=notices.length?'block':'none'}
  updateNoticeDot();

  // Le bouton paramètres est ajouté au menu lecteur existant.
  const drawer=$('sideDrawer');if(drawer){const settings=document.createElement('button');settings.className='drawer-item';settings.innerHTML='<span class="drawer-icon">⚙</span> Appearance settings';settings.onclick=()=>openModal('settings');drawer.appendChild(settings)}

  function totalChapters(i){return parseInt((works[i]?.[1]||'Chapter 1').replace(/\D/g,''),10)||1}
  function keyFor(title,chap){return title+'::'+chap}

  // Remplace l'enregistrement de l'historique pour conserver le dernier emplacement lu.
  const oldRecord=window.recordHistory;
  window.recordHistory=function(){
    const title=$('detailTitle')?.textContent||'Orion Chronicles',chap=$('chapter')?.value||'Chapter 01';
    const old=readingHistory.find(x=>x.title===title&&x.chapter===chap)||{};
    const max=Math.max(1,document.documentElement.scrollHeight-innerHeight);
    const ratio=$('reader')?.classList.contains('active')?Math.max(0,Math.min(1,window.scrollY/max)):(old.pageRatio||0);
    const entry={title,chapter:chap,time:Date.now(),pageRatio:ratio};
    readingHistory=[entry,...readingHistory.filter(x=>x.title!==title||x.chapter!==chap)].slice(0,100);
    try{localStorage.setItem('orionHistory',JSON.stringify(readingHistory))}catch(e){}
    render();
  };
  const oldOpenChapter=window.openChapter;
  window.openChapter=function(n){const title=$('detailTitle')?.textContent||'Orion Chronicles';const chap='Chapter '+String(n).padStart(2,'0');const saved=progress[keyFor(title,chap)];if($('chapter'))$('chapter').value=chap;show('reader');requestAnimationFrame(()=>{if(saved&&saved.scrollY)window.scrollTo(0,saved.scrollY);else window.scrollTo(0,0)});};
  // Sauvegarde de la progression pendant la lecture.
  let scrollTimer=0;
  window.addEventListener('scroll',()=>{if(!$('reader')?.classList.contains('active'))return;clearTimeout(scrollTimer);scrollTimer=setTimeout(()=>{
    const title=$('detailTitle')?.textContent||'Orion Chronicles',chap=$('chapter')?.value||'Chapter 01';const max=Math.max(1,document.documentElement.scrollHeight-innerHeight);const item={scrollY:window.scrollY,ratio:Math.max(0,Math.min(1,window.scrollY/max)),updated:Date.now()};progress[keyFor(title,chap)]=item;localStorage.setItem('orionProgress',JSON.stringify(progress));
    const h=readingHistory.find(x=>x.title===title&&x.chapter===chap);if(h){h.pageRatio=item.ratio;h.time=Date.now();localStorage.setItem('orionHistory',JSON.stringify(readingHistory))}
  },450)},{passive:true});
  const originalShow=window.show;
  window.show=function(id){originalShow(id);if(id==='reader')setTimeout(()=>{const title=$('detailTitle')?.textContent||'',chap=$('chapter')?.value||'Chapter 01',saved=progress[keyFor(title,chap)];if(saved&&saved.scrollY&&window.scrollY<saved.scrollY-100)window.scrollTo(0,saved.scrollY)},80);};

  // État de lecture / statut de série directement depuis la fiche.
  const detail=$('detail');if(detail){const statusWrap=document.createElement('div');statusWrap.style.margin='12px 0';statusWrap.innerHTML='<label class="muted" for="seriesStatus">My reading status</label><br><select id="seriesStatus" class="status-select"><option value="none">Not categorized</option><option value="reading">Currently reading</option><option value="completed">Completed</option><option value="paused">On hold</option><option value="plan">Plan to read</option></select><span id="statusBadge" class="pill-status" hidden></span>';$('fSyn').insertAdjacentElement('beforebegin',statusWrap);
    const oldFiche=window.fiche;window.fiche=function(){oldFiche();const i=Math.max(0,works.findIndex(w=>w[0]=== $('detailTitle').textContent));$('seriesStatus').value=statuses[i]||'none';$('statusBadge').hidden=!statuses[i]||statuses[i]==='none';$('statusBadge').textContent=({reading:'Currently reading',completed:'Completed',paused:'On hold',plan:'Plan to read'})[statuses[i]]||''};
    $('seriesStatus').addEventListener('change',()=>{const i=Math.max(0,works.findIndex(w=>w[0]===$('detailTitle').textContent));statuses[i]=$('seriesStatus').value;localStorage.setItem('orionStatuses',JSON.stringify(statuses));$('statusBadge').hidden=statuses[i]==='none';$('statusBadge').textContent=({reading:'Currently reading',completed:'Completed',paused:'On hold',plan:'Plan to read'})[statuses[i]]||'';notify('Reading status updated')});
  }
  // Notifications de démonstration : elles sont locales, les vrais flux exigent une source de chapitres.
  if(!notices.length){notices=[{title:'Welcome to ORION 2.0',text:'Your library, reading progress and appearance settings are saved on this device.',time:Date.now()}];localStorage.setItem('orionNotices',JSON.stringify(notices));updateNoticeDot()}
})();

