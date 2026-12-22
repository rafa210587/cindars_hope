const {test}=require('node:test');
const assert=require('node:assert/strict'),crypto=require('node:crypto');
const A=require('../aventura.js'),D=require('../aventura-dados.js');
const ore='resnode_ore_mithril_b5';
function fresh(depth){
  const s={scene:'cave',day:1,hour:8,gold:100,hp:100,energy:100,mana:100,level:1,xp:0,x:.5,y:.6,bag:{}};
  A.init(s);Object.assign(s.adv,{world:713,floor:depth});return s;
}
function floor(s){A.view(s);return s.adv.visited[s.adv.run+'-'+s.adv.floor];}
const hash=o=>crypto.createHash('sha256').update(JSON.stringify(o)).digest('hex');
test('o último golpe exige espaço para minério e pedra juntos e respeita a reserva dos espaços',()=>{
  const s=fresh(63),f=floor(s),n=f.nodes.find(v=>D.ores[v.type].item==='item_material_arcane_crystal');
  assert.ok(n);n.remaining=1;s.x=n.x;s.y=n.y;s.adv.pick=5;s.adv.ranks.crafting_pack_order=1;
  const stone='item_material_stone',crystal='item_material_arcane_crystal',pack=require('../mochila.js');
  s.bag[stone]=pack.stackLimit(stone);s.pack=[{id:stone,n:s.bag[stone]},null,null];
  s.packReservations={2:'item_seed_wheat'};
  const id='av:mine:'+n.id,row=()=>A.actions(s,'mine').find(r=>r.id===id);
  assert.match(row().disabled,/espaço/);const energy=s.energy;A.act(s,id);
  assert.equal(n.remaining,1);assert.equal(s.energy,energy);assert.equal(s.bag[crystal],undefined);
  s.packReservations[2]=stone;assert.ok(!row().disabled);A.act(s,id);
  assert.equal(n.remaining,0);assert.equal(s.bag[crystal],1);assert.equal(s.bag[stone],pack.stackLimit(stone)+1);
});
test('semente 713 conserva os quatro andares completos e garante um veio nas Ruínas',()=>{
  // Referência integral com bioma sorteado, bandos, descobertas e mercador.
  const before={
    55:'f5e9d679f2982c241cced168a94bbe6c159b08c389928a13fc067bcabd82dfb5',
    56:'305205db869f37b86066013907cb6492b1ff5e8e7f7cdbefa2357961777a2e50',
    70:'4e7c958a2c4380472c69fae27d23835ca9c4c7f2ff66c553e0a2a69910aeea08',
    71:'2ad51c27ff9f6dafe5b2a8bab63e3d5d4226148c14bdb08ffe7ca71388fa1253'
  };
  for(const depth of [55,56,70,71]){
    const f=floor(fresh(depth));
    assert.equal(hash(f),before[depth],String(depth));
    const veins=f.nodes.filter(n=>n.type===ore);
    assert.equal(veins.length,depth===56||depth===70?1:0);
    for(const node of veins)assert.equal(node.remaining,D.ores[ore].hits);
  }
  // No 71 o bioma varia. O mithril também pode aparecer na distribuição natural.
  const other=fresh(71);other.adv.world=714;
  assert.ok(floor(other).nodes.some(n=>n.type===ore));
});
test('a sala 56 do save real anterior preserva todos os dados; a próxima sala nova entrega o minério uma vez',()=>{
  const s=structuredClone(require('../evidencia/pos-correcoes/campanha-45-r5/partida-final.json'));
  s.scene='cave';s.adv.floor=56;const before=structuredClone(s.adv.visited['15-56']);assert.ok(!before.nodes.some(n=>n.type===ore));
  assert.deepEqual(floor(s),before);
  s.adv.floor=58;assert.ok(!s.adv.visited['15-58']);const f=floor(s),vein=f.nodes.find(n=>n.type===ore);
  assert.ok(vein);assert.equal(vein.remaining,6);s.adv.pick=5;s.energy=100;s.x=vein.x;s.y=vein.y;
  const mine=()=>A.act(s,'av:mine:'+vein.id);for(let i=0;i<6;i++)mine();
  assert.equal(vein.remaining,0);assert.equal(s.bag.item_material_mithril_ore,1);mine();assert.equal(s.bag.item_material_mithril_ore,1);
  const resumed=JSON.parse(JSON.stringify(s));assert.deepEqual(floor(resumed),f);resumed.adv.floor=56;assert.deepEqual(floor(resumed),before);
});
