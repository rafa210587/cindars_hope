// Em revisitas a única fonte é a planta recebida. A previsão nova usa o gerador da partida.
'use strict';
const textures=['biomas-terreno.png','sprites-1.png','caverna-minerios-unity.png'];
const loaded=Promise.all(textures.map(async file=>{
  const response=await fetch('arte/'+file);
  if(!response.ok)throw Error(file);
  return [file,await createImageBitmap(await response.blob())];
})).then(entries=>{
  self.texturasPiso=Object.fromEntries(entries);
  importScripts('mundo-dados.js','encontros-caverna.js','piso-caverna.js',
    'galerias-fungicas.js','galerias-gelo.js?mina=2','galerias-profundas.js','efeitos-brasa.js','biomas-caverna.js?mina=3',
    'populacao-caverna.js','procedencia.js','oficio-visual.js','magias-visuais.js','golpes-corporais.js',
    'aventura-dados.js?v=safra2','grimorio-dados.js','escolas-catalogo.js','escolas-ritos.js','escolas-aliados.js','grimorio-duplas.js','especializacoes.js','evolucoes.js','armadilhas-escolas.js','pressao-escolas.js','grimorio.js','apoio-hostil.js','escolas-monstros.js','mercador-caverna.js',
    'criaturas-animadas.js','matrizes-inimigos.js','taticas-inimigos.js','aventura.js?v=ano1&mina=2');
});
self.onmessage=async({data:{id,band,seed,w,h,plan,world,run,depth,view}})=>{
  try{
    await loaded;
    if(view){
      const image=BiomasCaverna.buildHalo(view).transferToImageBitmap();
      self.postMessage({id,image},[image]);
      return;
    }
    let floor;
    if(!plan){
      floor=Aventura.previewFloor({adv:{world,run,visited:{}}},depth);
      plan=floor.terrain;seed=floor.layout;
    }
    const canvas=BiomasCaverna.buildGround(band,seed,w,h,PisoCaverna.layoutNoise,plan);
    const image=canvas.transferToImageBitmap();
    self.postMessage({id,image,floor},[image]);
  }catch(error){
    self.postMessage({id,error:String(error)});
  }
};
