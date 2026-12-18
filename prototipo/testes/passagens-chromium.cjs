'use strict';
module.exports=async function({load,evaluate,click,label,until,sleep,assert,errors,capture,viewport}){
  await viewport(880,600);
  await load();
  const mined=await evaluate(`(()=>{
    const s=Estado.novo();Object.assign(s,{scene:'cave',intro:-1,tutorial:false});
    Object.assign(s.adv,{world:713,pick:7,grace:10000});
    const nodes=Aventura.view(s).nodes,n=nodes[0],f=s.adv.visited['1-1'];
    const iron=nodes.find(p=>p.id!==n.id&&AventuraDados.ores[p.type].tier===2);
    f.enemies=[];s.x=n.x;s.y=n.y+36/PisoCaverna.height;
    for(let i=0;i<n.remaining;i++)Aventura.act(s,'av:mine:'+n.id);
    s.adv.pick=1;s.x=iron.x;s.y=iron.y+36/PisoCaverna.height;
    Aventura.act(s,'av:mine:'+iron.id);
    if(!f.pedrasRetiradas?.includes(iron.id))throw Error('Falhou a retirada auxiliar');
    Aventura.arrive(s,PisoCaverna.patamar('ascent'));
    Estado.salvar(s,'teste');
    const resume=Estado.carregar,ore=BiomasCaverna.ore;
    Estado.carregar=(...args)=>{
      const state=resume(...args);if(args[0]==='teste')window.partidaPassagens=state;
      return state;
    };
    BiomasCaverna.ore=(g,p,...args)=>{
      const drawn=ore(g,p,...args);
      if(!window.painelPassagens&&(p.id===n.id||p.id===iron.id))throw Error('Veio retirado enviado ao desenho');
      if(drawn)window.veioAtivo=true;
      return drawn;
    };
    return [n.remaining,Aventura.view(s).nodes[0].remaining];
  })()`);
  assert.ok(mined[0]>0&&mined[1]===0,JSON.stringify(mined));
  await click('#secondary');await label('Retomar a última cópia de teste');
  await until('document.querySelector("#shade").hidden');
  await sleep(900);await capture('passagens-camera');
  const hit=await evaluate(`(async()=>{
    const s=partidaPassagens,a=s.adv,f=a.visited['1-1'];
    const e={id:'alvo',type:'enemy_kobold_scout',hp:300,maxHp:300,x:s.x+30/PisoCaverna.width,y:s.y,phase:1,next:a.clock+100};
    a.right='weapon_sword_steel';a.durability[a.right]=100;a.heading='right';a.target=e.id;
    f.enemies.push(e);
    const message=Aventura.act(s,'av:light');
    let windup=0;
    for(let i=0;i<60;i++){
      await new Promise(requestAnimationFrame);
      const impact=Aventura.effects(s).some(v=>v.kind==='impact'&&v.resolved);
      if(e.hp<300||impact)return {windup,hp:e.hp,impact};
      windup++;
    }
    return {message};
  })()`);
  assert.ok(hit.windup>0&&hit.hp<300&&hit.impact,JSON.stringify(hit));
  console.log('Primeiro quadro de dano',hit);
  await evaluate(`(()=>{
    const s=partidaPassagens,n=Aventura.view(s).nodes[0];
    window.veioAtivo=false;
    s.x=n.x+40/PisoCaverna.width;s.y=n.y+44/PisoCaverna.height;
  })()`);
  await until('window.veioAtivo');
  await sleep(900);await capture('passagens-minerio');
  await viewport(1140,1026);
  await evaluate(`(()=>{
    const canvas=document.createElement('canvas');canvas.width=1140;canvas.height=1026;
    canvas.style='position:fixed;inset:0;z-index:2147483647';document.body.append(canvas);
    window.painelPassagens=canvas.getContext('2d');
  })()`);
  for(let band=0;band<9;band++){
    const result=await evaluate(`(()=>{
      const s=Estado.novo(),b=${band},g=painelPassagens;
      Aventura.preset(s,'av-bioma-'+b);
      const v=Aventura.view(s),plan=v.terrain;
      const ground=BiomasCaverna.buildGround(b,v.layout,1536,1024,PisoCaverna.layoutNoise,plan);
      const x=b%3*380,y=Math.floor(b/3)*342;
      function slice(p,dx,dy,w,h){
        g.drawImage(ground,p.x*ground.width-w*.375,p.y*ground.height-h*.375,w*.75,h*.75,x+dx,y+dy,w,h);
      }
      for(const [i,e] of PisoCaverna.escadas.entries()){
        slice({...e,y:e.y-17/PisoCaverna.height},0,i*120,380,120);
        BiomasCaverna.passage(g,e,x+190,y+77+i*120,b);
      }
      const n=v.nodes[0];
      for(let i=0;i<2;i++){
        slice({...n,y:n.y-20/PisoCaverna.height},i*190,240,190,102);
        const draw=p=>BiomasCaverna.ore(g,p,x+95+i*190,y+311,b);
        if(i===0&&!draw(n))throw Error('Veio intacto invisível');
        if(i===1&&(draw({...n,remaining:0})||draw({...n,pedraRetirada:true})))throw Error('Resíduo de minério');
        if(i===1)BiomasCaverna.stoneBase(g,x+95+i*190,y+311,b);
      }
      return v.band;
    })()`);
    assert.equal(result,band);
  }
  await capture('passagens-biomas','png');
  assert.deepEqual(errors,[]);
};
