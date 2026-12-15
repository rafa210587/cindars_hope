'use strict';
const assert=require('node:assert/strict');
const {campanha}=require('./safras-progressivas.cjs');
const rocks=require('../afloramentos');
const results=[];
for(const plan of ['galinheiro','cobre comprado','cobre da encosta','galinheiro e cobre','galinheiro e picareta']){
  const coop=plan.includes('galinheiro'),pick=plan.endsWith('picareta'),order=plan!=='galinheiro';
  const own=order&&plan!=='cobre comprado',cost=pick?40:own?160:220;
  let ordered=0,delivered=0,mined=0;
  const run=campanha(plan,{dias:28,opcoes:{projetos:coop?['coop']:[],metaGalinheiro:0},
    antes(s,row,act){
      if(!own||mined>=(pick?2:3)||rocks.read(s,'copper').ready)return;
      const {x,y}=s;
      const site=rocks.read(s,'copper');s.x=site.px/1500;s.y=site.py/1000;
      act('outcrop:copper');act('outcrop:copper');
      assert.equal(s.bag.item_material_copper_ore,++mined);
      Object.assign(s,{x,y});
    },
    aposCampo(s,row,act){
      if(!order||ordered||s.gold<cost+65||own&&mined<(pick?2:3))return;
      const before=s.gold;
      if(pick){
        const msg=Estado.dispatch(s,'av:pick');assert.equal(s.adv.pick,2,msg);
        row.acoes.push('av:pick');row.custos+=before-s.gold;
        delivered=s.day;
      }else act('tools:water:1:'+(own?'ore':'full'),'ferramentas');
      assert.equal(before-s.gold,cost);ordered=s.day;
    },
    observar(s){
      if(!delivered&&s.village.tools?.water===1)delivered=s.day;
    }
  });
  if(order)assert.ok(delivered,plan);
  if(coop)assert.ok(run.obras.coop,plan);
  results.push({plan,galinheiro:run.obras.coop?.entrega,primeiroPedido:ordered||undefined,entrega:delivered||undefined,cobre:mined,vigor:run.resumo.vigor,saldo:run.resumo.ouro});
}
console.table(results);
