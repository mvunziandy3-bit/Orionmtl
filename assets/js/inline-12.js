
/* Reader controls: hide Previous on downward scroll/inactivity; swipe horizontally in Single mode. */
(()=>{
 const previous=document.getElementById('previousPageButton');
 const back=document.getElementById('readerBack');
 const [prev,next]=pageNav.querySelectorAll('button');
 const label=pageNav.querySelector('span');
 let lastY=window.scrollY,hideTimer=0,backHideTimer=0,startX=0,startY=0,gesture=false;
 const hidePrevious=()=>previous?.classList.add('reader-control-hidden');
 const showPrevious=()=>{
   previous?.classList.remove('reader-control-hidden');
   clearTimeout(hideTimer);
   hideTimer=setTimeout(hidePrevious,2200);
 };
 const hideBack=()=>back?.classList.add('away');
 const showBackBriefly=()=>{
   if(!document.getElementById('reader')?.classList.contains('active'))return;
   back?.classList.remove('away');
   clearTimeout(backHideTimer);
   backHideTimer=setTimeout(hideBack,2200);
 };
 const sync=()=>{
   const on=mode.value==='single'&&pages.length>0;
   pageNav.classList.toggle('on',on);
   label.innerHTML='Page '+(pages.length?current+1:0)+' / '+pages.length+'<i><b style="width:'+(pages.length?(current+1)/pages.length*100:0)+'%"></b></i>';
   prev.disabled=current<=0;next.disabled=current>=pages.length-1;
 };
 mode.addEventListener('change',()=>{sync();showPrevious();});
 const observer=new MutationObserver(sync);
 observer.observe(pageCount,{childList:true,characterData:true,subtree:true});
 window.addEventListener('scroll',()=>{
   const y=window.scrollY;
   if(y<lastY-4){showPrevious();showBackBriefly();}
   else if(y>lastY+4){hidePrevious();hideBack();clearTimeout(backHideTimer);}
   lastY=y;
 },{passive:true});
 const reader=document.getElementById('reader');
 if(reader){
   const readerObserver=new MutationObserver(()=>{
     if(reader.classList.contains('active')){
       lastY=window.scrollY;
       showBackBriefly();
     }else{
       hideBack();
       clearTimeout(backHideTimer);
     }
   });
   readerObserver.observe(reader,{attributes:true,attributeFilter:['class']});
 }
 previous?.addEventListener('click',showPrevious);
 document.getElementById('readerTools')?.addEventListener('pointermove',showPrevious,{passive:true});
 showPrevious();sync();
 const surface=lecteur;
 surface.addEventListener('touchstart',e=>{
   if(mode.value!=='single'||e.touches.length!==1)return;
   startX=e.touches[0].clientX;startY=e.touches[0].clientY;gesture=true;
 },{passive:true});
 surface.addEventListener('touchend',e=>{
   if(!gesture||mode.value!=='single')return;gesture=false;
   const dx=e.changedTouches[0].clientX-startX;
   const dy=e.changedTouches[0].clientY-startY;
   if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.25){navigate((dx<0?1:-1)*(localStorage.getItem('labDirection')==='rtl'?-1:1));showPrevious();}
 },{passive:true});
 surface.addEventListener('click',e=>{
   if(mode.value!=='single'||e.target.closest('button'))return;
   const rect=surface.getBoundingClientRect();
   navigate(e.clientX<rect.left+rect.width/2?-1:1);showPrevious();
 });
})();
