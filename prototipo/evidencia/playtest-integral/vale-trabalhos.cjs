const fs=require('node:fs'),path=require('node:path'),root=path.resolve(__dirname,'../..'),D=require(root+'/aldeia-dados.js'),A=require(root+'/aldeia.js'),AV=require(root+'/aventura.js'),E=require(root+'/estado.js');require(root+'/mochila.js');
const names=['Semeadura','Rega','Colheita','Lenha','Pesca','Cuidado animal','Artesanato','Organização','Mineração'];
const data=[];
for(const [i,job] of names.entries()){
  const s=E.novo(),v=s.village;s.day=1;v.friend.npc_renko=3;v.herd.animal_chicken={fed:1,neglect:0,days:0,stock:0};v.homesBuilt=['coop'];s.bag.item_material_wood=4;s.bag.item_material_stone=2;
  if([1,2].includes(i))v.plots[0]={tilled:true,seed:'item_seed_wheat',age:i===2?3:0,watered:false,fert:false};
  function act(c){return E.dispatch(s,'v:'+c);}
  const before={inv:{...s.bag},p:{...v.plots[0]},water:v.water,feed:s.bag.item_animal_feed,pet:{...v.herd.animal_chicken},chest:{...v.chest}};
  act('companions:recruit:npc_renko');act('companions:job:'+i);act('bed:sleep');const changed={};for(const k of new Set([...Object.keys(s.bag),...Object.keys(before.inv)])){const delta=(s.bag[k]||0)-(before.inv[k]||0);if(delta)changed[k]=delta;}
  data.push({id:i,trabalho:job,amizade:v.friend.npc_renko,nivelAmizade:0,executado:v.companions.npc_renko===i,diferencaBolsa:changed,antes:{regador:before.water,solo:before.p,animal:before.pet,bau:before.chest},depois:{regador:v.water,solo:v.plots[0],animal:v.herd.animal_chicken,bau:v.chest}});
}
fs.writeFileSync(path.join(__dirname,'moradores-trabalhos.json'),JSON.stringify(data,null,2));
const controls=[];
for(const id of ['greenhouse','expansion']){
  const s=E.novo();s.gold=500;s.bag.item_material_wood=50;s.day=85;const start=s.gold;E.dispatch(s,'v:buildings:'+id);E.dispatch(s,'v:bed:sleep');
  const untilRain=()=>{let k=0;while(!['Chuva','Tempestade'].includes(s.village.weather)&&k++<40)E.dispatch(s,'v:bed:sleep');return k;};const wait=untilRain();
  controls.push({id,custo:start-s.gold,lotes:s.village.plots.length,esperaDias:wait,clima:s.village.weather,loteExternoMolhado:s.village.plots[0].watered,loteAdicionadoMolhado:s.village.plots[10].watered});
}
fs.writeFileSync(path.join(__dirname,'fazenda-obras-chuva.json'),JSON.stringify(controls,null,2));console.log(controls);
