'use strict';
// Mesmo desenho nas capturas de validação e no catálogo interativo.
globalThis.desenharMorador=function(g,art,{key,id,job,study},t,i){
  const H=HabitantesAnimados,sword='weapon_sword_iron',bow='weapon_bow_wood';
  const load=url=>art[url];
  if(job<9)return GrupoCampanha.drawWorker(g,{key,job},0,0,1,load,t);
  if(job>=9){
    const time=t%1.45,ranged=job!==9,end=ranged?.86:.66;
    const gear={...GrupoCampanha.create(key).gear,id:[sword,bow,'weapon_staff_oak'][job-9],shield:''};
    const attack=time<end?{action:job===10?'shot':'light',ranged,start:0,impact:end*(ranged?.84:.48),end,x:.04*Math.cos(i*Math.PI/4),y:.06*Math.sin(i*Math.PI/4)}:null;
    GrupoCampanha.draw(g,{key,dir:i,gear,x:0,y:0,lastCombat:0,attack},0,0,1,load,time);
    return;
  }
  if(id==='alignment'){
    id=t<3.3?'guard':t<5.1?'greet':'idle';
    t-=id==='idle'?5.1:id==='greet'?3.3:0;
  }
  const a=H.body(key,'npc',{x:0,y:0,dx:Math.cos(i*Math.PI/4),dy:Math.sin(i*Math.PI/4),moving:id==='walk',distance:t*RotinasCidade.profiles[key].speed,sinceStop:t},H.porte(key,'town'),t);
  a.activity=id;
  if(study===false&&key==='npc_sael')a.previewRig={study:false};
  if(id==='sleep'){
    const bed={sprite:'bed',x:0,y:0,facing:0};
    MoveisVale.interior(g,bed);
    a.height=H.porte(key,'interior');Object.assign(a,H.bedPose(a,bed,1));
  }
  if((id!=='idle'&&id!=='walk'&&!H.workPose(a))||!H.draw(g,a,url=>art[url]))throw Error(key+' '+id);
  if(id==='sleep'){
    g.save();g.beginPath();g.rect(-35,-46,70,46);g.clip();
    MoveisVale.interior(g,{sprite:'bed',x:0,y:0,facing:0});g.restore();
    H.sono(g,0,-78,t,key);
  }
};
