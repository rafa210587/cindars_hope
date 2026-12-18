'use strict';
const {width:caveWidth,height:caveHeight}=require('../piso-caverna');
const test=require('node:test'),assert=require('node:assert/strict');
const av=require('../aventura.js'),state=require('../estado.js');
const line='skill_ranged_line_piercer',fan='skill_ranged_multishot_fan',wood='item_ammo_arrow_wood';
function scenario(ability,points,{wall,locked,ids,origin,longSight=0}={}){
  const s=state.novo();s.scene='cave';s.x=.35;s.y=.5;
  if(origin)Object.assign(s,origin);
  const a=s.adv;a.world=713;a.heading='right';a.right='weapon_bow_basic';a.durability[a.right]=80;
  a.slots[0]=ability;a.ranks.ranged_long_sight=longSight;s.bag[wood]=10;
  const enemies=points.map(([dx,dy],i)=>({id:ids?.[i]||'e'+i,type:'enemy_cave_bat',hp:200,maxHp:200,
    x:s.x+dx/caveWidth,y:s.y+dy/caveHeight,next:100,phase:1}));
  const rows=Array(64).fill('.'.repeat(96));
  if(wall)for(let i=0;i<rows.length;i++)rows[i]=rows[i].slice(0,wall)+'#'+rows[i].slice(wall+1);
  a.visited['1-1']={depth:1,enemies,nodes:[],sites:[],trap:false,terrain:{mine:{cell:16,rows,encounter:{}},formations:[]}};
  if(locked!=null)a.target=enemies[locked].id;
  av.act(s,'av:slot:0');
  return {damage:enemies.map(e=>200-e.hp),arrows:s.bag[wood],energy:s.energy};
}
test('linha em ordem de encontro, cinco alvos distintos e queda de dano canônica',()=>{
  const shot=scenario(line,[[200,0],[80,0],[120,0],[240,0],[160,0],[40,0],[30,38],[-35,0]],{locked:3});
  assert.deepEqual(shot.damage,[6,11,9,0,7,14,0,0]);assert.equal(shot.arrows,9);assert.equal(shot.energy,82);
});
test('linha termina na parede e não redireciona para o inimigo atrás do jogador',()=>{
  const shot=scenario(line,[[45,0],[145,0],[-40,0]],{wall:36,locked:2});
  assert.deepEqual(shot.damage,[14,0,0]);
});
test('leque concentra no máximo dois acertos no alvo com metade do dano na repetição',()=>{
  const shot=scenario(fan,[[23,0]]);assert.deepEqual(shot.damage,[15]);assert.equal(shot.arrows,7);assert.equal(shot.energy,76);
});
test('três flechas têm trajetórias distintas e cada primeiro contato causa dano integral',()=>{
  const shot=scenario(fan,[[160,0],[160,-40],[160,40],[160,20],[240,0],[-50,0]],{locked:5});
  assert.deepEqual(shot.damage,[10,10,10,0,0,0]);
});
test('a linha não conta o segundo contato com a mesma identidade e para no carrinho sólido',()=>{
  const duplicate=scenario(line,[[25,0],[40,0],[60,0]],{ids:['a','a','b']});
  assert.deepEqual(duplicate.damage,[14,0,11]);
  const cart=scenario(line,[[30,0],[250,0]],{origin:{x:.60,y:.26}});
  assert.deepEqual(cart.damage,[14,0]);
});
test('disparos sem contato comprometem as flechas e o vigor',()=>{
  const a=scenario(line,[[-55,0]]),b=scenario(fan,[[-55,0]]);
  assert.deepEqual(a,{damage:[0],arrows:9,energy:82});assert.deepEqual(b,{damage:[0],arrows:7,energy:76});
});
test('flecha sangrante segue a mira e atinge somente o primeiro corpo na trajetória',()=>{
  const shot=scenario('skill_ranged_bleeding_arrow',[[-32,0],[55,24],[80,0],[120,0]],{locked:0});
  assert.deepEqual(shot.damage,[0,0,16,0]);assert.equal(shot.energy,84);assert.equal(shot.arrows,9);
});
test('alcance das três flechas segue tiles de 32 pixels e a passiva soma meio tile por rank',()=>{
  for(const [ability,tiles] of [[line,10],[fan,7],['skill_ranged_bleeding_arrow',8]]){
    const edge=tiles*32+20;
    assert.equal(scenario(ability,[[edge,0]]).damage[0],0,ability);
    assert.ok(scenario(ability,[[edge,0]],{longSight:1}).damage[0]>0,ability);
  }
});
