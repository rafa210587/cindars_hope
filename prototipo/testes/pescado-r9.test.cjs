const {test}=require('node:test'),assert=require('node:assert/strict'),A=require('../aldeia.js'),D=require('../aldeia-dados.js');
const saved=require('../evidencia/pos-correcoes/campanha-45-r8/partida-final.json');
const recipe='v:workshop:make:recipe_grilled_fish';
test('a peixaria acompanha Sael quando ela se abriga durante o expediente',()=>{
  const s=structuredClone(saved);
  Object.assign(s,{scene:'interior',house:'House_Fishery',hour:12,day:1303});
  Object.assign(s.village,{activeCounter:null,weather:'Chuva',shop:'shop_sael'});
  assert.ok(A.shopLocal(s,'shop_sael'));
  assert.ok(!A.actions(s,'market').some(r=>r.id==='v:market:closed'));
  s.village.activeCounter='npc_sylveth';assert.ok(!A.shopLocal(s,'shop_sael'));
  s.village.activeCounter=null;s.house='House_Alchemist';assert.ok(!A.shopLocal(s,'shop_sael'));
  s.house='House_Fishery';s.village.weather='Sol';assert.ok(!A.shopLocal(s,'shop_sael'));
  s.scene='town';assert.ok(A.shopLocal(s,'shop_sael'));
});
test('mochila cheia bloqueia o lançamento sem gastar vigor e respeita pilhas parciais de peixe',()=>{
  const s=structuredClone(saved),cast='v:water:cast';
  s.village.lure=null;s.scene='farm';s.hour=12;s.energy=100;
  s.pack=s.pack.map(()=>({id:'item_material_stone',n:99}));
  const sequence=s.village.fishingCasts;
  assert.match(A.act(s,cast),/mochila/i);assert.equal(s.energy,100);
  assert.equal(s.village.fishingCasts,sequence);assert.equal(s.village.lure,null);
  s.pack[0]={id:'item_fish_common',n:1};
  assert.match(A.act(s,cast),/lançada/);assert.equal(s.energy,98);
  s.village.lure.fish='item_fish_river_perch';s.village.lure.bite=Date.now()-1;
  assert.match(A.act(s,'v:water:reel'),/mochila/i);assert.ok(s.village.lure);
  s.pack[1]=null;assert.match(A.act(s,'v:water:reel'),/Pescou/);
});
test('a captura da mesma fisgada não muda na recarga ou em saves anteriores sem índice',t=>{
  t.mock.timers.enable({apis:['Date'],now:10000});const s=structuredClone(saved);
  assert.match(A.act(s,'v:water:cast'),/lançada/);const cast=structuredClone(s),fish=s.village.lure.fish;assert.equal(s.village.fishingCasts,1);assert.ok(fish);
  t.mock.timers.tick(1800);const other=structuredClone(s);t.mock.method(Math,'random',()=>{throw Error('Sorteio global usado em captura');});
  assert.equal(A.act(s,'v:water:reel'),A.act(other,'v:water:reel'));assert.equal(s.bag[fish],1);assert.deepEqual(s.bag,other.bag);
  delete cast.village.lure.fish;delete cast.village.fishingCasts;assert.match(A.act(cast,'v:water:reel'),/Pescou/);assert.equal(cast.bag[fish],1);
  const catches=new Set([fish]);for(let i=0;i<9;i++){A.act(s,'v:water:cast');catches.add(s.village.lure.fish);A.act(s,'v:water:cancel');}
  assert.ok(catches.size>1);assert.equal(s.village.fishingCasts,10);
});
test('peixe grelhado usa o peixe mostrado de menor valor; receitas que indicam uma espécie continuam específicas',()=>{
  const s=structuredClone(saved);s.village.homesBuilt.push('kitchen');s.village.station=3;s.bag={};const used=()=>A.actions(s,'workshop').find(r=>r.id===recipe);
  assert.match(used().disabled,/Falta 1 peixe/);
  for(const id of Object.keys(D.items).filter(id=>id.startsWith('item_fish_'))){s.bag={[id]:1};const row=used();assert.ok(!row.disabled,id);assert.match(row.detail,new RegExp(A.label(id)));A.act(s,recipe);assert.ok(!s.bag[id]);s.village.jobs=[];}
  s.bag={item_fish_void_angler:1,item_fish_amber_trout:1};
  const sashimi=A.actions(s,'workshop').find(r=>r.id==='v:workshop:make:recipe_mirrorfin_sashimi');assert.match(sashimi.disabled,/Barbatana-espelho/);
  assert.match(used().detail,/Truta de âmbar/);A.act(s,recipe);assert.equal(s.bag.item_fish_void_angler,1);assert.ok(!s.bag.item_fish_amber_trout);
});
