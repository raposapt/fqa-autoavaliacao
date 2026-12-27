'use strict';
// Dados privados: nenhum token persistente e nenhuma chamada ao servidor da turma.
const api='https://www.googleapis.com/drive/v3/files';
const upload='https://www.googleapis.com/upload/drive/v3/files';
const scope='https://www.googleapis.com/auth/drive.file';
const domain='esjs-mafra.net';
async function session(token,lesson,request=fetch){
 if(!/^\d{1,2}\.\d{1,2}\.\d{1,3}$/.test(lesson))throw Error('Código de aula inválido.');
 async function call(url,options={}){
  const res=await request(url,{...options,cache:'no-store',credentials:'omit',
   headers:{Authorization:'Bearer '+token,...options.headers}});
  if(!res.ok)throw Error(res.status===401?'Sessão expirada. Volta a ligar o Drive.':'Falha de acesso ao Drive ('+res.status+').');
  return res.json()
 }
 const user=await call('https://openidconnect.googleapis.com/v1/userinfo');
 if(!user.sub||!user.email_verified||user.hd!==domain||!user.email.endsWith('@'+domain))throw Error('Usa a conta escolar.');
 const key='FQA10-Q-'+lesson;
 async function find(tag){
  const params=new URLSearchParams({spaces:'drive',fields:'nextPageToken,incompleteSearch,files(id,version,ownedByMe,shared,mimeType,parents)',q:"trashed=false and 'me' in owners and appProperties has { key='fqa' and value='"+tag+"' }"});
  const result=await call(api+'?'+params);
  if(result.nextPageToken||result.incompleteSearch||result.files.length>1)throw Error('Pesquisa incompleta ou ficheiros duplicados. Gravação suspensa.');
  const f=result.files[0];
  if(f&&(!f.ownedByMe||f.shared))throw Error('O caderno ou a pasta estão partilhados. Confirma a privacidade no Drive.');
  return f
 }
 let id,version,opened=false;
 async function inspect(){
  const folder=await find('FQA10-folder'),file=await find(key);
  if(folder&&folder.mimeType!=='application/vnd.google-apps.folder')throw Error('Pasta inválida.');
  if(file&&(!folder||!file.parents?.includes(folder.id)||file.mimeType!=='application/json'))throw Error('Verifica a pasta original no Drive.');
  return {folder,file}
 }
 async function load(){
  const {file}=await inspect();
  let data=null;
  if(file){
   data=await call(api+'/'+file.id+'?alt=media');
   if(data?.owner!==user.sub||data.lesson!==lesson||!Array.isArray(data.pages)||!data.pages.length||
     !data.pages.every(p=>Array.isArray(p.lines)&&p.lines.every(v=>Array.isArray(v.pts))))throw Error('Ficheiro incompatível. Original preservado.');
  }
  id=file?.id;version=file?.version;opened=true;return data
 }
 async function save(book){
  if(!opened)throw Error('Abre primeiro o caderno.');
  let {folder,file}=await inspect();
  if(file?.id!==id||file?.version!==version)throw Error('Outra versão no Drive. Exporta o teu trabalho antes de reabrir.');
  const blob=new Blob([JSON.stringify({...book,owner:user.sub,lesson})],{type:'application/json'});
  let result;
  if(file){
   result=await call(upload+'/'+id+'?uploadType=media&fields=id,version',{method:'PATCH',body:blob})
  }else{
   if(!folder)folder=await call(api+'?fields=id',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:'Caderno Digital · FQA 10.º · Química',mimeType:'application/vnd.google-apps.folder',appProperties:{fqa:'FQA10-folder'}})});
   const boundary='fqa'+crypto.randomUUID();
   const metadata=JSON.stringify({name:lesson+'.json',mimeType:'application/json',parents:[folder.id],appProperties:{fqa:key}});
   const sep='--'+boundary;
   const body=new Blob([sep+'\r\nContent-Type: application/json\r\n\r\n',metadata,'\r\n'+sep+'\r\nContent-Type: application/json\r\n\r\n',blob,'\r\n'+sep+'--\r\n']);
   result=await call(upload+'?uploadType=multipart&fields=id,version',{method:'POST',headers:{'Content-Type':'multipart/related; boundary='+boundary},body});
  }
  id=result.id;version=result.version
 }
 return {load,save,renew(t){token=t},email:user.email,sub:user.sub}
}
if(typeof module!=='undefined')module.exports=session;
