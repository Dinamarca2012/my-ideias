// Importa extrato OFX ou CSV. O arquivo é lido no aparelho; só os lançamentos escolhidos são salvos.
import {all,put,del,settled,isLoaded} from '../core/store.js';
import {esc,ic,act,sheet,toast,near,brl,cents,prefs,setPrefs} from '../core/ui.js';
const hash=s=>{let a=5381,b=52711;for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);a=(a*33^c)>>>0;b=(b*31^c)>>>0}return'x'+a.toString(36)+b.toString(36)};
const plain=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
const ent=s=>s.replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&amp;/g,'&');
function date(s){
  s=String(s).trim();let y,m,d,r;
  if(r=/^(\d{4})[-/.]?(\d{2})[-/.]?(\d{2})/.exec(s))[,y,m,d]=r;
  else if(r=/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4}|\d{2})(?!\d)/.exec(s)){[,d,m,y]=r;if(y.length===2)y='20'+y}
  else return'';
  const t=new Date(+y,m-1,+d);return t.getMonth()===m-1&&t.getDate()===+d?`${y}-${String(m).padStart(2,'0')}-${String(d).padStart(2,'0')}`:'';
}
export function ofx(t){
  const tag=(b,n)=>ent((new RegExp(`<${n}>([^<\\r\\n]*)`,'i').exec(b)||[])[1]||'').trim(),val=s=>{s=s.replace(/\s/g,'');if(s.includes(','))s=s.replace(/\./g,'').replace(',','.');return Math.round(parseFloat(s)*100)};
  const rows=t.split(/<STMTTRN>/i).slice(1).map(b=>{b=b.split(/<\/STMTTRN>|<\/BANKTRANLIST>/i)[0];return{d:date(tag(b,'DTPOSTED')),v:val(tag(b,'TRNAMT')),n:tag(b,'MEMO')||tag(b,'NAME'),ref:tag(b,'FITID')}});
  const l=/<LEDGERBAL>([\s\S]*?)(<\/LEDGERBAL>|<AVAILBAL>|$)/i.exec(t),card=/<CREDITCARDMSGSRSV1>|<CCSTMTRS>/i.test(t),bal=l&&!card?{v:val(tag(l[1],'BALAMT')),d:date(tag(l[1],'DTASOF'))}:null;
  return{rows,bal:bal&&bal.d&&!Number.isNaN(bal.v)?bal:null};
}
function split(t,sep){
  const R=[];let r=[],c='',q=false;
  for(let i=0;i<t.length;i++){const x=t[i];
    if(q){if(x==='"'){if(t[i+1]==='"'){c+=x;i++}else q=false}else c+=x}
    else if(x==='"'&&!c.trim()){q=true;c=''}else if(x===sep){r.push(c.trim());c=''}else if(x==='\n'){r.push(c.trim());R.push(r);r=[];c=''}else if(x!=='\r')c+=x}
  if(c||r.length){r.push(c.trim());R.push(r)}return R;
}
export function csv(t){
  const is={d:/^(data|date|dt\b)/,v:/^(valor|amount|value|montante|quantia)/,n:/(descri|histor|title|estabelec|lancamento|memo|detalhe)/,ref:/^(identificador|id$|documento|doc)/,cr:/^(credito|entrada)/,db:/^(debito|saida)/};
  for(const sep of [';',',','\t']){
    const R=split(t,sep),h=R.slice(0,30).findIndex(r=>{const p=r.map(plain);return p.some(x=>is.d.test(x))&&p.some(x=>is.v.test(x)||is.cr.test(x)||is.db.test(x))});if(h<0)continue;
    const p=R[h].map(plain),at=k=>p.findIndex((x,i)=>is[k].test(x)&&!(k==='n'&&is.d.test(x))),c=Object.fromEntries(Object.keys(is).map(k=>[k,at(k)])),num=s=>{s=String(s||'').replace(/^\((.*)\)$/,'-$1');return/\d/.test(s)?cents(s.replace(/(.*\d.*)-\s*$/,'-$1')):0};
    const flip=c.v>=0&&p.includes('title')&&p.includes('amount'); // fatura de cartão: compra vem positiva
    const rows=R.slice(h+1).filter(r=>r.length>1).map(r=>({d:date(r[c.d]||''),v:c.v>=0?num(r[c.v])*(flip?-1:1):Math.abs(num(r[c.cr]))-Math.abs(num(r[c.db])),n:c.n>=0?r[c.n]||'':'',ref:c.ref>=0?r[c.ref]||'':''}));
    return{rows,bal:null};
  }
  throw Error('Não encontrei as colunas de data e valor nesse CSV. Tente exportar em OFX.');
}
const RULE=[['Transporte',/\b(uber|99 ?(app|pop|tecnologia)|taxi|metro|posto|combust|estaciona|bilhete)/],['Comida',/(ifood|restaur|lanch|padaria|mercado|supermerc|pizza|burger|acai|sorvet|cafe\b)/],['Assinaturas',/(netflix|spotify|prime video|youtube|disney|icloud|apple\.com|google one|hbo|crunchyroll)/],['Lazer',/(steam|cinema|playstation|xbox|nintendo|ingresso|epic games)/],['Saúde',/(farmac|drogari|droga|hospital|clinica|academia)/],['Estudos',/(livraria|papelaria|curso|escola|faculdade|udemy|alura)/],['Compras',/(amazon|mercado ?livre|shopee|magalu|shein|aliexpress|loja)/],['Casa',/(aluguel|condominio|energia|enel|sabesp|internet|vivo|claro|tim\b)/]];
export function guess(n,t){const p=plain(n),old=all('tx').find(x=>x.t===t&&x.n&&plain(x.n)===p);if(old)return old.cat;if(t==='in')return/salario|folha/.test(p)?'Salário':'Outros';if(/mercado ?livre/.test(p))return'Compras';return RULE.find(([,r])=>r.test(p))?.[0]||'Outros'}
export function plan(res){
  const seen={},ids=new Set(all('tx').map(x=>x.id)),same={};
  all('tx').forEach(x=>{const k=x.d+x.t+x.v;same[k]=(same[k]||0)+1});
  const out=[];let old=0;
  for(const r of res.rows){
    if(!r.d||!r.v||Number.isNaN(r.v)||/^saldo\b/.test(plain(r.n)))continue;
    const k=[r.ref,r.d,r.v,r.ref?'':plain(r.n)].join('|');seen[k]=(seen[k]||0)+1;const id=hash(k+'|'+seen[k]);
    const x={id,t:r.v>0?'in':'out',v:Math.abs(r.v),d:r.d,n:r.n.slice(0,120)};
    const s=x.d+x.t+x.v;if(ids.has(id)){old++;if(same[s])same[s]--;continue}out.push(x);
  }
  for(const x of out){const s=x.d+x.t+x.v;if(same[s]>0){same[s]--;x.dup=true}x.on=!x.dup;x.cat=guess(x.n,x.t)}
  return{out:out.sort((a,b)=>b.d.localeCompare(a.d)),old};
}
async function read(f){
  if(f.size>5e6)throw Error('Esse arquivo é grande demais. Exporte um período menor.');
  const b=await f.arrayBuffer();let t;try{t=new TextDecoder('utf-8',{fatal:true}).decode(b)}catch{t=new TextDecoder('windows-1252').decode(b)}
  if(/^%PDF/.test(t))throw Error('PDF não funciona aqui. No app do banco, escolha exportar em OFX ou CSV.');
  return/<OFX>|<STMTTRN>/i.test(t)?ofx(t):csv(t.replace(/^\uFEFF/,''));
}
function review(D,res){
  const {out,old}=plan(res),B=D.querySelector('.sb');
  if(!out.length)throw Error(old?`Tudo desse extrato já está no app (${old} ${old===1?'registro':'registros'}).`:'Não encontrei lançamentos nesse arquivo.');
  if(out.length>1500)throw Error('São mais de 1.500 lançamentos. Exporte um período menor.');
  let flip=false,adj=!!res.bal&&!all('tx').length;const T=x=>flip?(x.t==='in'?'out':'in'):x.t;
  const draw=()=>{const n=out.filter(x=>x.on),tot=t=>brl(n.filter(x=>T(x)===t).reduce((s,x)=>s+x.v,0)),y=B.scrollTop;
    B.innerHTML=`<p>${out.length} ${out.length===1?'lançamento novo':'lançamentos novos'}${old?`. ${old} já ${old===1?'estava':'estavam'} no app`:''}.</p><div class="duo"><div><span class="mute small">Entradas</span><div class="big good">${tot('in')}</div></div><div><span class="mute small">Saídas</span><div class="big">${tot('out')}</div></div></div>
    <label class="sw"><span>Inverter entradas e saídas</span><input type="checkbox" role="switch" data-f ${flip?'checked':''}></label>
    ${res.bal?`<label class="sw"><span>Ajustar meu saldo ao do banco<small class="mute" style="display:block;font-weight:400">${brl(res.bal.v)} em ${near(res.bal.d).toLowerCase()}</small></span><input type="checkbox" role="switch" data-j ${adj?'checked':''}></label>`:''}
    <div class="list">${out.map((x,i)=>`<button type="button" class="li" role="checkbox" aria-checked="${x.on}" data-i="${i}"><span class="ck ${x.on?'on':''}"><i>${ic('check')}</i></span><span class="f"><div class="cut">${esc(x.n||'Sem descrição')}</div><div class="mute small">${near(x.d)}, ${esc(flip?guess(x.n,T(x)):x.cat)}${x.dup?'<br>Parece repetido':''}</div></span><b class="num small ${T(x)==='in'?'good':''}">${T(x)==='in'?'+ ':'− '}${brl(x.v)}</b></button>`).join('')}</div>
    <button type="button" class="pill" data-ok style="position:sticky;bottom:0;min-height:52px" ${n.length?'':'disabled'}>Importar ${n.length}</button>`;B.scrollTop=y};
  draw();
  B.onchange=e=>{if('f'in e.target.dataset)flip=e.target.checked;else if('j'in e.target.dataset)adj=e.target.checked;else return;draw()};
  B.onclick=async e=>{const r=e.target.closest('[data-i]');if(r){const x=out[r.dataset.i];x.on=!x.on;draw();return}
    if(!e.target.closest('[data-ok]'))return;
    if(!isLoaded('tx')||!isLoaded('prefs')){toast('Seus dados ainda estão carregando. Tente em um instante.');return}
    const L=out.filter(x=>x.on),base=prefs().base;
    L.forEach((x,i)=>put('tx',{id:x.id,t:T(x),v:x.v,d:x.d,n:x.n,cat:flip?guess(x.n,T(x)):x.cat,imp:1,at:Date.now()-i}));
    if(adj&&res.bal)setPrefs({base:res.bal.v-all('tx').filter(x=>x.d<=res.bal.d).reduce((s,x)=>s+(x.t==='in'?x.v:-x.v),0)});
    D.close();if(L.length>30)toast('Salvando. Deixe o app aberto um instante.');
    const bad=await settled();if(bad)toast(`${bad} não foram salvos. Importe o mesmo arquivo de novo para completar.`);
    else toast(`${L.length} ${L.length===1?'lançamento importado':'lançamentos importados'}`,()=>{L.forEach(x=>del('tx',x.id));if(adj&&res.bal)setPrefs({base})})};
}
act({'fin-imp':()=>sheet('Importar extrato',`<p>No app ou site do seu banco, exporte o extrato em <b>OFX</b> ou <b>CSV</b> e escolha o arquivo aqui.</p><label class="pill" style="position:relative;min-height:52px;cursor:pointer">Escolher arquivo<input type="file" aria-label="Escolher arquivo do extrato" style="position:absolute;inset:0;opacity:0;width:100%;height:100%"></label><p class="err" role="alert" hidden></p><p class="mute small">Você confere tudo antes de salvar. O app não pede senha nem dados da conta.</p>`,D=>{
  const er=D.querySelector('.err');D.querySelector('input[type=file]').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;er.hidden=true;
    try{review(D,await read(f))}catch(q){er.textContent=q.message;er.hidden=false}}})});
