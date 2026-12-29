// Peças de interface compartilhadas: ícones, datas, dinheiro, folhas e formulários.
import {savePhoto,src,get,put,del,all} from './store.js';
import {sceneURL,SCENES,COLORS} from './theme.js';
export const esc=s=>String(s??'').replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
export const $=s=>document.querySelector(s);
const P={
home:'M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z',wallet:'M4 7a2 2 0 0 1 2-2h11v3M4 7v10a2 2 0 0 0 2 2h13a1 1 0 0 0 1-1V9a1 1 0 0 0-1-1H5M16 13.5h.01',
target:'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8z',book:'M12 6c-2-1.500-5-2-8-1.500V19c3-.5 6 0 8 1.500 2-1.500 5-2 8-1.500V4.500C17 4 14 4.500 12 6zM12 6v14.500',
image:'M5 4h14a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1zM4 16l5-5 5 5 2-2 4 4M15.500 8.500h.01',shirt:'M8 4l-5 4 2.500 3.500L7 10.500V20h10v-9.500l1.500 1L21 8l-5-4c-1 2.500-7 2.500-8 0z',
calendar:'M5 6h14a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1zM4 10h16M8 3.500V7M16 3.500V7',bulb:'M9 18h6M10 21h4M12 3a6 6 0 0 0-3.500 10.900c.6.5.5 1.100.5 1.600h6c0-.5-.1-1.100.5-1.600A6 6 0 0 0 12 3z',
gear:'M4 7h9M17 7h3M4 17h3M11 17h9M15 9.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5zM9 19.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5z',plus:'M12 5v14M5 12h14',check:'M5 12.500l4.500 4.500L19 7.500',back:'M15 5l-7 7 7 7',next:'M9 5l7 7-7 7',
trash:'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13',play:'M8 5l11 7-11 7z',pause:'M8 5v14M16 5v14',stop:'M7 7h10v10H7z',heart:'M12 20S4 15 4 9.500A4.500 4.500 0 0 1 12 7a4.500 4.500 0 0 1 8 2.500C20 15 12 20 12 20z',
grid:'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',pencil:'M4 20l1-4L16 5l3 3L8 19z',clock:'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2',safe:'M4 4h16v14H4zM7 18v2.500M17 18v2.500M12 14a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM12 8V6.500M15 11h1.500',
chart:'M5 20V11M12 20V4M19 20v-6',camera:'M4 8h4l1.500-3h5L16 8h4v11H4zM12 16.500a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',x:'M6 6l12 12M18 6L6 18',music:'M9 18V6l10-2v12M9 18a2.500 2.500 0 1 1-5 0 2.500 2.500 0 0 1 5 0zM19 16a2.500 2.500 0 1 1-5 0 2.500 2.500 0 0 1 5 0z',
game:'M7 8h10a4 4 0 0 1 4 4.500c-.3 3-1 5.500-3 5.500-1.500 0-2-2-3.500-2h-5C8 16 7.500 18 6 18c-2 0-2.700-2.500-3-5.500A4 4 0 0 1 7 8zM8 11v3M6.500 12.500h3M16 12.500h.01',gym:'M3 10v4M6 7v10M18 7v10M21 10v4M6 12h12',plane:'M21 3L3 10l7 3 3 7zM21 3L10 13',code:'M8 7l-5 5 5 5M16 7l5 5-5 5M13.500 5l-3 14',
leaf:'M5 19C5 9 11 5 20 4c0 10-4 15-12 14M5 21c1-5 4-8 9-10',bell:'M6 17V11a6 6 0 0 1 12 0v6l1.500 1.500h-15zM10 21h4',eye:'M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12zM12 14.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5z',off:'M4 4l16 16M9 6c1-.3 2-.5 3-.5 6 0 9.500 6.500 9.500 6.500s-1 1.900-3 3.700M6 8c-2.300 1.700-3.500 4-3.500 4S6 18.500 12 18.500c1.300 0 2.500-.3 3.500-.7',
up:'M12 19V5M6 11l6-6 6 6',down:'M12 5v14M6 13l6 6 6-6',dice:'M5 5h14v14H5zM9 9h.01M15 15h.01M12 12h.01M15 9h.01M9 15h.01',more:'M6 12h.01M12 12h.01M18 12h.01',pin:'M9 4h6l-1 6 3 3v2H7v-2l3-3zM12 15v5',star:'M12 4l2.500 5.200 5.700.8-4.100 4 1 5.600L12 17l-5.100 2.600 1-5.600-4.100-4 5.700-.8z',car:'M4 16v-4l2-5h12l2 5v4zM4 12h16M7 16v2.500M17 16v2.500'};
export const TABICONS=['home','wallet','target','book','image','shirt','calendar','bulb','star','heart','music','game','gym','plane','code','leaf','car','camera','chart','clock'];
export const ic=n=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${P[n]||P.grid}"/></svg>`;

// datas (sempre no horário local)
const p2=n=>String(n).padStart(2,'0');
export const iso=(d=new Date())=>`${d.getFullYear()}-${p2(d.getMonth()+1)}-${p2(d.getDate())}`;
export const day=s=>{const[y,m,d]=String(s).split('-').map(Number);return new Date(y,m-1,d||1)};
export const plus=(s,n)=>{const d=day(s);d.setDate(d.getDate()+n);return iso(d)};
export const ym=(n=0,from=new Date())=>iso(new Date(from.getFullYear(),from.getMonth()+n,1)).slice(0,7);
export const f=(s,o)=>day(s).toLocaleDateString('pt-BR',o);
export const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
export const mon=s=>cap(f(s+'-01',{month:'long',year:'numeric'}));
export const mo3=s=>f(s+'-01',{month:'short'}).replace('.','');
export function near(s){const n=Math.round((day(s)-day(iso()))/864e5);return n===0?'Hoje':n===1?'Amanhã':n===-1?'Ontem':n>1&&n<7?cap(f(s,{weekday:'long'})):f(s,{day:'numeric',month:'short',...(s.slice(0,4)!==iso().slice(0,4)&&{year:'numeric'})}).replace('.','')}
export const hm=s=>{const m=Math.floor(s/60);return m<60?m+' min':Math.floor(m/60)+'h'+(m%60?p2(m%60):'')};
export const clk=s=>{s=Math.max(0,Math.floor(s));const h=Math.floor(s/3600);return (h?h+':':'')+p2(Math.floor(s/60)%60)+':'+p2(s%60)};

// dinheiro em centavos
export const brl=c=>(c/100).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
export const money=c=>prefs().hide?'R$ ••••':brl(c);
export function cents(t){t=String(t).replace(/[^\d,.-]/g,'');if(t.includes(','))t=t.replace(/\./g,'').replace(',','.');else if(/^-?\d{1,3}(\.\d{3})+$/.test(t))t=t.replace(/\./g,'');return Math.round(parseFloat(t)*100)}
export const prefs=()=>get('prefs','main')||{};
export const setPrefs=o=>put('prefs',{...prefs(),...o,id:'main'});

// ações: <button data-a="nome" data-x="...">
const acts={},subm={};
export const act=o=>Object.assign(acts,o);
export const onSubmit=o=>Object.assign(subm,o);
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b&&acts[b.dataset.a]){e.preventDefault();acts[b.dataset.a](b.dataset,b,e)}});
document.addEventListener('submit',e=>{const n=e.target.dataset.s;if(!n)return;e.preventDefault();const i=e.target.querySelector('input'),v=i.value.trim();if(v&&subm[n](v,e.target.dataset)!==null)i.value=''});
document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches('[role=button][data-a]')){e.preventDefault();e.target.click()}});

// atualiza só o que mudou, sem perder foco nem rolagem
export function morph(root,html){const t=document.createElement('template');t.innerHTML=html;kids(root,t.content)}
const key=n=>n.nodeType===1?n.dataset.key:undefined;
function kids(a,b){
  const keyed=new Map([...a.children].filter(key).map(n=>[key(n),n]));let c=a.firstChild;
  for(const n of [...b.childNodes]){
    const k=key(n);let m=k?keyed.get(k):c&&!key(c)&&c.nodeName===n.nodeName?c:null;
    if(m&&m.nodeName===n.nodeName){if(m===c)c=c.nextSibling;else a.insertBefore(m,c);one(m,n)}
    else a.insertBefore(n,c);
  }
  while(c){const x=c.nextSibling;c.remove();c=x}
}
function one(a,b){
  if(a.nodeType!==1){if(a.data!==b.data)a.data=b.data;return}
  for(const x of [...a.attributes])if(!b.hasAttribute(x.name))a.removeAttribute(x.name);
  for(const x of b.attributes)if(a.getAttribute(x.name)!==x.value)a.setAttribute(x.name,x.value);
  if(a.nodeName==='INPUT'||a.nodeName==='TEXTAREA')return;
  kids(a,b);
}

// aviso com desfazer
let tt;
export function toast(msg,undo){
  const el=$('#toast');clearTimeout(tt);
  el.innerHTML=`<div><span>${esc(msg)}</span>${undo?'<button>Desfazer</button>':''}</div>`;
  if(el.showPopover){el.popover='manual';try{el.hidePopover()}catch{}el.showPopover()}
  const end=()=>{clearTimeout(tt);el.innerHTML='';try{el.hidePopover?.()}catch{}};
  if(undo)el.querySelector('button').onclick=()=>{end();undo()};
  tt=setTimeout(end,undo?6000:3200);
}
export function remove(k,id,msg='Apagado'){const o=del(k,id);if(o)toast(msg,()=>put(k,o));return o}

// folhas
export function sheet(title,html,ready){
  const d=document.createElement('dialog');
  d.innerHTML=`<div class="sh"><h2 tabindex="-1" autofocus style="outline:0">${esc(title)}</h2><button type="button" aria-label="Fechar">${ic('x')}</button></div><div class="sb">${html}</div>`;
  document.body.append(d);
  d.querySelector('.sh button').onclick=()=>d.close();
  let down=false;d.onpointerdown=e=>down=e.target===d;d.onclick=e=>{if(e.target===d&&down)d.close()};
  d.addEventListener('close',()=>d.remove());
  d.showModal();ready?.(d);return d;
}
export const menu=(title,items)=>sheet(title,`<div class="list">${items.map((x,i)=>`<button class="li" data-i="${i}"><span class="ic n">${ic(x.i)}</span><span class="f ${x.bad?'bad':''}">${esc(x.t)}</span></button>`).join('')}</div>`,d=>d.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{d.close();items[b.dataset.i].f()}));

// sem este ouvinte, o iPhone não mostra o efeito de toque nos botões
document.addEventListener('touchstart',()=>{},{passive:true});
export const drafts={};
/* campos: {k,l,t,v,o,h,req}; t: text area money number date time select chips combo bool color icon photos bg range */
export function form(id,title,fields,save,{ok='Salvar',del:rm}={}){
  const V={};let busy=0,done=false;
  for(const x of fields)V[x.k]=drafts[id]?.[x.k]??x.v??(x.t==='photos'?[]:x.t==='bool'?false:'');
  drafts[id]=V;
  const O=x=>(x.o||[]).map(o=>Array.isArray(o)?o:[o,o]);
  const field=x=>{
    const n='f-'+x.k,v=V[x.k],lab=`<label for="${n}">${esc(x.l)}</label>`,hp=x.h?`<small>${esc(x.h)}</small>`:'',grp=h=>`<div class="fl" role="group" aria-label="${esc(x.l)}"><span class="lb">${esc(x.l)}</span>${h}${hp}</div>`;
    const pr=b=>`aria-pressed="${!!b}"`;
    switch(x.t){
      case'area':return`<div class="fl">${lab}<textarea id="${n}" data-k="${x.k}">${esc(v)}</textarea>${hp}</div>`;
      case'money':return`<div class="fl">${lab}<input class="mv" id="${n}" data-k="${x.k}" inputmode="decimal" autocomplete="off" placeholder="0,00" value="${esc(typeof v==='number'?(v/100).toFixed(2).replace('.',','):v)}">${hp}</div>`;
      case'select':return`<div class="fl">${lab}<div class="dt"><select id="${n}" data-k="${x.k}">${O(x).map(([a,b])=>`<option value="${esc(a)}" ${a===v?'selected':''}>${esc(b)}</option>`).join('')}</select>${ic('down')}</div>${hp}</div>`;
      case'chips':return grp(`<div class="ch">${O(x).map(([a,b])=>`<button type="button" data-set="${x.k}" data-v="${esc(a)}" ${pr(a===v)}>${esc(b)}</button>`).join('')}</div>`);
      case'combo':return`<div class="fl">${lab}<input id="${n}" data-k="${x.k}" value="${esc(v)}" autocomplete="off"><div class="ch">${O(x).map(([a])=>`<button type="button" data-set="${x.k}" data-v="${esc(a)}" ${pr(a===v)}>${esc(a)}</button>`).join('')}</div>${hp}</div>`;
      case'icon':return grp(`<div class="ch">${TABICONS.map(a=>`<button type="button" class="ib" aria-label="${a}" data-set="${x.k}" data-v="${a}" ${pr(a===v)}>${ic(a)}</button>`).join('')}</div>`);
      case'bool':return`<label class="sw"><span>${esc(x.l)}</span><input type="checkbox" role="switch" id="${n}" data-k="${x.k}" ${v?'checked':''}></label>${hp}`;
      case'range':return`<div class="fl">${lab}<input type="range" id="${n}" data-k="${x.k}" min="${x.min}" max="${x.max}" value="${esc(v)}">${hp}</div>`;
      case'color':return grp(`<div class="cs">${x.none?`<button type="button" aria-label="${esc(x.none)}" title="${esc(x.none)}" data-set="${x.k}" data-v="" style="--c:var(--ac)" ${pr(!v)}></button>`:''}${COLORS.map(c=>`<button type="button" aria-label="Cor ${c}" data-set="${x.k}" data-v="${c}" style="--c:${c}" ${pr(c===v)}></button>`).join('')}<input type="color" aria-label="Outra cor" data-k="${x.k}" value="${esc(v||'#2f7bf6')}"></div>`);
      case'photos':return grp(`<div class="th">${(Array.isArray(v)?v:[]).map((r,i)=>`<div><img alt="" src="${src(r)}"><button type="button" aria-label="Tirar foto" data-rm="${x.k}" data-v="${i}"><i>${ic('x')}</i></button></div>`).join('')}${x.one&&v.length?'':`<label>${ic('camera')}<input type="file" accept="image/*" aria-label="Escolher foto" data-ph="${x.k}" ${x.one?'':'multiple'}></label>`}</div>`);
      case'bg':return grp(`<div class="sc">${Object.keys(SCENES).map(s=>`<button type="button" aria-label="${SCENES[s].n}" data-bg="scene" data-v="${s}" style="background-image:${esc(sceneURL(s,120,170))}" ${pr(v.t==='scene'&&v.v===s)}></button>`).join('')}</div><span class="lb">Cor lisa</span><div class="cs">${['#0b1220','#f3f3f5',...COLORS].map(c=>`<button type="button" aria-label="Cor ${c}" data-bg="color" data-v="${c}" style="--c:${c}" ${pr(v.t==='color'&&v.v===c)}></button>`).join('')}<input type="color" aria-label="Outra cor" data-bgc value="${esc(v.t==='color'?v.v:'#0b1220')}"></div><span class="lb">Sua foto</span><div class="th">${v.t==='photo'?`<div><img alt="" src="${src(v.v)}"></div>`:''}<label>${ic('camera')}<input type="file" accept="image/*" aria-label="Escolher foto de fundo" data-ph="${x.k}"></label></div>`);
      case'date':case'time':return`<div class="fl">${lab}<div class="dt ${v?'':'vz'}"><input id="${n}" data-k="${x.k}" type="${x.t}" value="${esc(v)}">${v?'':`<span aria-hidden="true">${x.t==='time'?'Escolher horário':'Escolher data'}</span>`}${ic(x.t==='time'?'clock':'calendar')}</div>${hp}</div>`;
      default:return`<div class="fl">${lab}<input id="${n}" data-k="${x.k}" type="${x.t||'text'}" ${x.t==='number'?'inputmode="numeric" min="0"':''} value="${esc(v)}" autocomplete="off">${hp}</div>`;
    }
  };
  const d=sheet(title,`<form novalidate><div style="display:grid;gap:16px" data-fs></div><p class="err" role="alert" hidden></p><button class="pill" style="width:100%;margin-top:16px;min-height:52px">${esc(ok)}</button>${rm?`<button type="button" class="pill g bad" data-del style="width:100%;margin-top:10px">${esc(rm.t||'Apagar')}</button>`:''}</form>`);
  const F=d.querySelector('form'),fs=d.querySelector('[data-fs]'),er=d.querySelector('.err'),go=F.querySelector('.pill');
  const draw=()=>morph(fs,fields.filter(x=>!x.if||x.if(V)).map(x=>`<div data-key="${x.k}">${field(x)}</div>`).join(''));
  const say=m=>{er.textContent=m;er.hidden=!m;if(m)er.scrollIntoView({block:'nearest'})};
  draw();
  F.oninput=e=>{const k=e.target.dataset.k;if('bgc'in e.target.dataset){V[fields.find(x=>x.t==='bg').k]={t:'color',v:e.target.value};draw()}else if(k){V[k]=e.target.type==='checkbox'?e.target.checked:e.target.value;if(e.target.type!=='text'||e.target.nextElementSibling?.matches('.ch'))draw()}};
  F.onclick=e=>{const b=e.target.closest('button[type=button]');if(!b)return;const s=b.dataset;
    if('del'in s){done=true;d.close();rm.f()}
    else if(s.rm){V[s.rm]=V[s.rm].filter((_,i)=>i!=s.v);draw()}
    else if(s.bg){V[fields.find(x=>x.t==='bg').k]={t:s.bg,v:s.v};draw()}
    else if(s.set){const cb=fields.find(q=>q.k===s.set)?.t==='combo';if(cb&&V[s.set]===s.v)s.x='1';else delete s.x;V[s.set]=s.x?'':s.v;if(document.activeElement?.matches?.('input,textarea'))document.activeElement.blur();const i=fs.querySelector(`input[data-k="${s.set}"]:not([type=color])`);if(i)i.value=V[s.set];draw()}};
  F.onchange=async e=>{const k=e.target.dataset.ph;if(!k)return;const x=fields.find(q=>q.k===k),files=[...e.target.files];e.target.value='';say('');
    busy++;go.disabled=true;go.textContent='Enviando foto…';
    for(const fl of files)try{const r=await savePhoto(fl);V[k]=x.t==='bg'?{t:'photo',v:r}:x.one?[r]:[...V[k],r];draw()}catch(q){say(q.message)}
    if(!--busy){go.disabled=false;go.textContent=ok}};
  F.onsubmit=e=>{e.preventDefault();if(busy)return;const R={...V};
    for(const x of fields){if(x.if&&!x.if(V))continue;
      if(x.t==='money'){const c=typeof R[x.k]==='number'?R[x.k]:cents(R[x.k]);if(Number.isNaN(c)&&(x.req||String(R[x.k]).trim()))return say(`Preencha ${x.l.toLowerCase()} com um número, como 25,90.`);R[x.k]=Number.isNaN(c)?0:c;if(x.req&&!R[x.k])return say(`${x.l} precisa ser maior que zero.`)}
      else if(x.t==='number')R[x.k]=Math.max(0,parseInt(R[x.k],10)||0);
      else if(typeof R[x.k]==='string')R[x.k]=R[x.k].trim();
      if(x.req&&(R[x.k]===''||R[x.k]?.length===0))return say(`Falta preencher: ${x.l.toLowerCase()}.`)}
    const m=save(R);if(m===null)return;if(typeof m==='string'&&m.startsWith('!'))return say(m.slice(1));done=true;d.close()};
  d.addEventListener('close',()=>{delete drafts[id]});
  return d;
}
export const uniq=(k,fld,base=[])=>[...new Set([...base,...all(k).map(x=>x[fld]).filter(Boolean)])];

// pedaços visuais
export const ring=(p,size,txt)=>`<div class="ring" style="width:${size}px;height:${size}px;font-size:${Math.round(size/4.2)}px"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="44"/><circle cx="50" cy="50" r="44" stroke-dasharray="276.5" stroke-dashoffset="${276.5*(1-Math.min(1,p/100))}" ${p<=0?'style="stroke:none"':''}/></svg><b>${txt??Math.round(p)+'%'}</b></div>`;
export const bar=(p,c)=>`<div class="bar"><i style="width:${Math.max(0,Math.min(100,p))}%${c?`;background:${c}`:''}"></i></div>`;
export const check=(on,a,data,label)=>`<button class="ck ${on?'on':''}" role="checkbox" aria-checked="${!!on}" aria-label="${esc(label)}" data-a="${a}" ${data}><i>${ic('check')}</i></button>`;
export const empty=(t,b,a)=>`<div class="empty"><p>${t}</p>${b?`<button class="pill" data-a="${a}">${b}</button>`:''}</div>`;
export const seg=(a,cur,o)=>`<div class="seg">${o.map(([v,t])=>`<button data-a="${a}" data-v="${v}" aria-pressed="${v===cur}">${t}</button>`).join('')}</div>`;
export function line(v){
  const mx=Math.max(...v),mn=Math.min(0,...v),r=mx-mn||1,p=v.map((y,i)=>`${(i/(v.length-1||1)*100).toFixed(1)},${(38-(y-mn)/r*34).toFixed(1)}`);
  return`<svg class="line" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true"><path class="ar" d="M0,40L${p.join('L')}L100,40Z"/><path d="M${p.join('L')}"/></svg>`;
}
// relógios vivos: elementos com data-tick
export const ticks={};
