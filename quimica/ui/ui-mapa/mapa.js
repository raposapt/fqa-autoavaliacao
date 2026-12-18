/* ===== UI-MAPA · mapa de aprendizagem das 53 aulas (Claude, 2026-12-18)
   Usa (só leitura): db, ids, palette, topics, stepsOf, progressOf, masteryOf (se existir), go, openTab, tabs, el, box, esc.
   Grava apenas a última actividade em localStorage 'ct1.ui.ultimo' = {code, m, t}. Não mexe em person nem na avaliação.
   Todas as aulas ficam abertas: o mapa sugere a próxima, não bloqueia nenhuma. */
(function(){
 if(window.__uiMapa||typeof window.openTab!=='function')return;window.__uiMapa=true;
 const KEY='ct1.ui.ultimo';
 const get=()=>{try{return JSON.parse(localStorage.getItem(KEY))||null}catch(e){return null}};
 const baseOpen=window.openTab;
 window.openTab=function(m){const r=baseOpen.apply(this,arguments);try{const v=l();if(v&&v.ch&&v.ch.length)localStorage.setItem(KEY,JSON.stringify({code:v.code,m,t:Date.now()}))}catch(e){}return r};
 const state=i=>{const st=stepsOf(db[i]),n=st.filter(Boolean).length;return {done:n===st.length,n,total:st.length,pc:progressOf([i]).pc}};
 const idxOf=code=>db.findIndex(x=>x.code===code);
 const short=code=>String(code).split('.').pop();
 const e=s=>typeof esc==='function'?esc(s):String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 function nextLesson(){return ids.find(i=>!state(i).done)}
 function resume(){const u=get();let i=u?idxOf(u.code):-1,m=u?u.m:0;if(i<0){i=nextLesson();m=0}if(i==null||i<0)i=ids[0];go(i);if(m)openTab(m);window.scrollTo({top:0,behavior:'smooth'})}
 window.uiResume=resume;
 function mapa(){
  const cur=typeof pos!=='undefined'?pos:-1,nx=nextLesson(),u=get(),ui=u?idxOf(u.code):-1;
  el('menu').innerHTML=(typeof bt==='function'?bt('← Voltar','openTab(mode)'):'<button onclick="openTab(mode)">← Voltar</button>');
  const done=ids.filter(i=>state(i).done).length;
  let s='<div class="mapa">';
  const ri=ui>=0?ui:nx;
  if(ri!=null&&ri>=0){s+='<div class="resume"><div><small>'+(ui>=0?'Última actividade':'Começa por aqui')+(ui>=0&&u.m?' · '+e(tabs[u.m]||''):'')+'</small><strong>'+e(db[ri].code)+' · '+e(db[ri].title)+'</strong><small>'+done+' de '+ids.length+' aulas concluídas</small></div><button type="button" onclick="uiResume()">▶ Retomar</button></div>'}
  s+='<div class="legend"><span><i class="d"></i>Concluída</span><span><i class="p"></i>Iniciada</span><span><i></i>Por começar</span><span>Todas as aulas estão abertas.</span></div>';
  ['1. Elementos químicos e sua organização','2. Propriedades e transformações da matéria'].forEach((dn,d)=>{
   s+='<h3 class="dom">'+dn+'</h3>';
   palette.forEach(([title,ink,pale],j)=>{if(Math.ceil((j+1)/3)!==d+1)return;const arr=ids.filter(i=>db[i].g===j+1);if(!arr.length)return;
    s+='<section class="sub" style="--ink:'+ink+';--pale:'+pale+'"><header><span>'+e(topics[j+1])+'</span>'+(typeof lessonBar==='function'?lessonBar(arr):'')+'</header><div class="trail">';
    arr.forEach(i=>{const st=state(i),cls=(st.done?'done':st.n>0?'part':'')+(i===nx?' next':'')+(i===cur?' here':'');
     s+='<button type="button" class="node '+cls+'" style="--pc:'+st.pc+'%" data-i="'+i+'" aria-expanded="false" aria-label="'+e(db[i].code+' · '+db[i].title+' · '+(st.done?'concluída':st.n>0?'iniciada, '+st.pc+'%':'por começar'))+'" title="'+e(db[i].code+' · '+db[i].title)+'">'+(st.done?'✓':short(db[i].code))+'</button>'});
    s+='</div><div class="peek" hidden></div></section>'})});
  s+='</div>';
  box.innerHTML=(typeof art==='function'?art('🗺️ Mapa de aprendizagem',s):'<article><h2>🗺️ Mapa de aprendizagem</h2>'+s+'</article>');
  box.querySelectorAll('.mapa .node').forEach(b=>b.addEventListener('click',()=>peek(b)));
 }
 function peek(b){const sec=b.closest('.sub'),pk=sec.querySelector('.peek'),i=+b.dataset.i,open=b.getAttribute('aria-expanded')==='true';
  document.querySelectorAll('.mapa .node[aria-expanded="true"]').forEach(x=>x.setAttribute('aria-expanded','false'));document.querySelectorAll('.mapa .peek').forEach(x=>x.hidden=true);
  if(open)return;b.setAttribute('aria-expanded','true');const st=state(i),md=typeof masteryOf==='function'?masteryOf(db[i]):null;
  pk.innerHTML='<h3>'+e(db[i].code+' · '+db[i].title)+'</h3><p>'+(st.done?'✓ Concluída':st.n>0?'Iniciada · '+st.n+'/'+st.total+' etapas':'Por começar')+(md&&md.pc!=null?' · Domínio '+md.pc+'%':'')+'</p><div class="row"><button type="button" class="go" data-a="0">Abrir aula</button><button type="button" data-a="5">✏️ Praticar</button><button type="button" data-a="8">📝 Verifica</button></div>';
  pk.hidden=false;pk.querySelectorAll('button').forEach(x=>x.onclick=()=>{go(i);const m=+x.dataset.a;if(m)openTab(m);window.scrollTo({top:0,behavior:'smooth'})});pk.querySelector('button').focus({preventScroll:true})}
 window.mapa=mapa;
 // botão no topo
 const row=document.querySelector('.top .row');if(row&&!row.querySelector('[data-mapa]')){const b=document.createElement('button');b.dataset.mapa='1';b.textContent='🗺️ Mapa';b.onclick=mapa;row.prepend(b)}
})();
/* ===== fim UI-MAPA ===== */
