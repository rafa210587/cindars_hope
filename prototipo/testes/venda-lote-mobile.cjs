'use strict';
const fs=require('node:fs');
module.exports=async function({c,viewport,load,evaluate,click,label,press,until,capture,assert,errors}){
  const dir='prototipo/evidencia/pos-correcoes/',original=JSON.parse(fs.readFileSync(dir+'campanha-45-r2/partida-final.json')),id='item_material_leather',log=[];
  await viewport(360,800);await evaluate('Estado.salvar('+JSON.stringify(original)+',"teste")');
  async function resume(){await click('#secondary');await label('Retomar a última cópia de teste');}
  async function map(n){if(await evaluate('!document.querySelector("#shade").hidden'))await click('#close');await press('m','KeyM');await label(n);}
  const state=()=>evaluate("Estado.carregar('teste')");
  const leatherSlots=s=>s.pack.flatMap((slot,index)=>slot?.id===id?[{index,amount:slot.n}]:[]);
  const stack=index=>'.market-sale [data-sale-slot="'+index+'"]';
  async function enterMarket(){
    if((await state()).scene==='farm')await map('Cindar’s Hope');
    await map('Mercado');await until("!document.querySelector('#shade').hidden&&document.querySelector('#shade').dataset.panel==='market'");
    if(await evaluate("!!document.querySelector('.market-sale')"))return;
    if(!await evaluate('document.querySelector("#panelBody").innerText.includes("Vender da mochila")')&&
      !await evaluate('document.querySelector("#panelBody").innerText.includes("Ver mercadorias")'))await label('Banca de mantimentos');
    if(await evaluate('document.querySelector("#panelBody").innerText.includes("Vender da mochila")'))await label('Vender da mochila');
    await until('!!document.querySelector(".market-sale")');
  }
  await resume();await enterMarket();
  const base=await state(),quantity=base.bag[id];
  const unit=await evaluate("Aldeia.actions(Estado.carregar('teste'),'market').find(r=>r.id==='v:market:sell:item_material_leather').sale.unit");
  const first=leatherSlots(base).find(slot=>slot.amount>=40);
  assert.ok(first,'A cópia histórica contém uma pilha com pelo menos 40 couros');
  const selector=stack(first.index);
  await evaluate('document.querySelector('+JSON.stringify(selector+' input')+').select()');
  await c('Input.insertText',{text:'40'});
  const previewText=()=>evaluate("document.querySelector('.sale-receipt').innerText");
  const verifyGold=async n=>assert.equal(await evaluate("document.querySelector('.sale-receipt .market-receipt dd').innerText.replace(/[^0-9]/g,'')"),String(n));
  let preview=await previewText();await verifyGold(40*unit);
  const rect=await evaluate('(()=>{const e=document.querySelector('+JSON.stringify(selector)+');e.scrollIntoView({block:"center"});const r=e.getBoundingClientRect();return [r.left,r.right,innerWidth]})()');
  assert.ok(rect[0]>=0&&rect[1]<=rect[2]);await capture('pos-correcoes/venda-lote-360');log.push({quantity:40,preview});
  await click('#market-sell-confirm');let after=await state();assert.equal(after.bag[id],quantity-40);assert.equal(after.gold,base.gold+40*unit);
  await load();await resume();await enterMarket();after=await state();assert.equal(after.bag[id],quantity-40);
  for(const slot of leatherSlots(after))await click(stack(slot.index)+' button[aria-label^="Vender toda a pilha"]');
  preview=await previewText();await verifyGold((quantity-40)*unit);log.push({quantity:quantity-40,preview});
  await click('#market-sell-confirm');await load();await resume();const end=await state();
  assert.equal(end.gold,base.gold+quantity*unit);assert.equal(end.bag[id],undefined);assert.deepEqual(end.village.stock,base.village.stock);assert.deepEqual(errors,[]);
  fs.writeFileSync(dir+'venda-lote-360.json',JSON.stringify({viewport:[360,800],source:'cópia integral R2 no slot teste',quantity,unit,initialGold:base.gold,finalGold:end.gold,log},null,2));
};
