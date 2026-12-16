'use strict';
module.exports=async({c,evaluate,load,click,label,until,sleep,stored,assert,errors,viewport})=>{
  const far=process.env.PROTO_CLIQUE_DIRETO==='longe';
  await viewport(1280,800);
  for(const id of ['ore','trace','well','choices','coop','cheese','plot','harvest','seeds']){
    await load();
    const before=await evaluate(`(()=>{
      const s=Estado.novo(),id=${JSON.stringify(id)};
      s.intro=-1;s.tutorial=false;s.hour=12;
      let spot;
      if(id==='ore'||id==='trace'){
        s.scene='cave';Object.assign(s.adv,{world:713,floor:1,grace:10000});
        const v=Aventura.view(s);
        spot=id==='ore'?v.nodes.find(n=>AventuraDados.ores[n.type].tier<=s.adv.pick):v.sites.find(p=>p.kind==='trace');
        s.x=spot.x;s.y=spot.y;
      }else if(id==='coop'||id==='cheese'){
        Aldeia.preset(s,id==='coop'?'v-animais':'v-oficina');
        if(id==='coop'){
          for(const [name,a] of Object.entries(s.village.herd))a.stock=name==='animal_chicken'?1:0;
        }else{
          Estado.dispatch(s,'v:workshop:process:cheese');
          Estado.dispatch(s,'v:bed:sleep');
        }
        s.village.anexo=id;
        spot=AnexosFazenda.pontos(AnexosFazenda.planos[id]).find(p=>p.posto===(id==='coop'?'collect':'finish'));
        s.x=spot.x;s.y=spot.y;
      }else if(['plot','harvest','seeds'].includes(id)){
        Object.assign(s.village.plots[0],{tilled:id!=='plot',watered:false});
        if(id==='harvest')Object.assign(s.village.plots[0],{seed:'item_seed_wheat',age:6});
        spot=FazendaVisual.location(0,s);s.x=spot.x;s.y=spot.y;
      }else{
        s.x=620/1500;s.y=282/1000;if(id==='choices')s.village.water=1;
        spot={x:s.x,y:s.y-0.024};
      }
      if(${far}){
        const cave=s.scene==='cave',room=s.village.anexo;
        const area=cave?{nodes:Aventura.view(s).nodes}:room?'anexo:'+room:'farm';
        const range=cave?100/PisoCaverna.escala:room?56:80;
        const start=[[0,1],[1,0],[-1,0],[0,-1]].map(([dx,dy])=>({x:s.x+dx*range/1536,y:s.y+dy*range/1024}))
          .find(p=>Mundo.collision(area,p.x,p.y));
        if(!start)throw Error('Sem partida livre '+id);
        Object.assign(s,start);
      }
      Estado.salvar(s,'teste');
      window.moves=[];window.calls=[];window.effects=[];
      const gesture=GestosRurais.draw;
      GestosRurais.draw=(ctx,tool,...args)=>{effects.push(tool);return gesture(ctx,tool,...args);};
      const dispatch=Estado.dispatch;
      Estado.dispatch=(s,id)=>{calls.push(id);return dispatch(s,id);};
      const draw=HeroiEquipado.draw;
      HeroiEquipado.draw=(ctx,base,x,y,h,a,p,...args)=>{
        if(p.world){
          moves.push(p.action);
          window.walkOrigin??={x,y};
          window.walked=Math.max(window.walked||0,Math.hypot(x-walkOrigin.x,y-walkOrigin.y));
          const m=ctx.getTransform(),cv=document.querySelector('#world'),r=cv.getBoundingClientRect();
          window.target={x:r.x+(spot.x*1536*m.a+m.e)*r.width/cv.width,y:r.y+(spot.y*1024*m.d+m.f)*r.height/cv.height};
        }
        return draw(ctx,base,x,y,h,a,p,...args);
      };
      return {energy:s.energy,water:s.bag.item_material_water||0,id:spot.id};
    })()`);
    await click('#secondary');await label('Retomar a última cópia de teste');
    await until('moves.length>10');
    const point=await evaluate('target');
    for(const type of ['mousePressed','mouseReleased'])await c('Input.dispatchMouseEvent',{type,button:'left',clickCount:1,...point});
    await sleep(far?2000:480);
    const result=await evaluate('({calls,walked,effects:[...new Set(effects)],hidden:document.querySelector("#shade").hidden,pick:moves.includes("pick"),msg:document.querySelector("#toast").textContent})');
    console.log(id,result);
    if(far)assert.ok(result.walked>5,id);
    assert.equal(result.hidden,!['choices','seeds'].includes(id));
    const after=await stored('teste');
    if(id==='ore'){
      assert.ok(result.pick&&after.energy<before.energy);
      assert.deepEqual(result.calls,['av:mine:'+before.id]);
    }
    if(id==='trace')assert.deepEqual(result.calls,['av:inspect:'+before.id]);
    if(id==='well')assert.equal(after.bag.item_material_water,before.water+1);
    if(id==='choices')assert.deepEqual(result.calls,[]);
    if(id==='seeds')assert.deepEqual(result.calls,[]);
    if(id==='plot'||id==='harvest')assert.deepEqual(result.effects,[id==='plot'?'hoe':'harvest']);
    if(id==='harvest')assert.deepEqual(result.calls,['v:plots:harvest']);
    if(id==='coop')assert.deepEqual(result.calls,['v:animals:collect:animal_chicken']);
    if(id==='cheese')assert.deepEqual(result.calls,['v:workshop:finish:cheese']);
    if(id==='plot')assert.deepEqual(result.calls,['v:plots:till']);
  }
  assert.deepEqual(errors,[]);
};
