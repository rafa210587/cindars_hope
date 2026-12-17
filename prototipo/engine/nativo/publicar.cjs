'use strict';
// CLI distribuída junto dos arquivos do jogo. Nenhum comando sobrepõe um destino.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const P=require('./projeto');
const sha=data=>crypto.createHash('sha256').update(data).digest('hex');
function ler(f){
  if(fs.statSync(f).size>16*1024*1024)throw Error('Arquivo acima de 16 MiB');
  return JSON.parse(fs.readFileSync(f,'utf8'));
}
function verificar(root=__dirname){
  const m=ler(path.join(root,'manifesto.json'));
  if(![10,11].includes(m.versao)||!m.arquivos?.['index.html']||!(m.versao===10?m.arquivos['base.js']:m.arquivos['projeto.json']&&m.arquivos['editor.html']))throw Error('Manifesto ausente ou incompatível');
  for(const [f,h] of Object.entries(m.arquivos)){
    if(/[:\\]|(^|\/)\.\.?(\/|$)|^\//.test(f)||!/^[\da-f]{64}$/.test(h))throw Error('Referência inválida '+f);
    const local=path.join(root,f);
    if(!fs.realpathSync(local).startsWith(fs.realpathSync(root)+path.sep)||sha(fs.readFileSync(local))!==h)
      throw Error('Conteúdo divergente '+f);
  }
  return m;
}
function executar(cmd,...args){
  const m=verificar();
  if(cmd==='verificar')return {arquivos:Object.keys(m.arquivos).length};
  const base=JSON.parse(fs.readFileSync(path.join(__dirname,'base.js'),'utf8').slice('globalThis.BaseNativa='.length,-1));
  const validar=p=>P.validar(p,base,{dados:require('./dados'),mundo:require('./mundo-editor')});
  if(cmd==='unir'){
    const [o,a,b,dest]=args;
    const p=validar(P.unir(...[o,a,b].map(x=>validar(ler(x)))));
    fs.writeFileSync(dest,JSON.stringify(p,null,2),{flag:'wx'});
    return {dest};
  }
  if(!['validar','publicar','derivar'].includes(cmd))throw Error('Use verificar | validar arquivo | unir ancestral ladoA ladoB saída | publicar arquivo pasta | derivar arquivo pasta');
  const p=validar(ler(args[0]));
  if(cmd==='validar')return {id:p.id,base:p.base};
  if(cmd==='derivar')p.id='jogo-'+crypto.randomUUID();
  const dest=path.resolve(args[1]);
  if(dest.startsWith(__dirname+path.sep))throw Error('Escolha uma pasta fora do pacote');
  fs.mkdirSync(dest);
  for(const f of Object.keys(m.arquivos)){
    const file=path.join(dest,f);
    fs.mkdirSync(path.dirname(file),{recursive:true});
    const data=f==='projeto.json'?JSON.stringify(p,null,2):f==='campanha.js'?'globalThis.CampanhaNativa='+JSON.stringify(p)+';':fs.readFileSync(path.join(__dirname,f));
    fs.writeFileSync(file,data,{flag:'wx'});
    m.arquivos[f]=sha(data);
  }
  fs.writeFileSync(path.join(dest,'manifesto.json'),JSON.stringify(m,null,2),{flag:'wx'});
  verificar(dest);
  return {dest,id:p.id};
}
if(require.main===module)console.log(executar(...process.argv.slice(2)));
module.exports={verificar,executar};
