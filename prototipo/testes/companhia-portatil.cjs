'use strict';
const fs=require('node:fs'),path=require('node:path');
const base=path.join(__dirname,'..'),read=p=>fs.readFileSync(path.join(base,p),'utf8');
const assets={};
const keys=Object.keys(require('../rotinas-cidade.js').profiles).filter(k=>k!=='npc_nymiriano');
for(const key of ['base','pausa','oficios',...keys]){
  const file=key==='base'?'personagem':'habitantes/'+key;
  assets[key]='data:image/png;base64,'+fs.readFileSync(path.join(base,'arte',file+'.png')).toString('base64');
}
const page=read('companheiros.html').replace(/<script src="([^"]+)"><\/script>/g,(_,src)=>{
 let js=read(src);
 if(src==='companheiros.js'){
   const source="img.src='arte/'+(key==='base'?'personagem':'habitantes/'+key)+'.png'";
   if(!js.includes(source))throw Error('Rever carregador das imagens');
   js=js.replace(source,()=> 'img.src=('+JSON.stringify(assets)+')[key]');
 }
 return '<script>'+js.replace(/<\/script/gi,'<\\/script')+'</script>';
});
fs.writeFileSync(path.join(base,'evidencia/companhia-elenco-portatil.html'),page);
