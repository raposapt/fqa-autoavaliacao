/* ===== UI-CADERNO · caderno e calculadora redimensionáveis + ecrã inteiro (Claude, 2026-12-18)
   Em computador: puxar o canto inferior direito do painel para o aumentar na horizontal e na vertical.
   Em qualquer ecrã: botão ⛶ para ocupar o ecrã inteiro (o caderno mantém a proporção da folha, por isso o desenho não se altera). */
(function(){
 if(window.__uiCaderno)return;window.__uiCaderno=true;
 function setup(){document.querySelectorAll('.qPanel').forEach(p=>{const h=p.querySelector('.handle');if(!h||h.querySelector('.uiFull'))return;
  const b=document.createElement('button');b.type='button';b.className='uiFull';b.textContent='⛶';b.title='Ecrã inteiro';b.setAttribute('aria-label','Ecrã inteiro');b.setAttribute('aria-pressed','false');
  b.onclick=()=>{const on=!p.classList.contains('uiMax');p.classList.toggle('uiMax',on);b.setAttribute('aria-pressed',String(on));b.title=on?'Sair do ecrã inteiro':'Ecrã inteiro';b.textContent=on?'🗗':'⛶'};
  h.insertBefore(b,h.lastElementChild);
  const t=document.createElement('p');t.className='resizeHint';t.textContent='↘ Puxa o canto para aumentar';p.append(t);
  // ao minimizar, sai do ecrã inteiro
  h.lastElementChild.addEventListener('click',()=>{p.classList.remove('uiMax');b.setAttribute('aria-pressed','false');b.textContent='⛶'})})}
 setup();
})();
/* ===== fim UI-CADERNO ===== */
