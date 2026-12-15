'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const E=require('../estado'),A=require('../aldeia');require('../mochila');require('../fazenda-visual');
const act=(s,k)=>E.dispatch(s,'v:domestic:'+k);
test('geladeira usa primeiro a mochila, não cozinha da rua e não duplica porções',()=>{
 const s=E.novo(),v=s.village,k='item_crop_wheat';v.homesBuilt.push('kitchen');
 s.bag[k]=1;v.chest[k]=3;
 act(s,'cook:recipe_bread');assert.equal(v.jobs.length,0);
 s.x=1000/1500;s.y=.25;const msg=act(s,'cook:recipe_bread');
 assert.equal(v.jobs.length,1,msg);assert.equal(s.bag[k]||0,0);assert.equal(v.chest[k],2);
 act(s,'cook:recipe_bread');assert.equal(v.chest[k],2);
 act(s,'take');act(s,'take');assert.equal(s.bag.item_consumable_food_bread,1);assert.equal(v.archive.recipes[0],'recipe_bread');
});
test('banho limitado ao espaço, hora, vigor e dia',()=>{
 const s=E.novo(),v=s.village;v.homesBuilt.push('houseSuite');v.home.roomId='houseSuite';v.anexo='houseSuite';
 s.hour=23.5;s.energy=80;act(s,'bath');assert.equal(s.energy,80);
 s.hour=14;act(s,'bath');assert.equal(s.energy,95);assert.equal(s.hour,14.5);act(s,'bath');assert.equal(s.energy,95);
});
