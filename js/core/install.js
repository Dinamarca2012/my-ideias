// Tela de boas-vindas para quem abre o link no navegador, e o botão de compartilhar o app.
import {ic,act,toast} from './ui.js';
const ua=navigator.userAgent,ios=/iPhone|iPad|iPod/.test(ua)||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1),android=/Android/.test(ua);
const outro=ios&&(/FxiOS|CriOS|EdgiOS|OPT\/|OPiOS|DuckDuckGo|Instagram|FBAN|FBAV|Line\/|TikTok|musical_ly|GSA\//.test(ua)||!/Safari\//.test(ua)),dentro=android&&/Instagram|FBAN|FBAV|; wv\)/.test(ua);
export const link=()=>location.origin+location.pathname.replace(/index\.html$/,'');
export const naApp=()=>'app' in document.documentElement.dataset;
export const instalado=()=>navigator.standalone===true||matchMedia('(display-mode: standalone)').matches;
const share='<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3M8 6.500L12 3l4 3.500M7 10H5v11h14V10h-2"/></svg>',copiar=async()=>{try{await navigator.clipboard.writeText(link());toast('Link copiado')}catch{toast(link())}};
act({'app-share':async()=>{if(navigator.share)try{await navigator.share({title:'My Ideias',text:'Testa o My Ideias, um app para organizar ideias, projetos, estudos e gastos:',url:link()});return}catch(e){if(e?.name==='AbortError')return}copiar()}});
export function boasVindas(icone){
  let visto;try{visto=sessionStorage.getItem('mi-ver')}catch{}
  if(!naApp()||instalado()||visto||!(ios||android))return;
  const d=document.createElement('dialog');d.id='inst';d.setAttribute('aria-labelledby','inst-t');
  const passos=outro||dentro?[['Toque em <b>Copiar link</b> aqui embaixo.','plus'],[`Abra o <b>${ios?'Safari':'Chrome'}</b> e cole o link na barra de endereço.`,'grid'],['Siga os passos que vão aparecer lá.','check']]
   :ios?[['Toque em <b>Compartilhar</b>. Em iPhones mais atualizados, ele fica dentro do botão <b>•••</b>.',share],['Role a lista e toque em <b>Adicionar à Tela de Início</b>.','plus'],['Deixe <b>Abrir como App da Web</b> ligado, se aparecer, e toque em <b>Adicionar</b>.','check'],['Abra o My Ideias pelo ícone novo.','home']]
   :[['Toque no menu <b>⋮</b> do navegador.','more'],['Escolha <b>Instalar app</b> ou <b>Adicionar à tela inicial</b>.','plus'],['Abra o My Ideias pelo ícone novo.','home']];
  const draw=()=>{const um=android&&!dentro&&window.miInstalar;
    d.innerHTML=`<div class="in">${icone}<h1 id="inst-t" tabindex="-1" autofocus style="outline:0">My Ideias</h1><p>Suas ideias, projetos, estudos e gastos em widgets que você organiza do seu jeito.</p>${um?`<button class="pill" data-i style="width:100%;min-height:54px">Instalar</button>`:`<ol>${passos.map(([t,i])=>`<li><span>${i.startsWith('<')?i:ic(i)}</span><p>${t}</p></li>`).join('')}</ol>${outro||dentro?'<button class="pill" data-c style="width:100%;min-height:54px">Copiar link</button>':''}`}<p class="mute small">Grátis e sem cadastro. O que você anotar fica só no seu aparelho.</p><button class="pill g" data-x style="width:100%">Só experimentar aqui</button></div>`};
  draw();document.body.append(d);d.showModal();
  const fecha=()=>{d.close();d.remove()};
  addEventListener('mi-instalar',draw);addEventListener('appinstalled',()=>{if(d.isConnected)fecha();toast('Pronto! Abra pelo ícone na tela inicial.')});
  d.addEventListener('cancel',e=>e.preventDefault());
  d.onclick=async e=>{const b=e.target.closest('button');if(!b)return;const s=b.dataset;
    if('x'in s){try{sessionStorage.setItem('mi-ver','1')}catch{}fecha()}
    else if('c'in s)copiar();
    else if('i'in s){const p=window.miInstalar;window.miInstalar=null;p.prompt();const r=await p.userChoice.catch(()=>{});if(r?.outcome!=='accepted')draw()}};
}
