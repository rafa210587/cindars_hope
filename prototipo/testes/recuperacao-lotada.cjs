'use strict';
const fs=require('node:fs');
module.exports=async function({load,evaluate,assert,errors}){
  const initialCampaign=await evaluate("localStorage.getItem('cindars-hope.web.v1.campanha')");
  await evaluate(`(()=>{
    const s=Estado.novo();Aventura.preset(s,'av-death');Estado.dispatch(s,'av:respawn');
    const extras=Object.keys(AldeiaDados.items).filter(id=>/^item_(armor|weapon)_/.test(id)&&!s.adv.corpse.items[id]).slice(0,39);
    s.bag=Object.fromEntries(extras.map(id=>[id,1]));
    s.bag.item_material_stone=1;s.pack=Array(40).fill(null);Mochila.sync(s);
    return Estado.salvar(s,'teste');
  })()`);
  const stages=[];
  async function action(name,id){
    const row=await evaluate(`(()=>{
      const s=Estado.carregar('teste');const message=${id?'Estado.dispatch(s,'+JSON.stringify(id)+')':"''"};
      if(${!!id})Estado.salvar(s,'teste');
      return {message,gold:s.gold,occupied:s.pack.filter(Boolean).length,stone:s.bag.item_material_stone,
        corpse:s.adv.corpse,bag:{...s.bag},pending:{...s.deliveries}};
    })()`);
    stages.push({name,...row});return row;
  }
  const before=await action('Fixture no slot de teste');
  assert.equal(before.occupied,40);assert.equal(before.gold,0);
  const paid=await action('Recuperação na Fonte por 50 moedas','av:recoverPaid');
  assert.equal(paid.gold,before.corpse.gold-50);assert.equal(paid.corpse,null);
  assert.equal(paid.stone,1+before.corpse.items.item_material_stone);
  const queued=Object.keys(paid.pending)[0];assert.ok(queued);
  for(const [id,n] of Object.entries(before.corpse.items)){
    assert.equal((paid.bag[id]||0)-(before.bag[id]||0)+(paid.pending[id]||0),n,id);
  }
  await load();const resumed=await action('Após recarregar o navegador');
  assert.equal(resumed.gold,paid.gold);assert.deepEqual(resumed.pending,paid.pending);
  const duplicate=await action('Segundo pedido de recuperação','av:recoverPaid');
  assert.equal(duplicate.gold,paid.gold);assert.deepEqual(duplicate.pending,paid.pending);
  await action('Abrir espaço no baú','v:chest:put:'+Object.keys(before.bag)[0]);
  const claimed=await action('Retirar uma unidade das Entregas','pack:claim:'+queued);
  assert.equal(claimed.bag[queued],1);assert.equal(claimed.pending[queued]||0,paid.pending[queued]-1);
  assert.equal(claimed.gold,paid.gold);assert.equal(await evaluate("localStorage.getItem('cindars-hope.web.v1.campanha')"),initialCampaign);
  assert.deepEqual(errors,[]);
  fs.writeFileSync('prototipo/evidencia/pos-correcoes/recuperacao-lotada-chromium.json',JSON.stringify({type:'Fixture construída, comandos pelo dispatcher do jogo no Chromium, slot teste',stages},null,2));
  console.log('PASS · recuperação parcial, taxa única, reload, baú e retirada.');
};
