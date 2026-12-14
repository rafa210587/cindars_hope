(()=>{
 const {roster,select,pause,equipped,render,gestures,formation}=Companhia;
 pause();
 let checks=0,frames=0;
 const misses={};
 const assert=(ok,id)=>{if(!ok)throw Error(id);checks++};
 const field=id=>document.getElementById(id);
 const testCanvas=document.createElement('canvas');testCanvas.width=160;testCanvas.height=144;
 const ctx=testCanvas.getContext('2d');
 assert(roster.length===30&&new Set(roster.map(a=>a.key)).size===30,'elenco incompleto');
 const modes=Object.keys({...Piloto.actions,...gestures});
 for(const mode of modes)assert(Array.from(field('mode').options).some(o=>o.value===mode&&o.label),mode);
 for(const a of roster){
  select(a);
  for(const dir of Piloto.dirs){
   field('dir').value=dir;
   for(const action of modes){
    a.gear.id=['aim','shot'].includes(action)?'weapon_bow_steel':['light','heavy'].includes(action)?'weapon_sword_iron':a.defaults.id;
    field('mode').value=action;
    render(.27);
    if(gestures[action]){
      const g=equipped(a,dir,action,.56).gesture;
      assert(g.hand.every(Number.isFinite)&&Number.isFinite(g.sink),a.key+' '+action);
    }
   }
   a.gear={...a.defaults};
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
     if(p.joined)for(let k=0;k<2;k++){
       const err=Math.abs(p.limbs[0].hand[k]-Math.round(p.limbs[1].hand[k]+p.blade[k]*p.gripDistance));
       if(err>1)misses[a.key]??={id,dir,i,k,err};
       checks++;
     }
     if(i===Math.floor(Piloto.frames(action,id)*.5))Oficina.paint(ctx,null,config,i);
    }
   }
   a.gear={...a.defaults};
  }
 }
 const original=roster.map(a=>JSON.stringify(a.gear));
 select(roster[0]);field('id').value='weapon_bow_steel';field('id').onchange();
 assert(!roster[0].gear.shield&&field('shield').disabled,'escudo');
 field('cape').value='cape_3';field('cape').onchange();
 for(let i=1;i<roster.length;i++)assert(original[i]===JSON.stringify(roster[i].gear),'vazamento '+i);
 field('reset').click();assert(JSON.stringify(roster[0].gear)===original[0],'restaurar');
 field('mode').value='party';render(.8);
 assert(new Set(roster.map(a=>a.trails)).size===roster.length,'rastros compartilhados');
 assert(formation().length===4,'limite de grupo');
 field('ally1').value=roster[0].key;field('ally1').onchange();
 assert(formation().length===3,'aliado repetido');
 field('ally1').value=roster[1].key;
 field('mode').value='battle';render(.54);
 return {misses,checks,frames,movements:modes.length,residents:roster.length};
})()
