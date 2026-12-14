'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const E=require('../estado'),A=require('../aventura'),V=require('../aldeia'),M=require('../mochila'),P=require('../procedencia');
const root='prototipo/evidencia/pos-correcoes';
const log=fs.readFileSync(root+'/campanha-45-r3/eventos.jsonl','utf8').trim().split('\n').map(JSON.parse);
const sample=log.find(v=>v.level===20&&v.ranks);
const profiles=[{level:20,ranks:sample.ranks,source:'R3, primeiro evento N20 com patentes'},
 ...[['r9',50],['r10',54]].map(([run,level])=>{const s=JSON.parse(fs.readFileSync(root+'/campanha-45-'+run+'/partida-final.json'));assert.equal(s.level,level);return {level,ranks:s.adv.ranks,source:'Save final '+run.toUpperCase()};})];
function placeShop(s,id){
 const gold=s.gold;V.preview(s,'shops',id);s.gold=gold;
}
function run(profile){
 const s=E.novo(),a=s.adv;Object.assign(s,{level:profile.level,xp:0,gold:100,bag:{}});
 a.world=713;a.ranks={...profile.ranks};s.pack=Array(40).fill(null);P.create(s);
 const start=s.day;
 placeShop(s,'shop_seeds_tools');const cash=s.gold;
 for(let i=0;i<3;i++)E.dispatch(s,'v:market:buy:item_seed_wheat');
 const seedCost=cash-s.gold;assert.equal(s.bag.item_seed_wheat,3);
 s.scene='farm';s.house=null;
 function threePlots(fn){for(let i=0;i<3;i++){s.village.index=i;fn();}}
 threePlots(()=>{E.dispatch(s,'v:plots:till');E.dispatch(s,'v:plots:seed:item_seed_wheat');});
 for(let day=0;day<3;day++){
   if(s.village.water<3)E.dispatch(s,'v:water:fill');
   threePlots(()=>E.dispatch(s,'v:plots:water'));E.dispatch(s,'v:bed:sleep');
 }
 threePlots(()=>E.dispatch(s,'v:plots:harvest'));assert.equal(s.bag.item_crop_wheat,9);
 s.scene='cave';a.floor=1;A.view(s);const f=a.visited[a.run+'-1'];
 const ore=f.nodes.find(n=>n.type==='resnode_ore_copper_b0');assert.ok(ore);
 const v=A.view(s).nodes.find(n=>n.id===ore.id);s.x=v.x;s.y=v.y;a.grace=a.clock+60;
 const combatant=f.enemies.find(e=>e.type==='enemy_verdant_mite');assert.ok(combatant);
 for(const e of f.enemies)e.sealed=true;
 const hits=ore.remaining;
 for(let i=0;i<hits;i++)E.dispatch(s,'av:mine:'+ore.id);
 assert.equal(ore.remaining,0);assert.equal(s.bag.item_material_copper_ore,1);
 combatant.sealed=false;s.x=combatant.x;s.y=combatant.y;a.target=combatant.id;
 for(let i=0;i<20&&combatant.hp>0;i++){E.dispatch(s,'av:light');A.tick(s,.25);}
 assert.equal(combatant.hp,0);assert.equal(s.bag.item_material_chitin,1);
 M.sync(s);P.reconcile(s);
 const goods=['item_crop_wheat','item_material_copper_ore','item_material_stone','item_material_chitin'];
 placeShop(s,'shop_mella');s.village.marketTab='sell';
 const date=s.day,goldBefore=s.gold;
 const lines=goods.map(id=>{
   const row=V.actions(s,'market').find(r=>r.id==='v:market:sell:'+id);assert.ok(row&&!row.disabled,id);
   const n=s.bag[id],lots=s.origin.stores.bag[id];assert.ok(lots.length&&lots.every(l=>l.kind==='earned'),id);
   const quote=V.saleQuote(s,row.id,n),before=s.gold;
   E.dispatch(s,[row.id,n,row.sale.unit,row.sale.shop,quote.token].join(':'));
   const actual=s.gold-before,uncapped=row.sale.unit*n;
   assert.equal(actual,uncapped);assert.equal(quote.limited,0);assert.ok(!s.bag[id]);
   return {id,n,origin:'earned',marketUnit:row.sale.unit,withoutCap:uncapped,withCapPaid:actual};
 });
 const gross=s.gold-goldBefore,days=date-start;
 assert.equal(days,3);assert.equal(s.gold-100,gross-seedCost);
 const beforeBread=s.gold;s.village.marketTab='buy';E.dispatch(s,'v:market:buy:item_consumable_food_bread');
 const breadCost=beforeBread-s.gold;assert.ok(breadCost>0);assert.equal(s.bag.item_consumable_food_bread,1);
 return {level:profile.level,source:profile.source,days,seedCost,breadCost,lines,grossPaid:gross,uncappedCounterfactual:lines.reduce((v,r)=>v+r.withoutCap,0),cashAfterSeed:gross-seedCost,cashAfterSeedAndBread:s.gold-100,
   grossPerGameDay:gross/days,netPerGameDay:(s.gold-100)/days};
}
console.log(JSON.stringify({method:'Bancada de três dias do jogo por perfil, mesma primavera e semente 713. Compra e cultivo de três sementes de trigo em três canteiros, extração de um veio de cobre, um Verdant Mite derrotado, venda na Mella e compra de um pão. Ouro inicial 100, reputação e relações padronizadas, nível e patentes dos checkpoints. Sem viagem, risco de KO ou custo de tempo real. Sem teto é contrafactual pela cotação pública por unidade; com teto é ouro efetivamente recebido na venda. Resultado por dia vale apenas para este percurso executado.',profiles:profiles.map(run)},null,2));
