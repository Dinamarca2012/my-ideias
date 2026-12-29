// Monta o app: abas, cabeçalho, ajustes. Novo módulo = novo arquivo em modules/ + um import aqui.
import {start,onChange,status,setComplain,all,put,del,isLoaded,src,dropPhoto,uid,backup,restore} from './core/store.js';
import {$,esc,ic,morph,act,form,sheet,menu,toast,prefs,setPrefs,iso,f,cap,ticks,drafts} from './core/ui.js';
import {tabs,tab,ui,saveTabs,drawGrid,setEdit,setRedraw,box} from './core/widgets.js';
import {applyTheme,paintWall,COMBOS} from './core/theme.js';
import {drawPage,stack} from './core/router.js';
import {boasVindas,naApp} from './core/install.js';
import './modules/ideas.js';import './modules/finance.js';import './modules/import.js';import './modules/projects.js';import './modules/refs.js';
import {pulse} from './modules/study.js';import {remind} from './modules/calendar.js';import './modules/wardrobe.js';import './modules/home.js';

const ICON=`<svg viewBox="0 0 120 120" width="84" height="84" role="img" aria-label="Ícone do My Ideias"><defs><linearGradient id="ig" x2="0" y2="1"><stop stop-color="#4a96ff"/><stop offset="1" stop-color="#123a86"/></linearGradient><linearGradient id="ih" x2="0" y2="1"><stop stop-color="#fff"/><stop offset="1" stop-color="#d5e4fb"/></linearGradient></defs><path fill="url(#ig)" d="M60 2c44 0 58 14 58 58s-14 58-58 58S2 104 2 60 16 2 60 2z"/><path fill="url(#ih)" d="M60 20c-19 0-32 14-32 31 0 12 6 18 11 24 2 3 3 5 3 8h36c0-3 1-5 3-8 5-6 11-12 11-24 0-17-13-31-32-31z"/><rect x="45" y="88" width="30" height="6" rx="3" fill="#fff"/><rect x="50" y="97" width="20" height="6" rx="3" fill="#cfe0fb"/><rect x="43" y="34" width="15" height="15" rx="4.500" fill="#2f7bf6"/><rect x="62" y="34" width="15" height="15" rx="4.500" fill="#f2722b"/><rect x="43" y="53" width="15" height="15" rx="4.500" fill="#1d57b8"/><rect x="62" y="53" width="15" height="15" rx="4.500" fill="#2f7bf6"/></svg>`;
const wall=$('#wall');
function draw(){
  const t=tab();ui.tab=t.id;applyTheme(prefs());paintWall(wall,t.bg,src);
  morph($('#top'),ui.edit?`<div data-key="e"><h1 class="cut" style="font-size:26px">${esc(t.name)}</h1></div><button data-key="e1" class="rb" data-a="tab-ed" aria-label="Editar aba">${ic('pencil')}</button><button data-key="e2" class="rb" data-a="w-add" aria-label="Adicionar widget">${ic('plus')}</button><button data-key="e3" class="pill" data-a="ed-fim">Pronto</button>`
   :`<div data-key="n">${t.w.some(x=>x.type==='relogio')?'':`<p>${cap(f(iso(),{weekday:'long',day:'numeric',month:'long'}))}</p>`}<h1>${esc(t.name)}</h1></div><button data-key="n1" class="rb" data-a="novo" aria-label="Registrar algo">${ic('plus')}</button><button data-key="n2" class="rb" data-a="ajustes" aria-label="Personalizar">${ic('gear')}</button>`);
  $('#note').textContent=status.msg;
  morph($('#tabs'),tabs().map(x=>`<button data-key="${esc(x.id)}" data-a="tab" data-id="${esc(x.id)}" aria-label="${esc(x.name)}" ${x.id===t.id?'aria-current="page"':''}>${ic(x.icon)}<span>${esc(x.name)}</span></button>`).join(''));
  drawGrid();
  if(isLoaded('tabs')&&isLoaded('prefs'))ready();
}
$('#splash').innerHTML=ICON;const ready=()=>{document.body.classList.remove('boot');$('#splash').classList.add('off')};setTimeout(ready,2500);
let q=0;const redraw=()=>{if(q)return;q=1;queueMicrotask(()=>{q=0;draw();if(stack.length)drawPage()})};
act.r=redraw;setRedraw(redraw);onChange(redraw);setComplain(m=>toast(m));

function editTab(id){
  const L=tabs(),x=L.find(t=>t.id===id)||{name:'',icon:'star',bg:{t:'scene',v:'rubi'},w:[]};
  form('tab-'+(id||'n'),id?'Editar aba':'Nova aba',[{k:'name',l:'Nome',v:x.name,req:1},{k:'icon',l:'Ícone',t:'icon',v:x.icon},{k:'bg',l:'Fundo',t:'bg',v:x.bg},...(id?[{k:'pos',l:'Posição',t:'select',o:L.map((_,i)=>[String(i),`${i+1}ª`]),v:String(L.indexOf(x))}]:[])],v=>{
    if(x.bg.t==='photo'&&x.bg.v!==v.bg.v)dropPhoto(x.bg.v);
    const n={...x,name:v.name,icon:v.icon,bg:v.bg,id:id||uid()},r=L.filter(t=>t.id!==id);r.splice(id?+v.pos:L.length,0,n);
    const ok=saveTabs(r.map((t,i)=>({...t,n:i})));if(ok&&!id){ui.tab=n.id;ui.edit=true;scrollTo(0,0)}return ok;
  },id&&L.length>1?{del:{t:'Apagar aba',f:()=>{const rest=L.filter(t=>t.id!==id);if(!saveTabs(L))return;del('tabs',id);ui.tab=rest[0].id;ui.edit=false;redraw();toast('Aba apagada. Seus registros continuam salvos.',()=>put('tabs',x))}}}:{});
}
const go=(n,d={})=>()=>{const b=document.createElement('button');b.dataset.a=n;Object.assign(b.dataset,d);document.body.append(b);b.click();b.remove()};
act({
  tab:({id})=>{ui.tab=id;scrollTo(0,0);draw();const c=$('#tabs [aria-current]');c?.scrollIntoView({inline:'center',block:'nearest',behavior:'smooth'})},
  'ed-fim':()=>setEdit(false),'tab-ed':()=>editTab(tab().id),'tab-nova':()=>editTab(),
  novo:()=>menu('Registrar',[{i:'bulb',t:'Ideia',f:go('ideia-nova')},{i:'wallet',t:'Gasto ou entrada',f:go('tx-novo')},{i:'calendar',t:'Evento',f:go('ev-novo')},{i:'target',t:'Projeto ou meta',f:go('it-novo')},{i:'image',t:'Imagens de referência',f:go('img-nova')},{i:'book',t:'Horas de estudo',f:go('ses-nova')},{i:'shirt',t:'Peça de roupa',f:go('pc-nova')}]),
  ajustes:()=>menu('Personalizar',[{i:'grid',t:'Organizar widgets desta aba',f:()=>setEdit(true)},{i:'plus',t:'Adicionar widget',f:go('w-add')},{i:'image',t:'Nome, ícone e fundo desta aba',f:()=>editTab(tab().id)},{i:'star',t:'Nova aba',f:()=>editTab()},{i:'gear',t:'Tema e aparência',f:go('tema')},{i:'safe',t:'Cópia de segurança',f:go('copia')},...(naApp()?[{i:'heart',t:'Mandar o app para alguém',f:go('app-share')}]:[]),{i:'bulb',t:'Sobre o My Ideias',f:go('sobre')}]),
  tema:()=>{const p=prefs();
    const d=form('tema','Tema e aparência',[{k:'mode',l:'Modo',t:'chips',o:[['auto','Automático'],['light','Claro'],['dark','Escuro']],v:p.mode||'auto'},{k:'combo',l:'Combinação de cores',t:'chips',o:[...COMBOS.map(c=>[c[0],c[0]]),['','Minhas cores']],v:p.combo??'Cobalto'},{k:'ac',l:'Cor principal',t:'color',v:p.ac||'#2f7bf6',if:v=>!v.combo},{k:'ac2',l:'Cor de apoio',t:'color',v:p.ac2||'#f2722b',if:v=>!v.combo},
      {k:'glass',l:'Opacidade do vidro',t:'range',min:40,max:100,v:p.glass??78},{k:'blur',l:'Desfocar o fundo atrás do vidro',t:'bool',v:p.blur!==false},{k:'rad',l:'Cantos dos widgets',t:'range',min:4,max:36,v:p.rad??24},{k:'font',l:'Letra',t:'chips',o:[['sistema','Sistema'],['redonda','Redonda'],['serifa','Serifa']],v:p.font||'sistema'}],v=>setPrefs(mix(v)));
    const live=()=>applyTheme({...prefs(),...mix(drafts.tema)});d.addEventListener('input',()=>setTimeout(live));d.addEventListener('click',()=>setTimeout(()=>drafts.tema&&live()));d.addEventListener('close',()=>applyTheme(prefs()))},
  copia:()=>sheet('Cópia de segurança',`<p>Um arquivo com todos os seus registros e fotos. Serve para guardar uma cópia e para levar seus dados de uma versão do My Ideias para outra.</p><button class="pill" data-g style="min-height:52px">Gerar cópia</button><label class="pill g" style="position:relative;min-height:52px;cursor:pointer">Restaurar de um arquivo<input type="file" aria-label="Restaurar de um arquivo" style="position:absolute;inset:0;opacity:0;width:100%;height:100%"></label><p class="mute small">Restaurar junta a cópia com o que já está aqui. Itens iguais ficam como estão na cópia.</p><p class="err" role="alert" hidden></p>`,D=>{
    const er=D.querySelector('.err'),b=D.querySelector('[data-g]'),say=m=>{er.textContent=m;er.hidden=!m};let pronto;
    b.onclick=async()=>{say('');const nome=`my-ideias-${iso()}.json`;
      try{
        if(!pronto){b.disabled=true;b.textContent='Preparando…';const r=await backup();pronto=r.blob;if(r.falta)say(`${r.falta} ${r.falta===1?'foto não pôde':'fotos não puderam'} entrar na cópia.`);b.disabled=false;b.textContent='Salvar arquivo';return}
        const dl=await window.claude?.use?.('downloads'),fl=new File([pronto],nome,{type:'application/json'});
        if(dl)await dl.save({filename:nome,data:pronto});
        else if(window.claude?.use)throw Error('Salvar arquivos não está disponível nesta tela. Tente pelo navegador.');
        else if(navigator.maxTouchPoints&&navigator.canShare?.({files:[fl]}))await navigator.share({files:[fl]});
        else{const a=document.createElement('a');a.href=URL.createObjectURL(pronto);a.download=nome;a.click()}
        D.close();toast('Cópia gerada')
      }catch(e){b.disabled=false;b.textContent=pronto?'Salvar arquivo':'Gerar cópia';if(e?.name!=='AbortError')say(e instanceof Error?e.message:'O arquivo não foi salvo. Tente de novo.')}};
    D.querySelector('input').onchange=async e=>{const x=e.target.files[0];e.target.value='';if(!x)return;say('');toast('Restaurando. Deixe o app aberto.');
      try{const r=await restore(x);D.close();toast(r.ruim?`${r.ruim} itens não foram salvos. Restaure o arquivo de novo.`:`${r.n} itens restaurados`)}catch(q){say(q instanceof Error?q.message:'Não consegui restaurar. Tente de novo.')}}}),
  sobre:()=>sheet('My Ideias',`<div style="display:grid;justify-items:center;gap:12px;text-align:center">${ICON}<p>Sua central de ideias, planos e referências.</p><p class="mute small">Versão 0.4.1. ${status.mode==='app'?'Tudo fica salvo só neste aparelho. Faça uma cópia de segurança de vez em quando: apagar o app apaga os dados.':status.mode==='db'?'Seus registros ficam na sua conta e aparecem em qualquer aparelho onde você abrir o app.':'Sem sincronização nesta tela.'}</p></div>`)
});
const mix=v=>{const c=COMBOS.find(x=>x[0]===v.combo);return{...v,glass:+v.glass,rad:+v.rad,...(c&&{ac:c[1],ac2:c[2]})}};

const fav=document.createElement('link');fav.rel='icon';fav.href='data:image/svg+xml,'+encodeURIComponent(ICON.replace('<svg','<svg xmlns="http://www.w3.org/2000/svg"'));document.head.append(fav);
let min=new Date().getMinutes(),rs;
setInterval(()=>{if(document.hidden)return;pulse();for(const e of document.querySelectorAll('[data-tick]')){const v=ticks[e.dataset.tick]?.();if(v&&e.textContent!==v)e.textContent=v}const m=new Date().getMinutes();if(m!==min){min=m;redraw()}remind()},1000);
addEventListener('resize',()=>{clearTimeout(rs);rs=setTimeout(redraw,150)});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)redraw()});
const hot=window.claude?.hot,boot=d=>{if(d?.tab)ui.tab=d.tab;if(d?.stack)stack.push(...d.stack);if(d?.drafts)Object.assign(drafts,d.drafts);redraw();start();boasVindas(ICON)};
hot?.snapshot?.(()=>({tab:ui.tab,stack,drafts}));
hot?.ready?hot.ready(boot):boot(hot?.data);
