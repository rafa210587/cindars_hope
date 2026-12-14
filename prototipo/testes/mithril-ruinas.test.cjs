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
test('55 e 71 conservam os snapshots de referência; 56 e 70 conservam mapa, encontros e posições',()=>{
  // Capturados da versão anterior ao veio das Ruínas. Nos extremos internos somente a espécie e seus golpes podem mudar.
  const before={55:'3d21e6a845194a6d26f67a3a86ddbfa71f3a91e4705a6e03df07f6bb3b9ba761',
    56:'57add3956a5b70621f8b8e7feabab24c457f69d47b0e572a2f2ba67563a6ef6c',
    70:'172c4450b0c2a14eb5dd44a52c76d4487679e4f930a38f3fffcba57f9adec06a',
    71:'cbcbb2c627066b53d270f4466e30b1db1ec3490bc15cf57dde2bcb2eae897de9'};
  for(const depth of [55,56,70,71]){
    const f=floor(fresh(depth)),ruins=depth>=56&&depth<=70;
    const {merchant,...previousFields}=f; // O estoque do mercador foi acrescentado depois desses hashes.
    const compared=ruins?{...previousFields,nodes:f.nodes.map(({type,remaining,...n})=>n)}:previousFields;
    // Projeta os PV históricos das vagas recém-balanceadas. IDs, espécie e terreno continuam completos.
    compared.enemies=compared.enemies.map(e=>{
      const entry=D.enemies[e.type];
      if(e.boss)return e;
      if(!e.eliteAffix&&!entry.elite&&!entry.mini)
        assert.equal(e.maxHp,Math.round(12+Math.sqrt(entry.hp||60)*2+(depth-1)*(.9+.006*(depth-1))));
      const {eliteAffix,...original}=e;
      original.hp=original.maxHp=Math.round(12+Math.sqrt(entry.hp||60)*2+(depth-1)*.9);
      return original;
    });
    if(depth===70){
      // O hash histórico inclui os 165 PV anteriores do guardião. Todas as posições e IDs seguem no hash.
      compared.enemies=compared.enemies.map(e=>e.type==='enemy_draconic_guardian'&&e.boss?{...e,hp:165,maxHp:165}:e);
    }
    assert.equal(hash(compared),before[depth]);
    const count=f.nodes.filter(n=>n.type===ore).length;
    if(ruins)assert.equal(count,1);else assert.equal(count>0,depth===71);
  }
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
