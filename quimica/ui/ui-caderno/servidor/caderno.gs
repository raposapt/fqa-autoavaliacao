// UI-CADERNO · gravação do caderno digital na conta do aluno (proposta Claude, 2026-12-18)
// Para juntar ao servidor da versão escolar (usa contexto_() e testeCT1_() que já existem).
// Guarda um ficheiro JSON por aluno e por aula numa pasta privada do Drive do professor
// («CT1 · Cadernos dos alunos (privado)»). Precisa de autorizar o Drive uma vez (DriveApp).
// O cliente (ui-caderno/caderno.js) chama lerCaderno/guardarCaderno se existirem; se não existirem,
// o caderno continua a funcionar só no dispositivo.
function pastaCadernos_(){
 const prop=PropertiesService.getScriptProperties();const id=prop.getProperty('cadernos');
 if(id){try{return DriveApp.getFolderById(id)}catch(e){}}
 const f=DriveApp.createFolder('CT1 · Cadernos dos alunos (privado)');prop.setProperty('cadernos',f.getId());return f
}
function contextoCaderno_(token,code,testMode){
 if(!/^([12]\.[123]\.\d\d|R\d\d)$/.test(String(code)))throw Error('Aula inválida.');
 let c=contexto_();if(testMode===true)c=testeCT1_(c,false);
 if(c.token!==token)throw Error('Conta diferente.');
 return {c,nome:(testMode===true?'teste·':'')+c.u+' · '+code+'.json'}
}
function lerCaderno(token,code,testMode){
 const {nome}=contextoCaderno_(token,code,testMode);const it=pastaCadernos_().getFilesByName(nome);
 return it.hasNext()?it.next().getBlob().getDataAsString('UTF-8'):''
}
function guardarCaderno(token,code,data,testMode){
 if(typeof data!=='string'||data.length>8e6)throw Error('Caderno demasiado grande.');
 const d=JSON.parse(data);
 if(!d||!Array.isArray(d.pages)||d.pages.length>200||!d.pages.every(p=>p&&Array.isArray(p.lines)&&typeof (p.title||'')==='string'))throw Error('Formato inválido.');
 const lock=LockService.getUserLock();lock.waitLock(15000);
 try{
  const {nome}=contextoCaderno_(token,code,testMode),pasta=pastaCadernos_(),it=pasta.getFilesByName(nome);
  if(it.hasNext())it.next().setContent(data);else pasta.createFile(nome,data,'application/json');
  return {ok:true,when:Date.now()}
 }finally{lock.releaseLock()}
}
