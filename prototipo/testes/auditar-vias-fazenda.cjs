'use strict';
const assert=require('node:assert/strict');
require('../mundo-dados.js');
const world=require('../mundo.js'),farm=require('../fazenda-visual.js'),aldeia=require('../aldeia.js');
const state={scene:'farm',day:1,hour:9,energy:100,bag:{},gold:0};
aldeia.init(state);
let percursos=0,amostras=0;
function percorrer(scene,origem,alvo){
  const nome=origem.label+' → '+alvo.label;
  const passos=world.path(scene,origem,alvo);
  assert.deepEqual(passos.at(-1),{x:alvo.x,y:alvo.y},nome);
  let anterior=origem;
  for(const passo of passos){
    const dx=passo.x-anterior.x,dy=passo.y-anterior.y;
    const n=Math.max(1,Math.ceil(Math.hypot(dx*1536,dy*1024)));
    for(let i=0;i<=n;i++){
      const x=anterior.x+dx*i/n,y=anterior.y+dy*i/n;
      assert.ok(world.collision(scene,x,y),nome+' em '+[x*1500,y*1000]);
      amostras++;
    }
    anterior=passo;
  }
  percursos++;
}
const destinos=farm.spots(state,world.places.farm);
for(let i=1;i<state.village.plots.length;i++)destinos.push(farm.location(i,state));
for(const a of destinos)for(const b of destinos)if(a!==b)percorrer('farm',a,b);
console.log(percursos+' trajetos entre '+destinos.length+' destinos da fazenda inicial.');
for(const obras of [['greenhouse','expansion'],['expansion','greenhouse']]){
  state.village.homesBuilt=obras;
  for(let i=10;i<18;i++){
    const parcela=farm.location(i,state);
    const acesso=farm.room(parcela)?farm.entries.greenhouse:world.places.farm.find(p=>p.area==='water');
    percorrer('farm',acesso,parcela);percorrer('farm',parcela,acesso);
  }
}
for(const id of ['bed','chest','farmLetter']){
  const movel=farm.innerTarget(id);
  percorrer('farm-open',farm.entries.farmhouse,movel);percorrer('farm-open',movel,farm.entries.farmhouse);
}
console.log(percursos+' trajetos no total, incluindo casa e as duas ordens de construção. '+amostras+' amostras de piso livres.');
