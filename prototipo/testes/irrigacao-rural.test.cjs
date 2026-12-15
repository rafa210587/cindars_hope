'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const A=require('../aldeia'),E=require('../estado'),I=require('../irrigacao-rural'),T=require('../terreno-livre');
const act=(s,id)=>E.dispatch(s,'v:irrigation:'+id);
function piece(v,kind,x,y,stock=0){
  const net=v.irrigation,p={id:net.nextId++,kind,area:'farm',x,y,stock,lastUse:0};
  if(kind==='tank')p.outlet='well';
  net.pieces.push(p);return p;
}
const plot=(v,x,y)=>v.plots.push({zone:'free',x,y,seed:null,tilled:true,watered:false,age:0,fert:false});
test('instalação, retirada e reinstalação preservam preço, reserva e célula',()=>{
  const s=E.novo(),v=s.village;s.x=640/1500;s.y=.312;s.gold=300;
  act(s,'place:simple:full:640:312');assert.equal(s.gold,0);
  assert.ok(T.preview(s,'hoe',640,312).reason);
  act(s,'fill:1');assert.equal(v.water,1);act(s,'remove:1');act(s,'remove:1');
  assert.equal(v.irrigation.stored.length,1);assert.equal(v.irrigation.pieces.length,0);
  assert.equal(T.preview(s,'hoe',640,312).reason,'');
  act(s,'place:simple:stored:640:312');assert.equal(v.irrigation.pieces[0].stock,4);
  for(const [x,y] of [[608,312],[640,288],[672,312],[640,336]])plot(v,x,y);
  E.dispatch(s,'v:bed:sleep');assert.ok(v.plots.slice(-4).every(p=>p.watered));assert.equal(v.irrigation.pieces[0].stock,0);
  assert.equal(I.valid(v),true);
});
test('anel_seco · dois aspersores com sobreposição consomem uma medida, depósito antes da cisterna',()=>{
  const s=E.novo(),v=s.village;
  const h=piece(v,'simple',608,312,1),t=piece(v,'tank',640,288,9);
  piece(v,'simple',672,312);piece(v,'channel',672,288);piece(v,'pump',608,288);
  plot(v,640,312);
  assert.equal(I.components(v.irrigation).length,1);
  I.dawn(s);assert.equal(h.stock,0);assert.equal(t.stock,9);
  v.plots.at(-1).watered=false;I.dawn(s);assert.equal(v.plots.at(-1).watered,false);
  s.day++;I.dawn(s);assert.equal(t.stock,8);
  s.day++;v.weather='Chuva';I.dawn(s);assert.equal(t.stock,28);
  s.day++;v.weather='Tempestade';I.dawn(s);assert.equal(t.stock,40);
});
test('vazão de uma bomba não passa de 32 em rede com ciclo',()=>{
  const s=E.novo(),v=s.village;
  v.plots=[];
  piece(v,'pump',608,288);
  for(const x of [640,672,704,736,768,800,832]){
    piece(v,x===640||x===800?'arcane':'channel',x,288);
  }
  for(const x of [672,704,736])piece(v,'channel',x,264);
  for(let x=576;x<=864;x+=32)for(let y=240;y<=336;y+=24)if(!I.occupied(s,x,y))plot(v,x,y);
  I.dawn(s);assert.equal(v.plots.filter(p=>p.watered).length,32);
  assert.ok(v.irrigation.pieces.some(p=>p.shortage>0));
  v.irrigation.pieces.push({...v.irrigation.pieces[0]});assert.equal(I.valid(v),false);
});
test('chuva na sede não substitui depósito na estufa',()=>{
  const s=E.novo(),v=s.village;
  v.weather='Chuva';v.homesBuilt.push('greenhouse');
  for(let slot=0;slot<4;slot++)v.plots.push({zone:'greenhouse',slot,seed:null,tilled:true,watered:false,age:0});
  const p=piece(v,'iron',1184,240,1);p.area='greenhouse';
  I.dawn(s);assert.equal(v.plots.filter(p=>p.watered).length,1);assert.equal(p.stock,0);
  assert.deepEqual([p.room,p.x,p.y],[0,736,456]);
});
test('aspersores de alas diferentes com coordenadas iguais irrigam somente seus próprios vasos',()=>{
  const s=E.novo(),v=s.village;v.homesBuilt.push('greenhouse');v.buildingLevels.greenhouse=3;
  ProjetosRurais.completeGlass(v);for(const p of v.plots)p.tilled=true;
  for(const room of [0,2])Object.assign(piece(v,'iron',736,456,8),{area:'greenhouse',room});
  v.weather='Chuva';v.farmArea='south';assert.ok(I.valid(v));
  I.dawn(s);const slots=v.plots.filter(p=>p.watered).map(p=>p.slot);
  assert.deepEqual(slots,[0,1,2,3,4,5,6,7,16,17,18,19,20,21,22,23]);
  assert.equal(I.components(v.irrigation).length,2);
  v.irrigation.pieces[1].room=0;assert.equal(I.valid(v),false);
});
