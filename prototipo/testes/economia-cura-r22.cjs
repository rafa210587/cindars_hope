'use strict';
const fs=require('node:fs'),path=require('node:path');
module.exports=async function({load,viewport,evaluate,click,label,press,stored,until,assert,errors}){
  const base=path.join(__dirname,'../evidencia/pos-correcoes');
  const save=JSON.parse(fs.readFileSync(path.join(base,'campanha-45-r21/partida-final.json')));
  const dir=path.join(base,'campanha-45-r22/economia');
  const armor='item_shop_armor_leather',potion='item_consumable_potion_hp_small';
  const exec=(fn,...args)=>evaluate('('+fn.toString()+')('+args.map(x=>JSON.stringify(x)).join(',')+')');
  await viewport(412,840);
  await exec(s=>{s.scene='town';s.village.shop='shop_weapons_armor';s.village.marketTab='buy';s.village.activeCounter=null;Estado.salvar(s,'campanha');},save);
  await load();await click('#start');await press('m','KeyM');await label('Mercado');await until("document.querySelector('#shade').dataset.panel==='market'",750);
  const card='[data-pair-source="shop"][data-pair-item="'+armor+'"]';
  if(!await evaluate('!!document.querySelector('+JSON.stringify(card)+')')){await label('Escolher comerciante');await label('Banca de armas e armaduras');}
  await click(card);const receipt=await evaluate("(()=>{const b=document.querySelector('[data-shop-buy]');return {disabled:b.disabled,reason:b.textContent,receipt:document.querySelector('.market-receipt').innerText};})()");
  assert.equal(receipt.disabled,true);assert.match(receipt.reason,/Mochila cheia/);
  assert.match(receipt.receipt,/Saldo disponível\s+31\.530 moedas/);
  const market=await exec((potion,armor)=>{
    const s=Estado.carregar('campanha'),a=id=>Estado.dispatch(s,id),qty=id=>s.bag[id]||0;
    const buy=id=>'v:market:buy:'+id;
    const snap=(id)=>({gold:s.gold,quantity:qty(id),stockUsed:s.village.stock[s.village.shop+'/'+id]||0,hp:s.hp,capacity:Mochila.roomFor(s,id)});
    s.village.shop='shop_weapons_armor';s.village.marketTab='buy';s.village.activeCounter=null;
    const fullBefore=snap(armor),fullMessage=a(buy(armor)),fullAfter=snap(armor);
    a('v:market:switch');const sell=a('v:market:sell:'+armor);a('v:market:switch');
    const before=snap(armor),purchased=a(buy(armor)),bought=snap(armor);
    const wear=a('av:wear:'+armor),equipped=s.adv.worn.armor;
    Estado.salvar(s,'teste');
    const restored=Estado.carregar('teste').adv.worn.armor;
    s.village.shop='shop_general_store';
    const potionBefore=snap(potion),potionMessage=a(buy(potion)),potionAfter=snap(potion);
    const max=Aventura.limits(s).hp,heals=[];
    for(const hp of [s.hp,Math.floor(max/2),max]){
      s.hp=hp;const before=snap(potion),preview=Mochila.recovery(s,potion),msg=a('pack:food:'+potion);
      heals.push({before,preview,msg,after:snap(potion)});
    }
    return {fullBefore,fullMessage,fullAfter,sell,before,purchased,bought,wear,equipped,restored,potionBefore,potionMessage,potionAfter,max,heals};
  },potion,armor);
  assert.deepEqual(market.fullBefore,market.fullAfter);assert.equal(market.before.gold-market.bought.gold,35);
  assert.equal(market.bought.quantity-market.before.quantity,1);assert.equal(market.equipped,armor);assert.equal(market.restored,armor);
  assert.equal(market.potionBefore.gold-market.potionAfter.gold,40);assert.equal(market.potionAfter.quantity-market.potionBefore.quantity,1);
  for(const h of market.heals){const gain=h.preview.hp||0;assert.equal(h.after.hp-h.before.hp,gain);assert.equal(h.before.quantity-h.after.quantity,gain?1:0);}
  const defense=await exec((original,armor)=>{
    const floor=original.adv.visited[original.adv.run+'-'+original.adv.floor],medium='item_armor_medium_bromecian';
    const targets=floor.enemies.filter(e=>e.hp>0&&!e.sealed&&!e.boss).sort((a,b)=>AventuraDados.enemies[b.type].damage-AventuraDados.enemies[a.type].damage);
    for(const enemy of targets){
      const hits=[original.adv.worn.armor,armor,medium].map(id=>{
        const s=structuredClone(original),a=s.adv;
        if(id!==a.worn.armor)Estado.dispatch(s,'av:wear:'+id);
        if(a.worn.armor!==id)throw Error('Troca falhou: '+id);
        s.x=enemy.x;s.y=enemy.y;s.hp=100;a.target=enemy.id;a.guard=0;a.barrier=0;a.grace=0;delete a.cooldowns.breathe;
        const stat=Aventura.stats(s).find(r=>r.id==='defense').value;
        const result=Estado.dispatch(s,'av:breathe');
        return {id,stat,result,loss:100-s.hp};
      });
      if(hits[0].loss&&new Set(hits.map(h=>h.loss)).size>1)return {creature:enemy.type,enemy:enemy.id,hits};
    }
    throw Error('Nenhum golpe comparável');
  },save,armor);
  assert.ok(defense.hits[2].loss<defense.hits[1].loss);assert.ok(defense.hits[0].loss<=defense.hits[1].loss);assert.deepEqual(errors,[]);
  fs.mkdirSync(dir,{recursive:true});
  fs.writeFileSync(path.join(dir,'resultado.json'),JSON.stringify({setup:'Chromium 412x840. Cópia R21 no mercado público; teste de golpe no andar original sobre o mesmo alvo usando Recuperar o fôlego. Dois níveis de PV controlados para a curva de cura.',receipt,market,defense},null,2));
  console.log(JSON.stringify({receipt,market,defense}));
};
