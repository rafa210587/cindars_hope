'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const D=require('./dados');

// Observa a mesma tabela entregue a DemandaRural na inicialização nativa.
// A cópia publicada a expõe no mesmo ponto pelo adaptador de construir.cjs.
const demanda=require('../../demanda-rural');
const registrar=demanda.register;
let base;
try {
  demanda.register=cultivos=>{
    globalThis.CultivosNativos=cultivos;
    return registrar(cultivos);
  };
  base=D.catalogo();
} finally {
  demanda.register=registrar;
}

test('catálogos, chaves e todos os campos expostos sobrevivem ao JSON sem partilhar referências',()=>{
  const serializado=JSON.parse(JSON.stringify(base));
  assert.deepEqual(serializado,base);
  assert.equal(D.validar(base,serializado),true);
  assert.ok(Object.keys(base.items).length>=435);
  assert.equal(Object.keys(base.crops).length,19);
  assert.equal(Object.keys(base.grimoire).length,120);
  assert.equal(Object.keys(base.story).length,21);
  assert.equal(Object.keys(base.chains).length,69);
  assert.equal(Object.keys(base.enemyActions).length,362);
  assert.equal(Object.keys(base.enemies).length,178);
  assert.equal(Object.keys(base.dialogues).length,384);
  assert.equal(Object.keys(base).length,26);
  assert.notEqual(AldeiaDados.recipes.recipe_arcane_robe.ingredients,base.recipes.recipe_arcane_robe.ingredients);
  assert.notEqual(AventuraDados.loot.loot_family_beast.entries,base.loot.loot_family_beast.entries);
  const original=structuredClone(AldeiaDados.items);
  D.aplicar({});
  assert.deepEqual(AldeiaDados.items,original);
});

test('validação portátil dispensa os arquivos do RPG e a aplicação vazia não carrega módulos',()=>{
  const sandbox=vm.createContext({module:{exports:{}},require(){throw Error('Dependência indevida');}});
  vm.runInContext(fs.readFileSync(require.resolve('./dados'),'utf8'),sandbox);
  sandbox.base=JSON.stringify(base);
  assert.equal(vm.runInContext('module.exports.aplicar({});module.exports.validar(JSON.parse(base),{items:{fertilizer_improved:{value:0}}})',sandbox),true);
});

test('rejeita adulteração estrutural, campos internos, marcação, referências quebradas e números inválidos',()=>{
  for (const p of [
    [],null,'',false,JSON.parse('{"__proto__":{}}'),JSON.parse('{"items":{"constructor":{"value":99}}}'),
    JSON.parse('{"items":{"item_material_wood":{"__proto__":{}}}}'),
    {inexistente:{}},{items:{id_estranho:{name:'X'}}},{items:{item_material_wood:{value:NaN}}},
    {items:{item_material_wood:{stack:-1}}},{items:{item_material_wood:{name:'<script>texto</script>'}}},
    {items:{item_material_wood:{value:'1'}}},{items:{item_material_wood:{id:'outro'}}},
    {people:{npc_alaric:{hello:'   '}}},{story:{mq_act1_00:{gold:1.5}}},
    {crops:{item_seed_wheat:{seasons:[0,0]}}},{animals:{animal_chicken:{interval:0}}},
    {recipes:{recipe_arcane_robe:{ingredients:{}}}},{recipes:{recipe_arcane_robe:{output:'nada'}}},
    {recipes:{recipe_arcane_robe:{ingredients:{item_material_wood:-1}}}},
    {shops:{shop_blacksmith:{stock:{item_material_wood:[1,1,2,'ignorar']}}}},
    {shops:{shop_blacksmith:{stock:{item_material_wood:[0,0,2,'']}}}},
    {combos:{sword:{keys:'ANULAR'}}},{weapons:{weapon_axe_iron:{cd:0}}},
    {spells:{spell_counterspell:{mana:Infinity}}},{grimoire:{M01:{storage:'alterar'}}},
    {build:{vigor:{warningHunger:31}}},{enemies:{enemy_meteor_ooze_king:{hp:0}}},
    {enemies:{enemy_meteor_ooze_king:{actionset:'inexistente'}}},
    {sets:{actionset_enemy_abyssal_gatekeeper:{actions:['nada']}}},
    {enemyActions:{action_abyssal_gatekeeper_melee:{projectiles:100000}}},
    {loot:{loot_family_beast:{chance:2}}},{loot:{loot_family_beast:{entries:[]}}},
    {loot:{loot_family_beast:{entries:[{id:'item_material_wood',min:3,max:1,weight:2,chance:.2,rare:0}]}}}
  ]) assert.throws(()=>D.validar(base,p),Error,JSON.stringify(p));
  const id='npc_alaric:node_greeting';
  const choices=structuredClone(base.dialogues[id].choices);
  choices[0][1]='no_ausente';
  assert.throws(()=>D.validar(base,{dialogues:{[id]:{choices}}}));
});

test('uma falha no último grupo preserva o primeiro registro intocado',()=>{
  const antes=structuredClone(AldeiaDados.items.item_material_wood);
  assert.throws(()=>D.aplicar({items:{item_material_wood:{name:'Cedro',value:57}},combos:{sword:{damage:-1}}}));
  assert.deepEqual(AldeiaDados.items.item_material_wood,antes);
  assert.equal(D.nomeItem('item_material_wood'),undefined);
});

test('aplicação nativa preserva receitas ocultas, instâncias, caminhos de diálogo e IDs de progressão',()=>{
  const ingredientes={item_material_wood:3};
  const compras={item_material_wood:[4,1,37,'']};
  const mesmaReceita=AldeiaDados.recipes.recipe_arcane_robe;
  const bloqueio=mesmaReceita.unlock;
  const tecnica=Grimorio.catalog.M01;
  const identidade=tecnica.storage;
  const choices=structuredClone(base.dialogues['npc_alaric:node_greeting'].choices);
  choices[0][0]='Qual é seu nome?';
  const mudancas={
    items:{item_material_wood:{name:'Cedro',value:57}},
    shops:{shop_blacksmith:{stock:compras}},recipes:{recipe_arcane_robe:{ingredients:ingredientes,qty:3}},
    people:{npc_alaric:{hello:'Bem-vindo.'}},dialogues:{'npc_alaric:node_greeting':{choices}},
    story:{mq_act1_00:{gold:100}},crops:{item_seed_wheat:{days:7}},animals:{animal_chicken:{interval:3,growingDays:5}},
    grimoire:{M01:{mana:9,name:'Fagulha solar'}},weapons:{weapon_axe_iron:{damage:27}},
    enemies:{enemy_meteor_ooze_king:{hp:500}},enemyActions:{action_abyssal_gatekeeper_melee:{windup:.8}},
    build:{heroi:{critCap:.7}},loot:{loot_family_beast:{chance:.4}}
  };
  D.aplicar(mudancas);
  assert.equal(D.nomeItem('item_material_wood'),'Cedro');
  assert.equal(D.saudacao('npc_alaric'),'Bem-vindo.');
  assert.equal(AldeiaDados.items.item_material_wood.value,57);
  assert.equal(AldeiaDados.recipes.recipe_arcane_robe,mesmaReceita);
  assert.equal(mesmaReceita.unlock,bloqueio);
  assert.deepEqual(mesmaReceita.ingredients,ingredientes);
  assert.notEqual(mesmaReceita.ingredients,ingredientes);
  assert.deepEqual(AldeiaDados.shops.shop_blacksmith.stock,compras);
  assert.deepEqual(AldeiaDados.dialogues.npc_alaric.node_greeting.choices,choices);
  assert.equal(AldeiaDados.story.find(q=>q.id==='mq_act1_00').gold,100);
  assert.equal(Aldeia.cropDays('item_seed_wheat'),7);
  assert.equal(Aldeia.animalCycles.animal_chicken,3);
  assert.equal(Aldeia.growingDays.animal_chicken,5);
  assert.equal(Grimorio.catalog.M01,tecnica);
  assert.equal(tecnica.storage,identidade);
  assert.equal(AventuraDados.skills[tecnica.action].mana,9);
  assert.equal(GrimorioDados.trees[2].nodes[0].label,'Fagulha solar');
  assert.equal(AventuraDados.weapons.weapon_axe_iron.damage,27);
  assert.equal(AventuraDados.enemies.enemy_meteor_ooze_king.hp,500);
  assert.equal(AventuraDados.enemyActions.action_abyssal_gatekeeper_melee.windup,.8);
  assert.equal(AventuraDados.build.critCap,.7);
  assert.equal(AventuraDados.loot.loot_family_beast.chance,.4);
});

test('duplicação dá identidade estável e recusa colisão, origem falsa, remoção vinculada ou cópia incompleta',()=>{
  const primeira=D.duplicar(base,{},'items','item_material_wood','cedro');
  const segunda=D.duplicar(base,primeira,'recipes','recipe_processed_wood','tabuas');
  assert.equal(primeira.recipes,undefined);
  assert.equal(base.items.item_autor_cedro,undefined);
  assert.throws(()=>D.duplicar(base,primeira,'items','item_material_stone','cedro'));
  for (const slug of ['','../item','<script>','a:b','id com espaço','X']) {
    assert.throws(()=>D.duplicar(base,{},'items','item_material_wood',slug));
  }
  assert.throws(()=>D.duplicar(base,{},'recipes','recipe_fantasma','id'));
  assert.throws(()=>D.duplicar(base,{},'enemies','enemy_meteor_ooze_king','chefao'));
  assert.throws(()=>D.validar(base,{items:{item_material_wood:{origem:'item_material_stone'}}}));
  assert.throws(()=>D.validar(base,{items:{item_autor_falso:{origem:'item_material_wood'}}}));
  segunda.recipes.recipe_autor_tabuas.ingredients={item_autor_cedro:4};
  assert.equal(D.validar(base,{recipes:segunda.recipes,items:segunda.items}),true);
  delete segunda.items.item_autor_cedro;
  assert.throws(()=>D.validar(base,segunda));
});

test('o módulo real reconhece o novo item, monta um lote com a nova receita e registra a fabricação',()=>{
  const E=require('../../estado.js');
  let p=D.duplicar(base,{},'items','item_material_wood','cedro');
  p=D.duplicar(base,p,'items','item_material_processed_wood','tabua');
  p=D.duplicar(base,p,'recipes','recipe_processed_wood','tabuas');
  p.items.item_autor_cedro.name='Madeira de cedro';
  p.items.item_autor_tabua.name='Tábua de cedro';
  const r=p.recipes.recipe_autor_tabuas;
  r.name='Serrar cedro';
  r.output='item_autor_tabua';
  r.ingredients={item_autor_cedro:4};
  r.qty=2;
  const loja={shop_blacksmith:{stock:{item_autor_cedro:[3,1,20,'']}}};
  const recompensa=structuredClone(base.loot.loot_family_beast.fixed);
  recompensa[0].id='item_autor_tabua';
  const projeto={shops:loja,loot:{loot_family_beast:{fixed:recompensa}},recipes:p.recipes,items:p.items};
  D.aplicar(JSON.parse(JSON.stringify(projeto)));
  assert.ok(Aldeia.knownItem('item_autor_cedro'));
  assert.ok(Aldeia.knownItem('item_autor_tabua'));
  assert.equal(AldeiaDados.items.item_autor_cedro.name,'Madeira de cedro');
  assert.equal(AldeiaDados.shops.shop_blacksmith.stock.item_autor_cedro[2],20);
  assert.equal(AventuraDados.loot.loot_family_beast.fixed[0].id,'item_autor_tabua');
  const s=E.novo();
  s.bag.item_autor_cedro=9;
  const plano=Aldeia.workshopPlan(s,'pocket','recipe_autor_tabuas',2);
  assert.equal(plano.blocked,'');
  assert.deepEqual(plano.ingredients,{item_autor_cedro:8});
  assert.equal(plano.output,'item_autor_tabua');
  assert.equal(plano.qty,4);
  Aldeia.orderCraft(s,plano);
  assert.equal(s.bag.item_autor_cedro,1);
  assert.equal(s.village.jobs.at(-1).id,'recipe_autor_tabuas');
  assert.equal(s.village.jobs.at(-1).output,'item_autor_tabua');
  assert.notEqual(AldeiaDados.recipes.recipe_processed_wood.output,'item_autor_tabua');
});
