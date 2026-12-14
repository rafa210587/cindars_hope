(()=>{
 const {roster,select,pause,equipped,render}=Companhia;
 pause();
 let checks=0,frames=0;
 const assert=(ok,id)=>{if(!ok)throw Error(id);checks++};
 const field=id=>document.getElementById(id);
 const testCanvas=document.createElement('canvas');testCanvas.width=160;testCanvas.height=144;
 const ctx=testCanvas.getContext('2d');
 for(const a of roster){
  select(a);
  for(const dir of Piloto.dirs){
   field('dir').value=dir;
   for(const action of ['walk','idle','attack','guard','dodge']){
    field('mode').value=action;
    for(let k=0;k<8;k++)render(k*.13);
   }
   const opt=equipped(a,dir,'walk');
   const poses=new Set();
   for(let i=0;i<20;i++){
    ctx.clearRect(0,0,160,144);
    Oficina.paint(ctx,null,opt,i);
    poses.add(testCanvas.toDataURL());
   }
   assert(poses.size>=10,a.key+' '+dir+' poses '+poses.size);
   for(const id of Object.keys(Mostruario.slots.weapons)){
    const model=Mostruario.slots.weapons[id];a.gear.id=id;
    const action=['bow','crossbow'].includes(model.family)?'shot':'heavy';
    const config=equipped(a,dir,action);
    assert(!config.shield||!model.two,id);
    for(let i=0;i<Piloto.frames(action,id);i++){
     const p=Piloto.pose(config,i);frames++;
     if(p.joined)for(let k=0;k<2;k++)assert(Math.abs(p.limbs[0].hand[k]-Math.round(p.limbs[1].hand[k]+p.blade[k]*p.gripDistance))<=1,id+' '+dir);
     if(i%14===0)Oficina.paint(ctx,null,config,i);
    }
   }
   a.gear={...a.defaults};
  }
 }
 const original=roster.map(a=>JSON.stringify(a.gear));
 select(roster[0]);field('id').value='weapon_bow_steel';field('id').onchange();
 assert(!roster[0].gear.shield&&field('shield').disabled,'escudo');
 field('cape').value='cape_3';field('cape').onchange();
 for(let i=1;i<4;i++)assert(original[i]===JSON.stringify(roster[i].gear),'vazamento '+i);
 field('reset').click();assert(JSON.stringify(roster[0].gear)===original[0],'restaurar');
 field('mode').value='party';render(.8);
 assert(new Set(roster.map(a=>a.trails)).size===4,'rastros compartilhados');
 return {checks,frames};
})()
