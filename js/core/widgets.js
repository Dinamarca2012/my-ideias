// Sistema de widgets. Cada módulo registra os seus com reg({...}):
//  type, name, mod, icon, sizes:['s','m','l'], size, go:{a:'ação',...}, opts:[{k,l,t,o,v}], render(w,o)
import {all,put,get,isLoaded,uid,complain,dropPhoto} from './store.js';
import {$,ic,esc,morph,act,form,sheet,menu,toast} from './ui.js';
import {inkOn,color,sceneURL} from './theme.js';
export const W=new Map();export const reg=(...d)=>d.forEach(x=>W.set(x.type,x));
export const MODS=[['geral','Geral'],['ideias','Ideias'],['fin','Finanças'],['proj','Metas e projetos'],['ref','Referências'],['est','Estudos'],['cal','Calendário'],['roupa','Guarda-roupa']];
const w=(id,type,size,style='glass',color='',o={})=>({id,type,size,style,color,o});
// Abas iniciais. São só um ponto de partida: viram dados da pessoa na primeira alteração.
const BASE=[
 {id:'inicio',name:'Início',icon:'home',bg:{t:'scene',v:'cobalto'},w:[w('a1','relogio','m','clear'),w('a2','hoje','s','tint'),w('a3','ideia','s'),w('a4','proximos','m'),w('a5','metas','s'),w('a6','saldo','s'),w('a7','projetos','m')]},
 {id:'financas',name:'Finanças',icon:'wallet',bg:{t:'scene',v:'lagoa'},w:[w('b1','saldo','m'),w('b2','gastomes','s','tint','#f2722b'),w('b3','cofre','s'),w('b4','categorias','l'),w('b5','histfin','m'),w('b6','metafin','m')]},
 {id:'projetos',name:'Projetos',icon:'target',bg:{t:'scene',v:'coral'},w:[w('c1','projetos','l'),w('c2','metas','m'),w('c3','ideias','m')]},
 {id:'estudos',name:'Estudos',icon:'book',bg:{t:'scene',v:'nevoa'},w:[w('d1','timer','m','tint'),w('d2','semana','l'),w('d3','metaest','s'),w('d4','tarefas','s'),w('d5','materias','m')]},
 {id:'refs',name:'Referências',icon:'image',bg:{t:'scene',v:'grafite'},w:[w('e1','colecao','l'),w('e2','colecao','s','glass','',{pula:3}),w('e3','colecao','s','glass','',{pula:4})]},
 {id:'roupas',name:'Guarda-roupa',icon:'shirt',bg:{t:'scene',v:'duna'},w:[w('f1','look','l'),w('f2','pecas','m')]},
 {id:'calendario',name:'Calendário',icon:'calendar',bg:{t:'scene',v:'mata'},w:[w('g1','mes','l'),w('g2','proximos','m')]}
].map((t,n)=>({...t,n}));
export const tabs=()=>{const t=all('tabs');return(t.length?t:BASE).slice().sort((a,b)=>a.n-b.n)};
export const ui={tab:'inicio',edit:false,drag:false};
export const tab=()=>{const t=tabs();return t.find(x=>x.id===ui.tab)||t[0]};
export function saveTabs(list){
  if(!isLoaded('tabs')){complain('Suas abas ainda estão carregando. Tente em um instante.');return null}
  if(!all('tabs').length)for(const b of BASE)if(!list.some(t=>t.id===b.id))put('tabs',b);
  list.forEach(t=>put('tabs',t));return true;
}
export const setW=(id,o)=>{const t=tab();return saveTabs([{...t,w:t.w.map(x=>x.id===id?{...x,...o}:x)}])};

export const optv=(d,x)=>Object.fromEntries((d.opts||[]).map(o=>[o.k,x.o?.[o.k]??o.v]));
export function box(x,extra=''){
  const d=W.get(x.type);if(!d)return'';
  const sz=d.sizes.includes(x.size)?x.size:d.sizes[0],c=color(x.color),st=['glass','solid','tint','clear'].includes(x.style)?x.style:'glass';
  const g=typeof d.go==='function'?d.go(x,optv(d,x)):d.go;
  return`<div class="w ${sz} ${st}" data-key="${esc(x.id)}" ${extra} ${c?`style="--wc:${c};--wi:${inkOn(c)}"`:''}><div class="wb" role="button" tabindex="0" aria-label="${esc(d.name)}" ${Object.entries(g||{}).map(([k,v])=>`data-${k}="${esc(v)}"`).join(' ')}>${d.render({...x,size:sz},optv(d,x))}</div><button class="x" data-a="w-rm" data-id="${esc(x.id)}" aria-label="Tirar ${esc(d.name)}"><i>${ic('x')}</i></button>${d.sizes.length>1?`<button class="rz" data-id="${esc(x.id)}" aria-label="Mudar tamanho de ${esc(d.name)}"><i></i></button>`:''}</div>`;
}
export const head=(i,t,r='')=>`<div class="wh">${ic(i)}<span class="cut">${t}</span>${r}</div>`;
const grid=$('#grid');
export function drawGrid(){
  if(ui.drag)return;
  grid.classList.toggle('ed',ui.edit);
  const t=tab();
  morph(grid,t.w.map(x=>box(x)).join('')||`<div data-key="vazio" style="grid-column:1/-1;color:var(--on)"><p style="font-size:17px;margin-bottom:12px">Esta aba está vazia. Escolha o primeiro widget.</p><button class="pill" data-a="w-add">${ic('plus')}Adicionar widget</button></div>`);
}
new ResizeObserver(()=>{
  const wd=grid.clientWidth,c=wd<560?4:wd<900?8:12;
  grid.style.setProperty('--cols',c);grid.style.setProperty('--cell',Math.min(104,(wd-12*(c-1))/c)+'px');
}).observe(grid);

let redraw=()=>{};export const setRedraw=f=>redraw=f;
export const setEdit=v=>{ui.edit=v;redraw()};

// tocar e segurar edita; em edição: arrastar move, alça redimensiona, toque configura
let hold,moved=false,st=null;
const stopHold=()=>clearTimeout(hold);
grid.addEventListener('contextmenu',e=>{if(e.target.closest('.w'))e.preventDefault()});
grid.addEventListener('pointerdown',e=>{
  const el=e.target.closest('.w');if(!el||e.button)return;moved=false;
  if(e.target.closest('.x'))return;
  const id=el.dataset.key,x0=e.clientX,y0=e.clientY;
  if(!ui.edit){st={x0,y0};hold=setTimeout(()=>{moved=true;setEdit(true);navigator.vibrate?.(10)},480);return}
  if(e.target.closest('.rz')){
    e.preventDefault();const r=el.getBoundingClientRect(),d=W.get(tab().w.find(x=>x.id===id).type),orig=['s','m','l'].find(s=>el.classList.contains(s));let cur=orig;
    const cell=(grid.clientWidth+12)/getComputedStyle(grid).getPropertyValue('--cols'),ch=parseFloat(getComputedStyle(grid).getPropertyValue('--cell'))+12;
    const dim={s:[2,2],m:[4,2],l:[4,4]};ui.drag=true;
    const mv=v=>{if(Math.hypot(v.clientX-x0,v.clientY-y0)>8)moved=true;const W2=(r.width+v.clientX-x0)/cell,H2=(r.height+v.clientY-y0)/ch;const b=[...d.sizes].sort((a,c)=>Math.hypot(dim[a][0]-W2,dim[a][1]-H2)-Math.hypot(dim[c][0]-W2,dim[c][1]-H2))[0];if(b!==cur){el.classList.replace(cur,b);cur=b}};
    const up=()=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',up);removeEventListener('pointercancel',up);ui.drag=false;
      if(cur===orig&&!moved)cur=d.sizes[(d.sizes.indexOf(orig)+1)%d.sizes.length];setW(id,{size:cur});redraw()};
    addEventListener('pointermove',mv);addEventListener('pointerup',up);addEventListener('pointercancel',up);return;
  }
  const go=()=>{ui.drag=true;moved=true;st={...st,el,id,on:true};el.classList.add('drag');navigator.vibrate?.(8)};
  st={x0,y0,el,id,go,touch:e.pointerType!=='mouse'};
  if(st.touch)hold=setTimeout(go,170);
});
addEventListener('pointermove',e=>{
  if(!st)return;const dx=e.clientX-st.x0,dy=e.clientY-st.y0;
  if(!st.on){if(Math.hypot(dx,dy)>8){stopHold();if(st.go&&!st.touch)st.go();else st=null}return}
  const over=document.elementFromPoint(e.clientX,e.clientY)?.closest('#grid .w');
  if(over&&over!==st.el&&performance.now()-(st.t||0)>220){
    const k=[...grid.children],a=k.indexOf(st.el),b=k.indexOf(over),old=new Map(k.map(n=>[n,n.getBoundingClientRect()]));
    st.t=performance.now();a<b?over.after(st.el):over.before(st.el);
    const was=old.get(st.el);st.el.style.translate='';const now=st.el.getBoundingClientRect();st.x0+=now.left-was.left+(st.tx||0);st.y0+=now.top-was.top+(st.ty||0);
    if(!matchMedia('(prefers-reduced-motion:reduce)').matches)for(const n of k){if(n===st.el)continue;const o=old.get(n),c=n.getBoundingClientRect();if(o.left!==c.left||o.top!==c.top)n.animate([{translate:`${o.left-c.left}px ${o.top-c.top}px`},{translate:'0 0'}],{duration:220,easing:'ease-out'})}
  }
  st.tx=e.clientX-st.x0;st.ty=e.clientY-st.y0;st.el.style.translate=`${st.tx}px ${st.ty}px`;
  if(e.clientY>innerHeight-110)scrollBy(0,10);else if(e.clientY<90)scrollBy(0,-10);
});
const drop=()=>{stopHold();if(st?.on){st.el.classList.remove('drag');st.el.style.translate='';ui.drag=false;
  const ids=[...grid.querySelectorAll('.w')].map(n=>n.dataset.key),t=tab();saveTabs([{...t,w:ids.map(i=>t.w.find(x=>x.id===i)).filter(Boolean)}]);redraw()}st=null};
addEventListener('pointerup',drop);addEventListener('pointercancel',drop);
grid.addEventListener('touchmove',e=>{if(ui.drag)e.preventDefault()},{passive:false});
grid.addEventListener('click',e=>{
  if(moved){e.stopPropagation();e.preventDefault();moved=false;return}
  if(!ui.edit||e.target.closest('.x,[data-a=w-add]'))return;e.stopPropagation();
  const rz=e.target.closest('.rz');
  if(rz){if(e.detail===0){const x=tab().w.find(q=>q.id===rz.dataset.id),z=W.get(x.type).sizes;setW(x.id,{size:z[(z.indexOf(x.size)+1)%z.length]})}return}
  const el=e.target.closest('.w');if(el)config(el.dataset.key);
});

const STY=[['glass','Vidro'],['solid','Sólido'],['tint','Colorido'],['clear','Sem fundo']],SZ={s:'Pequeno',m:'Médio',l:'Grande'};
export function config(id){
  const t=tab(),x=t.w.find(q=>q.id===id),d=W.get(x.type);if(!d)return;
  form('w-'+id,d.name,[
    ...(d.opts||[]).map(o=>({...o,o:typeof o.o==='function'?o.o():o.o,v:x.o?.[o.k]??o.v})),
    {k:'_size',l:'Tamanho',t:'chips',o:d.sizes.map(s=>[s,SZ[s]]),v:x.size},{k:'_style',l:'Estilo',t:'chips',o:STY,v:x.style},{k:'_color',l:'Cor',t:'color',v:x.color||'',none:'Cor do tema'},
    {k:'_pos',l:'Posição',t:'select',o:t.w.map((_,i)=>[String(i),`${i+1}º`]),v:String(t.w.indexOf(x))},
    {k:'_tab',l:'Aba',t:'select',o:tabs().map(q=>[q.id,q.name]),v:t.id}
  ],v=>{
    const o={...x.o};for(const q of d.opts||[]){if(q.t==='photos'&&x.o?.[q.k]?.[0]&&x.o[q.k][0]!==v[q.k][0])dropPhoto(x.o[q.k][0]);o[q.k]=v[q.k]}
    const n={...x,o,size:v._size,style:v._style,color:v._color},rest=t.w.filter(q=>q.id!==id);
    if(v._tab!==t.id){const to=tabs().find(q=>q.id===v._tab);return saveTabs([{...t,w:rest},{...to,w:[...to.w,n]}])}
    rest.splice(+v._pos,0,n);return saveTabs([{...t,w:rest}]);
  },{del:{t:'Tirar da aba',f:()=>rmW(id)}});
}
function rmW(id){const t=tab();if(saveTabs([{...t,w:t.w.filter(x=>x.id!==id)}]))toast('Widget retirado',()=>saveTabs([t]))}
act({
  'w-rm':({id})=>rmW(id),
  'w-add':()=>{
    const bg=tab().bg,wall=bg?.t==='scene'?`background-image:${sceneURL(bg.v,400,700)}`:'background:#24406b';
    sheet('Adicionar widget',MODS.map(([m,n])=>{const L=[...W.values()].filter(d=>d.mod===m);return L.length?`<section class="sec"><h3>${n}</h3><div class="gwall" style="${esc(wall)}"><div class="gal">${L.map(d=>box({id:d.type,type:d.type,size:d.size||d.sizes[0],style:'glass',o:{}},'').replace(/<button class="(x|rz)".*?<\/button>/g,'').replace('class="w ',`data-t="${d.type}" class="w `)).join('')}</div></div></section>`:''}).join(''),D=>{
      const pick=e=>{const c=e.target.closest('[data-t]');if(!c)return;e.preventDefault();e.stopPropagation();const d=W.get(c.dataset.t),t=tab();
        if(saveTabs([{...t,w:[...t.w,{id:uid(),type:d.type,size:d.size||d.sizes[0],style:'glass',color:'',o:{}}]}])){D.close();toast(d.name+' adicionado no fim da aba')}};
      D.querySelector('.sb').addEventListener('click',pick);D.querySelector('.sb').addEventListener('keydown',e=>{if(e.key==='Enter')pick(e)});
    })}
});
