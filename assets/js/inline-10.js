
/* Back : revient à la page précédente (bouton du site et bouton retour du téléphone) */
(()=>{const trail=[];const current=()=>document.querySelector('.view.active')?.id||'home';const raw=window.show;
window.show=function(id){const from=current(),y=scrollY;raw(id);if(from!==id){trail.push({id:from,y,title:detailTitle.textContent});try{history.pushState({orion:trail.length},'')}catch(e){}}};
function back(){const p=trail.pop();if(!p){raw('home');return}if(p.id==='detail')detailTitle.textContent=p.title;raw(p.id);requestAnimationFrame(()=>scrollTo(0,p.y))}
window.goBack=()=>{if(history.state?.orion)history.back();else back()};
addEventListener('popstate',()=>{if(trail.length)back()});
})();
