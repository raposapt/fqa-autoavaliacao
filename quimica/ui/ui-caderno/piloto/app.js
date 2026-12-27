'use strict';
// ID público do cliente Web da escola. Nunca incluir um segredo OAuth.
const clientId='';
const el=id=>document.getElementById(id);
let current,drive,writer,pending,busy=false,timer,opened=false;
function statusText(t,warn=false){el('status').textContent=t;el('status').classList.toggle('warn',warn)}
function enqueue(value){
 pending=current=structuredClone(value);el("backup").hidden=false;
 clearTimeout(timer);
 statusText(writer?'Alterações por guardar no Drive.':'Modo de demonstração · Exporta o PDF antes de sair.',true);
 if(writer)timer=setTimeout(sync,2400)
}
async function sync(){
 if(!pending||busy||!writer)return;
 const data=pending;busy=true;
 try{
  await writer.save(data);
  if(pending===data){pending=null;statusText('✓ Guardado no Drive de '+drive.email)}
  else timer=setTimeout(sync,900)
 }catch(e){statusText(e.message+' Alterações por guardar. Exporta um PDF ou volta a ligar a mesma conta.',true)}
 finally{busy=false}
}
function start(book){
 const lesson=el('lesson').value.trim();
 window.notebook(document.querySelector('main'),{lesson,book,enqueue});
 current=book;el("backup").hidden=!book;el("resume").hidden=true;opened=true;el('lesson').disabled=true;el('demo').hidden=true;el('exit').hidden=false;
 el('connect').hidden=!drive;el('connect').textContent='Voltar a ligar';
 statusText(drive?'Drive ligado · '+drive.email:'Demonstração temporária · Sem gravação.',!drive)
}
el('demo').onclick=()=>start(null);
el('connect').onclick=()=>{
 if(!clientId)return statusText('O administrador ainda não configurou o cliente Google do piloto. Podes experimentar sem guardar.',true);
 if(!window.google?.accounts?.oauth2)return statusText('O acesso Google não carregou. Tenta novamente.',true);
 if(busy)return;
 const button=el('connect');
 function unlock(){button.disabled=false;el('lesson').disabled=opened;el("local").disabled=el("demo").disabled=false}
 button.disabled=el("local").disabled=el('lesson').disabled=el('demo').disabled=true;
 google.accounts.oauth2.initTokenClient({client_id:clientId,scope:'openid email '+scope,hd:domain,include_granted_scopes:false,
 error_callback:()=>{unlock();statusText('Ligação cancelada.',true)},
 callback:async r=>{
  try{
   if(!r.access_token)throw Error('Acesso ao Drive não autorizado.');
   const next=await session(r.access_token,el('lesson').value.trim());
   if(drive&&drive.sub!==next.sub)throw Error('Escolhe a mesma conta.');
   if(opened){writer.renew(r.access_token);statusText('Drive novamente ligado.');await sync()}
   else{const book=await next.load();drive=writer=next;start(book)}
  }catch(e){statusText(e.message,true)}finally{unlock()}
 }}).requestAccessToken()
};
window.onbeforeunload=e=>{if(pending){e.preventDefault();e.returnValue=''}};
el('exit').onclick=()=>{if(busy)return;if(pending&&!confirm('Descartar as alterações não guardadas?'))return;clearTimeout(timer);pending=null;location.reload()};
window.addEventListener('online',sync);
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
el('backup').onclick=()=>{
 if(!current)return;
 const {pages,cur,when}=current;
 const url=URL.createObjectURL(new Blob([JSON.stringify({v:3,pages,cur,when})],{type:'application/json'}));
 const a=document.createElement('a');a.href=url;a.download='FQA-'+el('lesson').value.replace(/[^0-9.]/g,'')+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000)
};
el('local').onchange=async e=>{
 const file=e.target.files[0];if(!file||opened)return;
 try{
  if(file.size>10000000)throw Error();
  const data=JSON.parse(await file.text());
  if(opened||data.v!==3||!Array.isArray(data.pages)||!data.pages.length||data.pages.length>200||
   !data.pages.every(p=>typeof p.title==='string'&&['Pautado','Quadriculado','Liso','Orbitais'].includes(p.paper)&&Array.isArray(p.lines)&&p.lines.every(v=>Array.isArray(v.pts))))throw Error();
  start(data)
 }catch{statusText('Cópia inválida ou demasiado grande (máximo 10 MB).',true)}
};
