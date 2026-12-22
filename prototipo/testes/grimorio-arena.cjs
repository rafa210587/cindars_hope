'use strict';
module.exports=function arena(av,g){
const {width:caveWidth,height:caveHeight}=globalThis.PisoCaverna||require('../piso-caverna');
const dirs=['right','downright','down','downleft','left','upleft','up','upright'];
function setup(id='M01',r=1,dir=0,level=36){
 const d=g.catalog[id],a=dir*Math.PI/4;
 const s={scene:'cave',day:1,hour:8,gold:100,hp:id==='S18'?20:100,energy:100,mana:100,level,xp:0,x:.5,y:.6,bag:{item_ammo_arrow_wood:20},village:{party:[],plots:[]}};
 av.init(s);const p=s.adv;p.world=713;p.heading=dirs[dir];
 const gear=['weapon_sword_iron','weapon_bow_basic','weapon_staff_apprentice','weapon_sword_iron','weapon_hammer_iron'][d.k];
 p.right=d.school==='heavy'?'weapon_hammer_iron':['C06','C21'].includes(id)?'weapon_dagger_copper':gear;p.durability[p.right]=40;
 if(['N2','N4','N7'].includes(id))p.rites={floor:1,run:1,buffs:{},echoes:{hero:3},summons:{},zones:[]};
 for(const mat of ['bomb_physical','irrigator_charge','camp_supply','field_dressing','repair_kit_basic','repair_kit_standard','improvised_lure'])s.bag['item_consumable_'+mat]=2;
 const range=id==='N1'?34:d.k===0?40:106;
 const e={id:'bat',type:'enemy_cave_bat',hp:10000,maxHp:10000,x:s.x+Math.cos(a)*range/caveWidth,y:s.y+Math.sin(a)*range/caveHeight,stun:100};
 const rows=Array(64).fill('.'.repeat(96));
 p.visited['1-1']={depth:1,layout:1,enemies:[e],nodes:[],sites:[],terrain:{mine:{rows,cell:16},formations:[]}};
 p.ranks[d.storage]=r;
 if(d.action)av.act(s,'av:equipSkill:0:'+d.action);
 return {s,e,p,d};
}
// Alvo de treino imóvel sem abrir a guarda. Quebrar a postura convida
// a IA a carregar um golpe pesado em vez de escolher uma técnica.
setup.stationary=(...args)=>{
 const state=setup(...args);
 state.e.breathRestUntil=state.p.clock+100;
 return state;
};
return setup;
};
