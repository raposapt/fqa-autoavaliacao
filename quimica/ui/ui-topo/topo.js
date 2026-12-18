/* ===== UI-TOPO · caixas dos subdomínios com nome completo e barra de cor; sem a lista de subdomínios (Claude, 2026-12-18)
   A barra no canto mostra a percentagem de etapas (progressOf), com as cores das listas: <25% vermelho, <50% laranja, <75% amarelo, ≥75% verde.
   A lista de subdomínios fica escondida (as caixas fazem o mesmo). «🧪 Testes» abre o diagnóstico e os testes. */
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
 const base=window.refreshPath;
 window.refreshPath=function(){const r=base.apply(this,arguments);try{paint()}catch(e){console.warn('UI-TOPO',e)}return r};
 const row=document.querySelector('.top .row');
 if(row&&!row.querySelector('[data-testes]')){const b=document.createElement('button');b.dataset.testes='1';b.textContent='🧪 Testes';b.title='Diagnóstico e testes';b.onclick=()=>{unit.value=0;select()};const m=row.querySelector('[data-mapa]');m?m.after(b):row.prepend(b)}
 try{paint()}catch(e){}
})();
/* ===== fim UI-TOPO ===== */
