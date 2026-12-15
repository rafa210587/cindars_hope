'use strict';
// Em perfil de teste, observar a composição real de personagem e colcha.
// Às 6h o dia já começou para os demais, mas os dois plantonistas ainda dormem.
module.exports=async({viewport,load,evaluate,click,label,until,capture,fs,path,out,assert,errors})=>{
  const dir='interiores-jogo/sono';
  fs.mkdirSync(path.join(out,dir),{recursive:true});
  await viewport(1740,820);
  const groups=await evaluate(`(()=>{
    const groups={};
    for(const id of Object.keys(RotinasCidade.profiles)){
      const hour=RotinasCidade.night(id)?6:23;
      const plan=RotinasCidade.plan({day:1,hour,village:{quests:{mq_act3_05_fragment_of_life:{done:true}}}},id);
      (groups[hour+'-'+plan.place]??=[]).push(id);
    }
    return groups;
  })()`);
  assert.equal(Object.values(groups).flat().length,30);
  for(const [tag,people] of Object.entries(groups)){
    const [hour,house]=tag.split('-');
    await load();
    await evaluate(`(()=>{
      const s=Estado.novo();
      Object.assign(s,{scene:'interior',house:'${house}',day:1,hour:${hour},intro:-1,tutorial:false});
      Aldeia.init(s);
      s.village.quests.mq_act3_05_fragment_of_life={done:true};
      const p=Mundo.interiorSpots(s).filter(p=>p.waypoint).sort((a,b)=>(a.y+Math.abs(a.x-.5))-(b.y+Math.abs(b.x-.5)))[0];
      s.x=p.x;s.y=p.y;
      Estado.salvar(s,'teste');
      const quilt=InterioresJogo.quilt;
      window.observed={};
      InterioresJogo.quilt=(ctx,address,geo,bed)=>{
        quilt(ctx,address,geo,bed);
        if(address===s.house)observed[bed.name.slice(4)]=true;
      };
    })()`);
    await click('#secondary');await label('Retomar a última cópia de teste');
    await until('Object.keys(observed).length>0',40);
    await capture(dir+'/'+tag,'png');
    assert.deepEqual(await evaluate('Object.keys(observed).sort()'),people.sort(),tag);
    console.log(tag,people.length);
  }
  assert.deepEqual(errors,[]);
};
