
(()=>{const get=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))||d}catch(e){return d}};
function dot(){const d=document.querySelector('.notify-dot');if(!d)return;const read=get('labNoticeRead',{});d.classList.toggle('none',!get('orionNotices',[]).some((n,i)=>!read[i+'|'+n.title]))}
document.addEventListener('click',()=>setTimeout(dot,60),true);addEventListener('storage',dot);setTimeout(dot,0);setInterval(dot,2000)})();
