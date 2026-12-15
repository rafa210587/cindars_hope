// Estudo de projeto. Não altera a campanha nem aprova valores de balanceamento.
'use strict';
const assert=require('node:assert/strict');
for(const mod of ['aldeia','mochila','aventura','marcas','estado','pastagem','fazenda-visual','arvores-rurais','terreno-livre'])require('../'+mod);
function space(expanded){
  const s=Estado.novo(),v=s.village,free=new Set();
  if(expanded){
    v.homesBuilt.push('expansion');
    for(let slot=0;slot<4;slot++)v.plots.push({...v.plots[0],zone:'expansion',slot});
  }
  for(let y=24;y<1000;y+=24)for(let x=32;x<1500;x+=32){
    s.x=x/1500;s.y=(y+20)/1000;
    const q=TerrenoLivre.preview(s,'hoe',x,y);
    if(q.create&&!q.reason)free.add([x,y].join());
  }
  let max={area:0},layouts=0;
  for(const pos of free){
    const [x,y]=pos.split(',').map(Number);
    for(let w=1;w<=46;w++){
      let h=0;
      while(Array.from({length:w},(_,i)=>free.has([x+32*i,y+24*h].join())).every(Boolean))h++;
      if(!h)break;
      if(w*h>max.area)max={area:w*h,x,y,w,h};
      if(w===6&&h>=5)layouts++;
    }
  }
  return {expanded,candidates:free.size,max,layouts};
}
const land=[space(false),space(true)];
const routes=['base','intensivo','expansion','pasto','racao','norte','externo'].map(route=>{
  const r=require('./temporada-livre.cjs')(require('./temporada-fazenda.cjs'),route,28);
  const a=r.diario.flatMap(d=>d.acoes),uses=a.filter(id=>id==='v:plots:water').length;
  assert.equal(r.diario[0].abertura,100);
  assert.equal(r.dia,29);
  return {route,gold:r.ouro,energy:r.totais.vigor,uses,actual:a.filter(id=>id==='v:water:fill').length,
    projected:[5,10,20,35,50].map(n=>Math.max(0,Math.ceil(uses/n)-1))};
});
const ores=Object.entries(require('../aventura-dados').ores).map(([id,o])=>[id,o.item,o.tier,o.hits]);
console.log(JSON.stringify({land,routes,ores},null,2));
