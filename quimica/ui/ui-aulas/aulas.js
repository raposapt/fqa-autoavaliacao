/* ===== UI-AULAS · exercícios interactivos ligados a aulas (Claude, 2026-12-18)
   Acrescenta, no separador Praticar de algumas aulas, um cartão «🧩 Exercício interactivo» com componentes do UIX.
   Treino livre: não grava progresso nem conta para o Domínio. Requer ui-exercicios. */
(function(){
 if(window.__uiAulas||!window.UIX||typeof window.openTab!=='function')return;window.__uiAulas=true;
 const ORB=[['carbono (C, Z = 6)','1s2 2s2 2p2'],['azoto (N, Z = 7)','1s2 2s2 2p3'],['oxigénio (O, Z = 8)','1s2 2s2 2p4'],['flúor (F, Z = 9)','1s2 2s2 2p5'],['sódio (Na, Z = 11)','1s2 2s2 2p6 3s1'],['fósforo (P, Z = 15)','1s2 2s2 2p6 3s2 3p3'],['enxofre (S, Z = 16)','1s2 2s2 2p6 3s2 3p4']];
 const PT=[['Selecciona o elemento do grupo 2 e do 3.º período.','Mg','Magnésio: [Ne] 3s².'],['Selecciona o halogéneo do 4.º período.','Br','Bromo: grupo 17, 4.º período.'],['Selecciona o gás nobre do 2.º período.','Ne','Néon: 2.º nível completo, 2s² 2p⁶.'],['Selecciona o elemento com configuração 1s² 2s² 2p⁶ 3s² 3p¹.','Al','Alumínio: 3 electrões de valência no 3.º nível, grupo 13.'],['Selecciona o metal alcalino do 4.º período.','K','Potássio: [Ar] 4s¹.'],['Selecciona o elemento do bloco p, grupo 15, 2.º período.','N','Azoto: 2s² 2p³.']];
 const hintPT=e=>'Escolheste '+e.nome+' (grupo '+(e.g||'—')+', período '+e.p+'). Lê de novo o grupo (coluna) e o período (linha).';
 const SET={
  '1.1.01':[['Partículas do átomo',h=>UIX.match(h,{q:'Associa cada partícula à sua descrição.',pairs:[['Protão','Partícula do núcleo com carga +1'],['Neutrão','Partícula do núcleo sem carga eléctrica'],['Electrão','Partícula com carga −1 e massa muito menor'],['Nucleão','Nome comum a protões e neutrões']],why:'O número de massa, A, conta os nucleões.'})],
            ['Completa as frases',h=>UIX.gaps(h,{q:'Completa a frase.',text:'O número atómico, Z, é o número de [[protões]] do núcleo. Num átomo neutro é igual ao número de [[electrões]]. Um anião tem mais [[electrões]] do que protões.',extra:['neutrões','nucleões'],why:'Z identifica o elemento; a carga resulta da diferença entre protões e electrões.'})]],
  '1.2.08':[['Ordem de preenchimento',h=>UIX.order(h,{q:'Ordena as subcamadas pela ordem de preenchimento (energia crescente).',items:['1s','2s','2p','3s','3p','4s','3d'],why:'No átomo neutro, a 4s preenche-se antes da 3d.'})],
            ...ORB.map(([n,t])=>['Diagrama de orbitais · '+n.split(' (')[0],h=>UIX.orbitals(h,{q:'Coloca os electrões do '+n+' nas orbitais, no estado fundamental.',target:t,subshells:t.includes('3s')?['1s','2s','2p','3s','3p']:['1s','2s','2p']})])],
  '1.3.02':PT.map(([q,a,w])=>['Tabela Periódica',h=>UIX.ptable(h,{q,answer:a,why:w,hint:hintPT,maxZ:118})])
 };
 const baseOpen=window.openTab;
 window.openTab=function(m){const r=baseOpen.apply(this,arguments);try{if(m===5)mount()}catch(e){console.warn('UI-AULAS',e)}return r};
 function mount(){const v=l(),list=v&&SET[v.code];if(!list)return;let k=0;
  const a=document.createElement('article');a.className='uiAula';
  a.innerHTML='<h2>🧩 Exercício interactivo</h2><p class="quiet">Treino livre: podes repetir as vezes que quiseres. Não conta para o Domínio.</p><div class="uiAulaHost"></div><div class="uiAulaNav"><span></span><div class="row" style="margin:0"><button type="button" data-d="-1">← Anterior</button><button type="button" class="go" data-d="1">Outro exercício →</button></div></div>';
  const host=a.querySelector('.uiAulaHost'),lab=a.querySelector('.uiAulaNav span');
  const show=()=>{host.innerHTML='';list[k][1](host);lab.textContent=(k+1)+' / '+list.length+' · '+list[k][0];a.querySelector('[data-d="-1"]').disabled=list.length<2;a.querySelector('[data-d="1"]').disabled=list.length<2};
  a.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{k=(k+(+b.dataset.d)+list.length)%list.length;show()});
  const first=box.querySelector('article');first?first.after(a):box.append(a);show()}
})();
/* ===== fim UI-AULAS ===== */
