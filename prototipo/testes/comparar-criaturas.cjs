// Mesma escala da grade civil. Nenhuma normalização individual pela caixa opaca.
const fs=require('node:fs');
async function compare(){
 await Promise.all([BestiarioB.ready,LoteB.ready,ChefesAnimados.ready,IsoCriaturas.ready]);
 const ids=['gurd','brumdar','sael','corrupted_orc_champion','orc_kaand_berserker','orc_nyx_stalker','kobold_scout','ash_crawler','stone_rat','undead_lich_acolyte','blackstone_wyvern','mirror_golem'];
 const canvas=document.createElement('canvas');canvas.width=960;canvas.height=720;
 const g=canvas.getContext('2d');g.imageSmoothingEnabled=false;g.fillStyle='#45584b';g.fillRect(0,0,960,720);
 for(const [i,name] of ids.entries()){
   const x=i%4*240+120,y=Math.floor(i/4)*240+187;
   g.fillStyle='#647969';g.fillRect(x-100,y,200,1);
   if(i<3){
     const im=new Image();im.src='evidencia/elenco-campo/npc_'+name+'-andar-6.png';await im.decode();
     g.drawImage(im,0,0,224,224,x-112,y-150,224,224);
   }else{
     const type='enemy_'+name,frame=[1,0],{dir,facing}=CriaturasAnimadas.direction(0,1);
     if(LotesIso.catalog[type])await LotesIso.load(type).decode();
     const im=CriaturasAnimadas.texture(type,frame,dir,facing,undefined,{facing});
     if(!im)throw Error(type);
     g.save();g.translate(x,y);CriaturasAnimadas.draw(g,im,type,frame,facing,EscalaCriaturas.altura(type)*2);g.restore();
   }
   g.fillStyle='#f7edcf';g.font='15px system-ui';g.textAlign='center';g.fillText(name.replaceAll('_',' '),x,y+33);
 }
 return canvas.toDataURL().split(',')[1];
}
module.exports=async evaluate=>{
 const png=await evaluate('('+compare.toString()+')()');
 fs.writeFileSync('prototipo/evidencia/auditoria-poderes/escala.png',Buffer.from(png,'base64'));
};
