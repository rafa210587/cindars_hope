'use strict';
module.exports=async function({load,viewport,evaluate,press,click,label,until,capture,sleep,assert,errors}){
  await viewport(1152,740);
  const complete=['coop','barn','cheese','wine','kitchen','pantry','expansion','greenhouse'];
  async function scene(name,x,y,built=[],project=null,room=null){
    await load();
    await evaluate(`(()=>{
      const s=Estado.novo(),v=s.village;
      Object.assign(s,{x:${x}/1500,y:${y}/1000,intro:-1,tutorial:false,hour:${room?20:11}});
      v.homesBuilt=${JSON.stringify(built)};
      const project=${JSON.stringify(project)},room=${JSON.stringify(room)};
      if(project)v.construction={id:project,ready:3};
      for(const id of v.homesBuilt)if(id==='expansion'||id==='greenhouse')
        for(let i=0;i<4;i++)v.plots.push({...v.plots[0]});
      if(room){
        for(const k of ['cow','goat','sheep','chicken'])v.herd['animal_'+k]={days:0,fed:1,stock:1,neglect:0};
        const p=AnexosFazenda.planos[room];v.anexo=room;
        Object.assign(s,AnexosFazenda.ponto(p,p.largura/2,p.profundidade-16));
      }
      Estado.salvar(s,'teste');
    })()`);
    await click('#secondary');await label('Retomar a última cópia de teste');
    await until('document.querySelector("#shade").hidden');await sleep(850);
    await capture('obras-'+name);
  }
  await scene('lotes',691,755);
  await scene('canteiro',691,755,['coop'],'barn');
  await scene('terreiro',691,755,complete);
  await scene('norte',1095,333);
  await scene('ampliacao',1095,333,complete);
  if(process.env.PROTO_EXTERIOR)return;
  for(const id of ['coop','barn','cheese','wine'])await scene(id,0,0,complete,null,id);
  assert.deepEqual(errors,[]);console.log('PASS · estados das obras e quatro interiores no jogo');
};
