
(()=>{
const box=document.createElement('div');
box.innerHTML=`<button id="gear" aria-label="Reader settings">⚙</button><div id="panel" hidden><button class="secondary" id="pClose">✕ Close</button>
<h4>Display</h4><div class="row" id="pMode"><button class="secondary" data-v="vertical">↕ Webtoon</button><button class="secondary" data-v="single">▣ Page by page</button></div>
<h4>Page width</h4><div class="row" id="pWidth"><button class="secondary" data-v="70%">Narrow</button><button class="secondary" data-v="85%">Normal</button><button class="secondary" data-v="95%">Wide</button><button class="secondary" data-v="100%">Full</button></div>
<h4>Immersive reading</h4><label><input type="checkbox" id="pImm"> Hide the header</label>
<h4>Auto scroll</h4><div id="pSpeedText"></div><input type="range" id="pSpeed" class="wide" min="10" max="300" step="10" value="30"><button class="vio wide" id="pPlay">▶ Start scrolling</button>
<h4>Chapter</h4><div id="pChapter"></div><div class="row"><button class="secondary" id="pPrev">← Previous</button><button class="secondary" id="pNext">Next →</button></div>
<h4>Pages</h4><div class="row" id="pPages"></div>
<h4>Translation</h4><div class="row" id="pTrans"></div></div>`;
document.getElementById('reader').append(...box.children);
chapter.className='wide';pChapter.append(chapter);
pPages.append(document.querySelector('[onclick*="fichier"]'));
targetLang.innerHTML='English,French,Spanish,Portuguese,German,Italian,Dutch,Russian,Ukrainian,Polish,Romanian,Greek,Swedish,Norwegian,Danish,Finnish,Czech,Hungarian,Turkish,Arabic,Hebrew,Persian,Urdu,Hindi,Bengali,Tamil,Indonesian,Malay,Filipino,Vietnamese,Thai,Japanese,Korean,Chinese (Simplified),Chinese (Traditional),Swahili,Amharic,Hausa,Yoruba,Malagasy,Haitian Creole'.split(',').map(l=>'<option>'+l+'</option>').join('');
const other=new Option('Other language…','English'),otherIn=document.createElement('input');targetLang.add(other);otherIn.className='wide';otherIn.placeholder='Type any language';otherIn.hidden=true;
targetLang.addEventListener('change',()=>{otherIn.hidden=!other.selected});otherIn.oninput=()=>{other.value=otherIn.value.trim()||'English'};
pTrans.append(targetLang,translateBtn);pTrans.after(otherIn);
readerTools.style.display='none';
let cfg={};try{cfg=JSON.parse(localStorage.getItem('orionReader'))||{}}catch(e){}
const save=()=>{try{localStorage.setItem('orionReader',JSON.stringify(cfg))}catch(e){}};
let raf=0,last=0,y=0;
const stop=()=>{cancelAnimationFrame(raf);raf=0;pPlay.textContent='▶ Start scrolling'};
const step=t=>{y+=pSpeed.value*(t-last)/1000;last=t;const d=Math.floor(y);y-=d;scrollBy(0,d);if(innerHeight+scrollY>=document.documentElement.scrollHeight-2)return stop();raf=requestAnimationFrame(step)};
function apply(){
 readerChap.textContent='Chapter '+parseInt(chapter.value.replace(/\D/g,''),10);
 mode.value=cfg.mode||'vertical';updatePage();
 const w=cfg.width||'100%';lecteur.style.width=w;
 pImm.checked=!!cfg.imm;document.querySelector('.orion-header').style.display=cfg.imm&&document.getElementById('reader').classList.contains('active')?'none':'';
 pSpeed.value=cfg.speed||30;pSpeedText.textContent='Speed: '+pSpeed.value+' px/s';
 for(const [row,v] of [[pMode,mode.value],[pWidth,w]])[...row.children].forEach(b=>b.classList.toggle('on',b.dataset.v===v));
}
gear.onclick=()=>{panel.hidden=!panel.hidden};
pClose.onclick=()=>{panel.hidden=true};
pMode.onclick=e=>{if(e.target.dataset.v){cfg.mode=e.target.dataset.v;stop();save();apply()}};
pWidth.onclick=e=>{if(e.target.dataset.v){cfg.width=e.target.dataset.v;save();apply()}};
pImm.onchange=()=>{cfg.imm=pImm.checked;save();apply()};
pSpeed.oninput=()=>{cfg.speed=pSpeed.value;save();pSpeedText.textContent='Speed: '+pSpeed.value+' px/s'};
pPlay.onclick=()=>{if(raf)return stop();if(mode.value!=='vertical'){cfg.mode='vertical';save();apply()}panel.hidden=true;pPlay.textContent='⏸ Stop scrolling';y=0;last=performance.now();raf=requestAnimationFrame(step)};
const go=d=>{const i=chapter.selectedIndex+d;if(i<0||i>=chapter.options.length)return;chapter.selectedIndex=i;recordHistory();apply();scrollTo(0,0)};
chapter.addEventListener('change',apply);
pPrev.onclick=()=>go(-1);pNext.onclick=()=>go(1);
lecteur.addEventListener('click',()=>{if(raf)stop()});
translateBtn.addEventListener('click',()=>{stop();panel.hidden=true;translation.scrollIntoView({block:'center'})});
const oldShow=show;
show=function(id){stop();panel.hidden=true;oldShow(id);apply()};
apply();
})();
