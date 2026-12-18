/* ===== UI-NIVEIS · escurecimento progressivo, Boss, preferências (Claude, 2026-12-18)
   Não altera dados, avaliação nem sincronização: só envolve game() e award() para aplicar o aspecto.
   Preferência guardada só neste navegador em localStorage 'ct1.ui.tema' (claro | escuro | progressivo). */
(function(){
 if(typeof window.game!=='function'||window.__uiNiveis)return;window.__uiNiveis=true;
 const KEY='ct1.ui.tema',NAMES={claro:'☀️ Claro',escuro:'🌙 Escuro',progressivo:'🌗 Progressivo'};
 const pref=()=>{try{return localStorage.getItem(KEY)||'progressivo'}catch(e){return 'progressivo'}};
 const quiet=()=>window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
 const baseGame=window.game,baseAward=window.award;
 let lastLv=-1;
 function apply(i){
  const g=document.getElementById('game');if(!g)return;const art=g.closest('article');if(!art)return;
  const p=pref(),dark=p==='escuro'||(p==='progressivo'&&i>=4);
  art.classList.add('lv');art.dataset.lv=i;
  art.classList.toggle('lv-dark',dark);art.classList.toggle('lv-light',p==='claro'&&i>=4);art.classList.toggle('lv-boss',i===7);
  if(!g.querySelector('.uiTheme')){
   const t=document.createElement('div');t.className='uiTheme';t.setAttribute('role','group');t.setAttribute('aria-label','Aspecto dos exercícios');
   t.innerHTML=Object.keys(NAMES).map(v=>'<button type="button" data-t="'+v+'" aria-pressed="'+(p===v)+'">'+NAMES[v]+'</button>').join('')+'<span class="lvSr" aria-live="polite"></span>';
   t.addEventListener('click',e=>{const b=e.target.closest('button[data-t]');if(!b)return;try{localStorage.setItem(KEY,b.dataset.t)}catch(_){}
    t.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));apply(+art.dataset.lv)});
   g.prepend(t);
  }
  const lab=(window.labels||[])[i]||'';const sr=g.querySelector('.lvSr');if(sr&&lastLv!==i)sr.textContent='Nível '+(i+1)+' de 8 · '+lab;
  const box=g.querySelector(':scope>.box');
  if(box&&lastLv!==i&&!quiet()){box.classList.remove('lv-in');void box.offsetWidth;box.classList.add('lv-in')}
  if(i===7&&box)bossBar(box);
  lastLv=i;
 }
 function bossBar(box){
  if(box.querySelector('.bossBar'))return;
  const bar=document.createElement('div');bar.className='bossBar';
  bar.innerHTML='<span>⚔️ BOSS</span><div class="hp" role="progressbar" aria-label="Energia do Boss" aria-valuemin="0" aria-valuemax="100" aria-valuenow="100"><i></i></div><b>100%</b>';
  box.insertBefore(bar,box.children[1]||null);
  const stage=box.querySelector('#stage');if(!stage)return;
  const upd=()=>{let hp=100;const ta=stage.querySelector('textarea'),paper=stage.querySelector('#paper'),model=stage.querySelector('#model');
   if((ta&&ta.value.trim().length>=40)||(paper&&paper.checked))hp-=30;
   if(model&&!model.hidden){hp-=10;const c=[...model.querySelectorAll('input[type=checkbox]')];if(c.length)hp-=60*c.filter(x=>x.checked).length/c.length}
   setHp(bar,hp)};
  stage.addEventListener('input',upd);stage.addEventListener('change',upd);stage.addEventListener('click',()=>setTimeout(upd,0));
 }
 function setHp(bar,hp){hp=Math.max(0,Math.round(hp));bar.querySelector('i').style.width=hp+'%';bar.querySelector('b').textContent=hp+'%';bar.querySelector('.hp').setAttribute('aria-valuenow',hp)}
 function victory(){
  const g=document.getElementById('game'),box=g&&g.querySelector(':scope>.box');if(!box||box.querySelector('.bossWin'))return;
  const bar=box.querySelector('.bossBar');if(bar)setHp(bar,0);
  const w=document.createElement('div');w.className='bossWin';w.setAttribute('role','status');
  w.innerHTML='<span class="trophy" aria-hidden="true">🏆</span><h3>Boss vencido!</h3><p>Justificação completa. Esta competência está no nível máximo.</p><div class="row"><button type="button" class="go" data-a="again">↻ Repetir o desafio</button><button type="button" data-a="top">Voltar ao nível 1</button></div>';
  w.addEventListener('click',e=>{const a=e.target.closest('button')?.dataset.a;if(a==='again')window.game(7);if(a==='top')window.game(0)});
  if(!quiet())for(let n=0;n<18;n++){const s=document.createElement('i');s.className='spark';const ang=Math.random()*6.283,d=60+Math.random()*90;
   s.style.cssText='left:50%;top:38px;--dx:'+Math.cos(ang)*d+'px;--dy:'+Math.sin(ang)*d+'px;animation-delay:'+(Math.random()*.25)+'s';w.append(s)}
  box.append(w);w.scrollIntoView({block:'nearest',behavior:quiet()?'auto':'smooth'});
 }
 /* Praticar = níveis 1–4 (com pistas); Desafios = níveis 5–8 (com o Boss). Saltar de um para o outro muda de separador. */
 window.game=function(i){
  try{if(typeof mode!=='undefined'&&typeof openTab==='function'){
   if(mode===5&&i>3){openTab(7);if(i>4)window.game(i);return}
   if(mode===7&&i<4){openTab(5);if(i>0)window.game(i);return}}}catch(e){}
  const r=baseGame.apply(this,arguments);try{apply(i);split()}catch(e){console.warn('UI-NIVEIS',e)}return r};
 function split(){const g=document.getElementById('game'),lv=document.getElementById('levels');if(!g||!lv||typeof mode==='undefined'||(mode!==5&&mode!==7))return;
  const art=g.closest('article'),h=art&&art.querySelector('h2');
  if(h&&!h.dataset.split){h.dataset.split=1;h.textContent=mode===5?'Praticar com pistas · níveis 1 a 4':'Desafios · níveis 5 a 8, com o Boss'}
  [...lv.children].forEach((b,j)=>{if(mode===5?j>3:j<4)b.hidden=true});
  const x=document.createElement('button');x.type='button';x.className='lvJump';
  x.textContent=mode===5?'🎮 Níveis 5–8 nos Desafios →':'← Níveis 1–4 no Praticar';x.onclick=()=>openTab(mode===5?7:5);
  lv.append(x)}
 window.award=function(){const r=baseAward.apply(this,arguments);try{if(window.level===7||level===7)victory()}catch(e){}return r};
})();
/* ===== fim UI-NIVEIS ===== */
