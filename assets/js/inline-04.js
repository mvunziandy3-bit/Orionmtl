
translateBtn.onclick=async()=>{
  const out=translation;out.hidden=false;
  if(!sourceFiles.length){out.textContent='Import pages first.';return}
  let n=current;
  if(mode.value==='vertical'){
    const seen=[...reader.children].map(e=>{const r=e.getBoundingClientRect();return Math.max(0,Math.min(r.bottom,innerHeight)-Math.max(r.top,0))});
    if(Math.max(...seen)>0)n=seen.indexOf(Math.max(...seen));
  }
  translateBtn.disabled=true;out.textContent='Translating page '+(n+1)+'…';
  try{
    const sample=window.claude&&await window.claude.use('sample');
    if(!sample){out.textContent='Translation only works on claude.ai while signed in.';return}
    const r=await sample('Translate into '+targetLang.value+' the text on this comic page, bubble by bubble, in reading order, numbered. Say what is unreadable.',{images:[sourceFiles[n]],cache:false,onText:({text})=>out.textContent=text});
    out.textContent='Page '+(n+1)+'\n'+r.text;
  }catch(e){out.textContent='Translation failed ('+(e.code||'error')+'). Try again.'}
  finally{translateBtn.disabled=false}
};
fichier.addEventListener('change',()=>{translation.hidden=true});
catalogueGrid.before(advancedSearch);
document.querySelector('#searchRow button').addEventListener('click',()=>{advancedSearch.hidden=false});
search.addEventListener('keydown',e=>{if(e.key==='Enter'){runSearch();advancedSearch.hidden=false}});
