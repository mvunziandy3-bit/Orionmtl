
/* Settings : lecture, sauvegarde, confidentialité */
(()=>{const panel=document.getElementById('labSettings'),grid=panel?.querySelector('.lab-settings-grid');if(!grid)return;
const foot=panel.parentElement.querySelector(':scope > footer, :scope > .footer');if(foot)foot.before(panel);
panel.querySelector('h2').textContent='Settings';panel.querySelector('.head small').textContent='Your ORION preferences';document.title='ORION';
const items=[...document.querySelectorAll('.drawer-item')],look=items.find(b=>/Appearance/.test(b.textContent));
items.forEach(b=>{if(/Feature Lab/.test(b.textContent))b.innerHTML='<span class="drawer-icon">✦</span> Settings'});
const note=panel.querySelector('.lab-note');if(note)note.textContent='Chapter alerts are not active yet: they need a server.';
const card=(title,html)=>{const c=document.createElement('section');c.className='lab-setting-card';c.innerHTML='<h3>'+title+'</h3>'+html;grid.prepend(c);return c};
const btn=(id,t)=>'<button type="button" class="secondary" id="'+id+'">'+t+'</button>';
card('Backup','<p class="muted">Save your library to a file, or restore it.</p><div class="set-row">'+btn('bkOut','Export')+btn('bkIn','Import')+'</div><input type="file" id="bkFile" accept=".json,application/json" hidden><p class="muted" id="bkMsg" role="status"></p>');
card('Reading','<label class="set-row">Default mode<select id="sMode"><option value="vertical">Vertical</option><option value="single">Page by page</option></select></label><label class="set-row">Page direction<select id="sDir"><option value="ltr">Left to right</option><option value="rtl">Right to left</option></select></label><label class="set-row">Page width<select id="sWidth"></select></label><label class="set-row">Brightness<input type="range" id="sLight" min="40" max="120"></label>');
if(look){card('Appearance','<p class="muted">Colors and glow.</p>'+btn('sLook','Open appearance'));sLook.onclick=()=>look.click();look.hidden=true}
const get=k=>localStorage.getItem(k),set=(k,v)=>localStorage.setItem(k,v);
const pick=(row,v)=>row.querySelector('[data-v="'+v+'"]')?.click();
[...pWidth.children].forEach(b=>sWidth.add(new Option(b.textContent,b.dataset.v)));
let cfg={};try{cfg=JSON.parse(get('orionReader'))||{}}catch(e){}
sMode.value=cfg.mode||'vertical';sWidth.value=cfg.width||'100%';sDir.value=get('labDirection')||'ltr';sLight.value=get('labLight')||100;
sMode.onchange=()=>pick(pMode,sMode.value);sWidth.onchange=()=>pick(pWidth,sWidth.value);sDir.onchange=()=>set('labDirection',sDir.value);
const light=()=>lecteur.style.filter='brightness('+sLight.value+'%)';sLight.oninput=()=>{set('labLight',sLight.value);light()};light();
document.addEventListener('click',e=>{if(get('labDirection')!=='rtl'||mode.value!=='single'||!lecteur.contains(e.target)||e.target.closest('button'))return;e.stopPropagation();const r=lecteur.getBoundingClientRect();navigate(e.clientX<r.left+r.width/2?1:-1)},true);
const KEYS=['orionFavorites','orionHistory','orionProgress','orionRatings','orionStatuses','orionViews','orionReader','orionTheme','labChapterRead','labLastRead','labHome','labHomeOrder','labNotify','labNoticeRead','labReader','labReaderExtra','labDirection','labLight','labNotes','labPage','labTime','labTheme','labSize'];
bkOut.onclick=()=>{const data={};KEYS.forEach(k=>{const v=get(k);if(v!==null)data[k]=v});const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({orion:1,data})],{type:'application/json'}));a.download='orion-backup.json';a.click();bkMsg.textContent='Export started. Check your downloads.'};
bkIn.onclick=()=>bkFile.click();
bkFile.onchange=async()=>{try{const j=JSON.parse(await bkFile.files[0].text());if(j.orion!==1)throw 0;KEYS.forEach(k=>{if(typeof j.data[k]==='string'){JSON.parse(/^lab(Direction|Light)$/.test(k)?'0':j.data[k]);set(k,j.data[k])}});location.reload()}catch(e){bkMsg.textContent='This file is not a valid ORION backup.'}};
const privacy=[...grid.querySelectorAll('h3')].find(h=>/privacy/i.test(h.textContent))?.parentElement;
const wipe={'Clear history':['orionHistory','orionProgress','labLastRead','labChapterRead'],'Clear favorites':['orionFavorites'],'Clear ratings':['orionRatings']};
if(privacy)Object.entries(wipe).forEach(([t,keys])=>{const b=document.createElement('button');b.type='button';b.className='secondary';b.textContent=t;b.dataset.confirm='1';b.style.margin='8px 8px 0 0';b.onclick=()=>{keys.forEach(k=>localStorage.removeItem(k));location.reload()};privacy.appendChild(b)});
/* deux touches avant tout effacement */
document.addEventListener('click',e=>{const b=e.target.closest?.('#labResetPrefs,[data-confirm]');if(!b||b.dataset.armed)return;e.stopPropagation();const t=b.textContent;b.dataset.armed=1;b.textContent='Tap again to confirm';setTimeout(()=>{delete b.dataset.armed;b.textContent=t},3000)},true);
})();
