'use strict';
// Executar com o diretório de uma versão do protótipo para comparar duas revisões.
const path=require('node:path');
const root=path.resolve(process.argv[2]||path.join(__dirname,'../..'));
require(path.join(root,'mundo-dados.js'));
const av=require(path.join(root,'aventura.js')),piso=require(path.join(root,'piso-caverna.js'));
const mundo=require(path.join(root,'mundo.js')),W=1536*piso.escala,H=1024*piso.escala;
const distance=(a,b)=>Math.hypot((a.x-b.x)*W,(a.y-b.y)*H);
function traverse(seed,depth,routeType){
  const branch=routeType.startsWith('ramal');
  const s={scene:'cave',day:1,hour:9,hp:100,energy:100,mana:100,level:Math.min(100,depth),xp:0,bag:{},gold:0,...piso.patamar('ascent')};
  av.init(s);Object.assign(s.adv,{world:seed,floor:depth,right:'weapon_bow_steel',spell:'spell_minor_heal'});
  s.adv.durability.weapon_bow_steel=80;
  av.view(s);
  const f=s.adv.visited['1-'+depth],nav={nodes:f.nodes},cache=f.sites.find(p=>p.kind==='treasure');
  const goals=branch?[{x:cache.x,y:cache.y+40/H},piso.patamar('descent')]:[piso.patamar('descent')];
  let damage=0,heals=0,seconds=0,combat=0,opened=false;
  const encounters=new Set();
  function fight(dt){
    const foes=f.enemies.filter(e=>e.hp>0&&!e.sealed);
    const nearby=foes.filter(e=>distance(e,s)<256&&av.sight(s,s,e)).sort((a,b)=>distance(s,a)-distance(s,b));
    nearby.forEach(e=>encounters.add(e.id));
    if(nearby.length)combat+=dt;
    if(routeType==='direta_com_guarda'&&s.adv.guard<=s.adv.clock&&
      nearby.some(e=>e.pending&&e.pending.at<=s.adv.clock+dt))av.act(s,'av:block');
    if(s.hp<65){const hp=s.hp;av.act(s,'av:magic');if(s.hp>hp)heals++;}
    if(routeType!=='ramal'&&nearby.length){s.adv.target=nearby[0].id;av.act(s,'av:light');}
    return foes;
  }
  function advanceClock(dt){
    const hp=s.hp;av.tick(s,dt);damage+=Math.max(0,hp-s.hp);seconds+=dt;
  }
  for(const [i,goal] of goals.entries()){
    const route=mundo.path(nav,s,{...goal,stair:true});let k=0;
    while(!s.adv.dead&&seconds<120&&k<route.length){
      const dt=.2,foes=fight(dt);
      let movement=155*dt*av.speed(s);
      while(movement>.01&&k<route.length){
        const target=route[k],d=distance(s,target);
        if(d<.1){k++;continue;}
        const fraction=Math.min(1,movement/d);
        piso.move(s,s.x+(target.x-s.x)*fraction,s.y+(target.y-s.y)*fraction,f.nodes,foes);
        movement-=Math.min(d,movement);
        if(distance(s,target)<.1)k++;else break;
      }
      advanceClock(dt);
    }
    if(s.adv.dead||seconds>=120||distance(s,goal)>63)break;
    if(branch&&!i){
      av.act(s,'av:caveChest');
      if(routeType==='ramal_combate'){
        for(let t=0;!f.chest&&!s.adv.dead&&t<75;t++){
          fight(.2);advanceClock(.2);av.act(s,'av:caveChest');
        }
      }
      opened=f.chest;
    }
  }
  const reached=!s.adv.dead&&distance(s,goals.at(-1))<63;
  return [seed,depth,routeType,reached?1:0,s.adv.dead?1:0,encounters.size,damage.toFixed(1),heals,combat.toFixed(1),seconds.toFixed(1),opened?1:0,f.enemies.length];
}
console.log('semente;andar;rota;chegou;derrota;criaturas_em_contato;dano_liquido;curas;segundos_em_contato;segundos_total;abriu_bau;criaturas_ao_final');
// Use "node comparar-travessias.cjs prototipo --inicio" para repetir os quatro primeiros andares.
const andares=process.argv.includes('--inicio')?[1,2,3,4]:[1,11,26,41,56,71,86,100,101];
for(const depth of andares)for(const seed of [45,46,713])for(const route of ['direta','direta_com_guarda','ramal','ramal_combate'])
  console.log(traverse(seed,depth,route).join(';'));
