/* ===== UI-EXERCICIOS · componentes interactivos reutilizáveis (Claude, 2026-12-18)
   API global: UIX.match, UIX.order, UIX.gaps, UIX.orbitals, UIX.ptable.
   Cada componente recebe (host, opções) e chama opções.onDone(certo, detalhe) na verificação.
   NÃO grava progresso: quem integra decide se chama register()/award(). Sem dependências externas. */
(function(){
 if(window.UIX)return;
 const h=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.innerHTML=x;return e};
 const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
 const quiet=()=>window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
 function shell(host,cls,o){host.innerHTML='';const w=h('div','uix '+cls);if(o.dark)w.classList.add('dark');if(o.q)w.append(h('p','uix-q',o.q));if(o.help!==false)w.append(h('p','uix-help',o.help||''));host.append(w);return w}
 function msg(w,ok,text){let m=w.querySelector('.uix-msg');if(!m){m=h('div','uix-msg');m.setAttribute('role','status');w.append(m)}m.className='uix-msg'+(ok?' good':'');m.innerHTML='<b>'+(ok?'✓ Correcto':'✗ Ainda não')+'</b> '+(text||'')}
 function chip(text,data){const b=h('button','uix-chip',text);b.type='button';b.setAttribute('aria-pressed','false');if(data!=null)b.dataset.v=data;return b}
 /* arrastar com rato, caneta ou dedo (pointer events); o toque simples continua a funcionar como «seleccionar» */
 function draggable(el,onDrop){
  let start=null,ghost=null,over=null;
  el.addEventListener('pointerdown',e=>{if(e.button>0||el.disabled)return;start={x:e.clientX,y:e.clientY,id:e.pointerId}});
  el.addEventListener('pointermove',e=>{if(!start||e.pointerId!==start.id)return;
   if(!ghost&&Math.hypot(e.clientX-start.x,e.clientY-start.y)>8){ghost=el.cloneNode(true);ghost.classList.add('uix-ghost');ghost.style.width=el.offsetWidth+'px';document.body.append(ghost);try{el.setPointerCapture(e.pointerId)}catch(_){}}
   if(ghost){ghost.style.left=e.clientX+'px';ghost.style.top=e.clientY+'px';const t=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-drop]');if(over!==t){over?.classList.remove('drop-over');over=t;over?.classList.add('drop-over')}e.preventDefault()}});
  const end=e=>{if(ghost){ghost.remove();ghost=null;over?.classList.remove('drop-over');if(over)onDrop(over);over=null;el.dataset.dragged='1';setTimeout(()=>delete el.dataset.dragged,50)}start=null};
  el.addEventListener('pointerup',end);el.addEventListener('pointercancel',end);
 }

 /* 1) Correspondências: pairs=[[termo,definição],...] */
 function match(host,o){
  const w=shell(host,'',{...o,help:o.help||'Arrasta cada termo para a definição certa, ou toca no termo e depois na definição.'});
  const g=h('div','uix-match'),L=h('div','col'),R=h('div','col');g.append(L,R);w.append(g);
  let sel=null;const place={};
  const pick=b=>{if(b.dataset.dragged)return;sel=sel===b?null:b;L.querySelectorAll('.uix-chip').forEach(x=>x.setAttribute('aria-pressed',x===sel));R.querySelectorAll('.uix-chip').forEach(x=>x.setAttribute('aria-pressed',x===sel))};
  const put=(b,slot)=>{const old=slot.querySelector('.uix-chip');if(old&&old!==b)L.append(old);slot.append(b);b.classList.remove('ok','bad');sel=null;[...w.querySelectorAll('.uix-chip')].forEach(x=>x.setAttribute('aria-pressed','false'))};
  shuf(o.pairs.map((p,i)=>i)).forEach(i=>{const b=chip(o.pairs[i][0],i);b.onclick=()=>pick(b);draggable(b,t=>put(b,t));L.append(b)});
  shuf(o.pairs.map((p,i)=>i)).forEach(i=>{const s=h('div','slot','<span class="def">'+o.pairs[i][1]+'</span>');s.dataset.drop=i;s.tabIndex=0;s.setAttribute('role','button');s.setAttribute('aria-label','Definição: '+s.textContent);
   const act=()=>{if(sel)put(sel,s)};s.onclick=e=>{if(e.target.closest('.uix-chip')&&e.target.closest('.uix-chip')!==sel){pick(e.target.closest('.uix-chip'));return}act()};s.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();act()}};R.append(s)});
  const row=h('div','uix-row');const v=chip('Verificar');v.classList.add('go');row.append(v);w.append(row);
  v.onclick=()=>{let ok=0;const slots=[...R.children];slots.forEach(s=>{const c=s.querySelector('.uix-chip');if(!c)return;const good=c.dataset.v===s.dataset.drop;c.classList.toggle('ok',good);c.classList.toggle('bad',!good);if(good)ok++});
   const all=ok===o.pairs.length;msg(w,all,all?(o.why||''):ok+' de '+o.pairs.length+' certas. As vermelhas voltam a poder ser trocadas.');o.onDone&&o.onDone(all,{certas:ok,total:o.pairs.length})};
  return w}

 /* 2) Ordenar: items na ordem certa; mostra baralhado */
 function order(host,o){
  const w=shell(host,'uix-order',{...o,help:o.help||'Arrasta para ordenar, ou usa as setas ▲ ▼.'});
  const ol=h('ol');w.append(ol);
  const items=(()=>{let s;do s=shuf(o.items.map((t,i)=>i));while(o.items.length>1&&s.every((v,i)=>v===i));return s})();
  const mk=i=>{const li=h('li');li.dataset.drop='1';const b=chip(o.items[i],i);const up=h('button','mv','▲'),dn=h('button','mv','▼');up.type=dn.type='button';up.setAttribute('aria-label','Subir '+o.items[i]);dn.setAttribute('aria-label','Descer '+o.items[i]);
   up.onclick=()=>{const p=li.previousElementSibling;if(p){ol.insertBefore(li,p);clear();up.focus()}};dn.onclick=()=>{const n=li.nextElementSibling;if(n){ol.insertBefore(n,li);clear();dn.focus()}};
   draggable(b,t=>{const tli=t.closest('li');if(!tli||tli===li)return;const kids=[...ol.children];kids.indexOf(tli)<kids.indexOf(li)?ol.insertBefore(li,tli):ol.insertBefore(li,tli.nextSibling);clear()});
   li.append(b,up,dn);return li};
  const clear=()=>ol.querySelectorAll('.uix-chip').forEach(c=>c.classList.remove('ok','bad'));
  items.forEach(i=>ol.append(mk(i)));
  const row=h('div','uix-row');const v=chip('Verificar');v.classList.add('go');row.append(v);w.append(row);
  v.onclick=()=>{let ok=0;[...ol.children].forEach((li,k)=>{const c=li.querySelector('.uix-chip'),g=+c.dataset.v===k;c.classList.toggle('ok',g);c.classList.toggle('bad',!g);if(g)ok++});const all=ok===o.items.length;msg(w,all,all?(o.why||''):ok+' de '+o.items.length+' na posição certa.');o.onDone&&o.onDone(all,{certas:ok,total:o.items.length})};
  return w}

 /* 3) Lacunas: text com [[resposta]] ou [[resposta|alternativa]]; extra = palavras de distracção */
 function gaps(host,o){
  const w=shell(host,'uix-gaps',{...o,help:o.help||'Toca numa palavra e depois no espaço (ou arrasta-a).'});
  const ans=[];const html=o.text.replace(/\[\[(.+?)\]\]/g,(m,a)=>{ans.push(a.split('|'));return '<button type="button" class="gap" data-drop="'+(ans.length-1)+'" aria-label="Espaço '+ans.length+'">&nbsp;</button>'});
  const t=h('div','txt',html),bank=h('div','bank');w.append(t,bank);
  let sel=null;const fill=(g,b)=>{if(g.dataset.w){const prev=bank.querySelector('[data-v="'+CSS.escape(g.dataset.w)+'"][disabled]');if(prev)prev.disabled=false}g.textContent=b.dataset.v;g.dataset.w=b.dataset.v;b.disabled=true;g.classList.remove('ok','bad');sel=null;bank.querySelectorAll('.uix-chip').forEach(x=>x.setAttribute('aria-pressed','false'))};
  shuf(ans.map(a=>a[0]).concat(o.extra||[])).forEach(word=>{const b=chip(word,word);b.onclick=()=>{if(b.dataset.dragged)return;sel=sel===b?null:b;bank.querySelectorAll('.uix-chip').forEach(x=>x.setAttribute('aria-pressed',x===sel))};draggable(b,g=>{if(g.classList.contains('gap'))fill(g,b)});bank.append(b)});
  t.querySelectorAll('.gap').forEach(g=>g.onclick=()=>{if(sel)fill(g,sel);else if(g.dataset.w){const prev=bank.querySelector('[data-v="'+CSS.escape(g.dataset.w)+'"]');if(prev)prev.disabled=false;g.innerHTML='&nbsp;';delete g.dataset.w}});
  const row=h('div','uix-row');const v=chip('Verificar');v.classList.add('go');row.append(v);w.append(row);
  v.onclick=()=>{let ok=0;t.querySelectorAll('.gap').forEach((g,i)=>{const good=!!g.dataset.w&&ans[i].map(x=>x.toLowerCase()).includes(g.dataset.w.toLowerCase());g.classList.toggle('ok',good);g.classList.toggle('bad',!good);if(good)ok++});const all=ok===ans.length;msg(w,all,all?(o.why||''):ok+' de '+ans.length+' espaços certos. Toca num espaço para o esvaziar.');o.onDone&&o.onDone(all,{certas:ok,total:ans.length})};
  return w}

 /* 4) Configuração electrónica em caixas: target='1s2 2s2 2p3' */
 const SIZE={s:1,p:3,d:5,f:7},SUP='⁰¹²³⁴⁵⁶⁷⁸⁹';
 const sup=n=>String(n).split('').map(d=>SUP[d]).join('');
 function orbitals(host,o){
  const w=shell(host,'uix-orb',{...o,help:o.help||'Toca numa orbital para pôr um electrão (↑), toca outra vez para emparelhar (↑↓), e outra para esvaziar.'});
  const tgt=o.target.trim().split(/\s+/).map(t=>{const m=t.match(/^(\d)([spdf])(\d+)$/);return {n:m[1],l:m[2],e:+m[3]}});
  const subs=(o.subshells||tgt.map(t=>t.n+t.l)).map(s=>({name:s,l:s[1],state:Array(SIZE[s[1]]).fill(0)}));
  const lines=h('div','lines'),cfg=h('div','cfg');w.append(lines,cfg);
  const draw=()=>{lines.innerHTML='';subs.forEach((s,si)=>{const sub=h('div','sub'),bx=h('div','boxes');s.state.forEach((v,j)=>{const b=h('button','ob',['','↑','↑↓'][v]);b.type='button';b.setAttribute('aria-label','Orbital '+s.name+' '+(j+1)+': '+['vazia','um electrão','dois electrões emparelhados'][v]);b.onclick=()=>{s.state[j]=(v+1)%3;w.querySelectorAll('.ob').forEach(x=>x.classList.remove('ok','bad'));draw();lines.querySelectorAll('.boxes')[si].children[j].focus()};bx.append(b)});sub.append(bx,h('span','lab',s.name));lines.append(sub)});
   cfg.textContent='Configuração: '+(subs.filter(s=>s.state.some(Boolean)).map(s=>s.name+sup(s.state.reduce((a,b)=>a+b,0))).join(' ')||'—')};
  draw();
  const row=h('div','uix-row');const v=chip('Verificar'),r=chip('Recomeçar');v.classList.add('go');row.append(v,r);w.append(row);
  r.onclick=()=>{subs.forEach(s=>s.state.fill(0));draw();msg(w,false,'');w.querySelector('.uix-msg').innerHTML=''};
  v.onclick=()=>{const want=Object.fromEntries(tgt.map(t=>[t.n+t.l,t.e]));let prob=null,bad=new Set();
   subs.forEach((s,i)=>{const e=s.state.reduce((a,b)=>a+b,0),need=want[s.name]||0;
    if(e!==need){bad.add(i);prob=prob||(e>need?'Há electrões a mais em '+s.name+'.':'Faltam electrões em '+s.name+'.')}
    else if(e>0&&e<2*s.state.length){const singles=s.state.filter(x=>x===1).length,pairs=s.state.filter(x=>x===2).length,empty=s.state.filter(x=>x===0).length;if(pairs>0&&empty>0){bad.add(i);prob=prob||'Regra de Hund: em '+s.name+' ocupa primeiro cada orbital com um electrão e só depois emparelha.'}}});
   const boxes=[...lines.querySelectorAll('.boxes')];boxes.forEach((b,i)=>[...b.children].forEach(x=>{x.classList.toggle('bad',bad.has(i));x.classList.toggle('ok',!bad.has(i)&&subs[i].state.some(Boolean))}));
   const ok=bad.size===0;msg(w,ok,ok?(o.why||'Respeitaste o princípio de construção, o princípio de exclusão de Pauli e a regra de Hund.'):prob);o.onDone&&o.onDone(ok,{erro:prob})};
  return w}

 /* 5) Tabela Periódica interactiva: answer = símbolo ou lista de símbolos ou função(el)→bool */
 const SYM='H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe Cs Ba La Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn Fr Ra Ac Th Pa U Np Pu Am Cm Bk Cf Es Fm Md No Lr Rf Db Sg Bh Hs Mt Ds Rg Cn Nh Fl Mc Lv Ts Og'.split(' ');
 const NOME='Hidrogénio Hélio Lítio Berílio Boro Carbono Azoto Oxigénio Flúor Néon Sódio Magnésio Alumínio Silício Fósforo Enxofre Cloro Árgon Potássio Cálcio Escândio Titânio Vanádio Crómio Manganês Ferro Cobalto Níquel Cobre Zinco Gálio Germânio Arsénio Selénio Bromo Crípton Rubídio Estrôncio Ítrio Zircónio Nióbio Molibdénio Tecnécio Ruténio Ródio Paládio Prata Cádmio Índio Estanho Antimónio Telúrio Iodo Xénon Césio Bário Lantânio Cério Praseodímio Neodímio Promécio Samário Európio Gadolínio Térbio Disprósio Hólmio Érbio Túlio Itérbio Lutécio Háfnio Tântalo Tungsténio Rénio Ósmio Irídio Platina Ouro Mercúrio Tálio Chumbo Bismuto Polónio Ástato Rádon Frâncio Rádio Actínio Tório Protactínio Urânio Neptúnio Plutónio Amerício Cúrio Berquélio Califórnio Einsténio Férmio Mendelévio Nobélio Laurêncio Rutherfórdio Dúbnio Seabórgio Bóhrio Hássio Meitnério Darmstácio Roentgénio Copernício Nipónio Fleróvio Moscóvio Livermório Tenesso Oganésson'.split(' ');
 function pos(z){ // devolve {p, g} ; g=0 para lantanídeos/actinídeos (linhas f)
  const starts=[1,3,11,19,37,55,87],lens=[2,8,8,18,18,32,32];let p=0;while(p<6&&z>=starts[p+1])p++;const k=z-starts[p];
  if(p===0)return {p:1,g:z===1?1:18};
  if(lens[p]===8)return {p:p+1,g:k<2?k+1:k+11};
  if(lens[p]===18)return {p:p+1,g:k+1};
  if(k<2)return {p:p+1,g:k+1};if(k<16)return {p:p+1,g:0,f:k-2};return {p:p+1,g:k-13};
 }
 const ELS=SYM.map((s,i)=>{const z=i+1,q=pos(z);return {z,s,nome:NOME[i],...q}});
 const cat=e=>{const g=e.g;if(e.g===0||[57,89].includes(e.z))return 'ln';if(g===1&&e.z>1)return 'alk';if(g===2)return 'ae';if(g>=3&&g<=12)return 'tm';if(g===17)return 'hal';if(g===18)return 'ng';if([1,6,7,8,15,16,34].includes(e.z))return 'nm';if([5,14,32,33,51,52].includes(e.z))return 'met';return 'met'};
 function ptable(host,o){
  const w=shell(host,'uix-pt',{...o,help:o.help||'Toca no elemento. Toca outra vez para confirmar.'});
  const sc=h('div','scroll'),grid=h('div','grid');sc.append(grid);const info=h('div','info');info.setAttribute('aria-live','polite');w.append(sc,info);
  const maxZ=o.maxZ||118;const cells=[];
  ELS.filter(e=>e.z<=maxZ).forEach(e=>{const b=h('button','el '+cat(e),e.s+(o.showZ!==false?'<small>'+e.z+'</small>':''));b.type='button';b.setAttribute('aria-pressed','false');b.setAttribute('aria-label',e.nome+', Z = '+e.z+(e.g?', grupo '+e.g:'')+', período '+e.p);
   let row=e.p,col=e.g;if(e.g===0){row=e.p===6?9:10;col=3+e.f}
   if(e.g===0&&maxZ<57)return;b.style.gridRow=row;b.style.gridColumn=col;if(e.g===0)b.classList.add('f');
   let armed=false;b.onclick=()=>{if(armed){choose(e,b);return}cells.forEach(c=>{c.setAttribute('aria-pressed','false');c._arm&&(c._arm=false)});b.setAttribute('aria-pressed','true');armed=true;b._arm=true;cells.forEach(c=>{if(c!==b)c._reset&&c._reset()});info.textContent=e.nome+' ('+e.s+') · Z = '+e.z+(e.g?' · grupo '+e.g:'')+' · período '+e.p+' · toca outra vez para confirmar'};b._reset=()=>{armed=false};
   grid.append(b);cells.push(b)});
  if(maxZ>=57){grid.style.gridTemplateRows='repeat(7,auto) 10px repeat(2,auto)'}
  const isOk=e=>typeof o.answer==='function'?o.answer(e):[].concat(o.answer).includes(e.s);
  function choose(e,b){b._reset();const ok=isOk(e);b.classList.toggle('ok',ok);b.classList.toggle('bad',!ok);if(!ok)setTimeout(()=>b.classList.remove('bad'),quiet()?0:1500);
   msg(w,ok,ok?(o.why||e.nome+'.'):(o.hint?o.hint(e):'Escolheste '+e.nome+' (grupo '+(e.g||'—')+', período '+e.p+'). Tenta outra vez.'));o.onDone&&o.onDone(ok,{escolha:e.s})}
  return w}

 window.UIX={match,order,gaps,orbitals,ptable,elements:ELS};
})();
/* ===== fim UI-EXERCICIOS ===== */
