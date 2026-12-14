function(){
  const surface=()=>{
    const el=document.createElement('canvas');el.width=160;el.height=144;
    return el.getContext('2d',{willReadFrequently:true});
  };
  const c=surface(),head=surface(),draw=c.drawImage.bind(c);
  // Captura somente as linhas do atlas da cabeça e compara com o quadro composto.
  c.drawImage=(img,...args)=>{
    if(img===atlasTeste){head.setTransform(c.getTransform());head.drawImage(img,...args)}
    draw(img,...args);
  };
  const sheet=document.createElement('canvas');sheet.width=240*6;sheet.height=240*6;
  const panel=sheet.getContext('2d');panel.imageSmoothingEnabled=false;
  let total=0,overlap=0;const hits={};
  for(const dir of Piloto.dirs)for(const action of ['light','heavy','draw','store']){
    for(const [id,m] of Object.entries(Mostruario.slots.weapons)){
      if(m.family!=='sword')continue;
      const n=Piloto.frames(action,id);
      for(let frame=0;frame<n;frame++){
        head.resetTransform();head.clearRect(0,0,160,144);c.clearRect(0,0,160,144);
        Oficina.paint(c,atlasTeste,{dir,id,action,suit:'base'},frame);
        const a=c.getImageData(0,0,160,144).data,b=head.getImageData(0,0,160,144).data;
        let obscured=0,pixels=0;
        for(let i=3;i<b.length;i+=4)if(b[i]===255){
          pixels++;
          if(b[i-3]!==a[i-3]||b[i-2]!==a[i-2]||b[i-1]!==a[i-1])obscured++;
        }
        if(!pixels)throw Error('Sem cabeça '+dir);
        if(obscured){
          overlap++;const key=dir+'/'+action;hits[key]=(hits[key]||0)+1;
        }
        total++;
        if(id==='weapon_sword_iron'&&action==='light'&&['upleft','up','downright'].includes(dir)&&frame%2===0){
          const k=['upleft','up','downright'].indexOf(dir)*12+frame/2;
          panel.drawImage(c.canvas,20,0,120,120,k%6*240,Math.floor(k/6)*240,240,240);
        }
      }
    }
  }
  return {total,overlap,hits,png:sheet.toDataURL()};
}
