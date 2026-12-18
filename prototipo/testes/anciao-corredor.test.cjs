'use strict';
const {width:caveWidth,height:caveHeight}=require('../piso-caverna');
const {test}=require('node:test'),assert=require('node:assert/strict');
const A=require('../aventura'),E=require('../estado'),P=require('../piso-caverna');

function floor(armor){
  const s=E.novo(),a=s.adv;
  s.scene='cave';s.level=A.recommendedLevel(100);
  a.world=713;a.floor=100;a.grace=0;
  a.worn=armor?{armor:'item_armor_'+armor}:{};
  A.view(s);
  return {s,a,f:a.visited[a.run+'-100']};
}

// Posições dos pés registradas no corredor do andar 100, deslocamentos em pixels.
const knight='enemy_ninrorin_void_knight',elder='enemy_draconic_elder';
for(const [time,x,y,min,bodies] of [
  [26.8,.1601845533158058,.5466471816751937,48,[
    [knight,-3.698979,-61.601971],[knight,1.425957,38.719337],[elder,16.028786,-10.300190]]],
  [30.76,.1631294825190621,.5988668012605782,19,[
    [knight,46.574058,-7.492226],['enemy_corrupted_bone_knight',-13.000885,-8.595685],[elder,.784539,-28.963460]]]
])test('rolagem cercada aos '+time+' s atravessa o Ancião sem atravessar a parede',()=>{
  const {s,a,f}=floor('medium_bromecian');
  Object.assign(s,{x,y});a.heading='up';
  f.enemies=bodies.map(([type,dx,dy],i)=>({id:'e'+i,type,hp:300,boss:type===elder,x:x+dx/caveWidth,y:y+dy/caveHeight}));
  const range=A.dodgeDistance(s),energy=s.energy,cost=A.dodgeCost(s);
  assert.equal(A.act(s,'av:dodge'),'Esquiva.');
  const distance=Math.hypot((s.x-x)*caveWidth,(s.y-y)*caveHeight);
  assert.ok(distance>=min&&distance<=range+1e-6,String(distance));
  assert.ok(Math.abs(s.energy-energy+cost)<1e-6);
  assert.ok(f.enemies.every(e=>P.separado(s,e)));
  let crossed=false;
  for(let i=1;i<=50;i++){
    const p={x:x+(s.x-x)*i/50,y:y+(s.y-y)*i/50};
    assert.ok(P.clear(p.x,p.y,f.nodes));
    if(!P.separado(p,f.enemies[2]))crossed=true;
  }
  assert.ok(crossed);
});

test('garra inicial do Ancião respeita as faixas de proteção com 215 PV',()=>{
  for(const [armor,min,max] of [['',3,4],['light_leather',5,6],['medium_bromecian',7,8],['heavy_blackstone',10,12]]){
    const {s,f}=floor(armor),boss=f.enemies.find(e=>e.boss);
    f.enemies=[boss];f.trap=false;boss.next=0;
    Object.assign(s,{x:boss.x-28/caveWidth,y:boss.y});
    const hp=s.hp;
    A.tick(s,.03);
    assert.equal(boss.pending.id,'action_draconic_elder_melee');
    for(let i=0;i<60&&s.hp===hp;i++)A.tick(s,.02);
    const hits=Math.ceil(215/(hp-s.hp));
    assert.ok(hits>=min&&hits<=max,armor+' '+hits);
  }
});
