
(()=>{
 'use strict';
 const $=id=>document.getElementById(id);
 const typing=el=>!!el&&(el.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName));
 let hintTimer=0;
 const announce=message=>{
   const hint=$('orionShortcutHint');
   if(!hint)return;
   hint.textContent=message;
   hint.classList.add('show');
   clearTimeout(hintTimer);
   hintTimer=setTimeout(()=>hint.classList.remove('show'),2400);
 };
 const openSearch=()=>{
   const row=$('searchRow');
   if(row&&!row.classList.contains('open')&&typeof window.toggleSearch==='function')window.toggleSearch();
   const field=$('search');
   if(field)setTimeout(()=>field.focus(),40);
 };
 document.addEventListener('keydown',e=>{
   const active=document.activeElement;
   const isMod=e.ctrlKey||e.metaKey;
   if(isMod&&e.key.toLowerCase()==='k'){
     e.preventDefault();openSearch();announce('Search opened');return;
   }
   if(!typing(active)&&!isMod&&!e.altKey&&!e.shiftKey&&e.key==='/'){
     e.preventDefault();openSearch();return;
   }
   if(e.key==='Escape'){
     const drawer=$('sideDrawer'),scrim=$('drawerScrim');
     if(drawer?.classList.contains('open')||scrim?.classList.contains('open')){
       if(typeof window.toggleMenu==='function')window.toggleMenu(false);
       return;
     }
     const searchRow=$('searchRow');
     if(searchRow?.classList.contains('open'))searchRow.classList.remove('open');
     const modal=$('modal');
     if(modal&&!modal.hidden&&typeof window.closeModal==='function')window.closeModal();
     return;
   }
   if(typing(active)||isMod||e.altKey)return;
   const reader=$('reader');
   const single=$('mode')?.value==='single';
   if(reader?.classList.contains('active')&&single&&e.key==='ArrowRight'){
     e.preventDefault();if(typeof window.navigate==='function')window.navigate(1);return;
   }
   if(reader?.classList.contains('active')&&single&&e.key==='ArrowLeft'){
     e.preventDefault();if(typeof window.navigate==='function')window.navigate(-1);return;
   }
 });
 // Make the page counter understandable to screen readers without changing its visual layout.
 const pageCount=$('pageCount');
 if(pageCount){pageCount.setAttribute('role','status');pageCount.setAttribute('aria-live','polite');pageCount.setAttribute('aria-atomic','true')}
 // Keep the floating Back control's initial state deterministic when entering/leaving the reader.
 const back=$('readerBack'),reader=$('reader');
 if(back&&reader){
   const syncBack=()=>{
     if(reader.classList.contains('active'))back.classList.remove('away');
     else back.classList.remove('away');
   };
   new MutationObserver(syncBack).observe(reader,{attributes:true,attributeFilter:['class']});
 }
 // Add helpful labels to the visible search controls without replacing existing labels.
 $('search')?.setAttribute('aria-label','Search comics by title or genre');
 $('fFind')?.setAttribute('aria-label','Find a chapter by number');
})();
