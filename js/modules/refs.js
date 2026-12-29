import {all,get,put,del,src,savePhoto,dropPhoto} from '../core/store.js';
import {esc,ic,act,form,sheet,remove,empty,uniq,toast} from '../core/ui.js';
import {reg,head} from '../core/widgets.js';
import {page,open,barBtn} from '../core/router.js';
const imgs=c=>all('imgs').filter(x=>!c||x.col===c).sort((a,b)=>b.at-a.at);
const cols=()=>all('cols').sort((a,b)=>a.name.localeCompare(b.name,'pt'));
let cat='';
export const mosaic=l=>`<div class="mos ${l.length<3?'n1':''}">${l.slice(0,l.length<3?1:3).map(i=>`<img alt="" loading="lazy" src="${src(i.src)}">`).join('')}</div>`;
function editCol(id){const x=get('cols',id)||{};form('col-'+(id||'n'),id?'Editar coleção':'Nova coleção',[{k:'name',l:'Nome',v:x.name,req:1},{k:'cat',l:'Categoria',t:'combo',o:uniq('cols','cat',['Quarto','Roupas','Eletrônica','Interfaces','Arquitetura','Ideias futuras']),v:x.cat},{k:'desc',l:'Descrição',t:'area',v:x.desc}],
  v=>{const r=put('cols',{...x,...v});if(r&&!id)setTimeout(()=>open('colecao',r));return r},
  id?{del:{t:'Apagar coleção e imagens',f:()=>{const c=x,l=imgs(id);l.forEach(i=>del('imgs',i.id));del('cols',id);let back=false;toast('Coleção apagada',()=>{back=true;put('cols',c);l.forEach(i=>put('imgs',i))});setTimeout(()=>{if(!back)l.forEach(i=>dropPhoto(i.src))},7000)}}}:{})}
function rmImg(id){const x=del('imgs',id);if(!x)return;let back=false;toast('Imagem apagada',()=>{back=true;put('imgs',x)});setTimeout(()=>{if(!back)dropPhoto(x.src)},7000)}
export function addImgs(col){
  if(!all('cols').length)return editCol();
  form('img-n','Adicionar imagens',[{k:'p',l:'Imagens',t:'photos',req:1},{k:'col',l:'Coleção',t:'select',o:cols().map(c=>[c.id,c.name]),v:col||cols()[0].id},{k:'title',l:'Título'},{k:'note',l:'Observações',t:'area'}],
    v=>v.p.map((s,i)=>put('imgs',{src:s,col:v.col,title:v.title,note:v.note,at:Date.now()+i}))[0]);
}
act({'col-nova':()=>editCol(),'col-ed':({id})=>editCol(id),'img-nova':({id})=>addImgs(id),'col-cat':({v})=>{cat=v===cat?'':v;act.r()},
 'img-ed':({id})=>{const x=get('imgs',id);form('img-'+id,'Editar imagem',[{k:'title',l:'Título',v:x.title},{k:'note',l:'Observações',t:'area',v:x.note},{k:'col',l:'Coleção',t:'select',o:cols().map(c=>[c.id,c.name]),v:x.col}],v=>put('imgs',{...x,...v}),{del:{f:()=>rmImg(id)}})},
 'img-ver':({id})=>{const x=get('imgs',id);sheet(x.title||'Referência',`<div class="view"><img alt="${esc(x.title)}" src="${src(x.src)}"></div>${x.note?`<p style="white-space:pre-line">${esc(x.note)}</p>`:''}<button class="pill g" data-a="img-ed" data-id="${esc(id)}">Editar</button>`,d=>d.querySelector('.pill').addEventListener('click',()=>d.close()))},
 ver:({r})=>sheet('Imagem',`<div class="view"><img alt="" src="${src(r)}"></div>`)});
page('refs',{bar:()=>barBtn('col-nova','plus','Nova coleção'),render:()=>{const cs=uniq('cols','cat'),l=cols().filter(c=>!cat||c.cat===cat);
  return`<h1>Referências</h1>${cs.length>1?`<div class="ch">${cs.map(c=>`<button data-a="col-cat" data-v="${esc(c)}" aria-pressed="${c===cat}">${esc(c)}</button>`).join('')}</div>`:''}${l.length?`<div class="cards">${l.map(c=>{const i=imgs(c.id);return`<button class="cd" data-key="${c.id}" data-a="go" data-p="colecao" data-arg="${c.id}"><div class="pv">${i.length?mosaic(i):ic('image')}</div><div class="tx">${esc(c.name)}<small>${i.length} ${i.length===1?'imagem':'imagens'}</small></div></button>`}).join('')}</div>`:empty('Monte coleções de imagens: decoração do quarto, roupas, interfaces, o que quiser.','Nova coleção','col-nova')}`}});
page('colecao',{bar:id=>barBtn('col-ed','pencil','Editar coleção',`data-id="${esc(id)}"`)+barBtn('img-nova','plus','Adicionar imagens',`data-id="${esc(id)}"`),render:id=>{const c=get('cols',id);if(!c)return null;const l=imgs(id);
  return`<div><h1>${esc(c.name)}</h1>${c.desc?`<p class="mute" style="margin-top:6px;white-space:pre-line">${esc(c.desc)}</p>`:''}</div>${l.length?`<div class="mas">${l.map(i=>`<button data-key="${i.id}" data-a="img-ver" data-id="${i.id}"><img alt="${esc(i.title||'Referência')}" loading="lazy" src="${src(i.src)}">${i.title?`<span>${esc(i.title)}</span>`:''}</button>`).join('')}</div>`:`<div class="empty"><p>Coleção vazia.</p><button class="pill" data-a="img-nova" data-id="${esc(id)}">Adicionar imagens</button></div>`}`}});
reg({type:'colecao',name:'Coleção de imagens',mod:'ref',sizes:['s','m','l'],size:'m',opts:[{k:'id',l:'Coleção',t:'select',v:'',o:()=>[['','Mais recentes'],...cols().map(c=>[c.id,c.name])]},{k:'cap',l:'Mostrar o nome',t:'bool',v:true}],
 go:(w,o)=>get('cols',o.id)?{a:'go',p:'colecao',arg:o.id}:{a:'go',p:'refs'},render:(w,o)=>{const c=get('cols',o.id);let l=imgs(c?.id);const n=(w.o?.pula||0)%(l.length||1);l=[...l.slice(n),...l.slice(0,n)];return l.length?`${w.size==='s'?`<img class="wimg" alt="" src="${src(l[0].src)}">`:mosaic(l)}${o.cap?`<div class="wcap cut">${esc(c?.name||'Referências')}</div>`:''}`:`${head('image',esc(c?.name||'Referências'))}<p class="mute small end">${w.size==='s'?'Suas imagens aqui.':'Toque para criar uma coleção de imagens.'}</p>`}},
{type:'foto',name:'Foto',mod:'geral',sizes:['s','m','l'],opts:[{k:'p',l:'Foto',t:'photos',one:1,v:[]}],go:(w,o)=>o.p?.[0]?{a:'ver',r:o.p[0]}:{a:'w-conf',id:w.id},render:(w,o)=>o.p?.[0]?`<img class="wimg" alt="" src="${src(o.p[0])}">`:`${head('camera','Foto')}<p class="mute small end">Toque para escolher uma foto.</p>`});
