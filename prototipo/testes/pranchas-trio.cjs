// Somente para a oficina. O jogo lê PNGs, sem acesso aos pixels da GPU.
module.exports=async function prepare(trio){
  const api=IsoCriaturas;
  api.usarArquivoAnterior=true;
  const source=api.tile;
  await Promise.all([api.ready,api.fixReady,...trio.flatMap(id=>[LotesIso.load(id)?.decode(),LotesIso.loadFix(id)?.decode()])]);
  const layers=new WeakMap(),inked=new WeakMap();
  // Rampas fixas por material. A mesma cor de origem tem sempre a mesma
  // tinta em marcha e no contato, inclusive quando a luz do cenário muda.
  const ink=[
    '120e18 211722 322128 493038 634536 87553c b7804c e0af70 f6dfab 242019 373917 525421 70752d 949f38 c3bf5e 202133 36323d 524c50 786761 9a8776 c6b698 172444 253869 395c9a 488adb 56caf4 a6f5ff f9ffff',
    '100e1d 1f152c 30213e 432955 59386c 71468b 915cb0 b880de e9aeff 191425 2f2536 493548 664357 8e6073 b07a89 d8a6a4 f5d4bd fff1da 382044 672779 a936ce e95bff fbc6ff b95031 ffa439 fff583',
    '111122 231a2c 35273b 50394b 775247 9f704b c49761 efc17d ffeaba 282340 423358 624b79 86609e b68cce e9bdf9 303046 454765 666a87 9095ac b6bcd5 dbe1f4 ffffff 4f84bb 73dbea e7fffe'
  ].map(row=>row.split(' ').map(h=>[0,2,4].map(k=>parseInt(h.slice(k,k+2),16))));
  function tinta(im,species){
    if(inked.has(im))return inked.get(im);
    const cv=document.createElement('canvas');cv.width=cv.height=160;
    const g=cv.getContext('2d',{willReadFrequently:true});
    g.drawImage(im,0,0);
    const image=g.getImageData(0,0,160,160),data=image.data;
    for(let j=0;j<data.length;j+=4){
      if(data[j+3]<122){data[j+3]=0;continue}
      const r=data[j],v=data[j+1],b=data[j+2];
      let best=Infinity,chosen;
      for(const rgb of ink[species]){
        const x=r-rgb[0],y=v-rgb[1],z=b-rgb[2];
        const error=x*x+1.3*y*y+z*z+.6*((x-y)**2+(y-z)**2);
        if(error<best){chosen=rgb;best=error}
      }
      data.set(chosen,j);data[j+3]=255;
    }
    g.putImageData(image,0,0);inked.set(im,cv);return cv;
  }
  function tile(id,pose,dir,action,phase){
    const original=source(id,pose,dir,action,phase);
    const species=trio.indexOf(id);
    if(!original||species<0)return original;
    const [row,k]=pose;
    const vertical=dir==='up'||dir==='down',horizontal=dir==='right';
    const code=[row,k,dir].join('/');
    if(!layers.has(original))layers.set(original,new Map());
    const frames=layers.get(original);
    if(frames.has(code))return frames.get(code);
    const cv=document.createElement('canvas');cv.width=cv.height=160;
    cv.rigId=id;cv.bodyHeight=original.bodyHeight;cv.authoredSides=original.authoredSides;
    const g=cv.getContext('2d');g.imageSmoothingEnabled=false;
    const sprite=tinta(original,species);
    const walk=row===1,attack=row>=4,wyvern=species===1;
    const wave=Math.sin(k*Math.PI/8);
    const drive=attack?[0,0,-1,-1,-2,-2,-3,-1,4,4,3,2,1,1,0,0][k]:walk?wave*1.4:0;
    const rise=walk?Math.round(Math.cos(k*Math.PI/4)):attack?(k===8?1:k===6?-1:0):row===0?Math.round(wave):0;
    const side=vertical?.20:horizontal?1:.75;
    const toward=dir==='up'||dir==='upRight'?-1:1;
    // Apoio nos pés. As linhas de transição se encontram no quadril e
    // no pescoço, com deslocamento inteiro e sem interpolar as cores.
    const shift=Math.round(drive*side);
    const reach=attack?Math.round(drive*toward*(vertical?.85:horizontal?0:.4)):0;
    const band=y=>Math.min(1,Math.max(0,(122-y)/32));
    for(let y=20;y<158;y++){
      const w=band(y),x=Math.round(shift*w);
      const src=y-Math.round((rise+reach)*w);
      g.drawImage(sprite,0,src,160,1,x,y,160,1);
    }
    // A ponta da asa acompanha a batida com um quadro de atraso.
    if(wyvern&&walk){
      const flap=Math.round(Math.sin((k-1)*Math.PI/8)*2);
      if(flap){
        // Os três segmentos se limitam à membrana acima da articulação.
        g.save();g.globalCompositeOperation='copy';
        for(let i=0;i<3;i++){
          const x=i*18,delta=Math.round(flap*(3-i)/3);
          g.save();g.beginPath();g.rect(x,32,18,54);g.clip();
          g.drawImage(sprite,shift,rise+delta);g.restore();
        }
        g.restore();
      }
    }
    if(frames.size>=12)frames.delete(frames.keys().next().value);
    frames.set(code,cv);return cv;
  }

  window.exportRow=(id,row)=>{
    const c=document.createElement('canvas');c.width=2560;c.height=1280;
    const g=c.getContext('2d'),map=FichasCriaturas[id][2];
    const action=Object.keys(map).find(a=>map[a]===row)||'';
    for(let d=0;d<8;d++){
      const a=d*Math.PI/4,{dir,facing}=CriaturasAnimadas.direction(Math.cos(a),Math.sin(a));
      for(let k=0;k<16;k++){
        const im=tile(id,[row,k],dir,action,{facing});
        if(!im?.rigId)throw Error([id,row,dir,k].join('/'));
        g.save();g.translate(160*k+80,160*d);
        g.scale(im.authoredSides?1:facing,1);g.drawImage(im,-80,0);g.restore();
      }
    }
    return c.toDataURL().split(',')[1];
  };
  return true;
};
