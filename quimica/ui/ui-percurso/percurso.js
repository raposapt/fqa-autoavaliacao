/* ===== UI-PERCURSO · cada aula em dois modos (Estudar / Praticar) + «Continuar» (Claude, 2026-12-18)
   Só muda a navegação: os mesmos separadores (openTab(m)) e os mesmos critérios (stepsOf). 
   🏠 Aula (m=0, Objectivos) · 📖 Estudar: Resumo 1, Vídeos 2, Explorar 3, Memorizar 4 · 🎮 Praticar: Treino 5 (8 níveis + exercícios da Aula Digital; o antigo separador 7 abre o 5), Verifica 8, Exame 9 · 📚 Recursos: Manual 6, Dúvidas 10. */
(function(){
 if(window.__uiPercurso||typeof window.openTab!=='function')return;window.__uiPercurso=true;
 const E=[1,2,3,4],P=[5,8,9],R=[6,10],ORDER=[1,2,3,4,5,8,9,6,10];
 const NAME={1:'📖 Resumo',2:'🎬 Vídeos',3:'🔬 Explorar',4:'🧠 Memorizar',5:'🎮 Treino · 8 níveis',8:'📝 Verifica',9:'🎓 Exame',6:'📚 Manual',10:'💬 Dúvidas'};
 const group=m=>E.includes(m)?E:P.includes(m)?P:R.includes(m)?R:null;
 const steps=()=>{const s=stepsOf(l()).slice();s[5]=s[5]&&s[7];return s}; /* Treino só fica ✓ com 4 níveis e o Boss */
 const nextStep=()=>{const s=steps();return ORDER.find(m=>!s[m])};
 let resOpen=false;
 const baseOpen=window.openTab;
 window.openTab=function(m){if(m===7)m=5;const r=baseOpen.call(this,m);try{if(l().ch.length){draw(m);if(m===0)start();else{if(m===5)aulaDigital();tail(m)}}}catch(e){console.warn('UI-PERCURSO',e)}return r};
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
  d.innerHTML='<button type="button" class="go-big" onclick="uiContinue()">'+(n==null?'✓ Aula concluída · ver o mapa':!s.some((x,j)=>x&&j>0)?'▶ Começar':'▶ Continuar')+'<small>'+(n==null?'Podes repetir qualquer etapa':'Próximo: '+NAME[n].replace(/^\S+ /,''))+'</small></button>';
  box.append(d)} /* depois de «O que vais aprender»: primeiro lê-se, depois começa-se */
 /* No Treino: exercícios interactivos da Aula Digital desta aula (os mesmos links de «Todos os recursos»). */
 function aulaDigital(){const v=l(),html=v.ch.at(-1)&&v.ch.at(-1)[1];if(!html)return;const t=document.createElement('div');t.innerHTML=html;
  const groups={'Actividades':[],'Quizzes':[],'Testes interactivos':[]};
  t.querySelectorAll('li').forEach(li=>{const a=li.querySelector('a[href^="https://auladigital.leya.com/"]'),em=li.querySelector('em');if(!a||!em)return;const k=em.textContent;
   const g=/Teste/i.test(k)?'Testes interactivos':/Quiz/i.test(k)?'Quizzes':/Actividade|Ficha/i.test(k)?'Actividades':null;if(!g)return;
   const pg=(li.textContent.match(/p\.\s*\d+/)||[''])[0];groups[g].push('<li><a target="_blank" rel="noopener" href="'+a.href+'">'+a.textContent+'</a>'+(pg?' · '+pg:'')+'</li>')});
  const n=Object.values(groups).reduce((x,y)=>x+y.length,0);if(!n)return;
  const art=document.createElement('article');art.className='uiAD';
  art.innerHTML='<h2>📱 Exercícios interactivos da Aula Digital</h2><p class="quiet">Do manual 10Q. Abrem com a tua conta da Aula Digital e não contam para o progresso aqui.</p>'+Object.entries(groups).filter(([,a])=>a.length).map(([g,a])=>'<h3>'+g+'</h3><ul>'+a.join('')+'</ul>').join('');
  box.append(art)}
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
