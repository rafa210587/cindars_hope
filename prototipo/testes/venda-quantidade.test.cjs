'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
require('../mochila.js');const V=require('../aldeia.js'),E=require('../estado.js');
const crop='item_crop_wheat',key='item_key_nymirian_engraving';
function shop(){const s=E.novo();V.preview(s,'shops','shop_mella');s.village.marketTab='sell';s.bag={[crop]:12,[key]:1};s.gold=30;return s;}
function quote(s,channel='sell'){return V.actions(s,'market').find(a=>a.id==='v:market:'+channel+':'+crop);}
const order=(row,n)=>[row.id,n,row.sale.unit,row.sale.shop].join(':');
test('venda parcial, unitária e do restante usam o preço por unidade, saldo corrente e número real de colheitas',()=>{
  const s=shop(),r=quote(s),sold=s.village.sales,stock=JSON.stringify(s.village.stock),unit=r.sale.unit;
  assert.equal(r.sale.available,12);E.dispatch(s,order(r,5));assert.equal(s.bag[crop],7);assert.equal(s.gold,30+5*unit);
  s.gold+=17;E.dispatch(s,r.id);assert.equal(s.bag[crop],6);
  E.dispatch(s,order(quote(s),6));assert.equal(s.bag[crop],undefined);assert.equal(s.gold,47+12*unit);
  assert.equal(s.village.sales,sold+12);assert.equal(JSON.stringify(s.village.stock),stock);
  E.dispatch(s,order(r,5));assert.equal(s.gold,47+12*unit);
});
test('cotação desatualizada e quantidade inválida preservam moedas e itens nas duas modalidades',()=>{
  const s=shop(),row=quote(s);
  for(const n of [0,1.5,-1,'Infinity',13])E.dispatch(s,order(row,n));
  E.dispatch(s,order(row,4).replace(':'+row.sale.unit+':',':999:'));
  E.dispatch(s,order(row,4).replace(crop,key));assert.equal(s.gold,30);assert.equal(s.bag[key],1);
  s.bag[crop]=2;E.dispatch(s,order(row,4));assert.equal(s.bag[crop],2);
  s.hour=2;E.dispatch(s,order(row,2));assert.equal(s.gold,30);
  s.hour=11;s.scene='town';s.village.activeCounter=null;s.village.shop='shop_seeds_tools';Object.assign(s,require('../enderecos-cidade').feira);
  E.dispatch(s,order(row,2));assert.equal(s.gold,30);
  s.village.flags.license=true;const stall=quote(s,'stall');E.dispatch(s,order(stall,2));assert.equal(s.gold,30+2*stall.sale.unit);
  assert.equal(s.bag[crop],undefined);assert.equal(s.bag[key],1);
});
