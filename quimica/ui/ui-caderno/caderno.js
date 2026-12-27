/* ===== UI-CADERNO · caderno digital (Claude, 2026-12-18, v3)
   1) Painéis do caderno e da calculadora redimensionáveis + botão ⛶ (ecrã inteiro).
   2) Caderno digital por aula: páginas A4 em scroll contínuo, título por página, capítulos e índice;
      gravação automática no dispositivo (IndexedDB) e, na versão escolar, na conta do aluno
      (google.script.run.lerCaderno/guardarCaderno, se o servidor as tiver); ampliar/reduzir
      (botões, Ctrl+roda, dois dedos); exportar PNG do visível, PDF da página ou do caderno.
   Substitui window.notebook; não toca em autenticação, progresso nem sincronização. */
(function(){
 if(window.__uiCaderno)return;window.__uiCaderno=true;

 /* ---------- 1) painéis ---------- */
 function setup(){document.querySelectorAll('.qPanel').forEach(p=>{const h=p.querySelector('.handle');if(!h||h.querySelector('.uiFull'))return;
  const b=document.createElement('button');b.type='button';b.className='uiFull';b.textContent='⛶';b.title='Ecrã inteiro';b.setAttribute('aria-label','Ecrã inteiro');b.setAttribute('aria-pressed','false');
  b.onclick=()=>{const on=!p.classList.contains('uiMax');p.classList.toggle('uiMax',on);b.setAttribute('aria-pressed',String(on));b.title=on?'Sair do ecrã inteiro':'Ecrã inteiro';b.textContent=on?'🗗':'⛶';p.dispatchEvent(new Event('uiresize'))};
  h.insertBefore(b,h.lastElementChild);
  const t=document.createElement('p');t.className='resizeHint';t.textContent='↘ Puxa o canto para aumentar';p.append(t);
  h.lastElementChild.addEventListener('click',()=>{p.classList.remove('uiMax');b.setAttribute('aria-pressed','false');b.textContent='⛶'})})}
 setup();

 /* ---------- 2) armazenamento ---------- */
 const PW=1240,PH=1754,DBN='ct1-caderno',ST='aulas';let dbp=null;
 const idb=()=>dbp??=new Promise((res,rej)=>{const r=indexedDB.open(DBN,1);r.onupgradeneeded=()=>r.result.createObjectStore(ST);r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)});
 async function load(key){try{const d=await idb();return await new Promise(r=>{const q=d.transaction(ST).objectStore(ST).get(key);q.onsuccess=()=>r(q.result||null);q.onerror=()=>r(null)})}catch(e){try{return JSON.parse(localStorage.getItem(DBN+':'+key))}catch(_){return null}}}
 async function store(key,val){try{const d=await idb();await new Promise((r,j)=>{const t=d.transaction(ST,'readwrite');t.objectStore(ST).put(val,key);t.oncomplete=r;t.onerror=()=>j(t.error)})}catch(e){try{localStorage.setItem(DBN+':'+key,JSON.stringify(val))}catch(_){}}}
 const who=()=>{try{if(typeof boot!=='undefined'&&boot&&boot.profile&&boot.profile.email)return (boot.testMode===true?'teste:':boot.preview?'vista:':'')+boot.profile.email;return (typeof person!=='undefined'&&person&&person.id)||'local'}catch(e){return 'local'}};

 /* ---------- desenho ---------- */
 const PENS=()=>{try{return pens}catch(e){return [['Azul','#153c75'],['Vermelho','#b32c30'],['Verde','#087455'],['Violeta','#7344ac'],['Laranja','#b85105'],['Preto','#242629']]}};
 const ERASER=99;
 function paper(ctx,kind){
  ctx.fillStyle='#fff4d8';ctx.fillRect(0,0,PW,PH);ctx.strokeStyle='#e2d6b8';ctx.lineWidth=1.6;ctx.beginPath();
  if(kind==='Quadriculado')for(let x=0;x<PW;x+=40){ctx.moveTo(x,0);ctx.lineTo(x,PH)}
  if(kind==='Quadriculado'||kind==='Pautado')for(let y=kind==='Pautado'?120:0;y<PH;y+=kind==='Pautado'?60:40){ctx.moveTo(0,y);ctx.lineTo(PW,y)}
  ctx.stroke();
  if(kind==='Pautado'){ctx.strokeStyle='#e9a8a8';ctx.beginPath();ctx.moveTo(110,0);ctx.lineTo(110,PH);ctx.stroke()}
  if(kind==='Orbitais'){ctx.save();ctx.translate(30,40);ctx.scale(.82,.82);ctx.strokeStyle='#806f50';ctx.fillStyle='#56442f';ctx.lineWidth=3;ctx.font='bold 46px Georgia';
   for(const [name,n,x,y] of [['1s',1,32,55],['2s',1,32,210],['2p',3,370,210],['3s',1,32,365],['3p',3,370,365],['4s',1,32,520],['3d',5,370,520],['4p',3,370,675],['5s',1,32,830],['4d',5,370,830],['5p',3,370,985]]){ctx.fillText(name,x,y+76);for(let j=0;j<n;j++)ctx.strokeRect(x+95+j*168,y,168,122)}ctx.restore()}
 }
 function seg(pen,v,j){const [x,y]=v.pts[j],last=v.pts[j-1]||[x+.01,y];pen.globalCompositeOperation=v.c===ERASER?'destination-out':'source-over';pen.lineCap='round';pen.lineJoin='round';pen.lineWidth=v.c===ERASER?44:(v.w||5);pen.strokeStyle=(PENS()[v.c]||PENS()[0])[1];pen.beginPath();pen.moveTo(last[0],last[1]);pen.lineTo(x,y);pen.stroke()}
 // Objectos de texto na mesma sequência dos traços. pts vazio mantém a
 // compatibilidade com leitores antigos. Nunca interpretar HTML do aluno.
 function blocks(lines){
  const shown=new Map();
  for(const v of lines){
   if(v.clear)shown.clear();
   else if(v.nbId){if(v.deleted)shown.delete(v.nbId);else shown.set(v.nbId,v)}
  }
  return [...shown.values()]
 }
 function layout(ctx,v){
  const s=v.size,lines=[],left=PW-60;
  let row=[],w=0;
  function flush(){lines.push({row,w,h:Math.max(s*1.35,...row.map(b=>b.h))});row=[];w=0}
  function push(b){if(w+b.w>left&&row.length)flush();row.push(b);w+=b.w}
  function label(t,n,st={}){
   const f=(st.b?'bold ':'')+(st.i?'italic ':'')+n+'px '+(v.math?'Georgia,serif':'Arial,sans-serif');
   ctx.font=f;
   const width=ctx.measureText(t).width;
   return {w:width,h:n*1.25,paint(x,y){
    ctx.font=f;ctx.fillStyle=st.c||v.color;
    if(st.mark){ctx.fillStyle='#ffe88a';ctx.fillRect(x,y-n*.55,width,n*1.13);ctx.fillStyle=st.c||v.color}
    ctx.fillText(t,x,y+n*.34);
    if(st.u)ctx.fillRect(x,y+n*.44,width,2);
    if(st.strike)ctx.fillRect(x,y,width,2)
   }}
  }
  function shifted(b,dy){return {w:b.w,h:b.h+2*Math.abs(dy),paint:(x,y)=>b.paint(x,y+dy)}}
  if(v.math){
   const src=v.source.replace(/\\(lambda|Delta|rho|pi|alpha|beta|gamma|theta|mu|nu|times|cdot|to|pm)\b/g,(_,k)=>({lambda:'λ',Delta:'Δ',rho:'ρ',pi:'π',alpha:'α',beta:'β',gamma:'γ',theta:'θ',mu:'μ',nu:'ν',times:'×',cdot:'·',to:'→',pm:'±'})[k]);
   let p=0;
   function atom(n,d){
    if(d>10||p>=src.length||src[p]==='}')throw Error('Falta um termo ou há chavetas a mais.');
    const arg=()=>{if(src[p]!=='{')throw Error('Usa chavetas, por exemplo \\frac{a}{b}.');return atom(n*.86,d+1)};
    if(src.startsWith('\\frac',p)){
     p+=5;const a=arg(),b=arg(),width=Math.max(a.w,b.w)+10;
     return {w:width,h:a.h+b.h+10,paint(x,y){
      const mid=y+(a.h-b.h)/2;
      a.paint(x+(width-a.w)/2,mid-a.h/2-4);b.paint(x+(width-b.w)/2,mid+b.h/2+4);
      ctx.fillStyle=v.color;ctx.fillRect(x+2,mid-1,width-4,2)
     }}
    }
    if(src.startsWith('\\sqrt',p)){
     p+=5;const a=arg(),r=label('√',a.h);
     return {w:r.w+a.w+4,h:a.h+10,paint(x,y){r.paint(x,y);a.paint(x+r.w,y);ctx.fillStyle=v.color;ctx.fillRect(x+r.w-2,y-a.h/2-2,a.w+4,2)}}
    }
    if(src[p]==='{'){
     p++;const parts=[];while(p<src.length&&src[p]!=='}')parts.push(atom(n,d+1));
     if(!parts.length||src[p++]!=='}')throw Error('Confirma o conteúdo e o fecho das chavetas.');
     return {w:parts.reduce((a,b)=>a+b.w,0),h:Math.max(...parts.map(b=>b.h)),paint(x,y){for(const b of parts){b.paint(x,y);x+=b.w}}}
    }
    if(src[p]==='\\')throw Error('Comando desconhecido. Usa os botões ou escreve o símbolo.');
    const c=String.fromCodePoint(src.codePointAt(p));p+=c.length;
    return c==='^'||c==='_'?shifted(atom(n*.68,d+1),n*(c==='^'?-.42:.28)):label(c,n)
   }
   while(p<src.length)push(atom(s,0))
  }else{
   for(const run of v.runs){
    for(const word of run.t.split(/(\s)/u)){
     if(word==='\n'){flush();continue}
     if(!word)continue;
     const piece=t=>shifted(label(t,run.pos?s*.68:s,run),s*(run.pos||0));
     const b=piece(word);if(b.w<=left)push(b);else for(const c of word)push(piece(c))
    }
   }
  }
  flush();
  const width=Math.max(...lines.map(a=>a.w)),height=lines.reduce((t,a)=>t+a.h,0);
  const x=Math.max(16,Math.min(v.x,PW-width-16)),y=Math.max(12,Math.min(v.y,PH-height-38));
  return {x,y,width,height,paint(X=x,Y=y){
   ctx.save();ctx.globalCompositeOperation='source-over';ctx.textBaseline='alphabetic';
   for(const l of lines){let xx=X;for(const b of l.row){b.paint(xx,Y+l.h/2);xx+=b.w}Y+=l.h}
   ctx.restore()
  }}
 }
 function ink(pen,lines){pen.clearRect(0,0,PW,PH);for(const v of lines){if(v.clear)pen.clearRect(0,0,PW,PH);else v.pts.forEach((_,j)=>seg(pen,v,j))}for(const b of blocks(lines))layout(pen,b).paint()}
 function renderPage(pg){const out=document.createElement('canvas');out.width=PW;out.height=PH;const o=out.getContext('2d'),k=document.createElement('canvas');k.width=PW;k.height=PH;ink(k.getContext('2d'),pg.lines);paper(o,pg.paper);o.drawImage(k,0,0);return out}

 /* ---------- PDF mínimo (imagens JPEG, uma por página A4) ---------- */
 function pdfBlob(jpegs){const enc=new TextEncoder(),parts=[],xref=[];let off=0;const put=x=>{const b=typeof x==='string'?enc.encode(x):x;parts.push(b);off+=b.length};
  const n=jpegs.length,obj=(id,body)=>{xref[id]=off;put(id+' 0 obj\n');body();put('\nendobj\n')};
  put('%PDF-1.4\n%\u00ff\u00ff\n');
  obj(1,()=>put('<< /Type /Catalog /Pages 2 0 R >>'));
  obj(2,()=>put('<< /Type /Pages /Count '+n+' /Kids ['+jpegs.map((_,i)=>(3+3*i)+' 0 R').join(' ')+'] >>'));
  jpegs.forEach((im,i)=>{const p=3+3*i,cId=p+1,iId=p+2,W=595.28,H=841.89,cs='q '+W+' 0 0 '+H+' 0 0 cm /Im0 Do Q';
   obj(p,()=>put('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 '+W+' '+H+'] /Resources << /XObject << /Im0 '+iId+' 0 R >> >> /Contents '+cId+' 0 R >>'));
   obj(cId,()=>put('<< /Length '+cs.length+' >>\nstream\n'+cs+'\nendstream'));
   obj(iId,()=>{put('<< /Type /XObject /Subtype /Image /Width '+im.w+' /Height '+im.h+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+im.data.length+' >>\nstream\n');put(im.data);put('\nendstream')})});
  const total=3+3*n,start=off;put('xref\n0 '+total+'\n0000000000 65535 f \n');for(let i=1;i<total;i++)put(String(xref[i]).padStart(10,'0')+' 00000 n \n');
  put('trailer\n<< /Size '+total+' /Root 1 0 R >>\nstartxref\n'+start+'\n%%EOF');return new Blob(parts,{type:'application/pdf'})}
 const jpeg=cv=>{const u=cv.toDataURL('image/jpeg',.88),b=atob(u.split(',')[1]),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return {data:a,w:cv.width,h:cv.height}};
 function download(blob,name){const a=document.createElement('a');a.download=name;a.href=URL.createObjectURL(blob);document.body.append(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},4000)}
 window.__uiCadernoPDF=pdfBlob;

 /* ---------- papel como imagem de fundo (uma por tipo) ---------- */
 const bgCache={};
 function paperURL(kind){if(bgCache[kind])return bgCache[kind];const cv=document.createElement('canvas');cv.width=PW/2;cv.height=PH/2;const x=cv.getContext('2d');x.scale(.5,.5);paper(x,kind);return bgCache[kind]=cv.toDataURL('image/png')}
 function exportPage(pg,n){const out=renderPage(pg),o=out.getContext('2d');
  if(pg.title){o.fillStyle=pg.chap?'#1d5b5f':'#56442f';o.font=(pg.chap?'bold 58px':'bold 40px')+' Georgia, serif';o.fillText(pg.title,pg.paper==='Pautado'?130:40,pg.chap?80:64)}
  o.fillStyle='#8a7a5c';o.font='26px Georgia, serif';o.textAlign='right';o.fillText(String(n),PW-30,PH-26);return out}

 /* ---------- nuvem (versão escolar) ---------- */
 const cloud=()=>{try{return typeof boot!=='undefined'&&boot&&boot.token&&!boot.preview&&window.google&&google.script&&google.script.run?boot:null}catch(e){return null}};
 function cloudLoad(code){const b=cloud();if(!b)return Promise.resolve(null);
  return new Promise(r=>{try{google.script.run.withSuccessHandler(t=>{try{r(t?JSON.parse(t):null)}catch(e){r(null)}}).withFailureHandler(()=>r(null)).lerCaderno(b.token,code,b.testMode===true)}catch(e){r(null)}})}
 function cloudSave(code,data){const b=cloud();if(!b)return Promise.resolve(false);
  return new Promise(r=>{try{google.script.run.withSuccessHandler(()=>r(true)).withFailureHandler(()=>r(false)).guardarCaderno(b.token,code,JSON.stringify(data),b.testMode===true)}catch(e){r(false)}})}

 /* ---------- caderno ---------- */
 window.notebook=function(host,drive=null){
  const code=drive?.lesson||(l()&&l().code)||'aula',key=drive?null:who()+'|'+code;
  let book={pages:[{paper:'Quadriculado',title:'',chap:false,lines:[]}],cur:0,when:0},hist=[],redo=[],tool=0,width=3,z=1,moving=false,ready=false,active=null,saveT=0,cloudT=0,status='';
  const pad=document.createElement('div');pad.className='scratch nb2';
  pad.innerHTML=
   '<div class="tools nbRow"><select class="nbPaper" aria-label="Papel desta página" title="Papel desta página"><option>Quadriculado</option><option>Pautado</option><option>Liso</option><option>Orbitais</option></select>'+
   '<span class="inks" role="group" aria-label="Cor da caneta">'+PENS().map(([n,c],i)=>'<button type="button" class="swatch" data-pen="'+i+'" aria-label="'+n+'" title="'+n+'" style="--pen:'+c+'"></button>').join('')+'</span>'+
   '<span class="nbSizes" role="group" aria-label="Espessura do lápis"><span aria-hidden="true">✏️</span>'+[1.5,3,6,10].map(w=>'<button type="button" data-size="'+w+'" aria-label="Espessura '+w+'" title="Espessura '+w+'"><i style="width:'+(w*1.6+3)+'px;height:'+(w*1.6+3)+'px"></i></button>').join('')+'</span><button type="button" data-pen="'+ERASER+'" title="Borracha">🧽 Borracha</button><button type="button" data-a="undo" title="Desfazer" aria-label="Desfazer">↶</button><button type="button" data-a="redo" title="Refazer" aria-label="Refazer">↷</button><button type="button" data-a="clear" title="Limpar a página que estás a ver">Limpar</button></div>'+
   '<div class="nbRow nbNav"><select class="nbIndex" aria-label="Índice do caderno"></select><span class="nbZoom"><button type="button" data-a="zout" aria-label="Reduzir">−</button><b class="nbZ">100%</b><button type="button" data-a="zin" aria-label="Ampliar">+</button></span><button type="button" data-a="fitw" title="Ajustar à largura">↔</button><button type="button" data-a="fitp">📄 Página inteira</button><button type="button" data-a="move" aria-pressed="false" title="Deslocar com o dedo sem escrever">✋</button></div>'+
   '<div class="sheetWrap" tabindex="0" aria-label="Páginas do caderno"><div class="nbList"></div><button type="button" class="nbAdd" data-a="add">➕ Nova página</button></div>'+
   '<div class="nbRow nbSave"><span>Exportar</span><button type="button" data-a="png">🖼️ PNG do visível</button><button type="button" data-a="pdf1">📄 PDF desta página</button><button type="button" class="go" data-a="pdf">📕 PDF do caderno</button></div>'+
   '<small class="nbNote" aria-live="polite"></small>';
  host.append(pad);
  const wrap=pad.querySelector('.sheetWrap'),list=pad.querySelector('.nbList'),sel=pad.querySelector('.nbPaper'),idx=pad.querySelector('.nbIndex'),note=pad.querySelector('.nbNote');
  const $=a=>pad.querySelector('[data-a="'+a+'"]'),page=()=>book.pages[book.cur];
  const views=new Map(); /* página → {sec,sheet,canvas|null,pen|null} */
  const snapshot=()=>({v:3,pages:book.pages,cur:book.cur,when:book.when});
  function say(t){status=t;note.textContent=t+' · Dois dedos ou Ctrl + roda do rato para ampliar.'}
  function save(){book.when=Date.now();if(drive){drive.enqueue(snapshot());return}clearTimeout(saveT);saveT=setTimeout(()=>{store(key,snapshot());say(cloud()?'A guardar na conta…':'✓ Guardado neste dispositivo')},400);
   if(cloud()){clearTimeout(cloudT);cloudT=setTimeout(()=>cloudSave(code,snapshot()).then(ok=>say(ok?'✓ Guardado na conta escolar':'✓ Guardado neste dispositivo (a conta não respondeu)')),2500)}}
  /* páginas */
  function inkView(pg){const v=views.get(pg);if(!v)return;if(!v.canvas){v.canvas=document.createElement('canvas');v.canvas.width=PW;v.canvas.height=PH;v.canvas.setAttribute('aria-label','Página: desenha com o dedo, rato ou caneta');v.canvas.style.touchAction=moving?'auto':'none';v.sheet.append(v.canvas);v.pen=v.canvas.getContext('2d')}ink(v.pen,pg.lines)}
  function drop(pg){const v=views.get(pg);if(v&&v.canvas){v.canvas.remove();v.canvas.width=v.canvas.height=0;v.canvas=v.pen=null}}
  const io=new IntersectionObserver(es=>es.forEach(e=>{const pg=e.target.__pg;if(!pg)return;if(e.isIntersecting)inkView(pg);else drop(pg)}),{root:wrap,rootMargin:'120% 0px'});
  function build(){io.disconnect();views.forEach((_,pg)=>drop(pg));views.clear();list.innerHTML='';
   book.pages.forEach((pg,i)=>{const sec=document.createElement('section');sec.className='nbPage'+(pg.chap?' chap':'');sec.__pg=pg;
    sec.innerHTML='<header><span class="nbN">'+(i+1)+'</span><input class="nbTitle" maxlength="80" aria-label="Título da página '+(i+1)+'" placeholder="'+(pg.chap?'Nome do capítulo':'Título da página (opcional)')+'"><button type="button" class="nbChap" aria-pressed="'+!!pg.chap+'" title="Esta página começa um capítulo">📑 Capítulo</button><button type="button" class="nbDel" title="Apagar esta página">🗑</button></header><div class="nbSheet"></div>';
    const t=sec.querySelector('.nbTitle');t.value=pg.title||'';t.oninput=()=>{pg.title=t.value;index();save()};
    sec.querySelector('.nbChap').onclick=()=>{pg.chap=!pg.chap;sec.classList.toggle('chap',pg.chap);sec.querySelector('.nbChap').setAttribute('aria-pressed',String(pg.chap));t.placeholder=pg.chap?'Nome do capítulo':'Título da página (opcional)';if(pg.chap&&!pg.title)t.focus();index();save()};
    const d=sec.querySelector('.nbDel');let arm=0;d.title=pg.chap?'Retirar o capítulo (a página fica)':'Apagar esta página';
    d.onclick=()=>{
     if(pg.chap){pg.chap=false;hist.push({unchap:true,pg});redo=[];build();save();say('Capítulo retirado. A página e as seguintes ficaram iguais (↶ para desfazer)');return}
     if(!arm){d.textContent='Apagar página?';d.classList.add('arm');arm=setTimeout(()=>{arm=0;d.textContent='🗑';d.classList.remove('arm')},3500);return}clearTimeout(arm);
     const at=book.pages.indexOf(pg);
     if(book.pages.length>1){book.pages.splice(at,1);hist.push({del:true,pg,at})}else{hist.push({reset:true,pg,prev:{lines:pg.lines,title:pg.title}});pg.lines=[];pg.title=''}
     redo=[];book.cur=Math.min(book.cur,book.pages.length-1);build();save();say('Página apagada (↶ para desfazer)')};
    const sheet=sec.querySelector('.nbSheet');sheet.style.backgroundImage='url('+paperURL(pg.paper)+')';
    list.append(sec);views.set(pg,{sec,sheet,canvas:null,pen:null});io.observe(sec)});
   size();index();ui()}
  function index(){const cur=book.cur;let h='',open=false;
   book.pages.forEach((pg,i)=>{if(pg.chap){if(open)h+='</optgroup>';h+='<optgroup label="📑 '+esc1(pg.title||'Capítulo sem nome')+'">';open=true}h+='<option value="'+i+'">'+(i+1)+' · '+esc1(pg.title||(pg.chap?'Início do capítulo':'Página '+(i+1)))+'</option>'});
   if(open)h+='</optgroup>';idx.innerHTML=h;idx.value=String(cur)}
  const esc1=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  function ui(){const pg=page();if(!pg)return;sel.value=pg.paper;idx.value=String(book.cur);
   $('undo').disabled=!hist.length;$('redo').disabled=!redo.length;
   pad.querySelectorAll('[data-pen]').forEach(b=>b.setAttribute('aria-pressed',String(!mode&&+b.dataset.pen===tool)));pad.querySelectorAll('[data-size]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.size===width&&tool!==ERASER)));
   views.forEach((v,p)=>v.sec.classList.toggle('cur',p===pg))}
  /* página actual = a que ocupa o centro da área visível */
  function current(){const r=wrap.getBoundingClientRect(),mid=r.top+r.height/2;let best=book.cur,dist=1e9;
   book.pages.forEach((pg,i)=>{const v=views.get(pg);if(!v)return;const b=v.sec.getBoundingClientRect();const d=mid<b.top?b.top-mid:mid>b.bottom?mid-b.bottom:0;if(d<dist){dist=d;best=i}});
   if(best!==book.cur){book.cur=best;ui()}}
  wrap.addEventListener('scroll',()=>{if(!pinch)current()},{passive:true});
  function goTo(i){const v=views.get(book.pages[i]);if(!v)return;book.cur=i;wrap.scrollTop+=v.sec.getBoundingClientRect().top-wrap.getBoundingClientRect().top-4;ui()}
  idx.onchange=()=>goTo(+idx.value);
  /* zoom: z = 1 ajusta à largura do painel */
  const baseW=()=>Math.max(200,wrap.clientWidth-18);
  function size(){const w=Math.round(baseW()*z);views.forEach(v=>{v.sec.style.width=w+'px';v.sheet.style.height=Math.round(w*PH/PW)+'px'});$('add').style.width=Math.min(w,wrap.clientWidth-18)+'px'}
  function zoom(nz,ax,ay){nz=Math.min(4,Math.max(.25,nz));const r=wrap.getBoundingClientRect();if(ax==null){ax=r.left+wrap.clientWidth/2;ay=r.top+wrap.clientHeight/2}
   const cx=wrap.scrollLeft+ax-r.left,cy=wrap.scrollTop+ay-r.top,sw=list.scrollWidth||1,sh=list.scrollHeight||1,fx=cx/Math.max(sw,wrap.clientWidth),fy=cy/sh;
   z=nz;size();wrap.scrollLeft=fx*Math.max(list.scrollWidth,wrap.clientWidth)-(ax-r.left);wrap.scrollTop=fy*list.scrollHeight-(ay-r.top);
   pad.querySelector('.nbZ').textContent=Math.round(z*100)+'%'}
  const fitPage=()=>{const i=book.cur;zoom(Math.min(1,(wrap.clientHeight-60)/(baseW()*PH/PW)));goTo(i)};
  /* desenho e gestos (na área das páginas) */
  const ptrs=new Map();let pinch=null,stroke=null;
  const two=()=>{const [a,b]=[...ptrs.values()];return {d:Math.hypot(a.x-b.x,a.y-b.y)||1,x:(a.x+b.x)/2,y:(a.y+b.y)/2}};

  let mode='';
  function choose(m){
   mode=m;
   if(m&&moving)$('move').click();
   wrap.style.cursor=m?'text':'crosshair';
   pad.querySelectorAll('[data-nb]').forEach(b=>b.setAttribute('aria-pressed',String(m===b.dataset.nb)));
   ui();if(m)say('Toca na folha para inserir ou num bloco para editar')
  }
  for(const [m,title] of [['text','T Texto'],['math','∑ Equação']]){
   const b=document.createElement('button');b.type='button';b.dataset.nb=m;b.textContent=title;
   b.onclick=()=>choose(mode===m?'':m);$('undo').before(b)
  }
  function editor(pg,cv,x,y){
   const old=blocks(pg.lines).reverse().find(v=>{
    const a=layout(cv.getContext('2d'),v);
    return x>=a.x-8&&x<=a.x+a.width+8&&y>=a.y-8&&y<=a.y+a.height+8
   });
   const v=old?structuredClone(old):{nbId:Date.now()+'-'+Math.random(),pts:[],x,y,size:38,color:PENS()[tool]?.[1]||'#153c75',math:mode==='math'};
   const dlg=document.createElement('dialog');dlg.className='nbWriter';
   dlg.innerHTML='<style>'+
    '.nbWriter{width:min(580px,88vw);padding:18px;border:1px solid #d5c8ac;border-radius:16px;background:#fffdf6;color:#413723;font:15px system-ui;max-height:85dvh;overflow:auto}.nbWriter::backdrop{background:#152b3b70}'+
    '.nbWriter section,.nbWriter footer{display:flex;flex-wrap:wrap;gap:5px;margin:10px 0;align-items:center}.nbWriter button,.nbWriter select{background:#fff;border:1px solid #d6ccb4;border-radius:8px;min-height:36px;padding:5px 10px;color:inherit;font:inherit;cursor:pointer}.nbWriter button:hover,.nbWriter button:focus-visible{background:#e2f1ec}.nbWriter button.ok{background:#16665c;color:white;margin-left:auto}.nbWriter button:disabled{opacity:.45}.nbWriter textarea{box-sizing:border-box;width:100%;font:17px/1.45 system-ui;padding:10px;border:1px solid #ae9f83;border-radius:9px;resize:vertical}.nbWriter canvas{display:block;width:100%;height:auto;background:#fff4d8;border-radius:8px;margin-top:6px}.nbWriter output{color:#982727}.nbWriter input{width:36px}</style>'+
    '<strong></strong><section><select aria-label="Tamanho do bloco"><option>28</option><option>32</option><option>38</option><option>46</option><option>58</option><option>72</option></select><input type="color" aria-label="Cor"></section>'+
    '<textarea rows="3" aria-label="Conteúdo"></textarea><small></small><section></section><output role="alert"></output><canvas aria-label="Pré-visualização"></canvas><footer></footer>';
   document.body.append(dlg);dlg.onclose=()=>dlg.remove();
   const q=t=>dlg.querySelector(t),a=q('textarea'),color=q('input'),size=q('select'),preview=q('canvas'),ctx=preview.getContext('2d'),[bar,keys]=dlg.querySelectorAll('section');
   q('strong').textContent=v.math?'Equação':'Texto';
   q('small').textContent=v.math?'Usa os modelos ou escreve H_2O, x^{2}, \u005cfrac{a}{b} ou \u005csqrt{x}.':'Seleciona texto para o formatar. Sem seleção, o estilo aplica-se a todo o bloco.';
   function button(parent,name,fn,title=name){
    const b=document.createElement('button');b.type='button';b.textContent=name;b.title=title;b.setAttribute('aria-label',title);
    b.onmousedown=e=>e.preventDefault();b.onclick=fn;parent.append(b);return b
   }
   function commit(obj){
    pg.lines.push(obj);hist.push({pg,line:obj});redo=[];inkView(pg);ui();save();dlg.close()
   }
   if(old)button(q('footer'),'Eliminar',()=>commit({nbId:v.nbId,deleted:true,pts:[]}));
   button(q('footer'),'Cancelar',()=>dlg.close());
   const ok=button(q('footer'),old?'Atualizar':'Inserir',()=>commit(v));ok.className='ok';
   size.value=v.size;color.value=v.color;
   let styles=[],base={},last='';
   for(const {t,...style} of v.runs||[]){last+=t;styles.push(...Array(t.length).fill(style))}
   a.value=last=v.math?v.source||'':last;a.maxLength=v.math?500:3000;a.rows=v.math?2:4;
   function refresh(){
    v.size=+size.value;v.source=a.value;
    if(!v.math){
     v.runs=[];let prior;
     styles.forEach((s,i)=>{const k=JSON.stringify(s);if(prior!==k)v.runs.push({...s,t:''});prior=k;v.runs.at(-1).t+=a.value[i]});
     delete v.source
    }
    preview.width=PW;preview.height=120;ok.disabled=true;q('output').textContent='';
    if(!a.value.trim())return;
    try{
     const box=layout(ctx,v);
     if(box.height>PH-60||box.width>PW-32)throw Error('O bloco não cabe na página. Reduz o tamanho ou divide o conteúdo.');
     preview.height=Math.max(120,box.height+32);box.paint(16,16);ok.disabled=false
    }catch(e){q('output').textContent=e.message}
   }
   a.oninput=()=>{
    const now=a.value;let i=0,j=0;if(!now)base=styles[0]||base;
    while(i<Math.min(last.length,now.length,a.selectionStart)&&last[i]===now[i])i++;
    while(j<Math.min(last.length,now.length)-i&&last.at(-1-j)===now.at(-1-j))j++;
    styles.splice(i,last.length-i-j,...Array(now.length-i-j).fill(styles[i-1]||styles[i]||base));
    last=now;refresh()
   };
   function style(key,value){
    const all=a.selectionStart===a.selectionEnd,start=all?0:a.selectionStart,end=all?styles.length:a.selectionEnd;
    const change=s=>key?{...s,[key]:value}:{};
    if(all)base=change(base);
    for(let i=start;i<end;i++)styles[i]=change(styles[i]);
    refresh();a.focus()
   }
   if(!v.math)for(const [name,title,k,on] of [['N','Negrito','b'],['I','Itálico','i'],['S','Sublinhado','u'],['abc','Rasurado','strike'],['x₂','Subscrito','pos',.28],['x²','Sobrescrito','pos',-.42],['Realce','Realçar','mark'],['Tx','Limpar formatação','']]){
    const b=button(bar,name,()=>{const s=styles[a.selectionStart===a.selectionEnd?0:a.selectionStart]||base;style(k,s[k]===(on??true)?undefined:on??true)},title);
    if(k==='b')b.style.fontWeight='bold';if(k==='i')b.style.fontStyle='italic';if(k==='u'||k==='strike')b.style.textDecoration=k==='u'?'underline':'line-through'
   }
   size.onchange=refresh;color.oninput=()=>{if(v.math){v.color=color.value;refresh()}else {if(a.selectionStart===a.selectionEnd)v.color=color.value;style('c',color.value)}};
   function insert(t){
    const i=a.selectionStart,j=a.selectionEnd;
    if(a.value.length+t.length-(j-i)>a.maxLength)return;
    a.setRangeText(t,i,j,'end');a.oninput();a.focus();
    const at=t.indexOf('{');if(at>=0)a.setSelectionRange(i+at+1,i+t.indexOf('}',at))
   }
   if(v.math)for(const [n,t] of [['Fração','\\frac{a}{b}'],['Raiz','\\sqrt{x}'],['x²','^{2}'],['x₂','_{2}'],['Fotão','E = \\frac{hc}{λ}'],['Reação','2H_2 + O_2 → 2H_2O']])button(bar,n,()=>insert(t));
   for(const c of 'λΔρπμναβθΩ±×·≈→⇌°')button(keys,c,()=>insert(c));
   dlg.onkeydown=e=>{e.stopPropagation();if(e.ctrlKey&&e.key==='Enter')ok.click()};
   dlg.showModal();a.focus();refresh()
  }

  const ptOf=(cv,e)=>{const r=cv.getBoundingClientRect();return [Math.round((e.clientX-r.left)*PW/r.width*10)/10,Math.round((e.clientY-r.top)*PH/r.height*10)/10]};
  wrap.addEventListener('pointerdown',e=>{if(!ready||moving)return;const cv=e.target.closest&&e.target.closest('.nbSheet')?.querySelector('canvas');
   ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});
   if(ptrs.size===2){if(stroke){stroke.pg.lines.pop();inkView(stroke.pg);stroke=null;active=null}const g=two();pinch={d:g.d,z,x:g.x,y:g.y};return}
   if(!cv||active!==null||e.button>0)return;e.preventDefault();try{wrap.setPointerCapture(e.pointerId)}catch(_){}
   const pg=cv.parentNode.parentNode.__pg;if(mode){ptrs.delete(e.pointerId);book.cur=book.pages.indexOf(pg);ui();editor(pg,cv,...ptOf(cv,e));return}active=e.pointerId;book.cur=book.pages.indexOf(pg);const v={c:tool,w:width,pts:[]};pg.lines.push(v);stroke={pg,v,cv,pen:views.get(pg).pen};redo=[];add(e);ui()});
  function add(e){if(!stroke||e.pointerId!==active)return;const evs=e.getCoalescedEvents?e.getCoalescedEvents():[];(evs.length?evs:[e]).forEach(x=>{stroke.v.pts.push(ptOf(stroke.cv,x));seg(stroke.pen,stroke.v,stroke.v.pts.length-1)})}
  wrap.addEventListener('pointermove',e=>{if(ptrs.has(e.pointerId))ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});
   if(pinch&&ptrs.size===2){const g=two();zoom(pinch.z*g.d/pinch.d,g.x,g.y);wrap.scrollLeft-=g.x-pinch.x;wrap.scrollTop-=g.y-pinch.y;pinch.x=g.x;pinch.y=g.y;return}add(e)});
  const up=e=>{ptrs.delete(e.pointerId);if(ptrs.size<2&&pinch){pinch=null;current()}if(e.pointerId===active){active=null;if(stroke){hist.push({pg:stroke.pg,line:stroke.v});if(stroke.v.c===ERASER)inkView(stroke.pg);stroke=null}ui();save()}};
  ['pointerup','pointercancel','lostpointercapture'].forEach(t=>wrap.addEventListener(t,up));
  wrap.addEventListener('wheel',e=>{if(!e.ctrlKey)return;e.preventDefault();zoom(z*(e.deltaY<0?1.12:1/1.12),e.clientX,e.clientY)},{passive:false});
  /* exportar */
  function visiblePNG(){const r=wrap.getBoundingClientRect(),secW=(views.get(page())?.sheet.offsetWidth)||baseW(),k=Math.min(PW/secW,4096/r.width,4096/r.height),out=document.createElement('canvas');
   out.width=Math.round(r.width*k);out.height=Math.round(r.height*k);const o=out.getContext('2d');o.fillStyle='#d9cfb8';o.fillRect(0,0,out.width,out.height);
   book.pages.forEach((pg,i)=>{const v=views.get(pg);if(!v)return;const b=v.sheet.getBoundingClientRect();if(b.bottom<r.top||b.top>r.bottom||b.right<r.left||b.left>r.right)return;o.drawImage(exportPage(pg,i+1),(b.left-r.left)*k,(b.top-r.top)*k,b.width*k,b.height*k)});
   out.toBlob(b=>download(b,'Caderno-Quimica-'+code+'-visivel.png'),'image/png')}
  /* botões */
  pad.querySelectorAll('[data-pen]').forEach(b=>b.onclick=()=>{choose("");tool=+b.dataset.pen;wrap.style.cursor=tool===ERASER?'cell':'crosshair';ui()});
  pad.querySelectorAll('[data-size]').forEach(b=>b.onclick=()=>{choose("");width=+b.dataset.size;if(tool===ERASER){tool=0;wrap.style.cursor='crosshair'}ui()});
  sel.onchange=()=>{const pg=page();pg.paper=sel.value;const v=views.get(pg);if(v)v.sheet.style.backgroundImage='url('+paperURL(pg.paper)+')';save()};
  const act={
   undo:()=>{const h=hist.pop();if(!h)return;redo.push(h);
    if(h.del){book.pages.splice(Math.min(h.at,book.pages.length),0,h.pg);build();goTo(book.pages.indexOf(h.pg));save();return}
    if(h.unchap){h.pg.chap=true;build();save();return}
    if(h.reset){const cur={lines:h.pg.lines,title:h.pg.title};h.pg.lines=h.prev.lines;h.pg.title=h.prev.title;h.prev=cur;build();save();return}
    redo.pop();const i=h.pg.lines.lastIndexOf(h.line);if(i>=0)h.pg.lines.splice(i,1);redo.push(h);inkView(h.pg);save()},
   redo:()=>{const h=redo.pop();if(!h)return;
    if(h.del){const i=book.pages.indexOf(h.pg);if(i>=0&&book.pages.length>1){book.pages.splice(i,1);hist.push(h);book.cur=Math.min(book.cur,book.pages.length-1);build();save()}return}
    if(h.unchap){h.pg.chap=false;hist.push(h);build();save();return}
    if(h.reset){const cur={lines:h.pg.lines,title:h.pg.title};h.pg.lines=h.prev.lines;h.pg.title=h.prev.title;h.prev=cur;hist.push(h);build();save();return}
    if(!book.pages.includes(h.pg))return;h.pg.lines.push(h.line);hist.push(h);inkView(h.pg);save()},
   clear:()=>{const pg=page();if(!pg.lines.length)return;const line={clear:true,pts:[]};pg.lines.push(line);hist.push({pg,line});redo=[];inkView(pg);save()},
   add:()=>{book.pages.push({paper:page().paper,title:'',chap:false,lines:[]});build();goTo(book.pages.length-1);save()},
   zin:()=>zoom(z*1.25),zout:()=>zoom(z/1.25),fitw:()=>{const i=book.cur;zoom(1);goTo(i)},fitp:fitPage,
   move:()=>{choose("");moving=!moving;$('move').setAttribute('aria-pressed',String(moving));views.forEach(v=>{if(v.canvas)v.canvas.style.touchAction=moving?'auto':'none'});wrap.classList.toggle('moving',moving)},
   png:visiblePNG,
   pdf1:()=>download(pdfBlob([jpeg(exportPage(page(),book.cur+1))]),'Caderno-Quimica-'+code+'-p'+(book.cur+1)+'.pdf'),
   pdf:()=>download(pdfBlob(book.pages.map((p,i)=>jpeg(exportPage(p,i+1)))),'Caderno-Quimica-'+code+'.pdf')};
  pad.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{act[b.dataset.a]();if(!/^z|^fit/.test(b.dataset.a))ui()});
  const panel=pad.closest('.qPanel');if(panel)panel.addEventListener('uiresize',()=>setTimeout(()=>zoom(z),30));
  if(window.ResizeObserver){let lw=0;new ResizeObserver(()=>{if(wrap.clientWidth&&wrap.clientWidth!==lw){lw=wrap.clientWidth;zoom(z)}}).observe(wrap)}
  if(drive){
   if(drive.book)book=drive.book;
   book.cur=Math.max(0,Math.min(Number.isInteger(book.cur)?book.cur:0,book.pages.length-1));
   ready=true;build();goTo(book.cur);say('Caderno pessoal · '+code);return
  }
  addEventListener('pagehide',()=>{clearTimeout(saveT);if(ready&&book.when)store(key,snapshot())});
  say(cloud()?'A abrir o caderno da conta…':'Guardado automaticamente neste dispositivo');build();
  Promise.all([load(key),cloudLoad(code)]).then(([a,b])=>{const ok=d=>d&&Array.isArray(d.pages)&&d.pages.length;const d=ok(a)&&ok(b)?((b.when||0)>(a.when||0)?b:a):ok(b)?b:ok(a)?a:null;
   if(d){d.pages.forEach(p=>{p.lines=p.lines||[];p.title=p.title||'';p.chap=!!p.chap;p.paper=p.paper||'Quadriculado'});book={pages:d.pages,cur:Math.min(d.cur||0,d.pages.length-1),when:d.when||0}}
   ready=true;build();goTo(book.cur);say(cloud()?(ok(b)||!ok(a)?'✓ Guardado na conta escolar':'Guardado neste dispositivo'):'✓ Guardado automaticamente neste dispositivo')});
 };
})();
/* ===== fim UI-CADERNO ===== */

