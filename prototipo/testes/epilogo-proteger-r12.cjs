'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const A=require('../aventura'),E=require('../estado'),M=require('../mochila'),V=require('../aldeia'),P=require('../procedencia');
const water='item_consumable_agua_viva';
function reload(s){
 const copy=JSON.parse(JSON.stringify(s));let raw=null;
 const store={getItem:()=>raw,setItem:(_,v)=>{raw=v;}};
 assert.ok(E.salvar(copy,'teste',store));
 const loaded=E.carregar('teste',store);assert.ok(loaded);return loaded;
}
function prepared(){
 const s=E.novo();A.preset(s,'av-end');s.mana=5;s.hunger=20;
 E.dispatch(s,'av:ending:protect');E.dispatch(s,'av:confirmEnding');E.dispatch(s,'av:ithryndor');
 return s;
}
const full=prepared(),stone='item_material_stone',qty=M.item(stone).stack;
full.bag={[stone]:qty*full.pack.length};full.pack=Array.from({length:full.pack.length},()=>({id:stone,n:qty}));P.create(full);
const msg=E.dispatch(full,'av:aftermath');assert.match(msg,/Mochila cheia/);
assert.equal(full.mana,5);assert.notEqual(full.adv.epilogueDay,full.day);assert.equal(full.bag[water]||0,0);
let s=prepared();
assert.ok(s.adv.ending==='protect'&&s.adv.branchDone);
const day=s.day,maxMana=A.limits(s).mana,prior=s.bag[water]||0;
E.dispatch(s,'av:aftermath');assert.equal(s.mana,maxMana);assert.equal(s.bag[water],prior+1);
const lot=s.origin.stores.bag[water];assert.deepEqual([...new Set(lot.map(v=>v.kind))],['earned']);
s=reload(s);assert.ok(A.actions(s,'shrine').find(v=>v.id==='av:aftermath').disabled);
E.dispatch(s,'av:aftermath');assert.equal(s.bag[water],prior+1);
const before=s.hunger;s.fatigue=63;s.hp=11;
E.dispatch(s,'pack:food:'+water);
assert.equal(s.hunger-before,20);assert.equal(s.fatigue,23);assert.equal(s.hp,A.limits(s).hp);assert.equal(s.bag[water]||0,prior);
E.dispatch(s,'v:bed:sleep');assert.equal(s.day,day+1);s.mana=1;E.dispatch(s,'av:aftermath');
assert.equal(s.bag[water],prior+1);assert.equal(s.mana,maxMana);s=reload(s);
assert.ok(s.adv.branchDone&&s.adv.epilogueDay===s.day);
console.log(JSON.stringify({scenario:'Bancada isolada, escolha Proteger confirmada na Fonte',branchDone:s.adv.branchDone,waterFirstReward:1,manaBefore:5,manaAfter:maxMana,origin:'earned',sameDayAfterReload:0,consumedWater:1,hungerRestored:20,hpBefore:11,hpAfter:A.limits(s).hp,fatigueBefore:63,fatigueAfter:23,nextDayReward:1,fullBag:{message:msg,waterDelivered:0,benefitSpent:false,manaChanged:false}},null,2));
