/* ===== UI-PERCURSO · cada aula em dois modos (Estudar / Praticar) + «Continuar» (Claude, 2026-12-18)
   Só muda a navegação: os mesmos separadores (openTab(m)) e os mesmos critérios (stepsOf). 
   🏠 Aula (m=0, Objectivos) · 📖 Estudar: Resumo 1, Vídeos 2, Explorar 3, Memorizar 4 · 🎮 Praticar: Treino 5, Desafios 7, Verifica 8, Exame 9 · 📚 Recursos: Manual 6, Dúvidas 10. */
(function(){
 if(window.__uiPercurso||typeof window.openTab!=='function')return;window.__uiPercurso=true;
 const E=[1,2,3,4],P=[5,7,8,9],R=[6,10],ORDER=[1,2,3,4,5,7,8,9,6,10];
 const NAME={1:'📖 Resumo',2:'🎬 Vídeos',3:'🔬 Explorar',4:'🧠 Memorizar',5:'✏️ Treino 1–4',7:'🎮 Desafios 5–8',8:'📝 Verifica',9:'🎓 Exame',6:'📚 Manual',10:'💬 Dúvidas'};
 const group=m=>E.includes(m)?E:P.includes(m)?P:R.includes(m)?R:null;
 const steps=()=>stepsOf(l());
 const nextStep=()=>{const s=steps();return ORDER.find(m=>!s[m])};
 let resOpen=false;
 const baseOpen=window.openTab;
 window.openTab=function(m){const r=baseOpen.apply(this,arguments);try{if(l().ch.length){draw(m);if(m===0)start();else tail(m)}}catch(e){console.warn('UI-PERCURSO',e)}return r};
 const baseRefresh=window.refreshPath;
 if(typeof baseRefresh==='function')window.refreshPath=function(){const r=baseRefresh.apply(this,arguments);try{if(l().ch.length&&typeof mode!=='undefined'&&document.getElementById('menu').classList.contains('uiP'))draw(mode)}catch(e){}return r};
 window.uiGo=m=>{openTab(m);const t=document.getElementById('menu');t&&t.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})};
 window.uiContinue=()=>{const n=nextStep();if(n==null){if(typeof mapa==='function')mapa();return}uiGo(n)};
 window.uiRes=()=>{resOpen=!resOpen;draw(mode)};
 function draw(m){const menu=document.getElementById('menu');if(!menu)return;menu.classList.add('uiP');const s=steps(),g=group(m);
  const b=(t,on,cls,a,extra)=>'<button type="button" class="'+cls+(on?' on':'')+'" onclick="'+a+'" '+(extra||'')+'>'+t+'</button>';
  const cnt=a=>a.filter(x=>s[x]).length+'/'+a.length;
  let h='<div class="modes">'+b('🏠',m===0,'home','uiGo(0)','aria-label="Início da aula" title="Início da aula"')+b('📖 Estudar <small>'+cnt(E)+'</small>',g===E,'','uiGo('+(E.find(x=>!s[x])??1)+')')+b('🎮 Praticar <small>'+cnt(P)+'</small>',g===P,'','uiGo('+(P.find(x=>!s[x])??5)+')')+b('📚',g===R,'res','uiRes()','aria-label="Recursos: manual e dúvidas" title="Recursos" aria-expanded="'+(resOpen||g===R)+'"')+'</div>';
  const list=g&&g!==R?g:null;
  if(list)h+='<div class="steps2" role="tablist">'+list.map(x=>'<button type="button" role="tab" aria-selected="'+(x===m)+'" class="'+(x===m?'cur ':'')+(s[x]?'ok':'')+'" onclick="uiGo('+x+')">'+(s[x]?'✓ ':'')+NAME[x]+'</button>').join('')+'</div>';
  h+='<div class="resList"'+(resOpen||g===R?'':' hidden')+'>'+R.map(x=>'<button type="button" class="'+(x===m?'go':'')+'" onclick="uiGo('+x+')">'+(s[x]?'✓ ':'')+NAME[x]+'</button>').join('')+'</div>';
  menu.innerHTML=h}
 function start(){const s=steps(),n=nextStep(),pc=a=>Math.round(100*a.filter(x=>s[x]).length/a.length);
  // tirar os botões antigos e o bloco «Percurso da aula»
  box.querySelectorAll('article').forEach(a=>{const t=a.querySelector('h2');if(t&&/Percurso da aula/.test(t.textContent))a.remove()});
  box.querySelectorAll('button').forEach(x=>{if(/Começar a estudar|Começar treino/.test(x.textContent))x.remove()});
  const d=document.createElement('div');d.className='uiStart';
  d.innerHTML='<button type="button" class="go-big" onclick="uiContinue()">'+(n==null?'✓ Aula concluída · ver o mapa':'▶ Continuar')+'<small>'+(n==null?'Podes repetir qualquer etapa':'Próximo: '+NAME[n].replace(/^\S+ /,''))+'</small></button>'+
   '<div class="two"><button type="button" class="card" onclick="uiGo('+(E.find(x=>!s[x])??1)+')"><b>📖 Estudar</b><span>Resumo, vídeos, explorar e memorizar</span><i><em style="width:'+pc(E)+'%"></em></i></button>'+
   '<button type="button" class="card" onclick="uiGo('+(P.find(x=>!s[x])??5)+')"><b>🎮 Praticar</b><span>Treino com pistas, desafios, Verifica e exame</span><i><em style="width:'+pc(P)+'%"></em></i></button></div>';
  box.prepend(d)}
 function tail(m){const g=group(m);if(!g)return;const i=g.indexOf(m),nx=g[i+1],n=nextStep();
  const d=document.createElement('div');d.className='uiNext';
  let h='';if(nx!=null)h+='<button type="button" class="go" onclick="uiGo('+nx+')">Seguinte: '+NAME[nx]+' →</button>';
  else if(n!=null&&n!==m)h+='<button type="button" class="go" onclick="uiContinue()">▶ Continuar: '+NAME[n]+'</button>';
  else h+='<button type="button" class="go" onclick="uiGo(0)">🏠 Voltar ao início da aula</button>';
  d.innerHTML=h;box.append(d)}
 // repor o menu se a aula actual já estiver aberta
 try{if(typeof mode!=='undefined'&&l().ch.length){draw(mode);if(mode===0)start()}}catch(e){}
})();
/* ===== fim UI-PERCURSO ===== */
