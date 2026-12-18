/* ===== UI-CADERNO · caderno digital com páginas (Claude, 2026-12-18)
   1) Painéis do caderno e da calculadora redimensionáveis + botão ⛶ (ecrã inteiro).
   2) Caderno digital: várias páginas A4 por aula, guardadas automaticamente neste dispositivo
      (IndexedDB, por aluno e por aula), ampliar/reduzir (botões, Ctrl+roda, dois dedos),
      PNG da página inteira e PDF de todas as páginas (sem bibliotecas externas).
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
 const who=()=>{try{return (typeof person!=='undefined'&&person&&person.id)||'local'}catch(e){return 'local'}};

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
 function ink(pen,lines){pen.clearRect(0,0,PW,PH);for(const v of lines){if(v.clear)pen.clearRect(0,0,PW,PH);else v.pts.forEach((_,j)=>seg(pen,v,j))}}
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

 /* ---------- caderno ---------- */
 window.notebook=function(host){
  const code=(l()&&l().code)||'aula',key=who()+'|'+code;
  let book={pages:[{paper:'Quadriculado',lines:[]}],cur:0},redo=[],tool=0,width=5,z=1,moving=false,ready=false,active=null,saveT=0,delArm=0;
  const pad=document.createElement('div');pad.className='scratch nb2';
  pad.innerHTML=
   '<div class="tools nbRow"><select aria-label="Tipo de papel" title="Tipo de papel"><option>Quadriculado</option><option>Pautado</option><option>Liso</option><option>Orbitais</option></select>'+
   '<span class="inks" role="group" aria-label="Cor da caneta">'+PENS().map(([n,c],i)=>'<button type="button" class="swatch" data-pen="'+i+'" aria-label="'+n+'" title="'+n+'" style="--pen:'+c+'"></button>').join('')+'</span>'+
   '<button type="button" data-a="w" title="Espessura do traço">✏️ Fino</button><button type="button" data-pen="'+ERASER+'" title="Borracha">🧽 Borracha</button><button type="button" data-a="undo" title="Desfazer" aria-label="Desfazer">↶</button><button type="button" data-a="redo" title="Refazer" aria-label="Refazer">↷</button><button type="button" data-a="clear" title="Limpar esta página">Limpar</button></div>'+
   '<div class="nbRow nbPages"><button type="button" data-a="prev" aria-label="Página anterior">‹</button><b class="nbNum" aria-live="polite">Página 1 / 1</b><button type="button" data-a="next" aria-label="Página seguinte">›</button><button type="button" data-a="add">➕ Nova página</button><button type="button" data-a="del">🗑 Apagar página</button></div>'+
   '<div class="sheetWrap"><canvas width="'+PW+'" height="'+PH+'" aria-label="Página do caderno: desenha com o dedo, rato ou caneta"></canvas></div>'+
   '<div class="nbRow nbZoom"><button type="button" data-a="zout" aria-label="Reduzir">−</button><b class="nbZ">100%</b><button type="button" data-a="zin" aria-label="Ampliar">+</button><button type="button" data-a="fitw">↔ Largura</button><button type="button" data-a="fitp">📄 Página inteira</button><button type="button" data-a="move" aria-pressed="false">✋ Mover</button></div>'+
   '<div class="nbRow nbSave"><button type="button" data-a="png">🖼️ Guardar PNG (esta página)</button><button type="button" class="go" data-a="pdf">📕 Guardar PDF (todas as páginas)</button></div>'+
   '<small class="nbNote">Guardado automaticamente neste dispositivo, para esta aula. Para levar para outro computador ou entregar ao professor, guarda o PDF. Dois dedos ou Ctrl + roda do rato para ampliar.</small>';
  host.append(pad);
  const c=pad.querySelector('canvas'),ctx=c.getContext('2d'),sel=pad.querySelector('select'),wrap=pad.querySelector('.sheetWrap'),
   k=document.createElement('canvas');k.width=PW;k.height=PH;const pen=k.getContext('2d');
  const $=a=>pad.querySelector('[data-a="'+a+'"]'),page=()=>book.pages[book.cur];
  const snapshot=()=>({pages:book.pages,cur:book.cur,when:Date.now()});
  function save(){clearTimeout(saveT);saveT=setTimeout(()=>store(key,snapshot()),500)}
  function paint(){paper(ctx,page().paper);ctx.drawImage(k,0,0)}
  function full(){ink(pen,page().lines);paint();ui()}
  function ui(){pad.querySelector('.nbNum').textContent='Página '+(book.cur+1)+' / '+book.pages.length;$('prev').disabled=book.cur===0;$('next').disabled=book.cur>=book.pages.length-1;
   $('undo').disabled=!page().lines.length;$('redo').disabled=!redo.length;sel.value=page().paper;
   pad.querySelectorAll('[data-pen]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.pen===tool)));$('w').textContent=width>5?'✏️ Grosso':'✏️ Fino';
   $('del').textContent=delArm?'⚠️ Toca outra vez para apagar':'🗑 Apagar página';$('del').disabled=book.pages.length<2&&!page().lines.length}
  /* zoom: z = 1 ajusta à largura do painel */
  const baseW=()=>Math.max(200,wrap.clientWidth-2);
  function zoom(nz,ax,ay){nz=Math.min(4,Math.max(.25,nz));const r=wrap.getBoundingClientRect(),oldW=c.offsetWidth||baseW(),oldH=c.offsetHeight||baseW()*PH/PW;
   if(ax==null){ax=r.left+wrap.clientWidth/2;ay=r.top+wrap.clientHeight/2}
   const px=(wrap.scrollLeft+ax-r.left-c.offsetLeft)/oldW,py=(wrap.scrollTop+ay-r.top-c.offsetTop)/oldH;
   z=nz;c.style.width=Math.round(baseW()*z)+'px';
   wrap.scrollLeft=px*c.offsetWidth-(ax-r.left)+c.offsetLeft;wrap.scrollTop=py*c.offsetHeight-(ay-r.top)+c.offsetTop;
   pad.querySelector('.nbZ').textContent=Math.round(z*100)+'%'}
  const fitPage=()=>zoom(Math.min(1,(wrap.clientHeight-4)/(baseW()*PH/PW)));
  /* desenho e gestos */
  const ptrs=new Map();let pinch=null;
  const pt=e=>{const r=c.getBoundingClientRect();return [Math.round((e.clientX-r.left)*PW/r.width*10)/10,Math.round((e.clientY-r.top)*PH/r.height*10)/10]};
  const two=()=>{const [a,b]=[...ptrs.values()];return {d:Math.hypot(a.x-b.x,a.y-b.y)||1,x:(a.x+b.x)/2,y:(a.y+b.y)/2}};
  c.addEventListener('pointerdown',e=>{if(!ready||moving)return;ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});
   if(ptrs.size===2){if(active!==null){page().lines.pop();active=null;full()}const g=two();pinch={d:g.d,z,x:g.x,y:g.y};return}
   if(active!==null||e.button>0)return;e.preventDefault();try{c.setPointerCapture(e.pointerId)}catch(_){}active=e.pointerId;page().lines.push({c:tool,w:width,pts:[]});redo=[];draw(e)});
  function draw(e){if(e.pointerId!==active)return;const v=page().lines.at(-1),evs=e.getCoalescedEvents?e.getCoalescedEvents():[];(evs.length?evs:[e]).forEach(x=>{v.pts.push(pt(x));seg(pen,v,v.pts.length-1)});paint()}
  c.addEventListener('pointermove',e=>{if(ptrs.has(e.pointerId))ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});
   if(pinch&&ptrs.size===2){const g=two();zoom(pinch.z*g.d/pinch.d,g.x,g.y);wrap.scrollLeft-=g.x-pinch.x;wrap.scrollTop-=g.y-pinch.y;pinch.x=g.x;pinch.y=g.y;return}draw(e)});
  const up=e=>{ptrs.delete(e.pointerId);if(ptrs.size<2)pinch=null;if(e.pointerId===active){active=null;ui();save()}};
  ['pointerup','pointercancel','lostpointercapture'].forEach(t=>c.addEventListener(t,up));
  wrap.addEventListener('wheel',e=>{if(!e.ctrlKey)return;e.preventDefault();zoom(z*(e.deltaY<0?1.12:1/1.12),e.clientX,e.clientY)},{passive:false});
  /* botões */
  pad.querySelectorAll('[data-pen]').forEach(b=>b.onclick=()=>{tool=+b.dataset.pen;c.style.cursor=tool===ERASER?'cell':'crosshair';ui()});
  sel.onchange=()=>{page().paper=sel.value;paint();save()};
  const go=d=>{book.cur=d;redo=[];full();wrap.scrollTop=0;save()};
  const act={
   w:()=>{width=width>5?5:11},
   undo:()=>{if(page().lines.length)redo.push(page().lines.pop());ink(pen,page().lines);paint();save()},
   redo:()=>{if(redo.length)page().lines.push(redo.pop());ink(pen,page().lines);paint();save()},
   clear:()=>{if(!page().lines.length)return;page().lines.push({clear:true,pts:[]});redo=[];ink(pen,page().lines);paint();save()},
   prev:()=>{if(book.cur>0)go(book.cur-1)},
   next:()=>{if(book.cur<book.pages.length-1)go(book.cur+1)},
   add:()=>{book.pages.splice(book.cur+1,0,{paper:page().paper,lines:[]});go(book.cur+1)},
   del:()=>{if(!delArm){delArm=setTimeout(()=>{delArm=0;ui()},3500);return}clearTimeout(delArm);delArm=0;
    if(book.pages.length>1){book.pages.splice(book.cur,1);book.cur=Math.min(book.cur,book.pages.length-1)}else book.pages[0].lines=[];redo=[];full();save()},
   zin:()=>zoom(z*1.25),zout:()=>zoom(z/1.25),fitw:()=>zoom(1),fitp:fitPage,
   move:()=>{moving=!moving;$('move').setAttribute('aria-pressed',String(moving));c.style.touchAction=moving?'auto':'none';c.style.cursor=moving?'grab':'crosshair'},
   png:()=>renderPage(page()).toBlob(b=>download(b,'Caderno-Quimica-'+code+'-p'+(book.cur+1)+'.png'),'image/png'),
   pdf:()=>download(pdfBlob(book.pages.map(p=>jpeg(renderPage(p)))),'Caderno-Quimica-'+code+'.pdf')};
  pad.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{const a=b.dataset.a;if(a!=='del'&&delArm){clearTimeout(delArm);delArm=0}act[a]();if(!/^z|^fit/.test(a))ui()});
  const panel=pad.closest('.qPanel');if(panel)panel.addEventListener('uiresize',()=>setTimeout(()=>zoom(z),30));
  if(window.ResizeObserver){let lw=0;new ResizeObserver(()=>{if(wrap.clientWidth&&wrap.clientWidth!==lw){lw=wrap.clientWidth;zoom(z)}}).observe(wrap)}
  addEventListener('pagehide',()=>{clearTimeout(saveT);store(key,snapshot())});
  full();zoom(1);
  load(key).then(d=>{if(d&&Array.isArray(d.pages)&&d.pages.length)book={pages:d.pages,cur:Math.min(d.cur||0,d.pages.length-1)};ready=true;full();zoom(1)});
 };
})();
/* ===== fim UI-CADERNO ===== */
