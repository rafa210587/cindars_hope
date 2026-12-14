// Empacota as mesmas fontes e atlas do laboratório para abrir sem servidor.
'use strict';
const fs=require('node:fs'),path=require('node:path');
const dir=path.resolve(__dirname,'..');
const read=name=>fs.readFileSync(path.join(dir,name),'utf8');
const images={};
for(const name of ['personagem','personagem-gestos','espada-corpo','personagem-esquiva','arqueiro-corpo']){
  const data=fs.readFileSync(path.join(dir,'arte',name+'.png'));
  images[name]='data:image/png;base64,'+data.toString('base64');
}
const page=read('protagonista.html').replace(/<script src="([\w-]+\.js)"><\/script>/g,(_,file)=>{
  let source=read(file);
  if(file==='piloto-painel.js'){
    if(!source.includes("img.src='arte/'+path+'.png'"))throw Error('Rever o carregador de imagens');
    source='const embutido='+JSON.stringify(images)+';\n'+source.replace("img.src='arte/'+path+'.png'","img.src=embutido[path]");
  }
  return '<script>'+source.replace(/<\/script/gi,'<\\/script')+'</script>';
});
if(page.includes('<script src='))throw Error('Dependência externa');
fs.writeFileSync(path.join(dir,'evidencia','protagonista-portatil.html'),page);
