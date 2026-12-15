'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
require('../aldeia');require('../mochila');
const E=require('../estado'),F=require('../feira-rural'),P=require('../procedencia');
const wheat='item_crop_wheat',gold=wheat+'_gold';
const cmd=(s,id)=>E.dispatch(s,'v:ruralOrders:'+id);
const sleep=s=>E.dispatch(s,'v:bed:sleep');
function give(s,item,n,bought=false){
  P.give(s,'bag',item,bought?P.purchased(n,12*n):P.plain('earned',n));
  s.bag[item]=(s.bag[item]||0)+n;
}
function order(s,id='renko',item=wheat){
  cmd(s,'accept:'+id);cmd(s,'deliver:'+id+':'+item);cmd(s,'confirm');
}
function reload(s){
  let raw;const slot={getItem:()=>raw,setItem:(_,value)=>raw=value};
  assert.ok(E.salvar(s,'teste',slot));return E.carregar('teste',slot);
}
test('pedido_renko · 6 trigos próprios valem 82 uma vez no D5',()=>{
  const s=E.novo();for(let i=0;i<3;i++)sleep(s);
  give(s,wheat,6);order(s);const before=s.gold;
  assert.equal(s.bag[wheat],undefined);assert.equal(s.village.fair.locked.total,82);
  const saved=reload(s);sleep(saved);
  assert.equal(saved.day,5);assert.equal(saved.gold,before+82);
  assert.equal(saved.village.fair.years[1].bonus,10);
  sleep(saved);assert.equal(saved.gold,before+82);
});
test('comprado · lote da loja ou transformado não ganha prêmio',()=>{
  const s=E.novo();give(s,wheat,6,true);order(s);
  assert.equal(s.village.fair.locked,null);assert.equal(s.bag[wheat],6);
  assert.equal(F.eligibleLots(s,wheat),0);
  const k='item_artisan_wool_cloth';
  P.give(s,'bag',k,[{kind:'derived',n:2,basis:12,cap:10}]);s.bag[k]=2;
  assert.equal(F.eligibleLots(s,k),0);
});
test('semana_fechada · pagamento atravessa a virada de D7 para D8',()=>{
  const s=E.novo();while(s.day<7)sleep(s);
  give(s,wheat,6);order(s);sleep(s);
  assert.equal(s.village.fair.week,2);assert.equal(s.village.fair.receipt,82);
  assert.equal(s.village.fair.paid,1);assert.equal(s.village.fair.chosen,'');
});
test('dupla_cesta · inscrição D63 persiste sem segunda doação da espécie',()=>{
  const s=E.novo();s.day=63;give(s,wheat,2);cmd(s,'exhibit:'+wheat);cmd(s,'donate');
  const saved=reload(s);cmd(saved,'exhibit:'+wheat);cmd(saved,'donate');
  assert.equal(saved.bag[wheat],1);
  saved.hour=18;cmd(saved,'result');cmd(saved,'result');
  assert.equal(saved.village.fair.exhibits.length,1);
  assert.equal(saved.village.fair.exhibits[0].points,15);
});
test('ultima_dourada · aviso e cancelamento sem perder a colheita',()=>{
  const s=E.novo();s.day=62;give(s,gold,1);cmd(s,'exhibit:'+gold);
  assert.match(F.actions(s).find(a=>a.id.endsWith(':donate')).detail,/Última colheita/);
  cmd(s,'keep');cmd(s,'donate');assert.equal(s.bag[gold],1);assert.equal(s.village.fair.entry,null);
});
test('ano_113 · troféu preservado, pagamento pela qualidade real e quadro novo',()=>{
  const s=E.novo(),f=s.village.fair;
  f.awards[7]=15;s.day=112;give(s,gold,6);give(s,wheat,6);sleep(s);
  assert.equal(f.awards[7],15);assert.deepEqual(Object.keys(f.years),['1','2']);
  assert.equal(f.offers[1].minimum,5);
  const id=f.offers[1].id;cmd(s,'accept:'+id);
  assert.equal(F.quoteDelivery(s,id,wheat),null);
  cmd(s,'deliver:'+id+':'+gold);cmd(s,'confirm');assert.equal(f.locked.total,154);
  assert.equal(s.bag[wheat],6);assert.equal(F.valid(s.village),true);
  const saved=reload(s);sleep(saved);assert.equal(saved.village.fair.years[2].orders,1);
  cmd(saved,'decor:crest');cmd(saved,'decor:crest');
  assert.deepEqual(saved.village.fair.decor,['crest']);assert.equal(saved.village.fair.years[2].purchases,80);
});
test('sem_evento · Luas e Torneio não aceitam itens de mostra rural',()=>{
  const s=E.novo();give(s,wheat,6);
  for(const [d,event] of Object.entries(AldeiaDados.festivals))if(/luas|torneio/.test(event.id)){
    s.day=Number(d);assert.ok(!F.actions(s).some(a=>a.id.includes(':exhibit:')));
  }
});
test('especialista · seis entregas com duas modalidades ou doze sem feira',()=>{
  const f=E.novo().village.fair;f.years[1].orders=6;assert.equal(F.specialist(f),false);
  f.awards={7:15,63:45};assert.ok(F.specialist(f));
  f.awards={};f.years[1].orders=12;assert.ok(F.specialist(f));
});
test('ofertas especiais · identificadores de criação e de tear em uso',()=>{
  const s=E.novo(),v=s.village;
  v.herd={'animal_chicken#2':{}};assert.equal(F.offers(s,1)[1].id,'eiran');
  v.herd={animal_goat:{}};v.homesBuilt.push('cheese');assert.equal(F.offers(s,1)[1].id,'cheese');
  v.herd={animal_sheep:{}};v.machines=['cloth'];assert.equal(F.offers(s,1)[1].id,'hess');
  assert.equal(F.offers(s,1)[1].item,'item_artisan_wool_cloth');
});
