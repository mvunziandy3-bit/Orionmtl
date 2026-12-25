
/* La barre de recherche se ferme quand on touche ailleurs, avec Échap ou en changeant de page */
(()=>{const close=()=>searchRow.classList.remove('open');
document.addEventListener('click',e=>{if(!searchRow.contains(e.target)&&!e.target.closest('[aria-label="Search"]'))close()},true);
document.addEventListener('keydown',e=>{if(e.key==='Escape')close()});
let y=0;document.addEventListener('touchstart',e=>{y=e.touches[0].clientY},{passive:true});
document.addEventListener('touchmove',e=>{if(!searchRow.contains(e.target)&&Math.abs(e.touches[0].clientY-y)>30)close()},{passive:true});
})();
