/* ===== UI-TOPO · caixas dos subdomínios com nome completo e barra de cor; sem a lista de subdomínios (Claude, 2026-12-18)
   A barra no canto mostra a percentagem de etapas (progressOf), com as cores das listas: <25% vermelho, <50% laranja, <75% amarelo, ≥75% verde.
   A lista de subdomínios fica escondida (as caixas fazem o mesmo). */
(function(){
 if(window.__uiTopo||typeof window.refreshPath!=='function')return;window.__uiTopo=true;
 const color=pc=>pc<25?'#d64445':pc<50?'#e57c19':pc<75?'#e6b615':'#199855';
 const bar=(pc,n,t)=>'<i><em style="width:'+pc+'%;background:'+(pc?color(pc):'transparent')+'"></em></i>';
 function paint(){
  const ub=document.querySelectorAll('#units button');
  ub.forEach((b,j)=>{const arr=ids.filter(i=>db[i].g===j+1);if(!arr.length)return;const pc=progressOf(arr).pc,done=arr.filter(i=>stepsOf(db[i]).every(Boolean)).length;
   const sp=b.querySelector(':scope>span:not(.ulbar):not(.uiFull)');if(sp){sp.className='uiFull';sp.textContent=String(topics[j+1]).replace(/^\d\.\d\s*/,'')}
   const u=b.querySelector('.ulbar');if(u){u.innerHTML=bar(pc);u.title=pc+'% das etapas · '+done+' de '+arr.length+' aulas concluídas';u.setAttribute('aria-label',u.title)}});
  document.querySelectorAll('#domains>div').forEach((d,j)=>{const arr=ids.filter(i=>Math.ceil(db[i].g/3)===j+1),pc=progressOf(arr).pc,done=arr.filter(i=>stepsOf(db[i]).every(Boolean)).length;const u=d.querySelector('.ulbar');if(u){u.innerHTML=bar(pc);u.title=pc+'% das etapas · '+done+' de '+arr.length+' aulas concluídas';u.setAttribute('aria-label',u.title)}});
 }

 /* Cabeçalho da aula: a lista de aulas abre a partir do rectângulo grande (☰ Aulas), sem a caixa repetida por cima.
    A caixa «Domínio» passa a dizer o que é: resultado do Verifica (mínimo 70%) e abre o Verifica. */
 function head(){
  const hd=document.querySelector('main header'),pick=el('lessonPicker');if(!hd||!pick)return;
  const grp=document.querySelector('.group');if(grp)grp.classList.add('uiHidden');
  if(pick.previousElementSibling!==hd)hd.after(pick);pick.classList.add('uiInHead');
  let b=hd.querySelector('.uiLessons');
  if(!b){b=document.createElement('button');b.type='button';b.className='uiLessons';b.innerHTML='☰ <span>Aulas</span>';b.title='Escolher outra aula';b.setAttribute('aria-haspopup','listbox');
   let was=false;b.addEventListener('pointerdown',()=>{was=!pick.querySelector('.qList').hidden});
   b.onclick=()=>{const list=pick.querySelector('.qList');if(was||!list.hidden){was=false;pick.closeMenu&&pick.closeMenu();b.setAttribute('aria-expanded','false');return}pick.querySelector('.qHead').click();b.setAttribute('aria-expanded','true');was=false};
   hd.append(b);
   const t=el('title');if(t){t.classList.add('uiPickTitle');t.title='Escolher outra aula';t.onclick=()=>b.click()}}
  const pill=hd.querySelector('#info .pill');
  if(pill&&typeof masteryOf==='function'){const v=l(),md=masteryOf(v);
   if(!v.items||!v.items.length){pill.hidden=true}else{
   pill.hidden=false;pill.classList.add('uiVer');pill.setAttribute('role','button');pill.tabIndex=0;
   pill.textContent=md.pc===null?'📝 Verifica por fazer':'📝 Verifica '+md.pc+'%'+(md.pass?' ✓':' · precisa de 70%');
   pill.title='Resultado do teste Verifica desta aula (respostas certas). A aula só fica concluída com 70% ou mais. Toca para abrir o Verifica.';
   pill.classList.toggle('ok',!!md.pass);
   pill.onclick=()=>openTab(8);pill.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();openTab(8)}}}}
 }
 const base=window.refreshPath;
 window.refreshPath=function(){const r=base.apply(this,arguments);try{paint();head()}catch(e){console.warn('UI-TOPO',e)}return r};
 try{paint();head()}catch(e){}
})();
/* ===== fim UI-TOPO ===== */
