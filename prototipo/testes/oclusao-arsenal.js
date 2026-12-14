function(engine,dir){
  function surface(){
    const el=document.createElement('canvas');el.width=160;el.height=144;
    return el.getContext('2d',{willReadFrequently:true});
  }
  const c=surface(),head=surface(),draw=c.drawImage.bind(c);
  let x,y;
  c.drawImage=(img,...args)=>{
    if(img===atlasTeste){
      if(x==null){x=args[4]+80-10;y=args[5]+104;}
      head.setTransform(c.getTransform());head.drawImage(img,...args);
    }
    draw(img,...args);
  };
  let total=0,covered=0;const hits={},worst={};
  for(const [id,m] of Object.entries(Mostruario.slots.weapons)){
    const ranged=['bow','crossbow'].includes(m.family);
    for(const action of Object.keys(Piloto.actions)){
      if((ranged?['guard','light','heavy']:['shot','aim']).includes(action))continue;
      for(let frame=0;frame<Piloto.frames(action,id);frame++){
        head.resetTransform();head.clearRect(0,0,160,144);c.clearRect(0,0,160,144);x=null;
        engine.paint(c,atlasTeste,{id,dir,action,suit:'base',inHand:action==='walk'},frame);
        const a=c.getImageData(x,y,56,30).data,b=head.getImageData(x,y,56,30).data;
        let overlap=0,pixels=0;
        for(let i=3;i<b.length;i+=4)if(b[i]===255){
          pixels++;
          if(b[i-3]!==a[i-3]||b[i-2]!==a[i-2]||b[i-1]!==a[i-1])overlap++;
        }
        if(!pixels)throw Error('Sem cabeça '+id);
        const key=m.great?'great':m.family;
        if(overlap){
          covered++;hits[key]=(hits[key]||0)+1;
          if((worst[key]?.overlap||0)<overlap)worst[key]={id,action,dir,frame,overlap};
        }
        total++;
      }
    }
  }
  return {total,covered,hits,worst};
}
