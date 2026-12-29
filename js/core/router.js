// Páginas internas: page('nome',{title,render(arg)}) e open('nome',arg)
import {$,morph,ic,act,esc} from './ui.js';
const R={};export const page=(n,d)=>R[n]=d;
export const stack=[];const el=$('#page');
export function drawPage(anim){
  const top=stack.at(-1);document.body.classList.toggle('lock',!!top);
  if(!top){el.hidden=true;el.innerHTML='';return}
  const html=R[top.p].render(top.arg);if(html===null){stack.pop();return drawPage()}
  if(anim)el.innerHTML='';
  el.hidden=false;morph(el,`<div class="ph"><button data-a="back" aria-label="Voltar">${ic('back')}</button><span></span>${R[top.p].bar?.(top.arg)||''}</div><div class="pg">${html}</div>`);
  if(anim){el.scrollTop=anim==='back'?top.y||0:0;el.classList.remove('in');void el.offsetWidth;if(anim!=='back')el.classList.add('in')}
}
export function open(p,arg){const t=stack.at(-1);if(t)t.y=el.scrollTop;if(t?.p===p&&t.arg===arg)return;stack.push({p,arg});drawPage('in');el.focus({preventScroll:true})}
export function back(){stack.pop();drawPage('back')}
export const barBtn=(a,icon,label,x='')=>`<button data-a="${a}" ${x} aria-label="${esc(label)}">${ic(icon)}</button>`;
act({back,go:d=>open(d.p,d.arg)});
addEventListener('keydown',e=>{if(e.key==='Escape'&&stack.length&&!document.querySelector('dialog[open]'))back()});
