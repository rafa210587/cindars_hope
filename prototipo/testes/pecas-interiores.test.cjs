'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
require('../mundo-dados');
require('../interiores-programa');
const mundo=require('../mundo');
for(const id of ['oficios','moradias','servicos'])require('../exclusivos-'+id);
require('../pecas-interiores');

test('os desenhos exclusivos correspondem às peças reais e as ações têm aproximação livre',()=>{
 const houses=new Set();
 let count=0,actions=0;
 for(const group of [ExclusivosOficios,ExclusivosMoradias,ExclusivosServicos]){
   for(const [id,catalog] of Object.entries(group.catalog)){
     const house='House_'+id,s={scene:'interior',house};
     const geo=mundo.interiorGeo(s),spots=mundo.interiorSpots(s);
     houses.add(house);
     for(const name of Object.keys(catalog)){
       const p=geo.furniture.find(p=>p.name===name);
       assert.ok(p,house+' '+name);
       assert.equal(PecasInteriores.pack(house,p),group);
       count++;
     }
     for(const name of Object.keys(geo.program.actions||{})){
       const spot=spots.find(p=>p.furniture===name);
       assert.ok(spot&&mundo.collision('interior:'+house,spot.x,spot.y),house+' '+name);
       assert.ok(catalog[name]||name.startsWith('GuestBed_'),name);
       actions++;
     }
   }
 }
 assert.deepEqual([...houses].sort(),Object.keys(InterioresMundo).sort());
 assert.equal(count,154);
 assert.equal(actions,29);
});

test('a cabeceira ocupa o rodapé e os pés ficam acima da divisória',()=>{
 let beds=0;
 for(const house of Object.keys(InterioresMundo)){
   const g=mundo.interiorGeo({house});
   for(const p of g.furniture.filter(p=>p.sprite==='bed')){
     const room=g.rectangles.find(r=>r.id===p.room);
     if(room.t===g.frame.t)assert.ok(g.windows.every(w=>Math.abs(w.x-p.x)>=65),p.name+' × janela');
     const base=(p.y-room.t)*.86;
     assert.ok(base>=54&&base<=58,p.name);
     assert.ok((room.b-p.y)*.86>=46,p.name);
     beds++;
   }
 }
 assert.equal(beds,32);
});
