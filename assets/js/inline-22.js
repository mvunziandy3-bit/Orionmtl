
(()=>{
 'use strict';
 const $=id=>document.getElementById(id);
 const safe=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}};
 const notify=(message)=>{
   const toast=$('orionToast');if(!toast)return;
   toast.textContent=String(message);toast.classList.add('show');
   clearTimeout(notify.timer);notify.timer=setTimeout(()=>toast.classList.remove('show'),2800);
 };
 window.orionNotify=notify;

 // Connection state is informational only; ORION remains usable offline.
 const dot=$('orionOnlineDot'),online=$('orionOnlineText');
 const connection=()=>{
   const on=navigator.onLine!==false;
   dot?.classList.toggle('offline',!on);
   if(online)online.textContent=on?'Connection available':'Offline mode — local features still work';
 };
 addEventListener('online',connection);addEventListener('offline',connection);connection();

 // More complete local backup: all ORION-owned keys, excluding unrelated site storage.
 const backupKeys=[
  'orionFavorites','orionHistory','orionProgress','orionRatings','orionStatuses','orionViews',
  'orionReader','orionTheme','orionLastSessionV2','orionLastSession','orionNotices',
  'labChapterRead','labLastRead','labHome','labHomeOrder','labNotify','labNoticeRead',
  'labReader','labReaderExtra','labDirection','labLight','labNotes','labPage','labTime',
  'labTheme','labSize','labFavoriteSort','labAppearance','labSettings'
 ];
 const exportButton=$('bkOut'),importButton=$('bkIn'),fileInput=$('bkFile'),message=$('bkMsg');
 if(exportButton){
   exportButton.onclick=()=>{
     const data={};
     for(const key of backupKeys){const value=localStorage.getItem(key);if(value!==null)data[key]=value}
     const payload={format:'orion-backup',version:2,createdAt:new Date().toISOString(),data};
     const blob=new Blob([JSON.stringify(payload,null,2)],{type:'application/json'});
     const url=URL.createObjectURL(blob),a=document.createElement('a');
     a.href=url;a.download='orion-backup-'+new Date().toISOString().slice(0,10)+'.json';
     document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1500);
     if(message)message.textContent=Object.keys(data).length+' data groups exported. Imported page images are kept separately in this browser.';
     notify('Backup exported successfully');
   };
 }
 if(importButton&&fileInput){
   importButton.onclick=()=>fileInput.click();
   fileInput.onchange=async()=>{
     const file=fileInput.files?.[0];if(!file)return;
     try{
       if(file.size>15*1024*1024)throw new Error('This backup is too large (15 MB maximum).');
       const parsed=JSON.parse(await file.text());
       if(!parsed||!['orion-backup'].includes(parsed.format)||!parsed.data||typeof parsed.data!=='object'||Array.isArray(parsed.data))throw new Error('This is not a valid ORION backup.');
       const entries=Object.entries(parsed.data).filter(([key,value])=>backupKeys.includes(key)&&typeof value==='string');
       if(!entries.length)throw new Error('No compatible ORION data was found in this file.');
       // Validate JSON-backed values before changing anything.
       const arrayKeys=new Set(['orionFavorites','orionHistory','orionNotices']);
       const objectKeys=new Set(['orionProgress','orionRatings','orionStatuses','orionViews','orionReader','orionTheme','orionLastSessionV2','orionLastSession','labChapterRead','labLastRead','labHome','labHomeOrder','labNotify','labNoticeRead','labReader','labReaderExtra','labNotes','labPage']);
       for(const [key,value] of entries){
         if(arrayKeys.has(key)||objectKeys.has(key)){
           const decoded=JSON.parse(value);
           if(arrayKeys.has(key)&&!Array.isArray(decoded))throw new Error('Invalid data format for '+key+'.');
           if(objectKeys.has(key)&&(!decoded||typeof decoded!=='object'||Array.isArray(decoded)))throw new Error('Invalid data format for '+key+'.');
         }
       }
       if(!confirm('Restore '+entries.length+' data groups? This replaces matching local ORION data on this device.'))return;
       const previous={};for(const [key] of entries)previous[key]=localStorage.getItem(key);
       try{for(const [key,value] of entries)localStorage.setItem(key,value)}
       catch(error){for(const [key,value] of Object.entries(previous)){if(value===null)localStorage.removeItem(key);else localStorage.setItem(key,value)}throw error}
       if(message)message.textContent=entries.length+' data groups restored. Reloading…';
       notify('Backup restored — reloading ORION');
       setTimeout(()=>location.reload(),650);
     }catch(error){if(message)message.textContent=error.message||'Could not restore this backup.';notify(error.message||'Import failed')}
     finally{fileInput.value=''}
   };
 }

 // Storage health card: quota is browser-reported and is never required for normal reading.
 const settings=$('labSettings'),grid=settings?.querySelector('.lab-settings-grid');
 if(grid&&!$('orionDataHealth')){
   const card=document.createElement('section');card.className='lab-setting-card orion-data-card';card.id='orionDataHealth';
   card.innerHTML='<h3>Local data & storage</h3><p class="muted">Your bookmarks, reading history, preferences and notes are saved in this browser. They do not automatically sync to another device.</p><div id="orionStorageText" class="muted">Checking browser storage…</div><div class="orion-storage-track"><i id="orionStorageFill"></i></div><div class="orion-data-actions"><button type="button" class="secondary" id="orionPersistStorage">Protect local storage</button><button type="button" class="secondary" id="orionRefreshStorage">Refresh storage info</button></div><p id="orionStorageMessage" class="muted" role="status"></p>';
   grid.prepend(card);
   const refresh=async()=>{
     const text=$('orionStorageText'),fill=$('orionStorageFill'),msg=$('orionStorageMessage');
     if(!navigator.storage?.estimate){text.textContent='Storage usage details are not supported by this browser.';fill.style.width='0';return}
     try{
       const estimate=await navigator.storage.estimate(),usage=estimate.usage||0,quota=estimate.quota||0;
       const fmt=n=>n<1024*1024?(n/1024).toFixed(0)+' KB':(n/1024/1024).toFixed(1)+' MB';
       text.textContent='Used '+fmt(usage)+(quota?' of '+fmt(quota):'')+' · browser-managed storage';
       fill.style.width=(quota?Math.min(100,usage/quota*100):0)+'%';
       if(msg&&!msg.textContent)msg.textContent='Export a backup before clearing browser data or changing devices.';
     }catch{text.textContent='Storage information is currently unavailable.'}
   };
   $('orionRefreshStorage').onclick=refresh;
   $('orionPersistStorage').onclick=async()=>{
     const msg=$('orionStorageMessage');
     if(!navigator.storage?.persist){msg.textContent='Persistent storage is not supported here.';return}
     try{const granted=await navigator.storage.persist();msg.textContent=granted?'The browser agreed to protect ORION local data from automatic cleanup.':'The browser did not grant persistent storage. Export backups regularly.'}
     catch{msg.textContent='Could not request persistent storage.'}
   };
   refresh();
 }

 // Guard against accidental browser zoom gestures on the reading surface while preserving normal page zoom.
 const reader=$('lecteur');
 reader?.addEventListener('dblclick',event=>{if(event.target.closest('button'))return;event.preventDefault()},{passive:false});

 // Keep the visible status text honest about local-only account support.
 const accountMessage=$('authMessage');
 if(accountMessage)accountMessage.textContent='Online account sync is not connected yet. Your library remains saved on this device.';
})();
