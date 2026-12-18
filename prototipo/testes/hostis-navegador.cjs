'use strict';
module.exports=async function({evaluate,viewport,capture,assert,errors,load,click,until}){
 if(process.env.PROTO_HOSTIS==='defesas'){
   await viewport(1280,800);
   for(const [type,art,cost] of [['kobold_sentry','enemyGuard',96],['veilkin_skirmisher','enemyStep',72]]){
     await evaluate(`(()=>{
       const s=Estado.novo();Object.assign(s,{scene:'cave',intro:-1,tutorial:false,hp:100});
       const a=s.adv;Object.assign(a,{world:713,floor:11,grace:0,heading:'right',right:'weapon_sword_iron'});
       a.durability[a.right]=100;Aventura.view(s);
       const f=a.visited['1-11'],P=PisoCaverna;
       const o=f.enemies.find(o=>!o.boss&&!o.sealed&&o.x>.28&&o.x<.64&&o.y>.3&&o.y<.72&&
         P.clear(o.x-24/P.width,o.y,f.nodes)&&[-28,-14,0,14,28].every(d=>P.clear(o.x,o.y+d/P.height,f.nodes)));
       s.x=o.x-24/P.width;s.y=o.y;f.trap=false;
       f.enemies=[{type:'enemy_${type}',id:'defensor',level:11,phase:1,hp:200,maxHp:200,next:30,x:o.x,y:o.y}];
       if(!Estado.salvar(s,'campanha'))throw Error('save de controle');
     })()`);
     await load();
     await evaluate(`(()=>{
       const tick=Aventura.tick,frame=requestAnimationFrame.bind(window);window.trace={};
       window.requestAnimationFrame=callback=>frame(t=>{if(!trace.done)callback(t)});
       Aventura.tick=(s,dt)=>{
         const a=s.adv,e=a.visited['1-11'].enemies[0];
         if(!trace.cmd&&a.clock>=.9&&!(a.cooldowns.weapon>a.clock)){a.heading='right';trace.cmd=Aventura.act(s,'av:light')}
         const result=tick(s,dt);
         const ev=Aventura.effects(s).find(v=>v.art==='${art}');
         if(ev&&trace.cost===undefined){trace.cost=e.maxEnergy-e.energy;trace.hp=e.hp}
         if(ev&&Date.now()-ev.at>=70||a.clock>3){trace.done=true;trace.at=a.clock;trace.events=Aventura.effects(s).map(v=>v.art).slice(-6)}
         return result;
       };
     })()`);
     await click('#start');await until('window.trace.done');
     const probe=await evaluate('window.trace');console.log(art,probe);
     assert(Math.abs(probe.cost-cost)<.2);assert(cost===72?probe.hp===200:probe.hp<200);
     await capture('defesa-'+type);
   }
   assert.deepEqual(errors,[]);return;
 }
 if(process.env.PROTO_HOSTIS==='apoio'){
   await viewport(1280,800);
   await evaluate(`(()=>{
     const s=Estado.novo();Object.assign(s,{scene:'cave',intro:-1,tutorial:false,hp:100});
     Object.assign(s.adv,{world:713,floor:11,grace:0});Aventura.view(s);
     const f=s.adv.visited['1-11'],P=PisoCaverna;
     const offsets=[[0,0],[78,0],[132,-28],[142,38]];
     const e=f.enemies.find(o=>!o.boss&&!o.sealed&&o.x>.28&&o.x<.64&&o.y>.3&&o.y<.72&&
       offsets.every(([dx,dy])=>P.clear(o.x+dx/P.width,o.y+dy/P.height,f.nodes)&&offsets.every(([u,v])=>Aventura.sight(s,{x:o.x+u/P.width,y:o.y+v/P.height},{x:o.x+dx/P.width,y:o.y+dy/P.height}))));
     s.x=e.x;s.y=e.y;f.trap=false;
     f.enemies=['mycobulwark','mycelial_warden','fungal_spreader'].map((name,i)=>({
       id:'aliado-'+i,type:'enemy_'+name,level:11,phase:1,pack:'colonia',hp:i?100:32,maxHp:100,next:0,
       x:s.x+offsets[i+1][0]/P.width,y:s.y+offsets[i+1][1]/P.height
     }));
     if(!Estado.salvar(s,'campanha'))throw Error('save de controle');
   })()`);
   await load();
   await evaluate(`(()=>{
     const H=PoderesMonstros,release=H.release,tick=Aventura.tick,frame=requestAnimationFrame.bind(window);
     window.probe={};
     window.requestAnimationFrame=callback=>frame(t=>{if(!probe.hit)callback(t)});
     Aventura.tick=(s,dt)=>{
       probe.start??=s.adv.clock;const result=tick(s,dt),[guard,healer]=s.adv.visited['1-11'].enemies;
       Object.assign(probe,{hp:guard.hp,cover:healer.coverBy,rally:guard.rallyUntil,healer:healer.pending?.id,casts:Aventura.effects(s).filter(v=>v.kind==='release').map(v=>v.art)});if(s.adv.clock>probe.start+3)probe.hit='timeout';
       return result;
     };
     H.release=(g,ev,age,W,H)=>{if(ev.art==='aid_heal'&&age>=90&&age<465)probe.hit=true;return release(g,ev,age,W,H)};
   })()`);
   await click('#start');await until('window.probe.hit');await capture('colonia-apoio');
   const probe=await evaluate('window.probe');console.log(probe);
   assert.equal(probe.hit,true);assert(probe.hp>32&&probe.rally>0);assert.equal(probe.cover,'aliado-0');assert.deepEqual(errors,[]);return;
 }
 if(process.env.PROTO_HOSTIS==='campanha'){
   await viewport(1280,800);
   await evaluate(`(()=>{
     const s=Estado.novo();s.scene='cave';s.intro=-1;s.tutorial=false;s.hp=100;
     Object.assign(s.adv,{world:713,floor:11,grace:0});
     Aventura.view(s);
     const f=s.adv.visited['1-11'],P=PisoCaverna;
     const e=f.enemies.find(e=>!e.boss&&e.hp>0&&!e.sealed&&P.clear(e.x-120/P.width,e.y,f.nodes)&&Aventura.sight(s,e,{x:e.x-120/P.width,y:e.y})&&e.x>.36&&e.x<.7&&e.y>.28&&e.y<.75);
     f.enemies=[e];f.trap=false;
     Object.assign(e,{type:'enemy_veilkin_pyromancer',uses:1,next:0,stun:0,phase:0,schoolReady:0});
     s.x=e.x-120/P.width;s.y=e.y;
     if(!Estado.salvar(s,'campanha'))throw Error('save de controle');
   })()`);
   await load();
   await evaluate(`(()=>{
     const H=PoderesMonstros,wind=H.wind,release=H.release,tick=Aventura.tick;
     window.probe={};
     // Congele somente o quadro já pintado pelo jogo para a captura do impacto.
     const frame=window.requestAnimationFrame.bind(window);
     window.requestAnimationFrame=callback=>frame(t=>{if(!probe.hit)callback(t)});
     H.wind=(g,style,x,y,p,hot)=>{if(style.id==='school_M05'&&p>.35)probe.prep=p;return wind(g,style,x,y,p,hot)};
     H.release=(g,ev,age,W,H)=>{if(ev.art==='school_M05'&&age>=75&&age<480)probe.hit??=[ev.creature,ev.art,ev.radiusPx,age];return release(g,ev,age,W,H)};
     Aventura.tick=(s,dt)=>{probe.before??=s.hp;const result=tick(s,dt);probe.after=s.hp;return result};
   })()`);
   await click('#start');await until('window.probe.prep');
   await capture('hostil-preparo');await until('window.probe.hit');await capture('hostil-impacto');
   const probe=await evaluate('window.probe');
   console.log(probe);
   assert.deepEqual(probe.hit.slice(0,3),['enemy_veilkin_pyromancer','school_M05',36]);
   assert(probe.after<probe.before);assert.deepEqual(errors,[]);return;
 }
 await viewport(1110,1160);
 const count=await evaluate(`(()=>{
   const c=document.createElement('canvas');c.width=1110;c.height=1160;
   c.style.cssText='position:fixed;inset:0;z-index:99999';document.body.append(c);
   const g=c.getContext('2d');g.fillStyle='#12151e';g.fillRect(0,0,c.width,c.height);
   const H=PoderesMonstros,schools=EscolasMonstros.criar(Grimorio);
   g.textAlign='center';g.fillStyle='#f9d493';g.font='bold 22px Georgia';g.fillText('Vaalara    ✦    Poderes das criaturas',555,33);
   let i=0;
   for(const [art,m] of Object.entries(schools.moves)){
     const x=15+(i%3)*362,y=55+Math.floor(i/3)*156;
     g.fillStyle='#202536';g.fillRect(x,y,354,148);
     g.fillStyle='#ffe0ac';g.font='bold 17px Georgia';g.fillText(m.name,x+176,y+24);
     g.fillStyle='#aac1d7';g.font='13px sans-serif';g.fillText('Preparo',x+57,y+136);const flying=m.kind===1||m.kind===2;g.fillText(flying?'Disparo':'Contato',x+171,y+136);g.fillText(flying?'Trajetória':'Dissipação',x+289,y+136);
     const creature=Object.keys(schools.profiles).find(k=>schools.profiles[k].includes(m.code));
     for(let j=0;j<3;j++){
       g.save();g.translate(x+57+j*114,y+78);const zoom=j===0?1.5:m.code==='M05'?.85:m.kind===1||m.kind===2?1.8:1;g.scale(zoom,zoom);
       const range=m.sweep?45:m.cone?60:0;
       const ev={art,element:m.element,creature,form:m.kind,x:-range/2,y:0,tx:range/2,ty:0,conePx:m.cone&&range,sweepPx:m.sweep&&range,radiusPx:m.targetRadius||m.groundRadius*18};
       if(!j)H.wind(g,H.style(art,m.element,creature),0,21,.9,true);
       else if(flying){if(j===1)H.release(g,ev,65,1,1);H.shot(g,{...ev,dx:1,dy:0},j*14-14,0,j*.23);}
       else H.release(g,ev,j===1?127:369,1,1);
       g.restore();
     }
     i++;
   }
   return i;
 })()`);
 assert.equal(count,21);await capture('poderes-monstros','png');assert.deepEqual(errors,[]);
 console.log('PASS ·',count,'formas hostis');
};
