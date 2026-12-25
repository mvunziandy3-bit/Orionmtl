
const SYN=["A young warrior finds a star map tied to the fate of his kingdom.","An heiress searches for a kingdom erased from all memory.","An orphan wakes a sleeping dragon and must master its power.","Two fates cross under a sky where the stars turn red.","After the moon vanishes, a young woman tries to find those she loves."];
if(typeof notify==='undefined')window.notify=()=>{};
const pad=n=>String(n).padStart(2,'0');
const dateCh=(n,total)=>new Date(2026,11,21-(total-n)*7).toLocaleDateString('en-US');
function openChapter(n){const v='Chapter '+pad(n);chapter.value=v;show('reader')}
function fiche(){
 const i=Math.max(0,works.findIndex(w=>w[0]===detailTitle.textContent)),w=works[i],total=parseInt(w[1].replace(/\D/g,''),10);
 chapter.innerHTML=Array.from({length:total},(_,k)=>'<option>Chapter '+pad(k+1)+'</option>').join('');
 const last=readingHistory.find(h=>h.title===w[0]);
 if(last)chapter.value=last.chapter;
 fStats.textContent=total+' chapters · '+workMeta[i].type;
 fAdd.textContent=favorites.includes(i)?'✓ In my list':'+ Add to list';
 fAdd.onclick=()=>{toggleFavorite(i);fiche()};
 fRead.textContent=last?'Continue · '+last.chapter:'Start reading';
 fRead.onclick=()=>openChapter(last?parseInt(last.chapter.replace(/\D/g,''),10):1);
 let notes={};try{notes=JSON.parse(localStorage.getItem('orionRatings'))||{}}catch(e){}
 fStars.innerHTML=[1,2,3,4,5].map(n=>'<button class="'+(n<=(notes[i]||0)?'on':'')+'" data-n="'+n+'" aria-label="'+n+' stars">★</button>').join('');
 // votes[0..4] = nombre de votes de 1 à 5 étoiles. Sans serveur : seulement le vote de cet appareil
 const votes=[1,2,3,4,5].map(n=>notes[i]===n?1:0),count=votes.reduce((a,b)=>a+b,0),avg=count?votes.reduce((a,v,k)=>a+v*(k+1),0)/count:0;
 rAvg.textContent='★ '+avg.toFixed(1);rCount.textContent=count+(count===1?' rating':' ratings');
 rBars.innerHTML=[5,4,3,2,1].map(n=>'<div style="display:flex;align-items:center;gap:8px;font-size:13px"><span style="width:28px">'+n+' ★</span><span style="flex:1;height:7px;border-radius:4px;background:#2a2730;overflow:hidden"><i style="display:block;height:100%;background:#ffc233;width:'+(count?votes[n-1]/count*100:0)+'%"></i></span><span style="width:24px;text-align:right">'+votes[n-1]+'</span></div>').join('');
 rRemove.hidden=!notes[i];rRemove.onclick=()=>{delete notes[i];try{localStorage.setItem('orionRatings',JSON.stringify(notes))}catch(x){}renderPopular();fiche()};
 fStars.onclick=e=>{const n=e.target.dataset.n;if(!n)return;notes[i]=+n;try{localStorage.setItem('orionRatings',JSON.stringify(notes))}catch(x){}renderPopular();fiche()};
 fInfo.innerHTML=[['Views',(readStore('orionViews')[i]||[]).length],['Author(s)','To be added'],['Artist(s)','To be added'],['Type',workMeta[i].type],['Publication','2026'],['Status','Ongoing']].map(x=>'<dt>'+x[0]+'</dt><dd>'+x[1]+'</dd>').join('');
 fSyn.textContent=SYN[i];
 fLast.innerHTML='Latest chapter<br>Chapter '+total;fLast.onclick=()=>openChapter(total);
 fFirst.innerHTML='First chapter<br>Chapter 1';fFirst.onclick=()=>openChapter(1);
 const list=()=>{const q=fFind.value.trim();let h='';for(let n=total;n>0;n--)if(!q||String(n).includes(q))h+='<button class="secondary" onclick="openChapter('+n+')"><span>Chapter '+n+'</span><small>'+dateCh(n,total)+'</small></button>';fList.innerHTML=h||'<p class="muted">No chapter found.</p>'};
 fFind.value='';fFind.oninput=list;list();
}
const M={"Chroniques d'Orion":"Orion Chronicles","Le Royaume oublié":"The Forgotten Kingdom","L'Éveil du dragon":"The Dragon Awakens","Les Étoiles rouges":"The Red Stars","Après la dernière lune":"After the Last Moon"};
readingHistory.forEach(h=>{h.title=M[h.title]||h.title;h.chapter=h.chapter.replace('Chapitre','Chapter')});render();
chapter.addEventListener('change',recordHistory);
