
(()=>{
 const $=id=>document.getElementById(id);
 const controls=$('orionPageControls'),select=$('orionPageSelect'),prev=$('orionPrevPage'),next=$('orionNextPage');
 if(!controls||!select||!prev||!next)return;
 const stateKey='orionLastSessionV2';
 const safeRead=()=>{try{return JSON.parse(localStorage.getItem(stateKey)||'null')}catch{return null}};
 const saveState=()=>{try{localStorage.setItem(stateKey,JSON.stringify({view:document.querySelector('.view.active')?.id||'home',title:$('readerTitle')?.textContent||$('detailTitle')?.textContent||'',chapter:$('chapter')?.selectedIndex??0,page:window.__orionCurrentPage||0,scrollY:window.scrollY||0,mode:$('mode')?.value||'vertical',time:Date.now()}))}catch(e){}};
 const sync=()=>{
   const single=$('mode')?.value==='single';
   const count=Number((document.getElementById('pageCount')?.textContent.match(/\/ (\d+)/)||[])[1]||0);
   controls.hidden=!(single&&count>0&&$('reader')?.classList.contains('active'));
   const value=Math.max(0,Math.min(count-1,Number(window.__orionCurrentPage)||0));
   if(select.options.length!==count){select.innerHTML='';for(let i=0;i<count;i++){const o=document.createElement('option');o.value=String(i);o.textContent='Page '+String(i+1).padStart(2,'0');select.append(o)}}
   if(count){select.value=String(value)}
   prev.disabled=!count||value<=0;next.disabled=!count||value>=count-1;
 };
 const oldUpdate=window.updatePage;
 if(typeof oldUpdate==='function')window.updatePage=function(){const r=oldUpdate.apply(this,arguments);sync();saveState();return r};
 const oldNavigate=window.navigate;
 if(typeof oldNavigate==='function')window.navigate=function(){const r=oldNavigate.apply(this,arguments);sync();saveState();return r};
 const oldDraw=window.draw;
 if(typeof oldDraw==='function')window.draw=function(){const r=oldDraw.apply(this,arguments);sync();saveState();return r};
 const oldShow=window.show;
 if(typeof oldShow==='function')window.show=function(id){const r=oldShow.apply(this,arguments);saveState();sync();return r};
 select.addEventListener('change',()=>{const target=Number(select.value);if(Number.isFinite(target)&&Number.isFinite(Number(window.__orionPageTotal))){window.navigate(target-(Number(window.__orionCurrentPage)||0));sync();saveState()}});
 prev.addEventListener('click',()=>{window.navigate(-1);sync();saveState()});
 next.addEventListener('click',()=>{window.navigate(1);sync();saveState()});
 $('mode')?.addEventListener('change',()=>{sync();saveState()});
 $('chapter')?.addEventListener('change',saveState);
 // Display and Page width keep their original handlers; the CSS above binds their active state to the live accent variable.
 // Persist imported image files in IndexedDB so a local Chrome refresh can restore the reader.
 const dbOpen=()=>new Promise((resolve,reject)=>{const req=indexedDB.open('orionReaderSession',1);req.onupgradeneeded=()=>{if(!req.result.objectStoreNames.contains('session'))req.result.createObjectStore('session')};req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)});
 const dbPut=async files=>{try{const db=await dbOpen();await new Promise((resolve,reject)=>{const tx=db.transaction('session','readwrite');tx.objectStore('session').put([...files].map(f=>({name:f.name,type:f.type,lastModified:f.lastModified,blob:f})), 'images');tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error)});db.close()}catch(e){console.warn('ORION image persistence unavailable',e)}};
 const dbGet=async()=>{try{const db=await dbOpen();const data=await new Promise((resolve,reject)=>{const req=db.transaction('session','readonly').objectStore('session').get('images');req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)});db.close();return data||[]}catch{return []}};
 $('fichier')?.addEventListener('change',e=>{if(e.target.files?.length)dbPut(e.target.files)});
 // Restore only a previously open reader; a deliberate return to Home remains Home.
 (async()=>{const st=safeRead();if(!st||st.view!=='reader')return;const files=await dbGet();if(files.length&&Number.isFinite(Number(window.__orionPageTotal))&&!pages.length){window.__orionRestoredFiles=files.map(x=>new File([x.blob],x.name,{type:x.type,lastModified:x.lastModified}));window.__orionRestoredPages=window.__orionRestoredFiles.map(f=>URL.createObjectURL(f));window.__orionCurrentPage=Math.max(0,Math.min(window.__orionRestoredPages.length-1,Number(st.page)||0));if($('chapter'))$('chapter').selectedIndex=Math.max(0,Math.min($('chapter').options.length-1,Number(st.chapter)||0));if($('detailTitle'))$('detailTitle').textContent=st.title||$('detailTitle').textContent;if($('readerTitle'))$('readerTitle').textContent=st.title||$('readerTitle').textContent;window.__orionRestoreImages?.(window.__orionRestoredFiles,window.__orionRestoredPages,window.__orionCurrentPage);if($('mode'))$('mode').value=st.mode==='single'?'single':'vertical';window.updatePage?.();window.show?.('reader');if(st.mode!=='single'&&Number(st.scrollY)>0)requestAnimationFrame(()=>window.scrollTo(0,Number(st.scrollY)));sync();return;}
   // Even if image files could not be persisted, restore the reader screen and chapter context.
   if($('detailTitle')&&st.title)$('detailTitle').textContent=st.title;if($('readerTitle')&&st.title)$('readerTitle').textContent=st.title;if($('chapter'))$('chapter').selectedIndex=Math.max(0,Math.min($('chapter').options.length-1,Number(st.chapter)||0));if($('mode'))$('mode').value=st.mode==='single'?'single':'vertical';window.show?.('reader');if(st.mode!=='single'&&Number(st.scrollY)>0)requestAnimationFrame(()=>window.scrollTo(0,Number(st.scrollY)));sync();
 })();
 window.addEventListener('pagehide',saveState);window.__orionSyncState?.();
 sync();
})();
