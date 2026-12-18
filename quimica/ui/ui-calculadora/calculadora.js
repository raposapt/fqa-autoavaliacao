/* ===== UI-CALCULADORA · modo gráfico na calculadora (Claude, 2026-12-18)
   Separadores «Científica | Gráfica» no painel da calculadora. O modo gráfico desenha até 3 funções y(x),
   com eixos, grelha, zoom (botões, roda, dois dedos), arrastar para deslocar e leitura de coordenadas.
   Usa o avaliador da calculadora científica (evaluateCalc); não altera a calculadora original. */
(function(){
 if(window.__uiCalc)return;window.__uiCalc=true;
 const KEY='ct1.ui.grafica',COLS=['#1f5fbf','#c0392b','#13856b'];
 const st=Object.assign({f:['x^2-4','',''],x0:-10,x1:10,rad:true},(()=>{try{return JSON.parse(localStorage.getItem(KEY))||{}}catch(e){return {}}})());
 const keep=()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}};
 const num=v=>{let s=String(+v.toPrecision(15));return s.replace('e','E')};
 function compile(src){src=String(src||'').trim();if(!src)return null;
  let t=src.replace(/\s+/g,'').replace(/^y=/i,'').replace(/X/g,'x').replace(/\*\*/g,'^').replace(/\*/g,'×').replace(/\//g,'÷');
  t=t.replace(/([0-9.)πx])(?=x|π|\(|sqrt|sin|cos|tan|ln|log)/g,'$1×').replace(/x(?=[0-9(])/g,'x×');
  return x=>{try{const v=evaluateCalc(t.replace(/x/g,'('+num(x)+')'),0,!st.rad);return Number.isFinite(v)?v:NaN}catch(e){return NaN}}}
 function graph(host){
  host.innerHTML='<div class="gFns">'+[0,1,2].map(i=>'<label style="--c:'+COLS[i]+'"><b>y'+(i+1)+' =</b><input data-i="'+i+'" autocomplete="off" spellcheck="false" placeholder="'+(i?'(opcional)':'ex.: 2x^2-3')+'"></label>').join('')+'</div>'+
   '<div class="gKeys">'+['x','^','(',')','√(','π','e','×','÷','ln(','log(','sin('].map(k=>'<button type="button">'+k+'</button>').join('')+'</div>'+
   '<canvas class="gPlot" aria-label="Gráfico das funções"></canvas><output class="gRead" aria-live="polite">Toca no gráfico para ler coordenadas.</output>'+
   '<div class="gBar"><button type="button" data-g="in" aria-label="Ampliar">＋</button><button type="button" data-g="out" aria-label="Reduzir">－</button><button type="button" data-g="auto">Ajustar</button><label>x de <input data-w="x0" inputmode="decimal"> a <input data-w="x1" inputmode="decimal"></label><button type="button" data-g="rad">rad</button></div>'+
   '<small>Escreve em função de x. Potências com ^ (x^2), raiz com √( ), 2x = 2×x. Arrasta para deslocar; roda do rato ou dois dedos para ampliar.</small>';
  const cv=host.querySelector('canvas'),ctx=cv.getContext('2d'),rd=host.querySelector('.gRead'),ins=[...host.querySelectorAll('.gFns input')];
  let fns=[],y0=-10,y1=10,last=null,tr=null;
  ins.forEach((inp,i)=>{inp.value=st.f[i]||'';inp.oninput=()=>{st.f[i]=inp.value;keep();fns=st.f.map(compile);draw()};inp.onfocus=()=>last=inp});last=ins[0];
  host.querySelectorAll('.gKeys button').forEach(b=>b.onclick=()=>{const inp=last||ins[0],k=b.textContent.replace('√(','sqrt(');inp.setRangeText(k,inp.selectionStart??inp.value.length,inp.selectionEnd??inp.value.length,'end');inp.focus();inp.oninput()});
  const wx=host.querySelector('[data-w=x0]'),wy=host.querySelector('[data-w=x1]'),rb=host.querySelector('[data-g=rad]');
  const showWin=()=>{wx.value=String(+st.x0.toPrecision(4)).replace('.',',');wy.value=String(+st.x1.toPrecision(4)).replace('.',',');rb.textContent=st.rad?'rad':'graus'};
  [wx,wy].forEach(inp=>inp.onchange=()=>{const a=+wx.value.replace(',','.'),b=+wy.value.replace(',','.');if(Number.isFinite(a)&&Number.isFinite(b)&&b>a){st.x0=a;st.x1=b;keep();auto()}showWin()});
  function auto(){const ys=[];fns.forEach(f=>{if(!f)return;for(let k=0;k<=200;k++){const y=f(st.x0+(st.x1-st.x0)*k/200);if(Number.isFinite(y))ys.push(y)}});
   ys.sort((a,b)=>a-b);if(!ys.length){y0=-10;y1=10}else{let a=ys[Math.floor(ys.length*.03)],b=ys[Math.ceil(ys.length*.97)-1];if(b-a<1e-9){a-=1;b+=1}const m=(b-a)*.12;y0=a-m;y1=b+m}draw()}
  function step(r){const e=Math.pow(10,Math.floor(Math.log10(r/6))),n=r/6/e;return e*(n<1.5?1:n<3.5?2:5)}
  function draw(){const W=cv.clientWidth||300,H=Math.round(W*.72),dpr=window.devicePixelRatio||1;cv.style.height=H+'px';if(cv.width!==Math.round(W*dpr)){cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr)}
   ctx.setTransform(dpr,0,0,dpr,0,0);ctx.fillStyle='#fff';ctx.fillRect(0,0,W,H);
   const X=x=>(x-st.x0)/(st.x1-st.x0)*W,Y=y=>H-(y-y0)/(y1-y0)*H;
   ctx.font='11px system-ui,sans-serif';ctx.lineWidth=1;
   const sx=step(st.x1-st.x0),sy=step(y1-y0),lab=v=>String(+v.toPrecision(6)).replace('.',',');
   ctx.strokeStyle='#e5eaee';ctx.fillStyle='#5b6b76';ctx.beginPath();
   for(let x=Math.ceil(st.x0/sx)*sx;x<=st.x1;x+=sx){ctx.moveTo(X(x),0);ctx.lineTo(X(x),H)}
   for(let y=Math.ceil(y0/sy)*sy;y<=y1;y+=sy){ctx.moveTo(0,Y(y));ctx.lineTo(W,Y(y))}ctx.stroke();
   const ax=Math.min(Math.max(Y(0),0),H),ay=Math.min(Math.max(X(0),0),W);
   ctx.strokeStyle='#2c3e4a';ctx.beginPath();ctx.moveTo(0,ax);ctx.lineTo(W,ax);ctx.moveTo(ay,0);ctx.lineTo(ay,H);ctx.stroke();
   ctx.textAlign='center';for(let x=Math.ceil(st.x0/sx)*sx;x<=st.x1;x+=sx){if(Math.abs(x)<sx/2)continue;ctx.fillText(lab(x),X(x),Math.min(Math.max(ax+13,12),H-3))}
   ctx.textAlign='left';for(let y=Math.ceil(y0/sy)*sy;y<=y1;y+=sy){if(Math.abs(y)<sy/2)continue;ctx.fillText(lab(y),Math.min(Math.max(ay+4,2),W-34),Y(y)-2)}
   fns.forEach((f,i)=>{if(!f)return;ctx.strokeStyle=COLS[i];ctx.lineWidth=2.2;ctx.beginPath();let pen=false,py=null;
    for(let px=0;px<=W;px+=1){const y=f(st.x0+(st.x1-st.x0)*px/W);if(!Number.isFinite(y)||(py!==null&&Math.abs(Y(y)-py)>H*2)){pen=false;py=null;continue}const yy=Y(y);if(pen)ctx.lineTo(px,yy);else{ctx.moveTo(px,yy);pen=true}py=yy}ctx.stroke()});
   if(tr){const x=tr;ctx.strokeStyle='#8899a6';ctx.setLineDash([4,4]);ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(X(x),0);ctx.lineTo(X(x),H);ctx.stroke();ctx.setLineDash([]);
    const parts=[];fns.forEach((f,i)=>{if(!f)return;const y=f(x);if(Number.isFinite(y)){ctx.fillStyle=COLS[i];ctx.beginPath();ctx.arc(X(x),Y(y),4,0,7);ctx.fill();parts.push('y'+(i+1)+' = '+lab(y))}});
    rd.textContent='x = '+lab(x)+(parts.length?' · '+parts.join(' · '):'')}
   showWin()}
  const zoomAt=(k,fx=.5,fy=.5)=>{const cx=st.x0+(st.x1-st.x0)*fx,cy=y1-(y1-y0)*fy;st.x0=cx-(cx-st.x0)*k;st.x1=cx+(st.x1-cx)*k;y0=cy-(cy-y0)*k;y1=cy+(y1-cy)*k;keep();draw()};
  host.querySelector('[data-g=in]').onclick=()=>zoomAt(.7);host.querySelector('[data-g=out]').onclick=()=>zoomAt(1/.7);
  host.querySelector('[data-g=auto]').onclick=()=>{if(!(st.x1>st.x0)){st.x0=-10;st.x1=10}auto()};
  rb.onclick=()=>{st.rad=!st.rad;keep();fns=st.f.map(compile);auto()};
  const ptrs=new Map();let drag=null,pin=null;
  cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});
   if(ptrs.size===2){const [a,b]=[...ptrs.values()];pin={d:Math.hypot(a.x-b.x,a.y-b.y)};drag=null;return}
   drag={x:e.clientX,y:e.clientY,moved:false}});
  cv.addEventListener('pointermove',e=>{if(!ptrs.has(e.pointerId))return;ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});const r=cv.getBoundingClientRect();
   if(pin&&ptrs.size===2){const [a,b]=[...ptrs.values()],d=Math.hypot(a.x-b.x,a.y-b.y);zoomAt(pin.d/d,((a.x+b.x)/2-r.left)/r.width,((a.y+b.y)/2-r.top)/r.height);pin.d=d;return}
   if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(!drag.moved&&Math.hypot(dx,dy)<6)return;drag.moved=true;
   const kx=(st.x1-st.x0)/r.width,ky=(y1-y0)/r.height;st.x0-=dx*kx;st.x1-=dx*kx;y0+=dy*ky;y1+=dy*ky;drag.x=e.clientX;drag.y=e.clientY;draw()});
  const up=e=>{const r=cv.getBoundingClientRect();if(drag&&!drag.moved&&ptrs.size===1){tr=st.x0+(st.x1-st.x0)*(e.clientX-r.left)/r.width;draw()}ptrs.delete(e.pointerId);if(ptrs.size<2)pin=null;if(!ptrs.size){drag=null;keep()}};
  cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',e=>{ptrs.delete(e.pointerId);drag=null;pin=null});
  cv.addEventListener('wheel',e=>{e.preventDefault();const r=cv.getBoundingClientRect();zoomAt(e.deltaY<0?.85:1/.85,(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height)},{passive:false});
  fns=st.f.map(compile);host.__draw=()=>{if(cv.clientWidth)auto()};
  if(window.ResizeObserver){let lw=0;new ResizeObserver(()=>{if(cv.clientWidth&&cv.clientWidth!==lw){lw=cv.clientWidth;draw()}}).observe(cv)}
 }
 function setup(){const inner=document.querySelector('.calcPane .inner');if(!inner||inner.querySelector('.cTabs'))return;
  const hs=inner.closest('.calcPane')?.querySelector('.handle strong');if(hs)hs.textContent='⠿ Calculadora';const sci=document.createElement('div');sci.className='cSci';while(inner.firstChild)sci.append(inner.firstChild);
  const gr=document.createElement('div');gr.className='cGraf';gr.hidden=true;
  const tabs=document.createElement('div');tabs.className='cTabs';tabs.setAttribute('role','tablist');
  tabs.innerHTML='<button type="button" role="tab" aria-selected="true" data-m="s">🧮 Científica</button><button type="button" role="tab" aria-selected="false" data-m="g">📈 Gráfica</button>';
  inner.append(tabs,sci,gr);let built=false;const pane=inner.closest('.calcPane');
  tabs.querySelectorAll('button').forEach(b=>b.onclick=()=>{const g=b.dataset.m==='g';tabs.querySelectorAll('button').forEach(x=>x.setAttribute('aria-selected',String(x===b)));sci.hidden=g;gr.hidden=!g;pane.classList.toggle('cWide',g);
   if(g){if(!built){graph(gr);built=true}requestAnimationFrame(()=>gr.__draw&&gr.__draw())}try{localStorage.setItem(KEY+'.modo',g?'g':'s')}catch(e){}});
  if((()=>{try{return localStorage.getItem(KEY+'.modo')}catch(e){}})()==='g')tabs.lastChild.click();
  if(pane)pane.addEventListener('uiresize',()=>setTimeout(()=>gr.__draw&&!gr.hidden&&gr.__draw(),40))}
 setup();
})();
/* ===== fim UI-CALCULADORA ===== */
