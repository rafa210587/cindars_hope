'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const E=require('../estado'),A=require('../aldeia'),C=require('../cultivos-rurais'),items=require('../itens-vaalara');
require('../mochila');require('../fazenda-visual');
const act=(s,k)=>E.dispatch(s,'v:'+k);
function reload(s,mem){
  assert.ok(E.salvar(s,'teste',mem));
  return E.carregar('teste',mem);
}
for(const [key,cost,days,value] of [['snow_radish',6,3,10],['winter_leek',12,5,20],['ember_berry',24,8,24]]){
  const seed='item_seed_'+key,output='item_crop_'+key;
  test('Gelo · compra, plantio, salvamento, colheita e remessa de '+key,()=>{
    let raw;
    const mem={getItem:()=>raw,setItem:(_,x)=>raw=x};
    let s=E.novo();s.scene='town';s.hour=10;
    const gold=s.gold;
    act(s,'market:buy:'+seed);assert.equal(s.gold,gold);
    s.day=s.village.lastDay=85;
    const listing=A.actions(s,'market').find(a=>a.id==='v:market:buy:'+seed&&!a.disabled);
    assert.equal(listing.offer.item,seed);
    assert.equal(listing.offer.price,cost);
    act(s,'market:buy:'+seed);assert.equal(s.gold,gold-cost);
    s.scene='farm';act(s,'plots:till');act(s,'plots:seed:'+seed);
    s=reload(s,mem);const plot=s.village.plots[0];
    assert.equal(plot.seed,seed);
    assert.equal(A.cropDays(seed),days);
    for(let i=0;i<=days+1&&plot.age<days;i++){
      if(!s.village.water){s.x=.663;s.y=.646;act(s,'water:fill');}
      if(!plot.watered)act(s,'plots:water');
      act(s,'bed:sleep');
    }
    assert.equal(plot.age,days);
    act(s,'plots:harvest');assert.equal(s.bag[output],2);
    if(key==='ember_berry'){assert.equal(plot.age,4);assert.equal(plot.seed,seed);}
    else assert.equal(plot.seed,null);
    act(s,'shipping:put:'+output);
    assert.equal(A.pendingShipment(s),value);
    const before=s.gold;act(s,'bed:sleep');assert.equal(s.gold,before+value);
    assert.equal(reload(s,mem).bag[output],1);
  });
  test('Gelo · crescimento e movimento em pixel art de '+key,()=>{
    for(const id of [seed,output,output+'_silver',output+'_gold']){
      assert.equal(items.name(id),AldeiaDados.items[id].name);
      assert.match(items.icon(id),/^data:image\/svg\+xml,/);
      assert.equal(items.position(id),'0% 0%');
    }
    assert.notEqual(items.icon(seed),items.icon(output));
    function render(age,t){
      const pixels=[];
      C.drawCrop({fillRect(x,y,w,h){
        assert.ok([x,y,w,h].every(Number.isInteger)&&w>0&&h>0);
        assert.ok(x>=-16&&x+w<=16&&y>=-32&&y+h<=8);
        pixels.push([x,y,w,h,this.fillStyle]);
      }},{age,seed},0,0,t);
      assert.ok(pixels.length);return pixels;
    }
    assert.notDeepEqual(render(0,0),render(1,0));
    assert.notDeepEqual(render(1,0),render(days,0));
    assert.notDeepEqual(render(days,0),render(days,.8));
  });
}
