/* UI-PERGUNTAS · série de perguntas rápidas por vídeo (Claude, 2026-12-18)
   Depois de responder à «Pergunta rápida» de um vídeo, aparece «Próxima pergunta →».
   Cada vídeo tem uma série de 5: a pergunta original + 4 do banco das competências da aula
   (até 2 perguntas rápidas de aulas anteriores com as mesmas competências, 1 de cálculo e conceitos).
   Treino livre: não regista progresso (rec sem id), não altera o banco nem os critérios. */
(function(){
 const N=5,series={};
 const mix=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
 let QMAP=null;
 function qmap(){if(QMAP)return QMAP;QMAP=db.map(v=>{const f=[...new Set([...JSON.stringify(v).matchAll(/fast(\d+)/g)].map(m=>+m[1]))];return f});return QMAP}
 function build(v,fid,j,avoid){
  const own=quick[fid],ks=(v.ks||[]).filter(k=>sk[k]&&sk[k].bank),seen=new Set(avoid||[]);
  if(box)[...box.querySelectorAll('.quick')].forEach(n=>{const q=quick[+n.id.slice(4)];q&&seen.add(q.p)});
  const ok=q=>q&&['multichoice','numerical'].includes(q.t)&&!seen.has(q.p);
  const order=ks.length?[...ks.slice(j%ks.length),...ks.slice(0,j%ks.length)]:[];
  /* 1) perguntas rápidas de outras aulas já dadas com as mesmas competências */
  const map=qmap(),rel=[];
  db.forEach((w,i)=>{if(w===v||!w.ks||!(w.code<=v.code))return;const k=order.find(x=>w.ks.includes(x));if(!k)return;map[i].forEach(f=>{if(ok(quick[f]))rel.push({q:quick[f],k})})});
  /* 2) conceitos do banco (0–5) e 3) cálculo do banco (6+) */
  const con=[],num=[];
  order.forEach(k=>sk[k].bank.forEach((q,i)=>{if(ok(q))(i>=6?num:con).push({q,k})}));
  const take=(arr,n,out)=>{for(const it of mix(arr)){if(n<=0||out.length>=N-1)break;if(seen.has(it.q.p))continue;seen.add(it.q.p);out.push(it);n--}};
  const pick=[];take(rel,2,pick);take(num,1,pick);take(con,N,pick);take(num,N,pick);take(rel,N,pick);
  return [{q:own,k:ks[0]||null},...mix(pick)]}
 function show(node){
  const s=series[node.id];if(!s)return;const it=s.list[s.i],last=s.i>=s.list.length-1;
  const tag=node.querySelector('.tag'),qd=node.querySelector('.q');
  if(tag)tag.textContent='Pergunta rápida · '+(s.i+1)+' / '+s.list.length;
  if(qd)qd.innerHTML=it.q.p;
  const nav='<button type="button" onclick="uiPQ(\''+node.id+'\',0)">Repetir</button>'+
   (last?'<button type="button" class="go" onclick="uiPQ(\''+node.id+'\',\'fim\')">Terminar ✓</button>'
        :'<button type="button" class="go uiPQnext" onclick="uiPQ(\''+node.id+'\',1)">Próxima pergunta →</button>');
  const q=it.q.t==='multichoice'?{...it.q,a:s.i===0?it.q.a:shuf(it.q.a)}:it.q;
  mount(node,q,{id:null,k:it.k},nav);
  node.classList.add('uiPQ');
  let bar=node.querySelector('.uiPQbar');if(!bar){bar=document.createElement('div');bar.className='uiPQbar';bar.setAttribute('aria-hidden','true');node.insertBefore(bar,tag?tag.nextSibling:node.firstChild)}
  bar.innerHTML=s.list.map((_,j)=>'<i class="'+(j<s.i?'done':j===s.i?'here':'')+'"></i>').join('')}
 window.uiPQ=function(id,d){const s=series[id],node=document.getElementById(id);if(!s||!node)return;
  if(d==='fim'){const r=node.querySelector('.reason');r.className='reason good';r.innerHTML='<b>🎉 Série terminada</b><p>Respondeste às '+s.list.length+' perguntas deste vídeo.</p><div class="row"><button type="button" onclick="uiPQ(\''+id+'\',\'novo\')">Nova série</button></div>';node.querySelectorAll('.uiPQbar i').forEach(i=>i.className='done');return}
  if(d==='novo'){const v=l();const av=new Set();Object.entries(series).forEach(([o,x])=>{if(o!==id)x.list.forEach(it=>av.add(it.q.p))});series[id]={list:build(v,+id.slice(4),s.j,av),i:0,j:s.j};show(node);return}
  s.i=Math.max(0,Math.min(s.list.length-1,s.i+d));show(node);
  if(d===1){const t=node.querySelector('.q');t&&t.scrollIntoView({block:'nearest',behavior:'smooth'});const f=node.querySelector('.option,input');f&&f.focus({preventScroll:true})}};
 function setup(){if(typeof box==='undefined'||!box)return;const v=l();if(!v)return;
  const used=new Set();[...box.querySelectorAll('.quick')].forEach((node,j)=>{const fid=+node.id.slice(4);if(!quick[fid])return;
   series[node.id]={list:build(v,fid,j,used),i:0,j};series[node.id].list.forEach(it=>used.add(it.q.p));if(series[node.id].list.length>1)show(node)})}
 const baseOpen=window.openTab;
 window.openTab=function(m){const r=baseOpen.apply(this,arguments);try{setup()}catch(e){console.warn('UI-PERGUNTAS',e)}return r};
})();
