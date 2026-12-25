
/* Sélecteur de couleur aux couleurs du site */
(()=>{
const hex=(h,s,v)=>'#'+[5,3,1].map(n=>{const k=(n+h/60)%6;return Math.round(255*(v-v*s*Math.max(0,Math.min(k,4-k,1)))).toString(16).padStart(2,'0')}).join('');
const hsv=c=>{const [r,g,b]=[1,3,5].map(i=>parseInt(c.substr(i,2),16)/255),v=Math.max(r,g,b),d=v-Math.min(r,g,b);let h=!d?0:v===r?((g-b)/d)%6:v===g?(b-r)/d+2:(r-g)/d+4;return [(h*60+360)%360,v?d/v:0,v]};
function open(input){const box=document.createElement('div');box.className='pick';
box.innerHTML='<div class="cp" role="dialog" aria-label="Choose a color"><h3>Choose a color</h3><div class="cp-sw"></div><label>Hue<input type="range" max="360"></label><label>Saturation<input type="range" max="100"></label><label>Brightness<input type="range" max="100"></label><div class="cp-foot"><i></i><button type="button">Cancel</button><button type="button">Apply</button></div></div>';
const [h,s,v]=box.querySelectorAll('input'),view=box.querySelector('i'),[cancel,ok]=box.querySelectorAll('.cp-foot button');let color=input.value;
const paint=()=>{view.style.background=color;h.style.background='linear-gradient(90deg,#f00,#ff0,#0f0,#0ff,#00f,#f0f,#f00)';s.style.background=`linear-gradient(90deg,${hex(+h.value,0,v.value/100)},${hex(+h.value,1,v.value/100)})`;v.style.background=`linear-gradient(90deg,#000,${hex(+h.value,s.value/100,1)})`};
const set=c=>{color=c;const [a,b,d]=hsv(c);h.value=a;s.value=b*100;v.value=d*100;paint()};
[h,s,v].forEach(r=>r.oninput=()=>{color=hex(+h.value,s.value/100,v.value/100);paint()});
['#ed167d','#a855f7','#6366f1','#00b4d8','#00b894','#e8a33d','#ef4444','#ffffff'].forEach(c=>{const b=document.createElement('button');b.type='button';b.style.background=c;b.setAttribute('aria-label',c);b.onclick=()=>set(c);box.querySelector('.cp-sw').appendChild(b)});
cancel.onclick=()=>box.remove();box.onclick=e=>{if(e.target===box)box.remove()};
ok.onclick=()=>{input.value=color;box.remove();input.dispatchEvent(new Event('input',{bubbles:true}));input.dispatchEvent(new Event('change',{bubbles:true}))};
document.body.appendChild(box);set(color)}
document.addEventListener('click',e=>{const i=e.target.closest?.('input[type=color]');if(i){e.preventDefault();open(i)}},true);
})();
