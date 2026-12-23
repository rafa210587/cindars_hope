module.exports=async function originals(ids){
 const api=IsoCriaturas;
 api.usarArquivoAnterior=true;
 await Promise.all([api.ready,api.fixReady,...ids.flatMap(id=>[LotesIso.load(id)?.decode(),LotesIso.loadFix(id)?.decode()])]);
 window.exportSource=(id,row)=>{
   const c=document.createElement('canvas');c.width=2560;c.height=1280;
   const g=c.getContext('2d'),map=FichasCriaturas[id][2];
   const action=Object.keys(map).find(a=>map[a]===row)||'';
   for(let d=0;d<8;d++){
     const a=d*Math.PI/4,{dir,facing}=CriaturasAnimadas.direction(Math.cos(a),Math.sin(a));
     for(let k=0;k<16;k++){
       const im=api.tile(id,[row,k],dir,action,{facing});
       if(!im)throw Error([id,row,d,k].join('/'));
       g.drawImage(im,160*k,160*d);
     }
   }
   return c.toDataURL().split(',')[1];
 };
};
