// Temas, cores e cenários desenhados por código no tamanho da tela.
export const COLORS=['#2f7bf6','#f2722b','#e2493f','#d9467a','#8a5cd6','#1f9e8f','#3b8f4a','#d9a300','#6b7280'];
export const COMBOS=[['Cobalto','#2f7bf6','#f2722b'],['Brasa','#f2722b','#2f7bf6'],['Lagoa','#138a80','#f0a030'],['Cereja','#d63a55','#3d6fd6'],['Mata','#3b8f4a','#d98a1f'],['Grafite','#4d5566','#f2722b']];
export const SCENES={
  cobalto:{n:'Noite cobalto',sky:['#060f22','#2458a0'],sun:[.72,.5,.085,'#ff8a3d'],h:['#1b4479','#123058','#0b2140','#06132a'],stars:1,tone:'#fff'},
  lagoa:{n:'Lagoa',sky:['#0b4a52','#7fcabb'],sun:[.26,.47,.07,'#f6f0cf'],h:['#3a938d','#22706f','#144f54','#0a333a'],tone:'#fff'},
  coral:{n:'Coral',sky:['#ff9b83','#ffdcc2'],sun:[.3,.48,.11,'#fff3df'],h:['#ec7470','#c24d5f','#87324e','#4d2038'],tone:'#321522'},
  nevoa:{n:'Névoa',sky:['#cfdadf','#f6f2ea'],sun:[.68,.44,.08,'#ffffff'],h:['#b4c2c8','#8d9fa7','#64787f','#3f5159'],tone:'#1b2a31'},
  grafite:{n:'Grafite',sky:['#121316','#454952'],sun:[.7,.42,.06,'#d9dce3'],h:['#383c44','#2a2d33','#1e2025','#131418'],stars:1,tone:'#fff'},
  duna:{n:'Duna',sky:['#f2b27c','#fce6c6'],sun:[.62,.46,.1,'#fff8e6'],h:['#e59a5d','#cd7441','#a34f2e','#662d20'],tone:'#3a1a10'},
  mata:{n:'Mata',sky:['#1d3f30','#c9d79a'],sun:[.34,.46,.08,'#fdf6d0'],h:['#6f9a5c','#47774a','#2b5639','#163626'],tone:'#fff'},
  rubi:{n:'Rubi',sky:['#2a0d1c','#b23a48'],sun:[.5,.5,.12,'#ffb27a'],h:['#8c2a40','#651d35','#431329','#270a1a'],tone:'#fff'}};
const cache={};
export function sceneURL(name,w,h){
  const k=name+w+'x'+h;if(cache[k])return cache[k];
  const s=SCENES[name]||SCENES.cobalto,u=Math.min(w,h),sx=s.sun[0]*w,sy=s.sun[1]*h,r=s.sun[2]*Math.max(u,h*.55);
  const hill=(c,i)=>{const b=h*(.55+i*.12),am=h*(.05-.006*i);let p='';for(let x=0;x<=24;x++){const t=x/24*Math.max(1,w/h*1.3);p+=`${(x/24*w).toFixed(1)},${(b-am*(Math.sin(t*3.1+i*2.2)+.55*Math.sin(t*6.7+i*4.1))).toFixed(1)} `}return`<polygon fill="${c}" points="0,${h} ${p}${w},${h}"/>`};
  let st='';if(s.stars)for(let i=1;i<60;i++){const a=(i*.618)%1,b=(i*.381+i*i*.013)%1;st+=`<circle cx="${(a*w).toFixed(1)}" cy="${(b*h*.45).toFixed(1)}" r="${(u*(.0012+(i%4)*.0006)).toFixed(2)}" fill="#fff" opacity="${.3+(i%5)*.13}"/>`}
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><defs><linearGradient id="g" x2="0" y2="1"><stop stop-color="${s.sky[0]}"/><stop offset=".62" stop-color="${s.sky[1]}"/></linearGradient></defs><rect width="${w}" height="${h}" fill="url(#g)"/>${st}<circle cx="${sx}" cy="${sy}" r="${r*1.7}" fill="${s.sun[3]}" opacity=".13"/><circle cx="${sx}" cy="${sy}" r="${r}" fill="${s.sun[3]}"/>${s.h.map(hill).join('')}</svg>`;
  return cache[k]=`url("data:image/svg+xml,${encodeURIComponent(svg).replace(/'/g,'%27')}")`;
}
const hex=c=>/^#[0-9a-f]{6}$/i.test(c)?c:'#2f7bf6';
export const inkOn=c=>{c=hex(c);const[r,g,b]=[1,3,5].map(i=>{const v=parseInt(c.substr(i,2),16)/255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4});return .2126*r+.7152*g+.0722*b>.27?'#14171f':'#ffffff'};
export const color=c=>c?hex(c):'';
const FONTS={sistema:'-apple-system,BlinkMacSystemFont,"Figtree",system-ui,sans-serif',redonda:'ui-rounded,"SF Pro Rounded","Figtree",system-ui,sans-serif',serifa:'"New York","Newsreader",Georgia,serif'};
export function applyTheme(p){
  const r=document.documentElement.style,ac=hex(p.ac||'#2f7bf6'),a2=hex(p.ac2||'#f2722b');
  r.colorScheme=p.mode==='light'||p.mode==='dark'?p.mode:'';
  r.setProperty('--ac',ac);r.setProperty('--aci',inkOn(ac));r.setProperty('--ac2',a2);
  r.setProperty('--glass',(p.glass??78)/100);r.setProperty('--blur',p.blur===false?'0px':'22px');r.setProperty('--rad',(p.rad??24)+'px');r.setProperty('--font',FONTS[p.font]||FONTS.sistema);
}
export function paintWall(el,bg,src){
  let tone='#fff',img='none',col='';
  if(bg?.t==='color'){col=hex(bg.v);tone=inkOn(col)}
  else if(bg?.t==='photo'&&src(bg.v))img=`linear-gradient(#0007,#0000 30%),url("${src(bg.v)}")`,col='#0b1220';
  else{const n=SCENES[bg?.v]?bg.v:'cobalto';img=sceneURL(n,innerWidth,innerHeight);tone=SCENES[n].tone}
  if(el.dataset.img!==img){el.dataset.img=img;el.style.backgroundImage=img}
  el.style.backgroundColor=col;document.documentElement.style.setProperty('--on',tone);
}
