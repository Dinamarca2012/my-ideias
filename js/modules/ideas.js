import {all,get,put} from '../core/store.js';
import {esc,ic,act,form,remove,empty,near,iso,toast} from '../core/ui.js';
import {reg,head} from '../core/widgets.js';
import {page,open,barBtn} from '../core/router.js';
const list=()=>all('ideas').sort((a,b)=>(b.pin?1:0)-(a.pin?1:0)||b.at-a.at);
export function editIdea(id){
  const x=get('ideas',id)||{};
  form('ideia-'+(id||'nova'),id?'Editar ideia':'Nova ideia',[{k:'t',l:'Ideia',v:x.t,req:1},{k:'n',l:'Detalhes',t:'area',v:x.n},{k:'pin',l:'Fixar no topo',t:'bool',v:x.pin}],
    v=>put('ideas',{...x,...v,at:x.at||Date.now()}),id?{del:{f:()=>remove('ideas',id,'Ideia apagada')}}:{});
}
act({'ideia-nova':()=>editIdea(),'ideia-ed':({id})=>editIdea(id),
  'ideia-proj':({id})=>{const x=get('ideas',id),p=put('items',{kind:'projeto',name:x.t,desc:x.n||'',cat:'',due:'',steps:[],pics:[],at:Date.now()});if(p){toast('Virou projeto');open('projeto',p)}}});
page('ideias',{bar:()=>barBtn('ideia-nova','plus','Nova ideia'),render:()=>{const l=list();return`<h1>Ideias</h1>${l.length?`<div class="list">${l.map(x=>`<div class="li" data-key="${x.id}"><button class="f" style="text-align:left;min-height:44px" data-a="ideia-ed" data-id="${x.id}"><b>${esc(x.t)}</b>${x.n?`<div class="mute small" style="white-space:pre-line">${esc(x.n)}</div>`:''}<div class="mute t13">${x.pin?'Fixada, ':''}${near(iso(new Date(x.at)))}</div></button><button class="ck" data-a="ideia-proj" data-id="${x.id}" aria-label="Transformar em projeto" title="Transformar em projeto" style="color:var(--ac)">${ic('target')}</button></div>`).join('')}</div>`:empty('Nenhuma ideia guardada. Anote a primeira antes que ela escape.','Nova ideia','ideia-nova')}`}});
reg({type:'ideia',name:'Anotar ideia',mod:'ideias',sizes:['s'],go:{a:'ideia-nova'},render:()=>`${head('bulb','Ideia')}<div class="end row"><div class="f"><b style="font-size:18px;line-height:1.15;display:block">Anotar uma ideia</b></div><span class="pb">${ic('plus')}</span></div>`},
{type:'ideias',name:'Ideias recentes',mod:'ideias',sizes:['s','m','l'],size:'m',go:{a:'go',p:'ideias'},render:w=>{const l=list().slice(0,w.size==='l'?8:3);return head('bulb','Ideias')+(l.length?l.map(x=>`<div class="cut ${w.size==='s'?'small':''}">${esc(x.t)}</div>`).join(''):'<p class="mute small end">Suas ideias aparecem aqui.</p>')}});
