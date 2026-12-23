'use strict';
// A referência é independente das pastas que os montadores substituem.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../..'),base=path.join(root,'historico/npcs/referencia-v1');
const manifest=path.join(base,'manifesto.json'),field='evidencia/elenco-campo/';
const hash=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const local=f=>path.join(root,f);
const read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
function freeze(){
 assert(!fs.existsSync(base),'A referência v1 já existe. Não substitua a pasta.');
 const keys=Object.keys(read(local(field+'captura.json')));
 assert.equal(keys.length,30);
 const sources=read(local(field+'fontes.json'));
 for(const [file,h] of Object.entries(sources))assert.equal(hash(local(file)),h,file);
 const files=new Set([...Object.keys(sources),'elenco.html','personagens.html','grimorio.js','poderes-visuais.js','combate-animado.js','piloto-corpo.js','piloto-catalogo.js','grimorio-efeitos.js']);
 for(const folder of ['elenco-campo','elenco-rig','ciclos-finais30','atlas27/ataques','ia-elenco']){
   const dir='evidencia/'+folder+'/';
   for(const name of fs.readdirSync(local(dir))){
     if(folder==='ia-elenco'&&!/^npc_(gurd|brumdar|sael)\.mp4$/.test(name))continue;
     if(/\.(png|mp4|js|csv|json)$/.test(name))files.add(dir+name);
   }
 }
 const cycles='evidencia/ciclos-finais30/';
 require(local(cycles+'videos.js'));
 for(const id of keys){
   const clips=globalThis.ciclosFilmados[id];
   assert.equal(new Set(clips.map(c=>c.id)).size,12);
   for(const c of clips){assert.equal(c.starts.length,8);assert(files.has(cycles+id+'-'+c.id+'.mp4'))}
   for(const a of ['andar','oficio'])for(let d=0;d<8;d++)assert(files.has(field+id+'-'+a+'-'+d+'.png'));
   for(const dir of ['elenco-rig',['npc_gurd','npc_brumdar','npc_sael'].includes(id)?'ia-elenco':'atlas27/ataques'])
     assert(files.has('evidencia/'+dir+'/'+id+'.mp4'),id);
 }
 const sums={};
 for(const file of [...files].sort())sums[file]=hash(local(file));
 const tmp=base+'.criando';
 fs.mkdirSync(tmp);
 for(const [file,h] of Object.entries(sums)){
   const dest=path.join(tmp,file);
   fs.mkdirSync(path.dirname(dest),{recursive:true});
   fs.copyFileSync(local(file),dest,fs.constants.COPYFILE_EXCL);
   assert.equal(hash(dest),h,file);
 }
 fs.writeFileSync(path.join(tmp,'manifesto.json'),JSON.stringify({keys,sums},null,2)+'\n',{flag:'wx'});
 fs.renameSync(tmp,base);
 console.log('manifesto',hash(manifest),files.size);
}
function verify(stage,selection){
 assert.equal(hash(manifest),'88ab4ee3639e894031eca6524450fc7a073a077fb5b4e5fb910c96502996df9c','O manifesto congelado mudou');
 const {keys,sums}=read(manifest);
 const diff=[];
 for(const [file,h] of Object.entries(sums)){
   const sheet=/^evidencia\/elenco-campo\/npc_.*-(andar|oficio)-[0-7]\.png$/.test(file);
   if(stage&&(!sheet||selection&&!selection.some(k=>file.startsWith(field+k+'-'))))continue;
   const current=stage?path.join(stage,path.basename(file)):local(file);
   for(const candidate of [path.join(base,file),current])
     if(!fs.existsSync(candidate)||hash(candidate)!==h)diff.push(candidate);
 }
 assert.equal(keys.length,30);
 if(diff.length)throw Error('Divergências da referência v1 ('+diff.length+')\n'+diff.slice(0,12).join('\n'));
 console.log('Referência v1 conferida',stage?(selection||keys).length*16+' folhas de 24 quadros':Object.keys(sums).length+' arquivos');
}
module.exports=verify;
if(require.main===module){
 if(process.argv.includes('--criar'))freeze();
 verify();
}
