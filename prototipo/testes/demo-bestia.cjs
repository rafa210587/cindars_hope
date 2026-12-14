module.exports=function(group){
 const cv=document.createElement('canvas');cv.width=448;cv.height=400;
 const g=cv.getContext('2d',{willReadFrequently:true});g.imageSmoothingEnabled=false;
 const titles={
  abyssal_gatekeeper:'Porteiro do Abismo',abyssal_hound:'Cão abissal',abyssal_lurker:'Emboscador',abyssal_riftstalker:'Espreitador da Fenda',
  orc_drummer:'Orc tamborileiro',gnome_wargolem:'Golem de guerra',thorn_archer:'Arqueiro de espinhos',drow_shadowblade:'Lâmina sombria',
  blackstone_wyvern:'Wyvern de pedra negra',cave_stalker_cat:'Felino das cavernas',draconic_elder:'Dragão ancião',ember_scorpion:'Escorpião de brasa',
  frost_wisp:'Espírito do gelo',meteor_ooze_king:'Rei das geleias',mushroom_puffball:'Cogumelo',dread_choir:'Coro do pavor'
 };
 return (t,raw)=>{
   g.fillStyle='#131c25';g.fillRect(0,0,448,400);g.textAlign='center';g.font='bold 17px Georgia';g.fillStyle='#ffdfa3';
   g.fillText(t<16?'Repouso':t<64?'Deslocamento':t<80?'Ataque':t<96?'Habilidade especial':'Dano e recuperação',224,24);
   const angle=(t<16?2:t<64?Math.floor((t-16)/6):t<80?4:t<96?1:2)*Math.PI/4;
   const {dir,facing}=CriaturasAnimadas.direction(Math.cos(angle),Math.sin(angle));
   group.forEach((name,i)=>{
     const id='enemy_'+name,x=113+222*(i%2),y=176+182*Math.floor(i/2);
     const map=FichasCriaturas[id][2],actions=Object.keys(map).filter(a=>map[a]>=4);
     const act=t<64||t>=96?'':t<80?actions[0]:({abyssal_gatekeeper:'gatePortal',abyssal_riftstalker:'riftPounce'}[name]||actions.at(-1));
     const pose=[act?map[act]:t<16?0:t<64?1:2,t>=16&&t<64?t*2%16:t%16];
     g.fillStyle='#293747';g.fillRect(x-109,y-140,218,178);
     g.fillStyle='#152230';g.beginPath();g.ellipse(x,y+1,46,6,0,0,Math.PI*2);g.fill();
     const tile=CriaturasAnimadas.texture(id,pose,dir,facing,act);
     g.save();g.translate(x,y);CriaturasAnimadas.draw(g,tile,id,pose,facing,111);g.restore();
     g.fillStyle='#ffe7bd';g.font='bold 16px Georgia';g.fillText(titles[name],x,y+26,210);
   });
   if(!raw)return cv.toDataURL().split(',')[1];
   const px=g.getImageData(0,0,448,400).data;
   let s='';for(let j=0;j<px.length;j+=24000)s+=String.fromCharCode(...px.subarray(j,j+24000));return btoa(s);
 };
}
