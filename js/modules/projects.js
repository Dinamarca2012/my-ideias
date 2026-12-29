import {all,get,put,src,dropPhoto} from '../core/store.js';
import {esc,ic,act,onSubmit,form,remove,empty,near,iso,uniq,seg,bar,ring,check} from '../core/ui.js';
import {reg,head} from '../core/widgets.js';
import {page,open,barBtn} from '../core/router.js';
export const prog=x=>x.done?100:x.steps?.length?x.steps.filter(s=>s.d).length/x.steps.length*100:x.p||0;
const live=k=>all('items').filter(x=>!x.done&&(!k||x.kind===k)).sort((a,b)=>(a.due||'9')<(b.due||'9')?-1:1);
let F='tudo',C='';
export function editItem(id,kind='projeto'){
  const x=get('items',id)||{kind};
  form('it-'+(id||'n'),id?'Editar':'Novo',[{k:'kind',l:'Tipo',t:'chips',o:[['projeto','Projeto'],['meta','Meta']],v:x.kind},{k:'name',l:'Nome',v:x.name,req:1},{k:'desc',l:'Descrição',t:'area',v:x.desc},{k:'due',l:'Prazo',t:'date',v:x.due},{k:'cat',l:'Categoria',t:'combo',o:uniq('items','cat',['Pessoal','Estudos','Tecnologia','Quarto']),v:x.cat},
    ...(id?[]:[{k:'st',l:'Passos',t:'area',h:'Um por linha. Dá para adicionar depois.'}]),{k:'col',l:'Coleção de referências',t:'select',o:[['','Nenhuma'],...all('cols').map(c=>[c.id,c.name])],v:x.col||''},{k:'pics',l:'Imagens',t:'photos',v:x.pics||[]}],
    ({st,...v})=>{(x.pics||[]).filter(p=>!v.pics.includes(p)).forEach(dropPhoto);const r=put('items',{...x,...v,steps:x.steps||(st||'').split('\n').map(s=>s.trim()).filter(Boolean).map(t=>({t,d:false})),at:x.at||Date.now()});if(r&&!id)setTimeout(()=>open('projeto',r));return r},
    id?{del:{f:()=>remove('items',id,x.kind==='meta'?'Meta apagada':'Projeto apagado')}}:{});
}
const step=(id,fn)=>{const x=get('items',id);return put('items',{...x,steps:fn(x.steps.map(s=>({...s})))})};
act({'it-novo':()=>editItem(),'meta-nova':()=>editItem(null,'meta'),'it-ed':({id})=>editItem(id),'it-f':({v})=>{F=v;act.r()},'it-c':({v})=>{C=v===C?'':v;act.r()},
  'st-t':({id,i})=>step(id,s=>{s[i].d=!s[i].d;return s}),
  'st-ed':({id,i})=>form('st-'+id+i,'Editar passo',[{k:'t',l:'Passo',v:get('items',id).steps[i].t,req:1},{k:'up',l:'Mover para o começo',t:'bool'}],v=>step(id,s=>{s[i].t=v.t;if(v.up)s.unshift(...s.splice(i,1));return s}),{del:{f:()=>step(id,s=>s.filter((_,j)=>j!=i))}}),
  'it-p':({id})=>form('p-'+id,'Progresso',[{k:'p',l:'Quanto já andou',t:'range',min:0,max:100,v:get('items',id).p||0}],v=>put('items',{...get('items',id),p:+v.p})),
  'it-ok':({id})=>{const x=get('items',id);put('items',{...x,done:x.done?'':iso()})}});
onSubmit({step:(v,{id})=>step(id,s=>[...s,{t:v,d:false}])});
const late=x=>x.due&&!x.done&&x.due<iso();
const due=x=>x.done?'Concluído '+near(x.done).toLowerCase():x.due?(late(x)?'Venceu ':'Até ')+near(x.due).toLowerCase():'';
page('projetos',{bar:()=>barBtn('it-novo','plus','Novo'),render:()=>{
  const l=all('items').filter(x=>(F==='feitos'?x.done:!x.done&&(F==='tudo'||x.kind===F))&&(!C||x.cat===C)).sort((a,b)=>(a.due||'9')<(b.due||'9')?-1:1),cs=uniq('items','cat');
  return`<h1>Metas e projetos</h1><div class="sec">${seg('it-f',F,[['tudo','Tudo'],['meta','Metas'],['projeto','Projetos'],['feitos','Feitos']])}${cs.length>1?`<div class="ch">${cs.map(c=>`<button data-a="it-c" data-v="${esc(c)}" aria-pressed="${c===C}">${esc(c)}</button>`).join('')}</div>`:''}</div>
  ${l.length?l.map(x=>`<button class="box" data-key="${x.id}" style="text-align:left" data-a="go" data-p="projeto" data-arg="${x.id}"><div class="row" style="gap:16px">${ring(prog(x),68)}<div class="f"><b style="font-size:18px;line-height:1.2;overflow-wrap:anywhere">${esc(x.name)}</b><div class="mute small">${[x.kind==='meta'?'Meta':'Projeto',esc(x.cat)].filter(Boolean).join(', ')}</div><div class="small ${late(x)?'bad':'mute'}">${due(x)}</div></div></div></button>`).join(''):empty(F==='feitos'?'O que você concluir aparece aqui.':'Nada por aqui. Comece com um projeto e divida em passos.',F==='feitos'?'':'Criar',F==='meta'?'meta-nova':'it-novo')}`}});
page('projeto',{bar:id=>barBtn('it-ed','pencil','Editar',`data-id="${esc(id)}"`),render:id=>{const x=get('items',id);if(!x)return null;const s=x.steps||[],n=s.filter(q=>q.d).length,c=get('cols',x.col),im=c?all('imgs').filter(i=>i.col===c.id).slice(0,8):[];
  return`<h1>${esc(x.name)}</h1><div class="box"><div class="row" style="gap:18px">${ring(prog(x),104)}<div class="f"><b style="font-size:19px">${s.length?`${n} de ${s.length} passos`:x.kind==='meta'?'Meta':'Projeto'}</b><div class="${late(x)?'bad':'mute'}">${due(x)||'Sem prazo'}</div><div class="mute">${esc(x.cat)}</div></div></div>${s.length||x.done?'':`<button class="pill g" data-a="it-p" data-id="${esc(id)}">Ajustar progresso</button>`}</div>
  ${x.desc?`<p style="white-space:pre-line">${esc(x.desc)}</p>`:''}
  <section class="sec"><h2>Passos</h2>${s.length?`<div class="list">${s.map((q,i)=>`<div class="li">${check(q.d,'st-t',`data-id="${esc(id)}" data-i="${i}"`,q.t)}<button class="f ${q.d?'dn':''}" style="text-align:left;min-height:40px" data-a="st-ed" data-id="${esc(id)}" data-i="${i}">${esc(q.t)}</button></div>`).join('')}</div>`:''}<form class="add" data-s="step" data-id="${esc(id)}"><input id="novo-passo" placeholder="Novo passo" aria-label="Novo passo" autocomplete="off" enterkeyhint="done"><button class="pill" aria-label="Adicionar passo">${ic('plus')}</button></form></section>
  ${x.pics?.length?`<section class="sec"><h2>Imagens</h2><div class="mas">${x.pics.map(p=>`<button data-a="ver" data-r="${esc(p)}"><img alt="" loading="lazy" src="${src(p)}"></button>`).join('')}</div></section>`:''}
  ${c?`<section class="sec"><h2><span class="cut">${esc(c.name)}</span><button data-a="go" data-p="colecao" data-arg="${c.id}">Abrir</button></h2>${im.length?`<div class="hs">${im.map(i=>`<img alt="${esc(i.title)}" src="${src(i.src)}" style="height:130px;border-radius:14px">`).join('')}</div>`:'<p class="mute">Coleção vazia.</p>'}</section>`:''}
  <button class="pill ${x.done?'g':''}" data-a="it-ok" data-id="${esc(id)}">${x.done?'Reabrir':'Marcar como concluído'}</button>`}});
const mk=(type,kind,name,nov)=>({type,name,mod:'proj',sizes:['s','m','l'],size:'m',go:{a:'go',p:'projetos'},opts:[{k:'id',l:'Mostrar',t:'select',v:'',o:()=>[['','Os de prazo mais próximo'],...live(kind).map(g=>[g.id,g.name])]}],render:(w,o)=>{
  const one=get('items',o.id),l=one&&!one.done?[one]:live(kind),h=head('target',name);
  if(!l.length)return`${h}<div class="end row"><p class="mute small f">${kind==='meta'?'Defina uma meta.':'Comece um projeto.'}</p><button class="pb" style="width:44px;height:44px" data-a="${nov}" aria-label="Criar">${ic('plus')}</button></div>`;
  if(w.size==='s')return`<div class="wh"><span class="cut">${esc(l[0].name)}</span></div><div style="margin:auto">${ring(prog(l[0]),96)}</div>`;
  return h+l.slice(0,w.size==='l'?5:2).map(x=>`<div style="margin-top:${w.size==='l'?8:2}px"><div class="row" style="margin-bottom:5px"><span class="f cut" style="font-weight:600">${esc(x.name)}</span><span class="small mute">${w.size==='l'&&x.due?near(x.due):Math.round(prog(x))+'%'}</span></div>${bar(prog(x))}</div>`).join('')}});
reg(mk('metas','meta','Metas','meta-nova'),mk('projetos','projeto','Projetos','it-novo'));
