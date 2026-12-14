'use strict';
const ateImpacto=require('./ate-impacto.cjs');
const {test}=require('node:test'),assert=require('node:assert/strict');
const A=require('../aventura'),E=require('../estado');require('../mochila');require('../aldeia');
function arena(){
 const s=E.novo();A.preset(s,'av-101');
 const f=s.adv.visited[s.adv.run+'-101'],boss=f.enemies.find(e=>e.type==='boss_archivist_of_silence');
 for(const e of f.enemies)e.sealed=e!==boss;
 s.x=boss.x;s.y=boss.y;s.adv.target=boss.id;s.adv.right='weapon_sword_iron';s.adv.durability[s.adv.right]=100;
 return {s,f,boss};
}
function strike(s){s.adv.cooldowns.weapon=0;s.energy=100;return ateImpacto(s,'av:light',E.dispatch);}
test('a supressão do Arquivista também oculta dano no retorno do golpe e no diário',()=>{
 const {s,f,boss}=arena();boss.hp=boss.maxHp=1000;
 assert.match(strike(s),/−\d+ PV/);
 boss.hp=501;boss.phase=2;
 const crossed=strike(s);assert.equal(boss.phase,3);
 assert.doesNotMatch(crossed,/\d+ PV/);assert.doesNotMatch(s.history[0].msg,/\d+ PV/);
 assert.ok(A.view(s).hiddenHUD.includes('damage'));
 const add={...boss,id:'reforco',type:'enemy_goblin_scrounger',boss:false,hp:1000,maxHp:1000,phase:1};
 f.enemies.push(add);s.adv.target=add.id;assert.doesNotMatch(strike(s),/\d+ PV/);
 s.adv.target=boss.id;boss.hp=1;assert.match(strike(s),/derrotado/);
 assert.deepEqual(A.view(s).hiddenHUD,[]);s.adv.target=add.id;assert.match(strike(s),/−\d+ PV/);
});
