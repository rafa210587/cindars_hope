'use strict';
// Reconstrói a árvore de execução da revisão empacotada. Nunca escreve sobre o jogo atual.
const path=require('node:path'),fs=require('node:fs'),crypto=require('node:crypto');
function extrair(pacote,dir){
  const meta=require('./publicar.cjs').verificar(pacote);
  const destino=path.resolve(dir);
  fs.mkdirSync(destino);
  for(const [f,h] of Object.entries(meta.origem)){
    if(!Object.hasOwn(meta.arquivos,f))throw Error('Origem desconhecida '+f);
    const src=meta.adaptados.includes(f)?'referencia-fonte/'+f+'.orig':f;
    const raw=fs.readFileSync(path.join(pacote,src));
    if(crypto.createHash('sha256').update(raw).digest('hex')!==h)throw Error('Referência divergente '+f);
    fs.mkdirSync(path.dirname(path.join(destino,f)),{recursive:true});
    fs.writeFileSync(path.join(destino,f),raw,{flag:'wx'});
  }
  return {destino,total:Object.keys(meta.origem).length};
}
if(require.main===module)console.log(extrair(process.argv[2],process.argv[3]));
module.exports={extrair};
