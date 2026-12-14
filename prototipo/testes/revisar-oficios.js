(async()=>{
  const $=id=>document.getElementById(id),canvas=document.querySelector('canvas'),pages={};
  const keys=Object.keys(RotinasCidade.profiles);
  async function show(key,mode,frame){
    $('who').value=key;$('act').value=mode;$('frame').value=frame;$('frame').oninput();
    await new Promise(requestAnimationFrame);
    if(+$('frame').value!==frame)throw Error(key+' '+mode+' '+frame);
  }
  for(const [key,frame] of [['npc_dagna',3],['npc_brumdar',17]]){
    await show(key,'after',frame);
    pages[key+'-minerio']=canvas.toDataURL();
  }
  const check=document.createElement('canvas');check.width=1200;check.height=1140;
  for(const [i,key] of ['npc_orlan','npc_gruta','npc_mella'].entries()){
    await show(key,'work',10);
    check.getContext('2d').drawImage(canvas,0,0,1200,380,0,i*380,1200,380);
  }
  pages['oficios-aventais']=check.toDataURL();
  const film=document.createElement('canvas');film.width=4*720;film.height=5*560;
  const ink=film.getContext('2d');
  for(let n=0;n<20;n++){
    for(const [i,key] of ['npc_dagna','npc_brumdar'].entries()){
      await show(key,'after',n);
      for(let j=0;j<3;j++)ink.drawImage(canvas,j*300+30,60,240,280,(n%4)*720+j*240,Math.floor(n/4)*560+i*280,240,280);
    }
  }
  pages['minerio-fases']=film.toDataURL();
  for(let i=0;i<keys.length;i+=10){
    const sheet=document.createElement('canvas');sheet.width=1530;sheet.height=1300;
    const g=sheet.getContext('2d');g.fillStyle='#17272a';g.fillRect(0,0,1530,1300);
    g.fillStyle='#ffe0a0';g.font='12px system-ui';
    for(let k=0;k<10;k++){
      const key=keys[i+k];
      g.fillText(key.slice(4),4,130*k+14);
      for(let n=0;n<4;n++){
        await show(key,n<2?'work':'after',n%2?10:3);
        for(let j=0;j<4;j++){
          const dir=n%2?[1,2,4,5][j]:[0,3,6,7][j];
          g.drawImage(canvas,dir%4*300+28,Math.floor(dir/4)*390+48,244,302,76+(4*n+j)*91,k*130,90,114);
        }
      }
    }
    pages['oficios-'+(1+i/10)]=sheet.toDataURL();
  }
  return pages;
})()
