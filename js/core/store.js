// Camada de dados. O resto do app só conhece all/get/put/del; trocar o
// armazenamento (outro servidor, ATOM HOME) é escrever outro adaptador aqui.
export const KINDS=['tabs','prefs','tx','inv','fgoals','items','cols','imgs','subjects','sessions','tasks','timer','events','marks','clothes','looks','ideas'];
const S=Object.fromEntries(KINDS.map(k=>[k,new Map()]));
const loaded=new Set(),subs=[];
export const status={mode:'wait',msg:''};
let coll=null,assets=null;
export const onChange=f=>subs.push(f);
const ping=k=>subs.forEach(f=>f(k));
export const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
export const all=k=>[...S[k].values()];
export const get=(k,id)=>S[k].get(id);
export const isLoaded=k=>loaded.has(k);
export let complain=()=>{};
export const setComplain=f=>complain=f;

const queue=new Map();
// no máximo 5 gravações ao mesmo tempo, para uma importação grande não estourar o limite
let busy=0,fails=0;const wait=[],idle=[];
const slot=()=>busy<5?(busy++,Promise.resolve()):new Promise(r=>wait.push(r));
const free=()=>{const n=wait.shift();n?n():busy--};
export const settled=()=>queue.size?new Promise(r=>idle.push(r)):Promise.resolve(0);
async function flush(key,k,id){
  const q=queue.get(key);
  while(q.next!==undefined){
    await slot();const v=q.next;q.next=undefined;
    for(let n=0;;n++){
      try{v?await coll(k).doc(id).set(v):await coll(k).doc(id).delete();break}
      catch(e){
        if(e?.code==='unavailable'&&n<1||e?.code==='resource_exhausted'&&n<5){await new Promise(r=>setTimeout(r,700*(n+1)+Math.random()*600));continue}
        fails++;
        complain(e?.code==='quota_exceeded'?'O espaço do app encheu. Apague algo antes de salvar mais.':'Não consegui salvar. Confira a conexão e tente de novo.');break;
      }
    }
    free();
  }
  queue.delete(key);if(!queue.size){const f=fails;fails=0;idle.splice(0).forEach(r=>r(f))}
}
function send(k,id,v){
  if(status.mode==='local'){saveLocal();return}
  const key=k+'/'+id;let q=queue.get(key);
  if(q){q.next=v;q.cur=v;return}
  queue.set(key,{next:v,cur:v});flush(key,k,id);
}
const can=k=>loaded.has(k)||(complain('Seus dados ainda estão carregando. Tente em um instante.'),false);
export function put(k,o){
  if(!can(k))return null;
  const id=o.id||uid(),v=JSON.parse(JSON.stringify({...o,id:undefined}));
  S[k].set(id,{...v,id});send(k,id,v);ping(k);return id;
}
export function del(k,id){
  if(!can(k))return null;
  const old=S[k].get(id);S[k].delete(id);send(k,id,null);ping(k);return old;
}
const LS='my-ideias';
function saveLocal(){try{localStorage.setItem(LS,JSON.stringify(Object.fromEntries(KINDS.map(k=>[k,all(k)]))))}catch{complain('Este aparelho ficou sem espaço para salvar.')}}
function goLocal(msg){
  try{const d=JSON.parse(localStorage.getItem(LS)||'{}');for(const k of KINDS)for(const o of d[k]||[])S[k].set(o.id,o)}catch{}
  KINDS.forEach(k=>loaded.add(k));status.mode='local';status.msg=msg;ping();
}
// App independente: tudo fica no aparelho, em IndexedDB, com fotos à parte.
let idb=null;const urls=new Map();
const ask=r=>new Promise((ok,no)=>{r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
const write=(s,f)=>new Promise((ok,no)=>{const t=idb.transaction(s,'readwrite');f(t.objectStore(s));t.oncomplete=()=>ok();t.onerror=t.onabort=()=>no({code:t.error?.name==='QuotaExceededError'?'quota_exceeded':'idb'})});
const addPhoto=async b=>{const id='f-'+uid();await write('fotos',s=>s.put(b,id));urls.set(id,URL.createObjectURL(b));return id};
async function goApp(){
  try{
    const q=indexedDB.open('my-ideias',1);q.onupgradeneeded=()=>{q.result.createObjectStore('dados');q.result.createObjectStore('fotos')};idb=await ask(q);
    const d=idb.transaction('dados').objectStore('dados'),[dk,dv]=await Promise.all([ask(d.getAllKeys()),ask(d.getAll())]);
    dk.forEach((key,i)=>{const[k,id]=key.split('/');S[k]?.set(id,{...dv[i],id})});
    const f=idb.transaction('fotos').objectStore('fotos'),[fk,fv]=await Promise.all([ask(f.getAllKeys()),ask(f.getAll())]);
    fk.forEach((id,i)=>urls.set(id,URL.createObjectURL(fv[i])));
  }catch{status.mode='erro';status.msg='Não consegui abrir os dados neste aparelho. Se a navegação for privada, saia dela.';return ping()}
  coll=k=>({doc:id=>({set:v=>write('dados',s=>s.put(v,k+'/'+id)),delete:()=>write('dados',s=>s.delete(k+'/'+id))})});
  KINDS.forEach(k=>loaded.add(k));status.mode='app';
  const inst=navigator.standalone||matchMedia('(display-mode: standalone)').matches;
  status.msg=inst||!/iPhone|iPad|Android/.test(navigator.userAgent)?'':(/iPhone|iPad/.test(navigator.userAgent)&&/FxiOS|CriOS|EdgiOS|OPT\/|OPiOS|DuckDuckGo/.test(navigator.userAgent)?'Você está no navegador, não no app. Para instalar, abra este endereço no Safari, toque em Compartilhar, em "Adicionar à Tela de Início" e deixe "Abrir como App da Web" ligado.':'Você está no navegador, não no app. Para instalar, toque em Compartilhar, em "Adicionar à Tela de Início" e deixe "Abrir como App da Web" ligado.')+' O que for salvo aqui não vai junto para o app.';
  navigator.storage?.persist?.().catch(()=>{});ping();
}
// Cópia de segurança: um arquivo só, com registros e fotos.
const refsIn=d=>{const o=new Set(),ad=x=>typeof x==='string'&&x&&o.add(x);for(const x of [...(d.imgs||[]),...(d.clothes||[])])ad(x.src);for(const x of d.items||[])(x.pics||[]).forEach(ad);for(const t of d.tabs||[]){if(t.bg?.t==='photo')ad(t.bg.v);for(const w of t.w||[])if(Array.isArray(w.o?.p))w.o.p.forEach(ad)}return[...o]};
const b64=b=>new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=no;r.readAsDataURL(b)});
export async function backup(){
  if(loaded.size<KINDS.length)throw Error('Seus dados ainda estão carregando. Tente em um instante.');
  const dados=Object.fromEntries(KINDS.map(k=>[k,all(k)])),fotos={};let falta=0;
  for(const r of refsIn(dados))if(!r.startsWith('data:'))try{const q=await fetch(src(r));if(!q.ok)throw 0;fotos[r]=await b64(await q.blob())}catch{falta++}
  return{blob:new Blob([JSON.stringify({app:'my-ideias',v:1,em:new Date().toISOString(),dados,fotos})],{type:'application/json'}),falta};
}
export async function restore(file){
  let j;try{j=JSON.parse(await file.text())}catch{}
  if(j?.app!=='my-ideias'||!j.dados)throw Error('Esse arquivo não é uma cópia do My Ideias.');
  if(loaded.size<KINDS.length)throw Error('Seus dados ainda estão carregando. Tente em um instante.');
  const novo={};
  for(const [r,u] of Object.entries(j.fotos||{})){
    const m=/^data:(image\/(?:png|jpeg|webp|gif));base64,([\w+/=]+)$/.exec(u);if(!m)continue;
    novo[r]=await keep(new Blob([Uint8Array.from(atob(m[2]),c=>c.charCodeAt(0))],{type:m[1]}));
  }
  const troca=x=>typeof x==='string'?(Object.hasOwn(novo,x)?novo[x]:x):Array.isArray(x)?x.map(troca):x&&typeof x==='object'?Object.fromEntries(Object.entries(x).map(([k,v])=>[k,troca(v)])):x;
  let n=0;for(const k of KINDS)for(const o of Array.isArray(j.dados[k])?j.dados[k]:[])if(o&&/^[\w-]+$/.test(o.id)){put(k,{...troca(o),id:o.id});n++}
  return{n,ruim:await settled()};
}
async function keep(b){
  if(status.mode==='app')return addPhoto(b);
  if(status.mode!=='db')return b64(b);
  if(!assets)assets=await window.claude.use('assets');
  if(!assets)throw Error('O envio de fotos não está disponível nesta tela.');
  return(await assets.upload(b)).id;
}
export async function start(){
  if('app' in document.documentElement.dataset)return goApp();
  const use=window.claude?.use;
  if(!use)return goLocal('Sem sincronização aqui: o que você salvar fica só neste navegador.');
  const slow=setTimeout(()=>{status.msg='Ainda não consegui carregar seus dados. Confira a conexão.';ping()},10000);
  const [db,user]=await Promise.all([use('db'),use('user')]);
  use('assets').then(a=>assets=a);
  const me=db&&await user?.id();
  if(!me){clearTimeout(slow);return goLocal('Sem sincronização aqui: entre na sua conta para salvar em todos os aparelhos.')}
  coll=k=>db.collection('data/users/'+me+'/lists/'+k);
  status.mode='db';
  for(const k of KINDS)coll(k).onSnapshot(s=>{
    S[k]=new Map(s.docs.map(d=>[d.id,{...d.data(),id:d.id}]));
    for(const [key,q] of queue)if(key.startsWith(k+'/')){const id=key.slice(k.length+1);q.cur?S[k].set(id,{...q.cur,id}):S[k].delete(id)}
    if(!s.metadata.fromCache){loaded.add(k);if(loaded.size===KINDS.length){clearTimeout(slow);status.msg=''}}
    ping(k);
  },()=>{clearTimeout(slow);status.msg='A conexão com seus dados caiu. Feche e abra o app.';ping()});
}

// Fotos: reduzidas antes do envio; o registro guarda só o identificador.
export async function savePhoto(file){
  const url=URL.createObjectURL(file);
  try{
    const im=new Image();im.src=url;
    try{await im.decode()}catch{throw Error('Não consegui abrir essa imagem.')}
    const max=status.mode==='local'?500:1600,r=Math.min(1,max/Math.max(im.naturalWidth,im.naturalHeight));
    const c=document.createElement('canvas');c.width=Math.round(im.naturalWidth*r);c.height=Math.round(im.naturalHeight*r);
    const x=c.getContext('2d'),png=file.type==='image/png'||file.type==='image/webp';
    x.drawImage(im,0,0,c.width,c.height);
    if(status.mode==='local')return c.toDataURL(png?'image/webp':'image/jpeg',.7);
    const b=await new Promise(r=>c.toBlob(r,png?'image/png':'image/jpeg',.85));
    try{return await keep(b)}
    catch(e){if(e instanceof Error&&!e.code)throw e;throw Error(['quota_or_state','quota_exceeded'].includes(e?.code)?'O espaço para fotos encheu.':'A foto não foi enviada. Tente de novo.')}
  }finally{URL.revokeObjectURL(url)}
}
export const dropPhoto=ref=>{if(urls.has(ref)){URL.revokeObjectURL(urls.get(ref));urls.delete(ref);write('fotos',s=>s.delete(ref)).catch(()=>{});return}if(ref&&!ref.startsWith('data:'))assets?.delete(ref).catch(()=>{})};
export const src=ref=>typeof ref!=='string'?'':/^data:image\/(png|jpeg|webp);base64,[\w+/=]+$/.test(ref)?ref:urls.has(ref)?urls.get(ref):status.mode!=='app'&&/^[\w-]+$/.test(ref)?'/_blob/'+ref:'';
