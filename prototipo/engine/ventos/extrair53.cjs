'use strict';
// Preparo de texturas de terreno no perfil isolado. Não integra o editor ou o HTML publicado.
const fs=require('node:fs'),path=require('node:path');
module.exports=async({evaluate})=>{
 const raiz=path.resolve(__dirname,'../..'),dir=path.join(__dirname,'materiais51','Fundos');
 fs.mkdirSync(dir,{recursive:true});
 for(const nome of ['biomas-terreno','biomas-marcos','biomas-vestigios','sprites-1','caverna-minerios-unity','caverna-minerios-biomas','objetos-galerias']){
   const f=path.join(raiz,'arte',nome+'.png');if(!fs.existsSync(f))continue;
   await evaluate(`(async()=>{const im=new Image();im.src='data:image/png;base64,${fs.readFileSync(f,'base64')}';await im.decode();(globalThis.texturasPiso??={})['${nome}.png']=im;return true})()`);
 }
 for(const nome of ['mundo-dados','encontros-caverna','piso-caverna','galerias-gelo','galerias-fungicas','biomas-caverna']){
   const origem=fs.readFileSync(path.join(raiz,nome+'.js'),'utf8');
   await evaluate('(function(Image){'+origem+'\n})();true');
 }
 let total=0;
 for(let i=1;i<=101;i++){
   const id=String(i).padStart(3,'0'),nome='andar-'+id;
   const f=require('./materiais51/Andares/'+nome+'.json');
   const imagem=await evaluate(`(async()=>{
     const c=BiomasCaverna.buildGround(${f.biomeBand},${f.layout},1536,1024,PisoCaverna.layoutNoise,${JSON.stringify(f.terrain)});
     const t=new OffscreenCanvas(1152,768);
     t.getContext('2d').drawImage(c,0,0,1152,768);
     const b=await t.convertToBlob({type:'image/webp',quality:.81});
     return new Promise(r=>{const fr=new FileReader();fr.onload=()=>r(fr.result);fr.readAsDataURL(b)});
   })()`);
   const dados=Buffer.from(imagem.split(',')[1],'base64');total+=dados.length;
   fs.writeFileSync(path.join(dir,nome+'.webp'),dados);
 }
 console.log('101 terrenos',total);
};
