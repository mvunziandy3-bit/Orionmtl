
/* Menus aux couleurs du site à la place des listes natives du téléphone */
(()=>{let box=null,y=0,x=0;
const close=()=>{box?.remove();box=null};
function open(sel){close();box=document.createElement('div');box.className='pick';const c=document.createElement('div');c.className='pick-card';c.setAttribute('role','listbox');
[...sel.options].forEach((o,k)=>{const b=document.createElement('button');b.type='button';b.textContent=o.text;b.disabled=o.disabled;if(k===sel.selectedIndex)b.className='on';
b.onclick=()=>{const changed=sel.selectedIndex!==k;sel.selectedIndex=k;close();if(changed){sel.dispatchEvent(new Event('input',{bubbles:true}));sel.dispatchEvent(new Event('change',{bubbles:true}))}};c.appendChild(b)});
box.appendChild(c);box.onclick=e=>{if(e.target===box)close()};document.body.appendChild(box);c.querySelector('.on')?.scrollIntoView({block:'center'})}
const find=e=>{const s=e.target.closest?.('select');return s&&!s.disabled&&!s.multiple?s:null};
document.addEventListener('touchstart',e=>{y=e.touches[0].clientY;x=e.touches[0].clientX},{passive:true,capture:true});
document.addEventListener('touchend',e=>{const s=find(e),t=e.changedTouches[0];if(s&&Math.abs(t.clientY-y)<10&&Math.abs(t.clientX-x)<10){e.preventDefault();open(s)}},{passive:false,capture:true});
document.addEventListener('mousedown',e=>{const s=find(e);if(s){e.preventDefault();open(s)}},true);
document.addEventListener('keydown',e=>{if(e.key==='Escape')close();const s=find(e);if(s&&(e.key==='Enter'||e.key===' ')){e.preventDefault();open(s)}},true);
})();
