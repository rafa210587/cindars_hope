'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
require('../aldeia.js');
const A=require('../aventura.js'),M=require('../mochila.js'),E=require('../estado.js');
const F=require('../equipamento-jogo.js'),D=require('../aventura-dados.js'),pilot=require('../piloto-catalogo.js');
const sword='weapon_sword_iron',dispatch=E.dispatch;
function stall(){
  const s=E.novo();
  s.scene='town';s.gold=10000;E.tempo(s,2);
  dispatch(s,'v:market:choose');dispatch(s,'v:market:shop:shop_weapons_armor');
  return s;
}
function roundTrip(s){
  let raw=null;
  const storage={getItem:()=>raw,setItem:(_,value)=>{raw=value;}};
  assert.equal(E.salvar(s,'teste',storage),true);
  const loaded=E.carregar('teste',storage);
  assert.ok(loaded);return loaded;
}
test('forja compartilha modelo, recusa +11 e libera pontos sem restituir ouro',()=>{
  const s=E.novo();s.gold=2005;s.adv.deepestXpFloor=91;
  const alias='item_shop_weapon_sword_iron';
  assert.equal(F.model(alias).id,sword);
  for(let i=0;i<10;i++)dispatch(s,F.quote(s,sword,'plus').id);
  assert.equal(s.gold,0);
  assert.equal(F.read(s.adv,alias).level,10);
  assert.match(dispatch(s,'forge:'+sword+':plus'),/Limite/);
  assert.match(dispatch(s,'forge:'+sword+':fire'),/Ouro/);
  assert.equal(F.read(s.adv,sword).rank,10);
  dispatch(s,'forge:'+sword+':minus');
  assert.equal(s.gold,0);
  assert.match(dispatch(s,'forge:'+sword+':focus'),/Ouro/);
  assert.equal(F.read(roundTrip(s).adv,sword).rank,9);
  assert.equal(pilot.cost(pilot.read(sword)),0);
});
test('cada faixa libera reforço separado do orçamento de encantamentos, inclusive após salvar',()=>{
  const s=E.novo();s.gold=10000;
  for(const cmd of ['storm','echo','swift'])dispatch(s,'forge:'+sword+':'+cmd);
  for(const [depth,cap] of [[1,2],[15,2],[16,3],[30,3],[31,5],[45,5],[46,6],[60,6],[61,8],[75,8],[76,9],[90,9],[91,10]]){
    s.adv.deepestXpFloor=depth;
    for(let n=F.read(s.adv,sword).rank;n<cap;n++)dispatch(s,'forge:'+sword+':plus');
    const before=s.gold;
    assert.match(dispatch(s,'forge:'+sword+':plus'),/andar|Limite/);
    assert.equal(s.gold,before);
    assert.equal(F.read(s.adv,sword).rank,cap);
  }
  const saved=roundTrip(s);
  assert.deepEqual(F.read(saved.adv,sword),{rank:10,level:10,element:'storm',runes:['echo','swift'],enchantment:10});
  assert.equal(F.temper(saved.adv).ore,91-15-8);
  assert.equal(saved.gold,10000-325-2005);
});
test('minério de exploração é compartilhado, não é duplicado ao revisitar e pode ser realocado',()=>{
  const s=E.novo(),staff='weapon_staff_apprentice';s.gold=1000;
  for(const id of [sword,staff])for(let n=0;n<2;n++)dispatch(s,'forge:'+id+':plus');
  s.scene='cave';s.adv.floor=16;A.arrive(s);
  assert.equal(F.temper(s.adv).ore,1);
  dispatch(s,'forge:'+staff+':plus');
  assert.equal(F.temper(s.adv).ore,0);
  s.adv.floor=1;A.arrive(s);
  s.adv.floor=16;A.arrive(s);
  assert.equal(F.temper(s.adv).ore,0);
  assert.match(dispatch(s,'forge:'+sword+':plus'),/novo andar/);
  assert.equal(F.read(s.adv,staff).rank,3);
  dispatch(s,'forge:'+staff+':minus');
  assert.equal(F.temper(s.adv).ore,1);
  dispatch(s,'forge:'+sword+':plus');
  assert.equal(F.read(s.adv,sword).rank,3);
  assert.equal(F.temper(s.adv).ore,0);
});
test('reforços anteriores à mudança permanecem válidos mesmo antes da faixa',()=>{
  const s=E.novo();
  s.adv.upgrades={[sword]:{rank:6,element:'none',runes:['leech','focus']}};
  const saved=roundTrip(s);saved.gold=1000;
  assert.equal(F.read(saved.adv,sword).rank,6);
  assert.equal(F.read(saved.adv,sword).enchantment,4);
  assert.match(dispatch(saved,'forge:'+sword+':plus'),/61/);
  assert.equal(saved.gold,1000);
});
test('uma afinidade, runas únicas e preços cobrem substituição sem aceitar IDs forjados',()=>{
  const s=E.novo();s.gold=1000;
  const apply=cmd=>dispatch(s,'forge:'+sword+':'+cmd);
  apply('fire');apply('storm');apply('echo');apply('swift');
  assert.deepEqual(F.read(s.adv,sword),{rank:0,element:'storm',runes:['echo','swift'],level:0,enchantment:10});
  assert.equal(s.gold,1000-25-325);
  const saved=JSON.stringify(s.adv.upgrades),gold=s.gold;
  for(const cmd of ['storm','focus','plus:minus','__proto__','toString','0',''])apply(cmd);
  dispatch(s,'forge:weapon_sword_blackstone:fire');
  assert.equal(s.gold,gold);assert.equal(JSON.stringify(s.adv.upgrades),saved);
  apply('none');apply('echo');
  assert.deepEqual(F.read(s.adv,sword),{rank:0,element:'none',runes:['swift'],level:0,enchantment:2});
  assert.equal(s.gold,gold);
});
test('os 29 novos modelos têm loja, dados e ações. Guardiões continuam exigidos para as ligas raras',()=>{
  const s=stall(),rows=F.shop(s);assert.equal(rows.length,29);
  const rare=rows.find(r=>r.item==='item_weapon_flail_blackstone');
  assert.match(rare.disabled,/90/);
  assert.match(dispatch(s,rare.id),/90/);assert.equal(s.gold,10000);
  for(const mat of ['mithril','bromecian','blackstone','meteoric'])s.village.unlocks['recipe_unlock_'+mat+'_work']=true;
  s.gold=99999;s.bag={};M.sync(s);
  for(const row of F.shop(s)){
    assert.ok(!row.disabled);const old=s.gold;
    dispatch(s,row.id);assert.equal(s.gold,old-row.price,row.item);
    assert.equal(s.bag[row.item],1);assert.equal(AldeiaDados.items[row.item].stack,1);
    assert.ok(A.itemActions(s,row.item).some(r=>!r.disabled),row.item);
    assert.ok(F.options(s,row.item).some(r=>r.group==='rank'&&!r.disabled));
  }
  assert.deepEqual(roundTrip(s).bag,s.bag);
  s.scene='farm';const old=s.gold;
  dispatch(s,rows[0].id);assert.equal(s.gold,old);
});
test('mochila cheia desfaz cobrança, aquisição e procedência',()=>{
  const s=stall(),item='item_weapon_sword_iron';
  s.bag={[item]:40};M.sync(s);assert.ok(s.pack.every(Boolean));
  const origin=JSON.stringify(s.origin);
  assert.match(dispatch(s,'smithBuy:cape_0'),/cheia/);
  assert.equal(s.gold,10000);assert.deepEqual(s.bag,{[item]:40});
  assert.equal(JSON.stringify(s.origin),origin);
});
test('capa, tintura e melhoria permanecem após tirar e vestir, salvar e recarregar',()=>{
  const s=stall();const armor='item_armor_medium_study2';
  for(const id of ['cape_1',armor]){
    dispatch(s,'smithBuy:'+id);dispatch(s,'av:wear:'+id);dispatch(s,'forge:'+id+':fire');
  }
  dispatch(s,'dye:pine');dispatch(s,'av:takeOff:cape');dispatch(s,'av:wear:cape_1');
  const a=roundTrip(s).adv;
  assert.equal(a.dye,'pine');assert.equal(a.worn.cape,'cape_1');assert.equal(a.worn.armor,armor);
  assert.equal(F.read(a,'cape_1').element,'fire');assert.equal(F.read(a,armor).enchantment,2);
  assert.ok(!F.valid({...a,upgrades:{[sword]:{rank:11,element:'venom',runes:[]}}}));
  assert.ok(!F.valid({...a,upgrades:{[sword]:{rank:0,element:'storm',runes:['echo','swift','focus']}}}));
  assert.ok(!F.valid({...a,upgrades:{bad:{rank:0,element:'none',runes:[]}}}));
  assert.ok(!F.valid({...a,upgrades:{[sword]:{rank:0,element:'none',runes:['swift','swift']}}}));
});
test('espada grande, machados e pares de adagas devolvem escudo e fecham mão secundária',()=>{
  for(const [id,m] of Object.entries(pilot.slots.weapons)){
    assert.equal(!!D.weapons[id].two,m.two,id);
    assert.equal(F.model('item_'+id).id,id);
    if(!m.great&&!m.dual&&m.family!=='axe')continue;
    const s=E.novo(),shield='item_shield_round_iron';
    s.bag={[shield]:1,['item_'+id]:1};M.sync(s);
    dispatch(s,'av:wear:'+shield);assert.equal(s.adv.worn.shield,shield);
    dispatch(s,'av:equipRight:item_'+id);
    assert.equal(s.adv.right,id);assert.equal(s.adv.worn.shield,undefined);
    assert.equal(s.bag[shield],1);
    assert.ok(A.itemActions(s,shield).every(row=>row.disabled));
  }
});
