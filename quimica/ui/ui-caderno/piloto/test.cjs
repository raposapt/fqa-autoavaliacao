const session=require('./drive'),assert=require('node:assert/strict');
let files=[],book,changes=0;
async function mock(url,{headers,method,body}){
 const send=data=>({ok:true,json:async()=>structuredClone(data)});
 const sub=headers.Authorization.split(' ')[1];
 if(url.includes('userinfo'))return send({sub,email:sub+'@esjs-mafra.net',hd:sub==='other'?'outside.net':'esjs-mafra.net',email_verified:true});
 if(url.includes('alt=media'))return send(book);
 if(!method)return send({files:files.filter(f=>f.user===sub&&decodeURIComponent(url).includes(f.appProperties.fqa))});
 changes++;
 if(method==='PATCH'){book=JSON.parse(await body.text());files[1].version++;return send(files[1])}
 let meta;
 if(typeof body==='string')meta=JSON.parse(body);
 else{const parts=(await body.text()).split('\r\n');meta=JSON.parse(parts[3]);book=JSON.parse(parts[7])}
 const f={...meta,ownedByMe:true,shared:false,id:String(files.length+1),version:1,user:sub};files.push(f);return send(f)
}
(async()=>{
 const open=name=>session(name,'1.1.01',mock);
 await assert.rejects(open('other'));const a=await open('aluno');
 await assert.rejects(a.save({}));assert.equal(await a.load(),null);
 await a.save({pages:[{lines:[],title:'H₂O'}]});assert.equal(files.length,2);
 const b=await open('aluno');assert.equal((await b.load()).pages[0].title,'H₂O');
 assert.equal(await (await open('segundo')).load(),null);
 await a.save({pages:[{lines:[],title:'Luz'}]});
 await assert.rejects(b.save({}));files[1].shared=true;await assert.rejects(a.save({}));
 assert.equal(changes,3);assert.equal(book.pages[0].title,'Luz');console.log('PASS')
})()
