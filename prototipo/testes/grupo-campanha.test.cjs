'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const village=require('../aldeia.js'),av=require('../aventura.js'),state=require('../estado.js');
const group=require('../grupo-campanha.js');
const ids=['npc_renko','npc_liora','npc_brumdar','npc_alaric'];
const key=ids[0],act=(s,cmd)=>village.act(s,'v:companions:'+cmd);
const gear={id:'weapon_bow_steel',armor:'item_armor_light_leather',neck:'item_acc_amulet_kanthor',shield:'',cape:'cape_3',element:'fire'};
function recruit(s,id=key){
 s.village.friend[id]=10;
 act(s,'recruit:'+id);act(s,'follow:'+id);
}
test('convite a partir de 10, três vagas, sem duplicar e sem perder trabalho ao retornar',()=>{
 const s=state.novo(),v=s.village;
 v.friend[key]=9;act(s,'recruit:'+key);assert.equal(v.companions[key],undefined);
 for(const id of ids)recruit(s,id);
 assert.deepEqual(v.party,ids.slice(0,3));
 act(s,'focus:'+key);act(s,'follow:'+key);act(s,'job:3');
 assert.equal(v.party.length,3);
 const wood='item_material_wood',before=s.bag[wood]||0;
 village.act(s,'v:bed:sleep');assert.equal(s.bag[wood]||0,before);
 act(s,'stay:'+key);village.act(s,'v:bed:sleep');
 assert.equal(s.bag[wood],before+2);assert.equal(v.companions[key],3);
});
test('save da campanha preserva grupo e peças, rejeita conjunto incompatível sem corromper o anterior',()=>{
 const s=state.novo(),v=s.village,storage={getItem(){return this.raw??null},setItem(k,value){this.raw=value}};
 delete v.party;assert.ok(state.salvar(s,'campanha',storage));
 assert.deepEqual(state.carregar('campanha',storage).village.party,[]);
 village.init(s);recruit(s);
 assert.equal(group.equip(v,ids[1],gear),false);
 assert.ok(group.equip(v,key,gear));
 assert.equal(group.equip(v,key,{...gear,shield:'item_shield_round_iron'}),false);
 assert.ok(state.salvar(s,'campanha',storage));
 v.outfits[key].armor='invalida';assert.equal(state.salvar(s,'campanha',storage),false);
 const copy=state.carregar('campanha',storage);
 assert.deepEqual(copy.village.party,[key]);assert.deepEqual(copy.village.outfits[key],gear);
 assert.deepEqual(copy.bag,s.bag);
});
test('caminha atrás do herói e reaparece na nova cena sem gravar poses',()=>{
 const s=state.novo();recruit(s);
 const m=group.members(s)[0],x=s.x;
 for(let i=0;i<60;i++){s.x+=.001;group.advance(s,.02,1,()=>true);}
 assert.ok(m.x>x&&m.x<s.x);assert.ok(m.stride>0);
 s.scene='town';s.x=.2;assert.equal(group.members(s)[0].x,.2);
 assert.deepEqual(s.village.party,[key]);
});
function cave(){
 const s=state.novo();recruit(s);group.equip(s.village,key,gear);s.scene='cave';
 const e={id:'bat',type:'enemy_cave_bat',hp:1,maxHp:1,x:s.x+.032,y:s.y,stun:100};
 const rows=Array(64).fill('.'.repeat(96));
 s.adv.visited['1-1']={depth:1,layout:1,enemies:[e],nodes:[],sites:[],terrain:{mine:{rows,cell:16},formations:[]}};
 return {s,e,rows};
}
test('disparo tem preparação, derruba o inimigo e concede o abate uma vez',()=>{
 const {s,e}=cave();av.tick(s,.1);
 assert.equal(e.hp,1);assert.equal(group.members(s)[0].attack.action,'shot');
 for(let i=0;i<25;i++)av.tick(s,.1);
 assert.equal(e.hp,0);assert.equal(s.adv.kills[e.type],1);assert.ok(s.xp>0);
});
test('ignora inimigo selado, neutro ou atrás da parede e cancela impacto se o alvo ficar protegido',()=>{
 for(const kind of ['parede','selado','neutro','impacto']){
   const {s,e,rows}=cave();
   if(kind==='impacto')av.tick(s,.1);
   if(kind==='parede')rows[38]=rows[38].slice(0,49)+'#'+rows[38].slice(50);
   else if(kind==='neutro'){e.type='enemy_silence_warden';s.village.flags.warden_peaceful_forever=true;}
   else e.sealed=true;
   for(let i=0;i<10;i++)av.tick(s,.1);
   assert.equal(e.hp,1,kind);
 }
});

test('a primeira conversa dá um ponto e a prévia do minério confere com o presente diário e o aniversário',()=>{
 for(const day of [1,37]){
   const s=state.novo();s.day=day;s.hour=10;
   const place=RotinasCidade.plan(s,key).place;
   if(place.startsWith('House_')){s.scene='town';village.act(s,'v:enter:'+place);}
   else s.scene=place;
   s.village.chosen=key;
   for(let i=0;i<2;i++)village.act(s,'v:residents:talk');
   assert.equal(s.village.friend[key],1);
   s.bag.item_material_iron_ore=2;
   const row=village.actions(s,'residents').find(r=>r.id==='v:residents:gift');
   const points=day===1?6:12;
   assert.ok(row.detail.includes('+'+points));
   for(let i=0;i<2;i++)village.act(s,row.id);
   assert.equal(s.bag.item_material_iron_ore,1);
   assert.equal(s.village.friend[key],points+1);
 }
});
