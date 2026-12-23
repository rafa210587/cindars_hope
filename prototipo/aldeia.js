/* Campanha local: cada interação abaixo valida e efetiva a mesma transação no mapa ou no ponto de teste. */
(() => {
  'use strict';
  const plotline=globalThis.Continuidade||require('./continuidade');
  const lunar=globalThis.CicloLunar||require('./ciclo-lunar.js');
  const rural=()=>globalThis.GestaoFazenda||require("./gestao-fazenda.js");
  const land=()=>globalThis.TerrenoLivre||require('./terreno-livre.js');
  const forest=()=>globalThis.ArvoresRurais||require('./arvores-rurais.js');
  const grazing=()=>globalThis.Pastagem||require('./pastagem.js');
  const D = globalThis.AldeiaDados || require('./aldeia-dados.js');
  const pace=globalThis.RitmoCampanha||require('./ritmo-campanha.js');
  const orders=globalThis.PedidosAgua||(typeof require==='function'?require('./pedidos-agua.js'):null);
  const social=globalThis.DimensoesSociais||require('./dimensoes-sociais.js');
  const hints=globalThis.PistasMoradores||require('./pistas-moradores.js');
  const invites=globalThis.ConvitesMoradores||require('./convites-moradores.js');
  const remarks=globalThis.ReacoesMoradores||require('./reacoes-moradores.js');
  const meetings=globalThis.EncontrosMoradores||(typeof require==='function'?require('./encontros-moradores.js'):null);
  const occasions=globalThis.CalendarioVinculos||(typeof require==='function'?require('./calendario-vinculos.js'):null);
  const provenance=globalThis.Procedencia||require('./procedencia.js');
  const chestPlan=globalThis.BauPilhas||require('./bau-pilhas.js');
  const caveMerchant=globalThis.MercadorCaverna||require('./mercador-caverna.js');
  const wanderer=D.dialogues.npc_wanderer;
  D.dialogues.npc_vaalara_wanderer_01={...wanderer,node_greeting:wanderer.wanderer_opening};
  D.people.npc_nymiriano={name:'Nymirian',hello:'Escuto a Fonte, agora que a Vida voltou. O que você ouviu nas profundezas?',bye:'Que a memória acompanhe seus passos.',shop:''};
  const chapterItems={
    mq_act2_01_records_of_silver:{item_material_silver_ore:1},mq_act2_03_song_below:{item_material_arcane_crystal:6},
    mq_act3_01_blackstone_ledger:{item_quest_ledger_page:3},mq_act4_01_litany_complete:{item_quest_litany_verse:3},
    mq_act4_03_vel_karaum:{item_material_stabilized_blackstone:2}
  };
  const storyRecord=id=>D.story.find(q=>q.id===id);
  for(const [id,cost] of Object.entries(chapterItems))storyRecord(id).cost=cost;
  const keepsakes={merithus_seal:'Selo de Merithus',nimble_pocket_level:'Nível de bolso de Nimble',clan_work_glove:'Luva de trabalho do clã',
    nightmarket_rarity:'Insígnia do mercado noturno',pip_patched_backpack:'Mochila remendada de Pip',patrol_shield:'Escudo da patrulha',
    renko_rare_stock_item:'Ficha de estoque raro',alihana_score:'Partitura de Alihana',reserved_room_key:'Chave do quarto reservado',
    greenscale_vial:'Frasco de Escamas Verdes',luandil_lens:'Lente de Luandil',item_quest_litany_verse:'Verso da Litania',item_quest_ledger_page:'Página do livro-razão'};
  for(const [id,name] of Object.entries(keepsakes))D.items[id]??={name,value:0};
  D.items.item_quest_glacier_hide??={name:'Pele glacial',value:0};
  const seasons = ['Semeio', 'Brasa', 'Véu', 'Gelo'];
  const moons = ['Nova','Crescente','Quarto crescente','Gibosa crescente','Cheia','Gibosa minguante','Quarto minguante','Minguante'];
  const festivals = D.festivals;
  const farmNeighbors=Object.keys(D.birthdays);
  function scheduledVisitor(day,v){
    const id=meetings?.life?.visit(v,day,festivals)||farmNeighbors[(day*9)%farmNeighbors.length];
    return festivals[yearDay({day})]||social.absent(v,id)?null:id;
  }
  const wood = 'item_material_wood', stone = 'item_material_stone', water = 'item_material_water', feed = 'item_animal_feed';
  const wheat = 'item_seed_wheat', carrot = 'item_seed_carrot', compost = 'fertilizer_simple';
  // Protótipo v2. Trigo e cenoura rendem cerca de 6–7 de ouro/dia após a semente.
  for(const [id,name,value] of [
    ['item_tree_pinecone','Pinha',0],['item_tree_apple_seed','Semente de maçã',0],
    ['item_fruit_pear','Pera',24],['item_fruit_amber_plum','Ameixa âmbar',30],['item_fruit_apple','Maçã',24],
    ['item_artisan_honey','Mel',36],['item_artisan_honey_floral','Mel floral',54]
  ])D.items[id]={name,value,stack:99};
  const orchid='item_seed_lunar_orchid';
  // A coleta diária também fornece sementes e matéria-prima para adubo.
  D.items.item_material_fiber.value=3;
  const varieties=[
    ['lunar_orchid','Orquídea lunar',36,225,6,1,[1,2]],
    ['sunbell','Sineta solar',8,18,4,2,[0,1]],['veil_iris','Íris do Véu',12,24,5,2,[2]],['frost_turnip','Nabo de geada',10,18,6,2,[3]],
    ['wheat','Trigo',5,12,3,2,[0,1]],['carrot','Cenoura',6,16,4,2,[0,2]],
    ['moonbean','Feijão-lua',10,24,4,2,[0,2]],['sunpepper','Pimenta solar',12,21,4,2,[1],3],
    ['crystal_berry','Baga de cristal',18,48,5,1,[0],4],['starroot','Raiz estelar',15,38,6,2,[2]],
    ['alihana_tear','Lágrima de Alihana',25,70,8,2,[0]],['senya_pepper','Pimenta de Senya',22,60,7,2,[1],4],
    ['shadowroot','Raiz sombria',20,55,7,2,[2]],['thandra_wheat','Trigo de Thandra',14,24,5,3,[0,1]],
    ['vale_pumpkin','Abóbora do vale',16,44,8,2,[2]],['brigandini_grape','Uva Brigandini',20,36,7,2,[1,2],5],
    ['snow_radish','Rabanete nevado',6,10,3,2,[3]],['winter_leek','Alho-poró de inverno',12,20,5,2,[3]],
    ['ember_berry','Baga de brasa',24,24,8,2,[3],4]
  ];
  const crops={};
  for(const [key,name,seedPrice,price,days,amount,seasons,regrow] of varieties){
    const seed='item_seed_'+key,output='item_crop_'+key;
    crops[seed]={output,days,yield:amount,seasons,regrow};
    for(const [id,title,value] of [[seed,'Semente de '+name,seedPrice],[output,name,price],[output+'_silver',name+' (prata)',Math.floor(price*1.5)],[output+'_gold',name+' (ouro)',price*2]]){
      D.items[id]??={stack:99};
      if(D.items[id]){
        D.items[id].name=title;
        D.items[id].value=value;
        if(id===seed)D.items[id].stack=99;
      }
    }
  }
  lunar.register(D.items,crops);
  const demand=globalThis.DemandaRural||require('./demanda-rural.js');
  demand.register(crops);
  const greenhouse=(v,i)=>land().zone(v,i)==='greenhouse';
  function wateredDays(s,seed,i,days){
    const inside=greenhouse(s.village,i);
    let remaining=days*100;
    for(let d=0;d<112;d++){
      if(!inSeason(s,seed,i,s.day+d))return 'entra em dormência antes da colheita';
      remaining-=lunar.advance(s.day+d+1,inside);
      if(remaining<=0)return (d+1)+' dias regados';
    }
    return 'fora de estação';
  }
  const inSeason=(s,seed,i,day=s.day)=>greenhouse(s.village,i)||crops[seed].seasons.includes(Math.floor((day-1)/28)%4);
  const regrowthDays=(c,p)=>c.regrow-(p.trellis&&!p.trellisUsed?1:0);
  function dormant(s,i){
    const p=s.village.plots[i],c=crops[p?.seed];
    return !!c&&!p.giantId&&p.age<c.days&&!inSeason(s,p.seed,i);
  }
  const seasonText=c=>c.seasons.map(i=>seasons[i]).join(' e ');
  const wildFruit='item_fruit_wild_grape';
  D.recipes.recipe_processed_wood.ingredients={[wood]:5};
  D.items[wildFruit]={name:'Uva silvestre',value:6,stack:99,food:5,energy:0};
  const species=id=>id.split('#')[0];
  const shelterFor=id=>['animal_chicken','animal_duck','animal_rabbit'].includes(species(id))?'coop':'barn';
  const animalCycles={animal_chicken:1,animal_cow:1,animal_goat:2,animal_sheep:3};
  const growingDays={animal_chicken:3,animal_cow:5,animal_goat:5,animal_sheep:4};
  const productNames={animal_chicken:'Ovo',animal_goat:'Leite de cabra',animal_cow:'Leite de vaca',animal_sheep:'Lã'};
  for(const [id,a] of Object.entries(D.animals)){
    const product=D.items[a.product];
    // Ciclos longos valem 25 por dia antes da qualidade, abaixo dos 35 da vaca.
    if(animalCycles[id]>1){
      product.value=25*animalCycles[id];
      D.items[a.product+'_silver'].value=Math.round(product.value*1.5);
      D.items[a.product+'_gold'].value=product.value*2;
    }
    D.items[a.product+'_premium']={...product,name:productNames[id]+' de primeira',value:Math.round(product.value*1.5)};
  }
  for(const [kind,name,price,growing,interval,item,product,value] of [
    ['duck','Pato',150,4,2,'duck_egg','Ovo de pato',36],
    ['rabbit','Coelho',210,5,4,'rabbit_fur','Pelo de coelho',80],
    ['pig','Porco',310,6,3,'truffle','Trufa',95]
  ]){
    const id='animal_'+kind,purchase='item_animal_'+kind+'_baby',out='item_animal_'+item;
    D.animals[id]={name,product:out,purchase,feed,interval,qty:1,neglect:7,level:2};
    D.items[purchase]={name,value:price,stack:1};
    D.items[out]={name:product,value,stack:99};
    D.items[out+'_premium']={name:product+' de primeira',value:Math.round(value*1.5),stack:99};
    productNames[id]=product;animalCycles[id]=interval;growingDays[id]=growing;
  }
  const bombPlans=[
    ['recipe_unlock_bomb_fire','Fogo',2],['recipe_unlock_bomb_frost','Gelo',3],
    ['recipe_unlock_bomb_shock','Raio',4],['recipe_unlock_bomb_toxic','Veneno',5]
  ];
  const labels = {item_seed_wheat:'Semente de trigo',item_seed_carrot:'Semente de cenoura',item_crop_wheat:'Trigo',item_crop_carrot:'Cenoura',item_material_wood:'Madeira',item_material_stone:'Pedra',item_material_water:'Água',fertilizer_simple:'Adubo simples',item_animal_feed:'Ração',item_material_processed_wood:'Madeira beneficiada',item_consumable_food_bread:'Pão',item_consumable_repair_kit_basic:'Kit de reparo',item_consumable_potion_hp_small:'Poção de vida',item_animal_goat_milk:'Leite de cabra',item_animal_chicken_egg:'Ovo',item_animal_cow_milk:'Leite de vaca',item_fish_common:'Peixe comum'};
  const homeNames = {AlchemyLab:'Laboratório de alquimia',AnimalYard:'Curral da cidade',Archive:'Arquivo de Thalindra',Bakery:'Padaria',Blacksmith:'Ferraria',CarvalhoTorto:'Carvalho Torto',Chamber:'Câmara do conselho',Dagna:'Casa de Dagna',Fishery:'Peixaria',GateKeeper:'Posto do Guardião',Inn:'Estalagem Panela-Funda',Manor:'Solar',MarketHall:'Mercado coberto',Pip:'Casa de Pip',Prison:'Prisão',Registry:'Cartório',Residential_1:'Casa de Sylveth',Residential_2:'Armazém de Renko',Residential_3:'Casa de Mirela',Residential_4:'Casa de Savra',Tannery:'Curtume',Temple:'Templo de Kanthor',Tovin:'Casa de Tovin',Workshop:'Oficina'};
  Object.assign(labels,{
    item_consumable_food_carrot_stew:'Ensopado de cenoura',
    item_consumable_food_crystal_jam:'Geleia de cristal',
    item_consumable_food_festival_cake:'Bolo do festival'
  });
  const districts = {
    central_plaza:['Praça central','Archive','Inn','Manor'],market_west:['Mercado oeste','MarketHall','Residential_2','Bakery','Tovin','Blacksmith'],
    residential_east:['Residências do leste','CarvalhoTorto','Dagna','Pip','Residential_1','Residential_3','Residential_4'],
    temple_fountain_north:['Templo e fonte','Temple','AlchemyLab'],corral_south_gate:['Curral e portão sul','AnimalYard','GateKeeper','Prison','Tannery'],
    town_hall_northeast:['Câmara nordeste','Chamber','Registry','Workshop'],lake_park_southwest:['Lago e parque','Fishery']
  };
  const roles = ['Semeadura','Rega','Colheita','Lenha','Pesca','Cuidado animal','Artesanato','Organização','Mineração'];
  const stationNames = ['De bolso','Bancada','Forja','Cozinha','Alquimia','Cerâmica','Alfaiataria'];
  const processing = {
    cheese:{name:'Queijaria',input:'item_animal_goat_milk',needed:1,grades:['','_premium','_silver','_gold'],output:'item_consumable_food_goat_cheese',qty:1,days:1},
    wine:{name:'Barril de vinho',input:'item_crop_brigandini_grape',needed:5,grades:['','_silver','_gold'],output:'item_consumable_food_vale_wine',qty:3,days:2}
  };
  const processorRecipes={recipe_goat_cheese:'cheese',recipe_vale_wine:'wine'};
  // O suco usa uma porção. O barril rende mais por uva em troca de duas noites.
  D.recipes.recipe_grape_juice.ingredients={item_crop_brigandini_grape:1};
  const wineId=processing.wine.output;
  // Cinco sucos rendem 240. O barril entrega 360 após duas noites.
  D.items[wineId].value=120;
  D.items[wineId+'_silver']={...D.items[wineId],name:'Vinho do vale (prata)',value:180};
  D.items[wineId+'_gold']={...D.items[wineId],name:'Vinho do vale (ouro)',value:240};

  // Consome primeiro as unidades comuns. Só sobe a faixa quando a maioria do
  // lote já contribuiu com qualidade suficiente para a próxima graduação.
  function processingBatch(s,r){
    const cost={};
    let remaining=r.needed,points=0;
    for(const [grade,suffix] of r.grades.entries()){
      const item=r.input+suffix,n=Math.min(remaining,count(s.bag,item));
      if(n){cost[item]=n;remaining-=n;points+=grade*n;}
      if(!remaining)break;
    }
    if(remaining)cost[r.input]=(cost[r.input]||0)+remaining;
    const quality=r.output===wineId?Math.round(points/r.needed):0;
    return {cost,quality,output:r.output+['','_silver','_gold'][quality]};
  }
  const festivalMissions={
    festival_plantio:['fq_plantio','Plante cinco sementes de trigo Thandra',5,40,60],
    festival_caravana:['fq_caravana','Escolte a carga da feira até o portão sul e vença duas emboscadas',2,60,80],
    festival_luas:['fq_luas','Escute três ecos na Fonte durante a noite',3,50,90],
    festival_torneio:['fq_torneio','Vença três duelos de Alaric junto ao portão sul',3,70,110],
    festival_colheita:['fq_colheita','Entregue uma colheita dourada',1,80,90],
    festival_veus:['fq_veus','Compre o véu na feira',1,60,80],
    festival_vigilia:['fq_vigilia','Faça uma vigília junto à Fonte',1,30,70],
    festival_ano_novo:['fq_anonovo','Presenteie cinco moradores diferentes',5,50,100]
  };
  const professions=[
    ['service_thalindra_analysis','npc_thalindra','Análise de criatura',80,0],
    ['service_brumdar_repair_discount','npc_brumdar','Desconto em reparos',0,3],
    ['service_yael_book_order','npc_yael','Encomenda de livro',200,0],
    ['service_gruta_thermal_bath','npc_gruta','Banho termal',50,0],
    ['service_eiran_premium_pasture','npc_eiran','Pasto premium',0,4],
    ['service_zrix_hunt_contract','npc_zrix','Contrato semanal de caça',0,0],
    ['service_orlan_daily_dish','npc_orlan','Prato do dia',0,2],
    ['service_ozzra_relic_identification','npc_ozzra','Identificar relíquia',120,0]
  ];
  const innDishes=['item_consumable_food_egg_breakfast','item_consumable_food_pumpkin_soup','item_consumable_food_hearty_omelette'];
  function innDish(s){
    const roll=Math.imul((s.adv?.world||0)^s.day,0x9e3779b1)>>>0;
    return innDishes[Math.floor(roll/4294967296*innDishes.length)];
  }
  const blueprint = {
    coop:{name:'Galinheiro',gold:250,wood:12,days:2,benefit:'Até 4 galinhas'},
    expansion:{name:'Expansão do terreno',gold:400,wood:16,days:2,benefit:'Amplie o pasto ao norte e ganhe 4 canteiros'},
    barn:{name:'Celeiro',gold:650,wood:24,days:3,benefit:'Até 6 animais de pasto'},
    kitchen:{name:'Cozinha',gold:800,wood:24,days:3,home:true,benefit:'Receitas avançadas e geladeira'},
    cheese:{name:'Queijaria',gold:1000,wood:30,days:3,benefit:'Transforme leite de cabra em queijo'},
    pantry:{name:'Despensa',gold:1600,wood:40,days:3,home:true,benefit:'Baú de 24 para 48 tipos'},
    wine:{name:'Vinícola',gold:1800,wood:40,days:4,benefit:'Transforme 5 uvas em 3 garrafas'},
    greenhouse:{name:'Estufa',gold:2800,wood:60,days:5,benefit:'8 canteiros em qualquer estação'}
  };
  Object.values(blueprint).forEach(Object.freeze);
  Object.freeze(blueprint);
  function projectPrice(s,id,baseGold=blueprint[id]?.gold){
    const discount=s.village.flags.service_unlock_nimble_move_discount&&s.bag.nimble_pocket_level;
    return Math.ceil(baseGold*(discount ? .8 : 1));
  }
  function projectReturn(s,id){
    const r=processing[id];
    if(!r)return null;
    const input=basePrice(r.input+(id==='cheese'?'_premium':''))*r.needed;
    const output=basePrice(r.output)*r.qty;
    return {input,output,days:r.days,batches:Math.ceil(projectPrice(s,id)/(output-input))};
  }
  const plot = () => ({tilled:false,seed:null,age:0,watered:false,fert:false});
  Object.assign(labels,{
    item_animal_wool:productNames.animal_sheep,
    item_consumable_oil_fire:'Óleo de fogo',item_consumable_oil_frost:'Óleo de gelo',
    item_consumable_oil_poison:'Óleo venenoso',item_consumable_oil_shock:'Óleo de choque',
    item_consumable_potion_antidote:'Antídoto',item_consumable_potion_fire_resist:'Poção de resistência ao fogo',
    item_consumable_potion_ice_resist:'Poção de resistência ao gelo',item_consumable_potion_hp_medium:'Poção média de vida',
    item_consumable_potion_mp_medium:'Poção média de mana',item_consumable_potion_mp_small:'Poção pequena de mana',
    item_consumable_potion_stamina_draught:'Tônico de vigor',
    item_consumable_food_miners_ration:'Ração de mineiro',item_consumable_repair_kit_superior:'Kit de reparo superior',
    item_essence_toxic:'Essência tóxica',item_essence_ice:'Essência de gelo',item_essence_fire:'Essência de fogo',
    item_essence_arcane:'Essência arcana',item_essence_void:'Essência do vazio',
    item_dish_caravan_stew:'Ensopado da caravana',item_dish_champion_roast:'Assado do campeão',
    item_dish_harvest_feast:'Banquete da colheita',item_dish_moon_cake:'Bolo da lua',
    item_dish_newyear_cake:'Bolo de ano-novo',item_dish_planting_pie:'Torta do plantio',
    item_dish_veil_bread:'Pão dos véus',item_dish_vigil_soup:'Sopa da vigília',
    item_gift_candle:'Vela da vigília',item_gift_corn_doll:'Boneca de palha',item_gift_lucky_coin:'Moeda da sorte',
    item_gift_moon_charm:'Pingente lunar',item_gift_seed_pouch:'Bolsa de sementes',item_gift_trinket:'Lembrança da caravana',
    item_gift_veil_mask:'Máscara dos véus',item_gift_wooden_medal:'Medalha de madeira',item_veil_that_does_not_exist:'Véu dos ausentes',
    item_armor_heavy_blackstone:'Armadura pesada de pedra negra',item_armor_medium_bromecian:'Armadura média de liga bromeciana',
    item_shield_bromecian_kite:'Escudo de pipa de liga bromeciana',item_armor_robe_meteoric:'Veste de ferro meteórico',
    item_armor_light_mithril:'Armadura leve de mithril',item_shop_armor_leather:'Armadura de couro',item_shop_weapon_sword_iron:'Espada de ferro',
    item_consumable_repair_kit_basic:'Kit de reparo simples',item_consumable_repair_kit_standard:'Kit de reparo reforçado',
    item_consumable_improvised_lure:'Isca improvisada',item_consumable_camp_supply:'Provisão de acampamento',
    item_consumable_field_dressing:'Kit de emergência',item_consumable_irrigator_charge:'Carga de irrigador',
    item_accessory_scrounger_ring:'Anel do Catador',item_accessory_wyrmling_charm:'Amuleto de Dragonete',
    item_consumable_potion_hp_large:'Poção grande de vida'
  });
  Object.assign(labels,{item_fish_river_perch:'Perca de rio',item_fish_sun_bass:'Robalo solar',item_fish_amber_trout:'Truta de âmbar',item_fish_frostfin:'Barbatana glacial',item_fish_pale:'Peixe pálido',item_fish_cave_eel:'Enguia de caverna',item_fish_mirrorfin:'Barbatana-espelho',item_fish_emberfish:'Peixe-brasa',item_fish_ruin_lamprey:'Lampreia das ruínas',item_fish_void_angler:'Tamboril do vazio',item_consumable_food_grilled_fish:'Peixe grelhado'});
  const weaponFamilies={sword:'Espada',axe:'Machado',hammer:'Martelo',spear:'Lança',dagger:'Adaga',bow:'Arco',wand:'Varinha',staff:'Cajado'};
  const finishes={wood:'de madeira',iron:'de ferro',steel:'de aço',blackstone:'de pedra negra',silver:'de prata',copper:'de cobre',mithril:'de mithril',bromecian:'de liga bromeciana',meteoric:'de ferro meteórico',oak:'de carvalho',apprentice:'de aprendiz',simple:'simples',fire:'de fogo',frost:'de gelo',basic:'básico'};
  function equipmentLabel(id){
    if(!id)return null;
    const match=/^(?:item_)?weapon_([a-z]+)_([a-z]+)$/.exec(id);
    if(match){if(match[1]==='tool'&&match[2]==='shovel')return 'Pá';if(weaponFamilies[match[1]]&&finishes[match[2]])return weaponFamilies[match[1]]+' '+finishes[match[2]];}
    const arrow=/^item_ammo_arrow_([a-z]+)$/.exec(id);
    return arrow&&finishes[arrow[1]]?'Flecha '+(arrow[1]==='basic'?'básica':finishes[arrow[1]]):null;
  }
  Object.assign(labels,{item_quest_dark_stone_buyer_lead:'Pista do comprador de pedra escura',item_quest_self_repairing_wood_sample:'Amostra de madeira regenerativa',item_quest_pip_seed_shop_parcel:'Encomenda de sementes',item_quest_wrong_sealed_letter:'Carta trocada',item_quest_stamped_forms:'Formulário carimbado',
    item_quest_veil_cloth:'Tecido de véu',item_quest_midnight_dress_order:'Encomenda do vestido da meia-noite',
    item_consumable_food_goat_cheese:'Queijo de cabra',item_consumable_food_vale_wine:'Vinho do vale',
    item_consumable_food_grape_juice:'Suco de uva',item_consumable_food_egg_breakfast:'Ovos de café da manhã',
    item_consumable_food_pumpkin_soup:'Sopa de abóbora',item_consumable_food_hearty_omelette:'Omelete reforçada'});
  Object.assign(labels,{
    item_material_abyssal_fang:'Presa abissal',item_material_arcane_crystal:'Cristal arcano',
    item_material_bromecian_alloy:'Liga bromeciana',item_material_chitin:'Quitina',
    item_material_chitin_plate:'Placa de quitina',item_material_cloth:'Tecido',
    item_material_copper_ore:'Minério de cobre',item_material_ember_fang:'Presa de brasa',
    item_material_fiber:'Fibra',item_material_frost_core:'Núcleo glacial',
    item_material_gears:'Engrenagens',item_material_glowcap:'Cogumelo luminoso',
    item_material_grub_meat:'Carne de larva',item_material_hide:'Pele crua',
    item_material_iron_ore:'Minério de ferro',item_material_leather:'Couro',
    item_material_lurker_eye:'Olho de espreitador',item_material_magma_chitin:'Quitina de magma',
    item_material_mithril_ore:'Minério de mithril',item_material_mycel_heart:'Coração de micélio',
    item_material_mycel_thread:'Fio de micélio',item_material_night_essence:'Essência da noite',
    item_material_phantom_essence:'Essência espectral',item_material_rot_gland:'Glândula putrefata',
    item_material_shade_ash:'Cinza de sombra',item_material_silver_ore:'Minério de prata',
    item_material_sinew:'Tendão',item_material_spark_dust:'Pó de faísca',
    item_material_spores:'Esporos',item_material_stabilized_blackstone:'Pedra negra estabilizada',
    item_material_star_iron:'Ferro estelar',item_material_turret_core:'Núcleo de torreta',
    item_material_void_ichor:'Icor do vazio',item_material_warden_core:'Núcleo de guardião',
    item_material_white_pelt:'Pelagem branca',item_material_wyrmling_scale:'Escama de dragonete'
  });
  function label(id){
    if(id==='item_animal_egg')return 'Ovo';
    const quality=id?.match(/^(.*)_living_forge_q([12])$/);
    if(quality)return label(quality[1])+' · Forja Viva '+(quality[2]==='1'?'I':'II');
    return equipmentLabel(id)||labels[id]||D.items[id]?.name||id;
  }
  const homeName = id => homeNames[id?.replace('House_','')] || id || 'Cidade';
  const count = (inv,id) => inv[id] || 0;
  const has = (inv,cost) => Object.entries(cost).every(([id,n])=>count(inv,id)>=n);
  const add = (inv,id,n) => { inv[id]=count(inv,id)+n; if(inv[id]===0) delete inv[id];provenance.changed(inv,id); };
  const spend = (inv,cost) => Object.entries(cost).forEach(([id,n])=>add(inv,id,-n));
  const fmt = cost => Object.entries(cost).map(([id,n])=>n+' × '+label(id)).join(' · ');
  const yearDay = s => (s.day-1)%112+1;
  // FNV-1a e módulo da soma dos pesos, como no FishingCatchResolver.
  function hookedFish(s,eligible,place,index){
    const seed=[s.adv?.world||0,s.day,place,index,'fishing_catch'].join('|');
    let hash=2166136261;
    for(let i=0;i<seed.length;i++)hash=Math.imul(hash^seed.charCodeAt(i),16777619);
    const weight=eligible.reduce((sum,f)=>sum+f.weight,0);
    let roll=(hash===-2147483648?0:hash>>>0)%weight;
    return eligible.find(f=>(roll-=f.weight)<0)?.id;
  }
  // Projeta pontos já presentes no andar visitado, preservando a planta e sua semente.
  function fishingSpot(s){
    if(s.scene!=='cave')return null;
    const a=s.adv,f=a?.visited?.[a.run+'-'+a.floor];if(!f)return null;
    const terrain=globalThis.PisoCaverna,mark=globalThis.Marcas?.currentCaveMark(s);
    let point,table,name;
    if(mark?.id==='mark_nyx_pool'&&terrain){
      const x=.23+.54*terrain.layoutNoise(18,7,f.layout),y=.24+.48*terrain.layoutNoise(22,31,f.layout);
      point=[x*1536+14,y*1024+9];table='fishing_moonless_pool';name='Poço Sem Lua';
    }else if(a.floor>=26&&a.floor<=40&&f.terrain?.mine?.lake){
      const l=f.terrain.mine.lake;
      point=[l.x,l.y+Math.sin(l.phase)*9];table='fishing_cave_lake_band_26_40';name='Lago glacial';
    }else if(a.floor<=10&&a.floor%5===0){
      const well=f.sites?.find(p=>p.kind==='vista');if(!well)return null;
      point=[well.x*1536+15,well.y*1024+10];table='fishing_cave_lake_band_1_10';name='Poço dos mineiros';
    }else return null;
    return {x:point[0]/1536,y:point[1]/1024,table,name};
  }
  function climate(day) {
    const v=(day*73+Math.floor(day/4)*17)%19;
    return v<3?(Math.floor((day-1)/28)%4===3?'Neve':'Chuva'):v===5?'Tempestade':v<10?'Nublado':'Sol';
  }
  function init(s) {
    const fresh=!s.village;
    if(fresh) {
      s.bag ||= {};
      for(const [id,n] of Object.entries({[wheat]:4,[carrot]:2,[compost]:1,[feed]:5})) add(s.bag,id,n);
      s.village={plots:Array.from({length:10},plot),index:0,chest:{},shipment:{},lastReceipt:0,stock:{},
        farmVersion:1,legacyDepth:0,cabana:{version:1},homesBuilt:[],construction:null,herd:{},daily:{},friend:{},companions:{},jobs:[],process:{},quests:{},flags:{},sales:0,
        hourAtStart:s.hour,weather:climate(s.day),water:5,chosen:'npc_renko',node:null,shop:'shop_general_store',marketTab:'buy',
        district:'central_plaza',door:null,station:1,tier:1,unlocks:{},lure:null,lastDay:s.day,resourceUses:0,visits:0,room:null};
    }
    const v=s.village;
    v.continuity??={};
    // Uma campanha anterior já tinha acesso às duas estações e ao térreo antigo.
    v.cabana??={version:1,legacy:true,bancada:true,forno:true};
    if(v.farmVersion==null){
      // A oficina das campanhas antigas já permitia cozinhar na fazenda.
      v.homesBuilt=[...new Set([...(v.homesBuilt||[]),'cheese','wine','kitchen'])];
      v.farmVersion=1;
    }
    if(!v.cabana.bancada&&(s.bag[wood]>0||v.chest?.[wood]>0))v.cabana.coletou=true;
    rural().init(s,fresh);rural().get('lunar').check(s);
    v.party??=[];
    // Saves do piloto permitiam três viajantes. Só o primeiro mantém a vaga.
    if(v.party.some(id=>social.absent(v,id)))v.party=v.party.filter(id=>!social.absent(v,id));
    if(v.party.length>1)v.party=v.party.slice(0,1);
    // Preservar afinidade, equipamentos e histórico ao liberar compromissos antigos.
    if(social.absent(v,v.focus))v.focus=null;
    if(social.absent(v,v.activeCounter))v.activeCounter=null;
    if(social.absent(v,v.visitor))v.visitor=null;
    if(social.absent(v,v.fountainVisit?.id))delete v.fountainVisit;
    if(social.absent(v,s.adv?.partyOrder?.key))delete s.adv.partyOrder;
    if(v.daily?.rested){v.restedUntilSleep=true;delete v.daily.rested;}
    if(s.adv&&(v.merchantLists||v.flags?.scq_merchant_list_1)&&v.merchantLists?.run!==s.adv.run){
      const done=v.merchantLists?0:[1,2,3].filter(n=>v.flags['scq_merchant_list_'+n]).length;
      v.merchantLists={run:s.adv.run,done};
    }
    v.quests??={};
    pace.migrate(s);
    if(!v.quests.mq_act1_00){
      const beyondHook=D.story.some(q=>q.id!=='mq_act1_00'&&v.quests[q.id]);
      v.quests.mq_act1_00={done:beyondHook,spoken:beyondHook,kills:0};
      // A carta da introdução já aponta para Corvus: a campanha nova acompanha esse capítulo.
      if(!beyondHook&&v.trackedQuest==null)v.trackedQuest='mq_act1_00';
    }
    v.chainLog??={};v.trees??=[0,0,0];land().migrate(v);forest().init(s,fresh);v.events??={};v.romance??={};
    // Atitude duradoura deixada pelas escolhas: só moradores conhecidos e expressões válidas.
    if(v.attitude!=null){
      const clean={};
      if(typeof v.attitude==='object')for(const [npc,mood] of Object.entries(v.attitude))if(D.people[npc]&&['happiness','love','disdain','hatred'].includes(mood))clean[npc]=mood;
      v.attitude=clean;
    }
    if(s.bag.item_quest_nymirian_engraving){
      add(s.bag,'item_key_nymirian_engraving',s.bag.item_quest_nymirian_engraving);
      delete s.bag.item_quest_nymirian_engraving;
    }
    if(s.scene==='cave')v.visitedCave=true;
    return s.village;
  }
  function bonus(s,key){return globalThis.Aventura?.modifier?.(s,key)||0;}
  function mark(s,key){return globalThis.Marcas?.modifier?.(s,key)||0;}
  function estimate(s,id) {
    if(id===feed)return 1;
    const flags=s.village.flags,rate=flags.registry?(flags.service_unlock_mara_preferred_registry&&s.bag.merithus_seal&&farmGrade(id)?1.10:1.05):1;
    return basePrice(id)*demand.quote(s,id).rate*rate*(1+bonus(s,'GoldGainPercent')+mark(s,'ShippingValuePercent'));
  }
  function paidItem(s,id,n,price){provenance.give(s,'bag',id,provenance.purchased(n,price));add(s.bag,id,n);}
  const liquidation=(s,id)=>Math.round(estimate(s,id)*(1+mark({...s,day:s.day+1},'TomorrowSilverPercent')));
  function transformed(s,cost,id,n=1){const lots=provenance.derive(s,cost,n,input=>liquidation(s,input));spend(s.bag,cost);provenance.give(s,'bag',id,lots);add(s.bag,id,n);}
  function confirmedSale(s,item,n,unit){
    const q=provenance.quote(s,'bag',item,n,unit);
    q.token=[s.village.saleRevision||0,s.bag[item]||0,s.gold,q.token].join('~');
    return q;
  }
  const saleReviews=new WeakMap();
  let nextSaleReview=0;
  function stackSaleQuote(s,channel,picks,offers){
    if(!['sell','stall'].includes(channel)||!Array.isArray(picks)||!picks.length)return null;
    const prices=new Map((offers||list(s,'market')).filter(a=>a.sale&&!a.disabled&&a.id.startsWith('v:market:'+channel+':')).map(a=>[a.id.split(':')[3],a.sale]));
    const rows=[],seen=new Set(),sold={},ledger=new Map();let total=0;
    for(const {index,id,quantity} of picks){
      const slot=s.pack?.[index],origin=s.origin?.slots?.[index],price=prices.get(id);
      if(!price||!Number.isInteger(index)||seen.has(index)||slot?.id!==id||origin?.id!==id||
         !Number.isSafeInteger(quantity)||quantity<1||quantity>slot.n||!provenance.valid(origin.rows,slot.n))return null;
      const sellable=provenance.sellableSlot(s,index);
      if(sellable.reduce((n,r)=>n+r.n,0)<quantity)return null;
      const lots=provenance.slice(sellable,quantity,false),quote=provenance.priceLots(lots,price.unit);
      if(quote.invalid)return null;
      if(!ledger.has(id)){
        const store=s.origin.stores.bag[id];
        if(!provenance.valid(store,s.bag[id]))return null;
        ledger.set(id,store.map(r=>({...r})));
      }
      if(!provenance.containsAndRemoves(ledger.get(id),lots))return null;
      seen.add(index);sold[id]=(sold[id]||0)+quantity;total+=quote.total;
      rows.push({index,id,quantity,remaining:slot.n-quantity,value:quote.total,unit:price.unit,limited:quote.limited,lots,origin:origin.rows});
    }
    if(!Number.isSafeInteger(s.gold+total))return null;
    for(const row of rows)row.bagRemaining=s.bag[row.id]-sold[row.id];
    const signature=JSON.stringify([s.village.shop,channel,s.village.saleRevision||0,s.gold,rows]);
    return {rows,total,after:s.gold+total,signature};
  }
  function reviewSale(s,channel,picks,offers){
    saleReviews.delete(s);
    const quote=stackSaleQuote(s,channel,picks,offers);
    if(!quote)return null;
    const token=String(++nextSaleReview);
    saleReviews.set(s,{token,channel,picks:picks.map(p=>({...p})),signature:quote.signature});
    return {...quote,token};
  }
  function sellReviewedStacks(s,token){
    const request=saleReviews.get(s);saleReviews.delete(s);
    const quote=request?.token===token&&stackSaleQuote(s,request.channel,request.picks);
    const tr=(pt,en)=>globalThis.Idioma?.escolher(pt,en)||pt;
    if(!quote||quote.signature!==request.signature)return tr('A venda mudou. Confira as pilhas e o saldo novamente.','The sale changed. Review the stacks and gold again.');
    for(const row of quote.rows){
      provenance.takeSlotLots(s,row.index,row.id,row.lots);
      if(row.remaining)s.pack[row.index].n=row.remaining;
      else{s.pack[row.index]=null;s.origin.slots[row.index]=null;}
      add(s.bag,row.id,-row.quantity);
      demand.record(s.village,s.day,row.id,row.quantity);
      if(request.channel==='sell'&&D.shops[s.village.shop]?.npc==='npc_renko'&&demand.quote(s,row.id).rate<1)remarks.cheapSale(s);
      if(row.id.startsWith('item_crop_'))s.village.sales+=row.quantity;
    }
    s.gold=quote.after;s.village.saleRevision=(s.village.saleRevision||0)+1;
    return tr('Venda concluída','Sale complete')+' · +'+quote.total+tr(' ouro.',' gold.');
  }
  const shipUnit=(s,id,bonus)=>id===feed?1:estimate(s,id)*bonus;
  function shipmentValue(s,bonus=1,addition=null){
    let sum=0,milk=0;
    const settle=(id,n,total)=>{
      if(!/^item_animal_cow_milk(?:_premium)?$/.test(id))return total;
      // O leite de primeira tem prioridade na cota diária do entreposto.
      const retail=Math.min(n,Math.max(0,6-milk));milk+=n;
      return total*(retail+(n-retail)*.35)/n;
    };
    const bin=s.village.shipment,first='item_animal_cow_milk_premium';
    if(addition?.item===first&&!bin[first])sum+=settle(first,addition.quantity,addition.lot.total);
    for(const [id,n] of Object.entries(bin).sort(([a],[b])=>Number(b===first)-Number(a===first))){
      const unit=shipUnit(s,id,bonus);
      const quote=addition?.item===id?provenance.quote(s,'shipment',id,n+addition.quantity,unit,addition.lot.lots):
        provenance.quote(s,'shipment',id,n,unit);
      sum+=settle(id,n+(addition?.item===id?addition.quantity:0),quote.total);
    }
    if(addition&&addition.item!==first&&!bin[addition.item])sum+=settle(addition.item,addition.quantity,addition.lot.total);
    return sum;
  }
  function nextShipmentBonus(s){return 1+mark({...s,day:s.day+1},'TomorrowSilverPercent');}
  function shipmentQuote(s,item,quantity){
    const available=count(s.bag,item),bin=s.village.shipment,packed=count(bin,item);
    if(!Number.isSafeInteger(available)||!Number.isSafeInteger(quantity)||quantity<1||quantity>available||!basePrice(item))return null;
    if(!packed&&Object.keys(bin).length>=24)return null;
    const bonus=nextShipmentBonus(s),pending=shipmentValue(s,bonus);
    const lot=provenance.quote(s,'bag',item,quantity,shipUnit(s,item,bonus));
    // Soma na ordem dos itens e lotes que a caixa terá ao amanhecer, inclusive nas frações de meia moeda.
    const total=Math.round(shipmentValue(s,bonus,{item,quantity,lot})),before=Math.round(pending);
    if(lot.invalid||!Number.isSafeInteger(total)||!Number.isSafeInteger(packed+quantity)||!Number.isSafeInteger(s.gold+total))return null;
    return {remaining:available-quantity,added:total-before,total,limited:lot.limited,
      token:[s.day,available,packed,quantity,before,total,lot.token].join('~')};
  }
  function farmGrade(id){return /^(item_crop_.*_(silver|gold|senya[123])|item_animal_.*_premium)$/.test(id);}
  function settleShipment(s,amount,saleDay=s.day){
    if(!Number.isSafeInteger(amount)||amount<0||!Number.isSafeInteger(s.gold+amount))return false;
    const v=s.village;
    for(const [id,n] of Object.entries(v.shipment)){
      const lots=provenance.take(s,'shipment',id,n),returned=lots.filter(r=>protectedItem(id)||r.kind==='invalid');
      const keep=returned.reduce((sum,row)=>sum+row.n,0);
      if(keep){provenance.give(s,'deliveries',id,returned);add(s.deliveries??={},id,keep);}
      demand.record(v,saleDay,id,n-keep);
      if(id.startsWith('item_crop_'))v.sales+=n-keep;
    }
    v.shipment={};s.gold+=amount;return true;
  }
  function harvestYield(c,p){
    const quality=p.mutation?lunar.suffix[p.mutation]:p.fert==='improved'?'_gold':p.fert?'_silver':'';
    const count=Math.max(1,c.yield+(p.fert?1:0)-(p.pecked?1:0));
    // A mutação de 1,5× preserva pelo menos o retorno do lote dourado de 2×.
    return {item:c.output+quality,quantity:p.mutation===1&&p.fert==='improved'?Math.ceil(count*4/3):count};
  }
  function cultivate(s,p) {
    const c=crops[p.seed]; if(!c || p.age<c.days||p.giantId||p.seed===orchid&&!p.bloom)return false;
    if(p.seed===orchid){s.village.lunar.harvestCount++;delete p.bloom;}
    const yieldInfo=harvestYield(c,p);
    rural().get('ruralOrders').record(s,yieldInfo.item,yieldInfo.quantity);
    const grades=s.village.archive.qualities;grades[c.output]=Math.max(grades[c.output]||0,p.fert==='improved'?2:p.fert?1:0);
    add(s.bag,yieldInfo.item,yieldInfo.quantity);track(s,'Harvest',c.output);
    if(p.fert==='improved')s.village.daily.goldHarvest=true;
    delete p.progress;delete p.mutation;delete p.birds;delete p.pecked;delete p.mulch;
    if(!c.regrow)delete p.mulched;
    const watered=['Chuva','Tempestade'].includes(s.village.weather)&&!greenhouse(s.village,s.village.plots.indexOf(p));
    if(c.regrow){
      p.age=c.days-regrowthDays(c,p);if(p.trellis)p.trellisUsed=true;
      p.watered=watered||(p.watered&&p.regrowWaterDay===s.day);
      delete p.regrowWaterDay;p.fert=false;
    }
    else{
      if(s.village.nyx?.watch)rural().get('nyx').retire(s.village,s.village.plots.indexOf(p));
      Object.assign(p,plot(),{tilled:true,watered});
    }
    return true;
  }
  function farmWorkers(v){
    return Object.keys(v?.companions||{}).filter(id=>!social.absent(v,id)&&v.companions[id]>=0&&v.companions[id]<roles.length&&id!==v.party?.[0]).slice(0,3);
  }
  function assignment(v,id){
    const role=roles[v.companions[id]];
    if(v.party[0]===id)return 'Caverna'+(role?' · '+role+' (pausado)':'');
    if(!role)return 'Disponível';
    return farmWorkers(v).includes(id)?'Fazenda · '+role:role+' (aguardando vaga)';
  }
  function dawn(s) {
    const v=s.village;
    const value=shipmentValue(s,nextShipmentBonus(s));
    rural().get('lunar').check(s,true);
    rural().get('crops').closing(s);
    remarks.closing(s,(v,id)=>friendLevel(v,id)>=3);
    s.day++;rural().get('orchard').closeFlowers(s); v.lastDay=s.day; v.stock={}; v.daily={}; v.resourceUses=0; v.lure=null;
    const payout=Math.round(value);v.lastReceipt=settleShipment(s,payout,s.day-1)?payout:0;
    v.archive.best=Math.max(v.archive.best,v.lastReceipt);
    const upkeep=Math.min(s.gold,rural().get('hay').upkeep(v));
    s.gold-=upkeep;
    const previousWeather=v.weather;
    v.weather=climate(s.day);
    if(v.book&&v.book.ready<=s.day){provenance.give(s,'bag',v.book.id,v.book.originLots||provenance.plain('invalid',1));add(s.bag,v.book.id,1);v.book=null;}
    if(v.eggDay && s.day>=v.eggDay+7){v.flags.dragon_egg_hatched=true;v.eggDay=null;}
    v.plots.forEach((p,i)=>{
      if(p.seed&&p.watered&&inSeason(s,p.seed,i,s.day-1))lunar.grow(s.day,p,i,crops[p.seed],greenhouse(v,i));
      delete p.regrowWaterDay;
      const retain=p.mulch&&p.watered;
      if(retain){delete p.mulch;p.mulched=true;}
      p.watered=!!retain||!greenhouse(v,i)&&['Chuva','Tempestade'].includes(v.weather);
    });
    if(v.construction && v.construction.ready<=s.day) {
      const job=v.construction,id=job.id;v.construction=null;
      if(job.move){
        if(rural().get('move').finish(s,job))track(s,'Move','npc_nimble_first_structure_move');
      }
      else if(job.target)rural().get('projects').finish(s,job);
      else if(id==='hay60'||id==='hay120')v.hay.capacity=Number(id.slice(3));
      else if(!v.homesBuilt.includes(id)){
        v.homesBuilt.push(id);v.buildingLevels[id]=1;
        if(id==='greenhouse')rural().get('projects').completeGlass(v);
        else if(id==='expansion'){
          const watered=id==='expansion'&&['Chuva','Tempestade'].includes(v.weather);
          v.plots.push(...Array.from({length:4},(_,slot)=>({...plot(),watered,zone:id,slot})));
        }
      }
    }
    const grazed=grazing().dawn(s);
    rural().get('hay').feed(s,grazed);
    rural().get('care').feedDay(s,grazed,bonus,previousWeather);
    rural().each('dawn',s);
    for(const key of farmWorkers(v)){
      const job=v.companions[key];
      if(job===0){const p=v.plots.find((p,i)=>!p.seed&&inSeason(s,wheat,i));if(p&&count(s.bag,wheat)){add(s.bag,wheat,-1);Object.assign(p,{seed:wheat,tilled:true});}}
      if(job===1)rural().help(s,crops);
      if(job===2)v.plots.some(p=>cultivate(s,p));
      if(job===3){
        const tree=rural().get('orchard').timber(s);
        if(tree>=0){forest().chop(s,tree,2);add(s.bag,wood,2);}
      }
      if(job===4)add(s.bag,'item_fish_common',1);
      if(job===5){
        const {meals}=rural().get('hay').plan(s);
        for(const [id,pet] of Object.entries(v.herd)){
          const qty=grazing().rations(id);
          if(!meals.has(id)&&count(s.bag,feed)>=qty){add(s.bag,feed,-qty);pet.fed=s.day;}
        }
      }
      if(job===6&&count(s.bag,wood)>=2){
        try{transformed(s,{[wood]:2},'item_material_processed_wood');}
        catch(error){if(error.code!=='ORIGIN_OVERFLOW')throw error;}
      }
      if(job===7&&count(s.bag,stone)&&(count(v.chest,stone)||Object.keys(v.chest).length<chestPlan.capacity(s))){provenance.move(s,'bag','chest',stone,1);add(s.bag,stone,-1);add(v.chest,stone,1);}
      if(job===8)add(s.bag,stone,2);
    }
    v.visitor=scheduledVisitor(s.day,v);
    invites.dawn(s);
    if(v.epilogue)globalThis.Epilogo.dawn(s);
    return upkeep;
  }
  function advanceHours(s,n=1){
    init(s);
    if(!Number.isFinite(n)||n<0)return;
    let from=s.hour;
    if(s.adv)s.adv.awakeHours=(s.adv.awakeHours||0)+n;
    s.hour+=n;
    if(Math.abs(s.hour-Math.round(s.hour))<1e-8)s.hour=Math.round(s.hour);
    while(s.hour>=24-1e-8){
      meetings?.advance(s,from,24,routines);
      s.hour=Math.max(0,s.hour-24);dawn(s);from=0;
    }
    meetings?.advance(s,from,s.hour,routines);
    rural().get('lunar').check(s);
    globalThis.Mochila?.updateMeals?.(s);
    if(s.adv&&globalThis.Aventura)s.energy=Math.min(s.energy,vitalLimits(s).energy);
  }
  const vitalLimits=s=>s.adv&&globalThis.Aventura?Aventura.limits(s):{hp:100,energy:100,mana:100};
  const earlyBed=s=>s.hour<16&&(s.hour>=6||s.village.lastWake>=s.day*24);
  function rest(s,now=false){
    const project=s.village.construction;
    const hours=8+Math.floor(Math.random()*3),start=!now&&earlyBed(s)?22:s.hour;
    const overnight=start+hours>=24-1e-8;
    meetings?.advance(s,s.hour,overnight?24:start+hours,routines);
    s.hour=overnight?Math.max(0,start+hours-24):start+hours;
    if(s.adv)s.adv.awakeHours=0;
    const maintenance=overnight?dawn(s):0;
    if(overnight)meetings?.advance(s,0,s.hour,routines);
    s.village.lastWake=s.day*24+s.hour;
    s.sleepQuality=1-(start>=22||start<6?.3:0)-(s.hunger<20?.2:0);
    s.fatigue=Math.max(0,(s.fatigue||0)-70*s.sleepQuality);
    rural().get('home')?.wake?.(s);
    let news=overnight&&project?.move?' '+s.village.moveNotice:project&&!s.village.construction?' Obra concluída · '+(blueprint[project.id]?.name||project.name||'Reserva de feno')+'.':'';
    if(s.adv&&globalThis.Aventura?.restElder?.(s.adv))news+=' O Ancião recuperou a vida da fase atual.';
    delete s.village.restedUntilSleep;if(s.adv){
      globalThis.Aventura?.clearSpellBarrier(s.adv);s.adv.wandCharges={};
      if(bonus(s,'RelicMonthlyCalendarReveal'))s.village.dreamMonth=Math.floor((s.day-1)/28);
    }
    globalThis.Mochila?.updateMeals?.(s);Object.assign(s,vitalLimits(s));
    const minutes=Math.round(s.hour*60)%1440;
    const wake='Dia '+s.day+' · Você dormiu '+hours+' horas e acordou às '+Math.floor(minutes/60)+'h'+String(minutes%60).padStart(2,'0')+'.';
    const dream=overnight&&s.marks?.dreamPending;
    if(dream)delete s.marks.dreamPending;
    return wake+(dream?' Sonhei com sementes entre as raízes do bosque.':'')+news+' '+(overnight&&rural().get('nyx')?.report(s)||'')+' '+rural().get('care').warning(s.village)+(overnight&&s.village.lastReceipt?' A remessa rendeu '+s.village.lastReceipt+' ouro.':'')+(maintenance?' Manutenção da fazenda · −'+maintenance+' ouro.':'');
  }
  const routines=globalThis.RotinasCidade||require('./rotinas-cidade.js');
  const nightNpc=routines.night;
  const open=routines.open;
  function bancaNyx(s){
    if(!s?.village||!open(s,'npc_yael')||!shopLocal(s,'shop_yael'))return 'fechada';
    return lunar.event(s.day)==='nyx'&&s.village.flags.nyx?'lunar':'aberta';
  }
  const publicStalls=new Map([['shop_general_store','Banca de mantimentos'],['shop_seeds_tools','Banca de sementes e utensílios'],['shop_weapons_armor','Banca de armas e armaduras']]);
  function indoorShop(s,id){
    const npc=D.shops[id]?.npc,home=D.homes[s.house];
    return !!home&&!!npc&&(home.inside.includes(npc)||(home.owner===npc&&home.outside.includes(npc)&&D.people[npc]?.shop===id));
  }
  function shopLocal(s,id){
    const npc=D.shops[id]?.npc,place=routines.plan(s,npc)?.place;
    if(!npc||s.village.activeCounter&&s.village.activeCounter!==npc)return false;
    if(s.scene==='town')return publicStalls.has(id)||place==='town';
    return s.scene==='interior'&&place===s.house&&indoorShop(s,id);
  }
  const hours = id => nightNpc(id)?'20h–02h':'09h–22h';
  // As bancas da praça abrem com a feira, às 8h, quando a campanha começa. Os balcões dos moradores seguem a rotina.
  const stallDay=id=>publicStalls.has(id)&&!nightNpc(D.shops[id]?.npc);
  const shopOpen=(s,id)=>stallDay(id)?s.hour>=8&&s.hour<22:open(s,D.shops[id]?.npc);
  const shopHours=id=>stallDay(id)?'08h–22h':hours(D.shops[id]?.npc);
  const visitante = s => s.village?.visitor && !social.absent(s.village,s.village.visitor) && s.hour>=6 && s.hour<20 && !open(s,s.village.visitor) && !routines.plan(s,s.village.visitor)?.family ? s.village.visitor : null;
  function storyDepth(s){return Math.max(0,s.adv?.deepestXpFloor||0,...Object.values(s.adv?.visited||{}).map(f=>f.depth||0),s.scene==='cave'?s.adv?.floor||1:0);}
  function kills(s){return Object.values(s.adv?.kills||{}).reduce((sum,n)=>sum+n,0);}
  function caveClue(s,area){
    if(s.scene!=='cave')return false;
    const a=s.adv,f=a?.visited?.[a.run+'-'+a.floor];
    const terrain=globalThis.PisoCaverna||(typeof require==='function'?require('./piso-caverna.js'):null);
    const points=area==='caveChest'?f?.sites?.filter(p=>p.kind==='treasure'):
      area==='mine'?f?.nodes:terrain&&['ascent','descent'].includes(area)?[terrain.patamar(area)]:[];
    return points?.some(p=>Math.hypot((p.x-s.x)*globalThis.PisoCaverna.width,(p.y-s.y)*globalThis.PisoCaverna.height)<95&&(!f?.terrain?.mine||globalThis.Aventura?.sight(s,s,p)));
  }
  const npcName=id=>id==='npc_vaelrion'?'Vaelrion':D.people[id==='npc_nymirian'?'npc_nymiriano':id]?.name||id;
  function storyObjectives(s,q,st){
    const a=s.adv||{},wins=a.kills||{},parts=a.fragments||[],total=type=>wins[type]||0;
    const required={mq_act1_04_guardiao_da_agua:[total('enemy_cave_mite_queen'),'Vença a Rainha dos Ácaros no andar 10.'],
      mq_act1_05_fragmento_da_agua:[parts.includes('water'),'Integre o fragmento da Água na Fonte.'],
      mq_act2_04_gate_of_frost:[total('enemy_rimelock_colossus'),'Vença o Colosso de Gelo no andar 30.'],
      mq_act2_05_fragment_of_memory:[parts.includes('memory'),'Integre o fragmento da Memória.'],
      mq_act3_02_thrall_mercy:[st.crossed||st.done,'Atravesse a enfermaria · '+(st.freed||0)+' resgate(s) · '+(total('enemy_blackstone_thrall')+total('enemy_mindbound_thrall'))+' baixas'],
      mq_act3_03_the_quiet_priest:[!!st.verdict,'Decida como apresentar as provas contra Corvus.'],
      mq_act3_05_fragment_of_life:[parts.includes('life'),'Integre o fragmento da Vida.'],
      mq_act4_02_the_jailer:[total('enemy_void_herald'),'Vença o Arauto do Vazio no andar 90.'],
      mq_act4_04_broken_remembrance:[(a.carried||[]).includes('hope')||parts.includes('hope'),'Recupere o fragmento da Esperança.'],
      mq_act4_05_final_choice:[parts.includes('hope')&&!!a.ending,'Integre a Esperança e decida o futuro da Fonte.']}[q.id];
    const rows=[];
    const requiredScene={
      mq_act1_03_eco_da_agua:['margin','Recorde a primeira passagem.'],
      mq_act1_04_guardiao_da_agua:['gate','Abra a Comporta Viva.'],
      mq_act3_01_blackstone_ledger:['proof','Examine o depoimento da cripta.'],
      mq_act3_04_warden_of_silence:['rescue','Reconheça a resposta de Dário.'],
      mq_act3_02_thrall_mercy:['mother','Ouça a fita completa.'],
      mq_act3_03_the_quiet_priest:['custody',s.village.continuity?.recess?'Abra o diário e leve o livro à Câmara.':'Entregue o livro à Câmara.'],
      mq_act4_04_broken_remembrance:['hope','Responda ao chamado.']
    }[q.id];
    if(requiredScene&&!st.done)rows.push(objective(requiredScene[1],!!s.village.continuity?.[requiredScene[0]]));
    const stage=pace.stages.findIndex(row=>row[4]===q.id);
    if(stage>=0&&!st.done&&pace.wait(s,stage))
      rows.push(objective(pace.wait(s,stage),s.day-pace.due(s,stage)+28,28));
    if(q.talk){
      const stairs=['npc_vaelrion','npc_nymirian'].includes(q.talk)&&q.depth;
      const where=stairs?questText(' · escada de saída do andar ',' · exit stairs on floor ')+q.depth:'';
      rows.push(objective('Converse com '+npcName(q.talk)+where,st.spoken));
    }
    for(const [item,n] of Object.entries(q.cost||{}))rows.push(objective(label(item),count(s.bag,item),n,item));
    if(q.depth)rows.push(objective('Alcance o andar '+q.depth,storyDepth(s),q.depth));
    if(required)rows.push(objective(required[1],required[0],required[2]));
    return rows;
  }
  function objective(name,current,goal=1,item=null){return {name,current:Math.max(0,Math.min(Number(current)||0,goal)),goal,item};}
  function storyNeeds(s,q,st){return storyObjectives(s,q,st).filter(r=>r.current<r.goal).map(r=>r.name+(r.goal>1?' · '+r.current+'/'+r.goal:''));}
  function chapterOpportunity(s,area,opt){
    const v=s.village,a=s.adv,q=D.story.find(q=>v.quests[q.id]&&!v.quests[q.id].done);
    if(area==='interior'&&s.scene==='interior'&&s.house==='House_MarketHall'&&a?.fragments.includes('memory')&&!v.continuity.rite&&!v.daily.sethra)
      opt('interior:sethra','Sethra · trocar uma pedra','Receba duas madeiras. Uma troca por dia.',!s.bag.item_material_stone?'Falta uma pedra.':globalThis.Mochila?.roomFor(s,'item_material_wood')<2?'Abra espaço na mochila.':'',()=>{
        spend(s.bag,{item_material_stone:1});add(s.bag,'item_material_wood',2);v.daily.sethra=true;
        return 'Sethra já deixou o troco separado. “Diga a Yael que dessa vez conferi.”';
      });
    if(!q||!a)return;
    const st=v.quests[q.id],cave=s.scene==='cave',floor=a.visited?.[a.run+'-'+a.floor];
    if(q.talk==='npc_vaelrion'||q.talk==='npc_nymirian'){
      if(!st.spoken&&area==='ascent'&&a.floor===(q.depth||90)&&caveClue(s,area))opt(area+':audience:'+q.id,'Ouvir '+(q.talk==='npc_vaelrion'?'Vaelrion':'Nymirian'),q.desc,'',()=>{recordTalk(v,q.talk);return 'A conversa ficou registrada.';});
    }
    if(q.id==='mq_act3_01_blackstone_ledger'&&area==='interior'&&s.scene==='interior'&&['House_Archive','House_Registry','House_MarketHall'].includes(s.house)&&!st.found?.[s.house]){
      opt(area+':page','Examinar o livro de registros','Uma das três páginas do livro-razão.','',()=>{(st.found||={})[s.house]=true;add(s.bag,'item_quest_ledger_page',1);return 'Página recuperada.';});
    }
    if(q.id==='mq_act4_01_litany_complete'&&area==='caveChest'&&caveClue(s,area)&&a.floor>=75&&!st.found?.[a.floor])
      opt(area+':verse','Decifrar o verso na câmara','Procure três versos em andares diferentes a partir do 75.','',()=>{(st.found||={})[a.floor]=true;add(s.bag,'item_quest_litany_verse',1);return 'Verso recuperado.';});
    const sector=v.quests[plotline.mercy];
    if(sector&&cave&&area==='battle'&&a.floor>=71&&a.floor<=80&&v.continuity.helpers===undefined){
      const foe=floor?.enemies.filter(e=>e.type.endsWith('_thrall')&&e.hp>0&&!e.freed&&
        Math.hypot((e.x-s.x)*globalThis.PisoCaverna.width,(e.y-s.y)*globalThis.PisoCaverna.height)<110&&globalThis.Aventura?.sight(s,s,e)).sort((a,b)=>a.hp/a.maxHp-b.hp/b.maxHp)[0];
      if(foe)opt(area+':mercy','Libertar o servo','Enfraqueça-o até a metade dos PV.',foe.hp>foe.maxHp*.5?'O servo ainda resiste.':'',()=>{foe.hp=0;foe.freed=true;foe.pending=null;sector.freed=(sector.freed||0)+1;remarks.thrall(s,true);
        return ['Reconheço você. A maca prendia na curva à esquerda.','Você voltou por mim. O sino tocou fora do turno.','Lembro da sua mão. A voz vinha de trás do lacre.'][sector.freed-1]|| (sector.freed===5?
          questText('Cinco mãos firmam o cabo. A corda parou de ceder.','Five hands steady the rope. It stops slipping.'):
          questText('Pessoas libertadas · ','People freed · ')+sector.freed);});
    }
  }
  function recordTalk(v,who){
    const q=D.story.find(q=>q.talk===who && v.quests[q.id] && !v.quests[q.id].done);
    if(q)v.quests[q.id].spoken=true;
  }
  const travelPreferences={
    npc_vaalara_wanderer_01:[[],['gift_food_hearty'],[],[]],
    npc_nymiriano:[[],['gift_gem_crystal'],[],[]]
  };
  function giftPoints(npc,id){
    if(/_senya[123]$/.test(id))return 2+Number(id.at(-1));
    if(npc==='npc_pip'&&id==='item_fish_common')return 3;
    const tags=D.giftItems[id]||(id.startsWith('item_fish_')?['gift_fish']:[]),[loved,liked,disliked,hated]=D.preferences[npc]||travelPreferences[npc]||[[],[],[],[]];
    if(tags.some(t=>hated.includes(t)))return -6;
    if(tags.some(t=>disliked.includes(t)))return -2;
    if(loved.includes(id))return 4;
    return tags.some(t=>liked.includes(t))?2:0;
  }
  function affinityService(s,npc,opt){
    const v=s.village,a=s.adv;if(!a)return;
    const chain=D.chains.find(q=>q.npc===npc&&q.step===3);
    if(!chain||!v.flags[chain.service])return;
    const stock=['item_essence_arcane','item_material_frost_core','item_material_wyrmling_scale'];
    const daily=(verb,detail,price,run,why='')=>opt('residents:favor:'+npc,verb,detail+(price?' · '+price+' ouro':''),why||
      (chain.item&&!s.bag[chain.item]?'Traga '+label(chain.item)+'.':v.daily['favor/'+npc]?'Volte amanhã.':s.gold<price?'Ouro insuficiente.':''),()=>{s.gold-=price;v.daily['favor/'+npc]=true;return run()||verb+' · concluído.';});
    const service=chain.service;
    switch(service){
      case 'service_unlock_brumdar_tempering':{
        const max=a.weaponMax?.[a.right]||globalThis.AventuraDados?.weapons?.[a.right]?.durability||100;
        daily('Temperar a arma','Restaura até 20 de integridade',8,()=>{a.durability[a.right]=Math.min(max,(a.durability[a.right]||0)+20);},!a.right?'Equipe uma arma.':a.durability[a.right]>=max?'A arma está íntegra.':'');break;
      }
      case 'service_unlock_ozzra_scrolls':daily('Comprar pergaminho de cura','Uma carga de cura',Math.ceil(basePrice('scroll_cast_heal_minor')*1.25),()=>paidItem(s,'scroll_cast_heal_minor',1,Math.ceil(basePrice('scroll_cast_heal_minor')*1.25)));break;
      case 'service_unlock_eiran_animal_boarding':{
        const hay=rural().get('hay'),{meals}=hay.plan(s);
        const needed=Object.keys(v.herd).filter(id=>!meals.has(id)||meals.get(id)==='pasto'||meals.get(id)==='feno');
        daily('Hospedar os animais','Alimenta os pendentes e zera o abandono',10+hay.prices[1]*needed.reduce((n,id)=>n+hay.quantity(id),0),()=>{
          for(const id of needed)v.herd[id].fed=s.day;
          for(const pet of Object.values(v.herd))pet.neglect=0;
        },!Object.keys(v.herd).length?'Adote um animal primeiro.':'');break;
      }
      case 'service_unlock_gruta_daily_dishes':{
        const key='favor/'+npc,served=Number(v.daily[key]||0);
        const dish=served===0?'item_consumable_food_hearty_omelette':'item_consumable_food_pumpkin_soup';
        opt('residents:favor:'+npc,'Buscar prato de Gruta',label(dish)+' · '+Math.max(0,2-served)+'/2 porções disponíveis',
          served>=2?'As duas porções de hoje já foram servidas.':'',()=>{
            add(s.bag,dish,1);v.daily[key]=served+1;return 'Gruta serviu '+label(dish)+'.';
          });
        break;
      }
      case 'service_unlock_dagna_vein_map':{
        const floor=Object.entries(a.visited).filter(([key,f])=>key.startsWith(a.run+'-')&&f.nodes?.some(n=>n.remaining>0)).reduce((deepest,[,f])=>Math.max(deepest,f.depth),0);
        daily('Consultar mapa de veios','Dagna localiza veios ativos desta incursão',0,()=>{v.oreHint=floor;return 'Veios disponíveis no andar '+floor+'.';},floor?'':'Visite um andar que ainda tenha minério.');break;
      }
      case 'service_unlock_corvus_blessing':daily('Receber bênção de Corvus','Concede 15 de barreira',0,()=>{Aventura.grantBlessing(a,15);});break;
      case 'service_unlock_gurd_heavy_cleanup':daily('Solicitar limpeza do terreno','Libera três coletas no bosque',0,()=>{v.resourceUses=Math.max(0,v.resourceUses-3);});break;
      case 'service_unlock_pip_express_runs':{
        const value=Math.round(shipmentValue(s));
        daily('Enviar remessa expressa','Valor '+value+' ouro · taxa de 5 descontada da remessa',0,()=>{settleShipment(s,value-5);return 'Remessa expressa entregue · '+(value-5)+' ouro líquidos.';},value<=5?'Prepare uma remessa de valor superior à taxa.':!Number.isSafeInteger(s.gold+value-5)?'Saldo máximo atingido.':'');break;
      }
      case 'service_unlock_alaric_extended_patrol':daily('Requisitar cobertura da patrulha','Neutraliza a próxima armadilha na chegada',0,()=>{a.patrolNextTrap=true;},a.patrolNextTrap?'A patrulha já está de prontidão.':'');break;
      case 'service_unlock_renko_rotating_rare_stock':{const id=stock[(s.day-1)%stock.length];daily('Comprar do estoque raro',label(id),Math.ceil(basePrice(id)*1.25),()=>paidItem(s,id,1,Math.ceil(basePrice(id)*1.25)));break;}
      case 'service_unlock_liora_rest_song':daily('Ouvir a canção de repouso','Recupera até 25 de mana e vigor',0,()=>{const max=vitalLimits(s);s.energy=Math.min(max.energy,s.energy+25);s.mana=Math.min(max.mana,s.mana+25*(globalThis.Aventura?.recoveryFactor(s.adv)??1));});break;
      case 'service_unlock_orlan_reserved_room':daily('Descansar no quarto reservado','Dormir de 8 a 10 horas',0,()=>rest(s,true));break;
      case 'service_unlock_savra_antidote_bench':daily('Preparar antídoto','Uma glândula de podridão',0,()=>{transformed(s,{item_material_rot_gland:1},'item_consumable_potion_antidote');},!s.bag.item_material_rot_gland?'Traga uma glândula.':'');break;
      case 'service_unlock_maelor_night_guide':daily('Seguir Maelor ao encontro de Nyx','Use a lente de Luandil na noite de Nyx (dia 21)',0,()=>{v.flags.nyx=true;},v.flags.nyx?'Caminho já descoberto.':lunar.event(s.day)!=='nyx'||s.hour<20?'Volte na noite do dia 21, a partir das 20h.':!s.bag.luandil_lens?'Traga a lente de Luandil.':'');break;
    }
  }
  const arrivalLines={
    npc_corvus:['mq_act1_00','Trouxe a carta? A água dorme sob sua fazenda. Esqueci um verso da Litania do Primeiro Retorno… Procure Thalindra no Arquivo.',
      'E meu tio?','Dário tomou a estrada da serra. Pediu umas semanas de sossego. De botas velhas, veja só.'],
    npc_thalindra:['mq_act1_01_fonte_adormecida','Não encoste! São os diários da fundação. Preciso de cinco pedras pra escorar a estante. E pergunte ao Maelor pelo canto da água.',
      'E a Litania?','Aqui, na margem, alguém anotou “Litania do Primeiro Retorno”. Logo abaixo tem um verso… e uma mancha de água.'],
    npc_maelor:['mq_act1_02_registros_perdidos','No quinto andar da caverna, encosta o ouvido na pedra. É a água da sua fazenda. Depois conta as luas no céu e na Fonte.',
      'Por que contar as luas?','Conta as luas no céu. Agora na água da Fonte. Falta uma lá em cima, não falta?']
  };
  function arrivalLine(v,id){
    const line=arrivalLines[id],quest=line&&v.quests[line[0]];
    if(quest&&!quest.done)return line;
  }
  const dailyTalk=globalThis.Cotidiano||(typeof require==='function'?require('./cotidiano.js'):null);
  function firstClue(v,id){
    const clue=arrivalLine(v,id);
    return clue&&(!v.quests[clue[0]].spoken||v.daily['clue'+id]===clue[0])?clue:null;
  }
  function arrivalReply(s,id){
    if(!s.village.node||s.village.node==='node_greeting'||s.village.node==='turn_'+id){
      const turn=dailyTalk?.milestone(s,id);
      if(turn)return turn;
    }
    const v=s.village;
    if(id==='npc_pip'&&v.node==='pip_receipt'){
      const choice=v.chainLog.sq_pip_1?.choice;
      return cenas.pt(sceneFor('sq_pip_1')?.choices.find(c=>c.id===choice)?.result);
    }
    const clue=arrivalLine(v,id);
    if(!clue)return;
    if(v.node==='arrival_'+id)return clue[3];
    if(v.node==='mission_'+id)return clue[1];
    if(v.node==='node_greeting'&&firstClue(v,id))return occasions?.birthday(s,id)||clue[1];
  }
  function greeting(s,id,talking=false){
    const birthday=occasions?.birthday(s,id);
    if(birthday)return birthday;
    const clue=firstClue(s.village,id);
    if(clue)return clue[1];
    const v=s.village;
    if(!v.daily['vida_'+id]||(!talking&&v.node==='vida_echo')){
      // Uma atualização de Savra por etapa. O diário conserva as instruções.
      const rescue=v.rescue;
      const report=id==='npc_savra'&&!rescue?.resolved?
        'care'+Number(!!rescue?.wheel)+Number(!!rescue?.tide):null;
      const heard=report&&v.smallTalk?.[id]?.seen?.[report];
      const line=(!heard||heard===s.day)&&meetings?.life?.line(s,id);
      if(line&&report&&talking)dailyTalk.remember(s,id,report);
      if(line){
        if(talking){v.daily['vida_'+id]=true;v.node='vida_echo';}
        return line;
      }
    }
    const answer=talking?remarks.talk(s,id):remarks.current(s,id);
    if(answer)return answer;
    const anniversary=stories.anniversary(s,id);
    if(anniversary)return anniversary;
    const memory=invites.recall(s,id,talking);
    if(memory)return memory;
    const moon=dailyTalk?.lunarLine(id,lunar.event(s.day));
    if(moon)return moon;
    return dailyTalk?.pick(s,id,talking,D,calendar(s).festival,social);
  }
  const stages=['Sem vínculo','Interesse','Namoro','Compromisso'];
  function friendLevel(v,id){return [10,30,60,100,150].filter(min=>count(v.friend,id)>=min).length;}
  // Feição do retrato: reação do dia (presente) tem prioridade; senão, laço e amizade.
  function feicao(s,id){
    const v=init(s),level=friendLevel(v,id),points=count(v.friend,id),mood=v.daily?.['mood'+id];
    // A atitude deixada por uma escolha dura até outra escolha mudá-la.
    const key=(social.strained(v,id)?(v.attitude?.[id]==='hatred'?'hatred':'disdain'):mood)||v.attitude?.[id]||(v.romance?.[id]?.stage>=2||level>=4?'love':level>=1?'happiness':'neutral');
    const labels={neutral:['Neutro','Neutral'],happiness:['Contente','Happy'],love:['Afeto','Fond'],disdain:['Desdém','Disdain'],hatred:['Irritado','Angry']};
    const next=[10,30,60,100,150].find(min=>points<min);
    return {key,label:labels[key],level,points,next:next??null};
  }
  function partners(v){return Object.entries(v.romance).filter(([id,r])=>r.stage>=2&&!social.absent(v,id)).length;}
  const stories=globalThis.HistoriasVaalara||require('./historias-vaalara.js');
  function deepen(v,id,kind){
    if(id==='npc_liora')return;
    const bond=v.romance[id];if(!bond||bond.stage>=3||social.strained(v,id))return;
    bond[kind]++;
    if(bond.talk>=3&&bond.gift>=1&&social.ready(v,id)&&(bond.stage!==1||partners(v)<2)){bond.stage++;bond.talk=0;bond.gift=0;}
  }
  const forgeGuardians={recipe_unlock_mithril_work:60,recipe_unlock_bromecian_work:75,recipe_unlock_blackstone_work:90,recipe_unlock_meteoric_work:100};
  function learned(s,slug){
    if(!slug||s.village.unlocks[slug])return true;
    const depth=forgeGuardians[slug];
    return depth && Object.values(s.adv?.visited||{}).some(f=>f.depth===depth&&f.enemies?.some(e=>e.boss&&e.hp<=0));
  }
  function doorReason(s,id){
    const h=D.homes[id];if(!h)return 'Endereço desconhecido.';
    if(h.lobby)return '';
    // Visita antes da abertura. O caixa continua sujeito ao próprio expediente.
    if(meetings?.active(s)?.place===id)return '';
    if(h.commercial&&!open(s,h.inside[0]||h.owner))return 'Atendimento das '+hours(h.inside[0]||h.owner)+'.';
    if(!h.commercial&&(s.hour<6||s.hour>=22))return 'Visitas entre 06h e 22h.';
    return '';
  }
  function enter(s,id){
    const reason=doorReason(s,id);if(reason)return reason;
    const v=s.village,h=D.homes[id];v.returnPose={x:s.x,y:s.y};s.house=id;s.scene='interior';s.x=.5;s.y=.832;
    v.room=h.rooms[0];v.chosen=h.owner||'npc_renko';v.node=null;v.shop=D.people[v.chosen]?.shop||'shop_renko';v.door=null;v.activeCounter=null;
    return 'Você entrou em '+homeName(id)+'.';
  }
  const quests=[
    {id:'quest_first_supplies_for_cindar',name:'Suprimentos para Cindar',who:'Thalindra',requirements:'2 madeiras e 2 pedras',gold:50},
    {id:'quest_tools_for_the_town',name:'Ferramentas para a Cidade',who:'Pip',requirements:'Venda uma colheita após aceitar',gold:30},
    {id:'quest_echo_from_the_cave',name:'Eco das Cavernas',who:'Maelor',requirements:'Explore o primeiro andar após aceitar',gold:60}
  ];
  // Eco das Cavernas também se abre pelo vestígio de Maelor achado no primeiro andar.
  const vestige=v=>!!v.flags?.maelorVestige;
  const questOpen=(v,i)=>!i||v.quests[quests[i-1].id]?.done===true||quests[i].id==='quest_echo_from_the_cave'&&vestige(v);
  const questStory=(v,q)=>q.id==='quest_echo_from_the_cave'&&vestige(v)?'Uma picareta gasta com o nome de Maelor estava no primeiro andar. Conte a ele e explore o andar.':q.requirements;
  function farmDate(day){
    const c=calendar({day});
    return c.day+' de '+c.season+' · Ano '+c.year;
  }
  function calendar(s){
    const y=yearDay(s),season=Math.floor((y-1)/28),d=(y-1)%28+1;
    return {season:seasons[season],day:d,year:Math.floor((s.day-1)/112)+1,week:(s.day-1)%7+1,moon:moons[Math.floor((d-1)*8/28)],festival:festivals[y]?.name,peak:lunar.name(s.day)||undefined};
  }
  // Pedidos do protótipo para os moradores sem cadeia pessoal no catálogo.
  const commissions={
    npc_hess:[['item_material_fiber',6,'Reúna seis fibras para as costuras de Hess.'],['item_material_iron_ore',5,'Entregue cinco minérios de ferro para as fivelas da oficina.']],
    npc_mella:[['item_crop_wheat',4,'Leve quatro trigos ao forno de Mella.'],['item_crop_carrot',6,'Entregue seis cenouras para a sopa da colheita.']],
    npc_sael:[['item_fish_common',3,'Traga três peixes comuns para a banca de Sael.'],['item_fish_mirrorfin',1,'Pesque uma barbatana-espelho à noite e entregue a Sael.']],
    npc_tibbet:[['item_material_wood',6,'Leve seis madeiras para os bancos do templo.'],['item_crop_wheat',8,'Entregue oito trigos para as famílias atendidas pelo templo.']],
    npc_velorin:[['item_material_stone',8,'Leve oito pedras para o reparo da praça.'],['item_material_wood',12,'Entregue doze madeiras para o abrigo da aldeia.']],
    npc_vaalara_wanderer_01:[['item_material_fiber',5,'Entregue cinco fibras para remendar a mochila do peregrino.'],['item_crop_carrot',5,'Separe cinco cenouras para a travessia.']],
    npc_nymiriano:[['item_material_stone',6,'Reúna seis pedras para marcar o caminho da Fonte.'],['item_material_iron_ore',8,'Leve oito minérios de ferro para reforçar a passagem.']]
  };
  const personal=D.chains.concat(Object.entries(commissions).flatMap(([npc,rows])=>rows.map(([itemId,qty,hint],i)=>({
    npc,id:'trust_'+npc+'_'+(i+1),step:i+1,kind:'Deliver',itemId,qty,hint,friend:i?2:0,level:i?12:4,gold:i?35:15,xp:i?40:20
  }))),[{npc:'npc_tibbet',id:'trust_npc_tibbet_3',step:3,kind:'Talk',target:'npc_tibbet_sacristy',qty:1,friend:2,level:16,gold:45,xp:60}]);
  // Cenas com escolha nos pedidos pessoais (ENREDO). Conversa genérica não conclui um pedido com cena.
  const cenas=globalThis.CenasMoradores||(typeof require==='function'?require('./cenas-moradores.js'):null);
  const recordsWorld=globalThis.RegistrosVaalara||(typeof require==='function'?require('./registros-vaalara'):null);
  const returns=globalThis.RetornosCidade||(typeof require==='function'?require('./retornos-cidade'):null);
  const sceneFor=(id,v)=>{
    const base=cenas?.get(id)||null;
    return v&&returns?returns.project(v,id,base):base;
  };
  const dialogueOnly=(q,scene)=>q.kind==='Talk'&&scene&&!scene.requiresObjective;
  function sceneWait(s,q,scene,n){
    if(dialogueOnly(q,scene))return scene.when?.(s)||'';
    return n>=q.qty?'':describeChain(q)+' · '+n+'/'+q.qty;
  }
  const relacoes=globalThis.RelacoesMoradores||(typeof require==='function'?require('./relacoes-moradores.js'):null);
  // Cena pronta para o morador: o balão mostra o texto e os botões mostram só as escolhas.
  function sceneReady(s,id){
    const v=s.village,q=personal.find(q=>q.npc===id&&!v.chainLog[q.id]?.done),st=q&&v.chainLog[q.id],scene=q&&sceneFor(q.id,v);
    if(!st||!scene)return null;
    return sceneWait(s,q,scene,chainProgress(s,q,st))?null:scene;
  }
  const requestsFor=id=>personal.filter(q=>q.npc===id);
  function requirement(v,id,cave){
    const points=count(v.friend,id),minimum=id==='npc_pip'?(cave?20:10):(cave?60:30),missing=[];
    const requests=requestsFor(id);
    if(points<minimum)missing.push('Amizade '+points+'/'+minimum);
    if(!v.chainLog[requests[0]?.id]?.done)missing.push('conclua o primeiro pedido pessoal');
    if(cave&&!v.chainLog[requests[1]?.id]?.done)missing.push('conclua o segundo pedido (prova de confiança)');
    return missing.join(' · ');
  }
  function inviteHint(v,id){
    if(!routines.profiles[id])return '';
    const cave=Object.hasOwn(v.companions,id);
    const pending=requirement(v,id,cave);
    return pending?(cave?'Caverna':'Convite')+' · '+pending:
      cave?'Confiança conquistada':'Convite disponível em Companheiros';
  }
  function targetItem(q){
    if(q.itemId)return q.itemId;
    const aliases={grape:'item_crop_brigandini_grape',premium_feed:feed,festival_feast:festivals[63].dish,fiber:'item_material_fiber',wood,stone};
    return aliases[q.target]||Object.keys(D.items).find(id=>id.endsWith('_'+q.target))||('item_quest_'+q.target);
  }
  function deliveryItem(s,q){
    const item=targetItem(q);
    if(q.target==='festival_feast'&&!s.bag[item]&&s.bag.item_festival_cake)return 'item_festival_cake';
    return item;
  }
  function track(s,kind,target){
    const daily=s.village.daily;
    if(kind==='Plant')daily.plantings=(daily.plantings||0)+1;
    if(kind==='Plant'&&target==='item_seed_thandra_wheat')daily.thandra=(daily.thandra||0)+1;
    for(const q of personal){
      const st=s.village.chainLog[q.id];if(!st||st.done||q.kind!==kind)continue;
      if(dialogueOnly(q,sceneFor(q.id)))continue;
      const match=q.target==='any'||target.endsWith(q.target)||target===q.target||
        (kind==='Talk'&&(q.target.startsWith(target+'_')||q.target==='npc_charter_signatures'));
      if(match){
        if(kind==='Talk'){
          const key=q.target==='npc_charter_signatures'?target:target+'-'+s.day;
          st.contacts??={};if(st.contacts[key])continue;
          if(q.target.includes('midnight')&&s.hour>2)continue;
          if(q.target.includes('night_round')&&s.hour>=6&&s.hour<20)continue;
          st.contacts[key]=true;
        }
        st.n=Math.min(q.qty,st.n+1);
      }
    }
  }
  // Nomes legíveis para alvos de pedidos pessoais que não são itens do catálogo.
  const chainTargetNames={candle:'velas',library_book_set:'conjuntos de livros da biblioteca',iron_ore:'minério de ferro',glowcap:'cogumelos luminosos',
    essence_ice:'essências de gelo',creature_sample:'amostras de criatura',nymirian_engraving:'gravura de Nymirian',premium_feed:'ração especial',
    grape:'uvas',mirrorfin:'barbatana-espelho',stone:'pedras',glacier_hide:'pele glacial',fiber:'fibras',veil_cloth:'tecido do Véu',
    midnight_dress_order:'encomenda do vestido da meia-noite',stamped_forms:'formulários carimbados',first_build_license_form:'formulário da primeira licença',
    torn_registry_page:'página rasgada do registro',wood:'madeira',self_repairing_wood_sample:'amostra de madeira que se refaz',dark_stone_buyer_lead:'pista do comprador da pedra negra',
    pip_seed_shop_parcel:'encomenda de sementes do Pip',wrong_sealed_letter:'carta selada trocada',renko_late_order:'pedido atrasado do Renko',
    traveler_supplies:'suprimentos do viajante',trail_herb:'ervas da trilha',cave_underfungus:'fungos subterrâneos',erased_record:'registro apagado',
    any:'qualquer colheita',alihana_tear:'lágrimas de Alihana',shadowroot:'raiz-sombria',boss_forge_tyrant:'Tirano da Forja',boss_packlord_ruvash:'Ruvash, senhor da matilha',
    band_veilkin_witch:'bruxas do Véu',band_grimfang:'presas-sombrias',band_low_road_creature:'criaturas da estrada baixa',band_2_miniboss:'guardião da segunda faixa',
    band_night_pest:'pragas noturnas',npc_hund_night_round:'Hund durante a ronda noturna',npc_yael:'Yael',npc_charter_signatures:'moradores para as assinaturas',
    npc_corvus_faith_dialogue:'Padre Corvus sobre a fé',npc_mara_license_case:'Mara sobre o caso da licença',npc_nimble_first_structure_move:'Nimble sobre mover a primeira estrutura',
    npc_gurd_tavern_brawl:'Gurd sobre a briga na taverna',npc_yael_after_midnight:'Yael depois da meia-noite',npc_yael_price_of_silence:'Yael sobre o preço do silêncio',
    npc_pip_garden_ghost:'Pip sobre o fantasma da horta',npc_alaric_incident_report:'Alaric sobre o relatório do incidente',npc_renko_ownerless_goods:'Renko sobre as mercadorias sem dono',
    npc_renko_three_smiles:'Renko sobre os três sorrisos',npc_liora_song_no_author:'Liora sobre a canção sem autor',npc_orlan_open_account:'Orlan sobre a conta em aberto',
    npc_maelor_steps_no_light:'Maelor sobre os passos sem luz',npc_maelor_silence_protects:'Maelor sobre o silêncio que protege',
    ruin_shallow_anvil:'a bigorna da ruína rasa',cave_entrance_hen:'a entrada da caverna',cave_singing_vein_15:'o veio cantante do andar 15',footprints_investigation:'as pegadas',
    temple_litany_fragment:'o fragmento da litania no templo',old_wall_investigation:'o muro antigo',statue_garden_night:'o jardim das estátuas à noite',
    cave_band_2_dream_echo:'o eco do sonho na segunda faixa',shadowless_guest_investigation:'o hóspede sem sombra'};
  function describeChain(q){
    const sceneHint=sceneFor(q.id)?.hint?.pt;
    if(sceneHint)return sceneHint;
    if(q.hint)return q.hint;
    if(q.id==='sq_renko_1')return 'Busque três pedidos atrasados em Serviços na cidade e entregue-os a Renko.';
    if(q.id==='sq_gruta_1')return 'Leve cinco uvas Brigandini dos canteiros a Gruta na estalagem.';
    if(q.id==='sq_gruta_2')return 'Pesque uma barbatana-espelho no lago da fazenda à noite e leve-a a Gruta.';
    if(q.id==='sq_gruta_3')return 'Receba o banquete na barraca do Festival da Colheita, no dia 7 do Véu, e entregue-o a Gruta.';
    if(q.id==='sq_dagna_1')return 'Leve oito pedras a Dagna.';
    if(q.id==='sq_dagna_2')return 'Investigue o veio cantante no andar 15 da caverna e volte a falar com Dagna.';
    if(q.id==='sq_dagna_3')return 'Leve a Dagna uma pele glacial, obtida ao derrotar o Glacier Maw nos andares 36 a 40.';
    if(q.id==='sq_yael_1')return 'Procure Yael no mercado noturno depois da meia-noite e converse antes de ele sair às 2h.';
    if(q.id==='sq_yael_2')return 'Vasculhe o bosque da fazenda em busca de três pistas sobre o comprador de pedra escura e leve-as a Yael.';
    if(q.id==='sq_yael_3')return 'Encontre Yael durante o expediente noturno e converse sobre o preço do silêncio.';
    if(q.id==='sq_nimble_1')return 'Leve dez madeiras do bosque da fazenda a Nimble.';
    if(q.id==='sq_nimble_2')return 'Procure no bosque da fazenda a amostra de madeira regenerativa e leve-a a Nimble.';
    if(q.id==='sq_pip_1')return 'Busque a encomenda de sementes nos Serviços da cidade e entregue a Pip.';
    if(q.id==='sq_pip_2')return 'Converse com Pip sobre o fantasma do jardim.';
    if(q.id==='sq_pip_3')return 'Busque a carta trocada nos Serviços da cidade e devolva a Pip.';
    if(q.id==='sq_tovin_1')return 'Busque o formulário carimbado nos Serviços da cidade e entregue a Tovin.';
    if(q.kind==='Collect'||q.kind==='Deliver'){
      const item=targetItem(q);
      if(D.items[item]){
        const verb=q.kind==='Collect'?questText('Consiga','Collect'):questText('Entregue','Deliver');
        return verb+' · '+q.qty+' × '+(globalThis.Mochila?.nome(item)||label(item));
      }
    }
    const verb={Plant:'Plante',Harvest:'Colha',Defeat:'Derrote',Collect:'Consiga',Talk:'Converse',Reach:'Investigue',Deliver:'Entregue',Craft:'Fabrique'}[q.kind];
    const named=chainTargetNames[q.target];
    if(named)return verb+' · '+(q.qty>1?q.qty+' × ':'')+named;
    return verb+' · '+q.qty+' × '+q.target.replace(/^(npc|band|boss)_/,'').replaceAll('_',' ');
  }
  function chainProgress(s,q,st){
    if(q.kind==='Defeat'){
      const catalog=globalThis.AventuraDados||(typeof require==='function'?require('./aventura-dados.js'):null);
      const group=q.target.replace(/^(boss|band)_/,'');
      const yes=(id,d)=>group==='2_miniboss'?d?.mini&&d.band===2:
        group==='low_road_creature'?d?.band===1&&!d.boss&&!d.mini:
        group==='night_pest'?/roost_cave_bat|verdant_mite|cave_mite$/.test(id):id.includes(group);
      return Math.min(q.qty,Object.entries(s.adv?.kills||{}).reduce((sum,[id,n])=>
        sum+(yes(id,catalog?.enemies[id])?Math.max(0,n-(st.kills?.[id]||0)):0),0));
    }
    if(['Collect','Deliver'].includes(q.kind))return Math.min(q.qty,count(s.bag,deliveryItem(s,q)));
    return st.n;
  }
  function civicObjectives(s,index,st){
    if(index===0)return [wood,stone].map(id=>objective(label(id),count(s.bag,id),2,id));
    if(index===1)return [objective('Venda uma colheita após aceitar',st&&s.village.sales>st.sales)];
    return [objective('Explore o primeiro andar após aceitar',st&&s.village.visitedCave)];
  }
  const questText=(pt,en)=>globalThis.Idioma?.escolher(pt,en)||pt;
  const questServices={
    service_unlock_brumdar_tempering:['Têmpera de armas','Weapon tempering'],
    service_unlock_ozzra_scrolls:['Pergaminhos de Ozzra','Ozzra’s scrolls'],
    service_unlock_thalindra_double_analysis:['Análise dupla','Double analysis'],
    service_unlock_sylveth_offseason_trade:['Comércio fora de estação','Off-season trade'],
    service_unlock_eiran_animal_boarding:['Hospedagem de animais','Animal boarding'],
    service_unlock_gruta_daily_dishes:['Pratos do dia','Daily dishes'],
    service_unlock_dagna_vein_map:['Mapa de veios','Ore vein map'],
    service_unlock_zrix_rescue_discount:['Desconto no resgate','Rescue discount'],
    service_unlock_hund_board_bonus:['Bônus nos contratos','Contract bonus'],
    service_unlock_mirela_backpack_upgrade:['Melhoria da mochila','Backpack upgrade'],
    service_unlock_tovin_farm_charters:['Cartas de concessão da fazenda','Farm charters'],
    service_unlock_corvus_blessing:['Bênção de Corvus','Corvus’s blessing'],
    service_unlock_mara_preferred_registry:['Prioridade no registro','Priority registration'],
    service_unlock_nimble_move_discount:['Desconto na mudança','Relocation discount'],
    service_unlock_gurd_heavy_cleanup:['Limpeza pesada','Heavy cleanup'],
    service_unlock_yael_book_order:['Encomenda de livros','Book orders'],
    service_unlock_pip_express_runs:['Entregas expressas','Express deliveries'],
    service_unlock_alaric_extended_patrol:['Patrulha estendida','Extended patrol'],
    service_unlock_renko_rotating_rare_stock:['Estoque raro rotativo','Rotating rare stock'],
    service_unlock_liora_rest_song:['Canção de descanso','Song of rest'],
    service_unlock_orlan_reserved_room:['Quarto reservado','Reserved room'],
    service_unlock_savra_antidote_bench:['Bancada de antídotos','Antidote bench'],
    service_unlock_maelor_night_guide:['Guia noturno','Night guide']
  };
  // Conclusão comum dos pedidos pessoais, com ou sem cena.
  function finishChain(s,q,st,chosen,p){
    const v=s.village;
    social.act(v,chosen,'request');
    if(['Collect','Deliver'].includes(q.kind))add(s.bag,deliveryItem(s,q),-q.qty);st.done=true;
    const {gold,xp}=personalRewards(q);
    s.gold+=gold;globalThis.Aventura?.rewardXp?.(s,xp);v.friend[chosen]=count(v.friend,chosen)+8;
    if(q.service)v.flags[q.service]=true;if(q.id==='sq_maelor_3')v.flags.sq_maelor_secret=true;if(q.item)add(s.bag,q.item,1);
    // O primeiro pedido de um mestre ensina a técnica de entrada dele, sem gastar ponto.
    const G=globalThis.Grimorio,taught=q.step===1&&s.adv?.ranks&&G?G.teach(s.adv,G.masterEntry(chosen),'mestre'):'';
    if(taught)globalThis.Aventura?.announceTechniques?.(s,[taught]);
    return 'Pedido entregue · +'+gold+' ouro e +8 amizade.'+(taught?' '+p.name+' ensinou '+taught+'.':'');
  }
  function personalRewards(q){
    const multiplier=1+.08*q.level;
    return {gold:Math.floor(q.gold*multiplier),xp:Math.floor(q.xp*multiplier),friend:8,item:q.item,service:q.service?questText(...questServices[q.service]):null};
  }
  // Manter o objetivo visível junto da última pista efetivamente ouvida.
  function storyNote(s,q,st){
    if(!st||st.done)return q.desc;
    const c=s.village.continuity||{};
    if(q.id==='mq_act4_03_vel_karaum'&&st.spoken&&count(s.bag,'item_material_stabilized_blackstone')<2)
      return questText('Nymirian aponta para a armadura do Cavaleiro Veilkin do Vazio. “Procure nas placas. A pedra ali já está estável.”',
        'Nymirian points to the Veilkin Void-Knight’s armour. “Look in the plates. The stone there is already stable.”')+' '+q.desc;
    if(q.id==='mq_act1_02_registros_perdidos'&&count(s.bag,stone)<5)
      return q.desc+' '+questText('Se faltar pedra, o Arquivo de Thalindra vende por unidade.','Thalindra’s Archive sells individual stones if you’re short.');
    if(!st.spoken&&['npc_vaelrion','npc_nymirian'].includes(q.talk)&&s.adv.deepestXpFloor>q.depth)
      return questText('Volte ao andar ','Return to floor ')+q.depth+questText(' e examine a escada de saída. ',' and inspect the exit stairs. ')+q.desc;
    if(q.id==='mq_act2_05_fragment_of_memory'&&c.lina&&!c.door){
      const clue=c.beans?
        questText('O sobrevivente desafinou na última nota. Quero ouvir quem cantava atrás da porta.','The survivor missed the last note. I want to hear who sang behind the door.'):
        questText('Lina, segundo turno. Por que a água disse o nome dela com a voz de Dário?','Lina, second shift. Why did the water say her name in Dário’s voice?');
      return clue+' '+q.desc;
    }
    if(q.id===plotline.mercy&&!c.mother&&(c.tape||c.wheel))
      return (c.wheel?questText('Três sulcos na curva. A roda deixou um caminho.','Three grooves at the bend. The wheel left a trail.'):
        questText('Três batidas na fita. Preciso achar esse som na galeria.','Three knocks on the tape. I need to find that sound in the gallery.'))+' '+q.desc;
    if(q.id==='mq_act4_02_the_jailer'&&c.litany&&s.adv.deepestXpFloor>=80){
      const clue=s.adv.deepestXpFloor<85?
        questText('No ensaio, perdi a minha vez. Outra casa respondeu por mim.','I missed my turn in rehearsal. Another household answered for me.'):
        c.book==='sealed'?questText('Tovin levou os versos de porta em porta. Cada casa sabe quando entrar.','Tovin took the verses door to door. Each household knows when to join in.'):
        questText('Na praça, deixamos duas pausas para quem preferiu cantar de casa.','In the square we left two pauses for those who chose to sing from home.');
      return clue+' '+q.desc;
    }
    return q.desc;
  }
  function journal(s,onlyId){
    const v=s.village,entries=[];
    function addEntry(q,st,group,npc,description,objectives,reward,locked=false){
      const state=st?.done?'done':st?'active':locked?'locked':'available';
      const goals=state==='done'?objectives.map(r=>({...r,current:r.goal})):objectives;
      entries.push({id:q.id,name:q.name,state,group,npc,description,objectives:goals,reward,tracked:state==='active'&&v.trackedQuest===q.id});
    }
    const matches=id=>!onlyId||id===onlyId;
    const current=D.story.find(q=>!v.quests[q.id]?.done);
    for(const q of D.story){
      const st=v.quests[q.id];if(!matches(q.id)||(!st&&q!==current))continue;
      addEntry(q,st,'story',q.talk,storyNote(s,q,st),storyObjectives(s,q,st||{}),{gold:q.gold});
    }
    quests.forEach((q,i)=>{
      if(!matches(q.id))return;
      const st=v.quests[q.id],locked=!questOpen(v,i);
      addEntry(q,st,'town','npc_'+q.who.toLowerCase(),questStory(v,q),civicObjectives(s,i,st),{gold:q.gold},locked);
    });
    for(const q of personal){
      const st=v.chainLog[q.id];if(!st||!matches(q.id))continue;
      const person=npcName(q.npc),desc=describeChain(q),item=['Collect','Deliver'].includes(q.kind)?deliveryItem(s,q):null;
      const name=person+' · '+q.step+'/'+requestsFor(q.npc).length;
      addEntry({...q,name},st,'personal',q.npc,desc,[objective(item?label(item):desc,chainProgress(s,q,st),q.qty,item)],personalRewards(q));
    }
    orders?.journal(s,matches,addEntry,objective,label,basePrice);
    for(const [day,event] of Object.entries(festivals)){
      const [id,title,goal,gold,xp]=festivalMissions[event.id];
      for(const [key,st] of Object.entries(v.events)){
        if(!matches(key)||!key.startsWith(id+'_y'))continue;
        const today=Number(day)===yearDay(s)&&key===id+'_y'+calendar(s).year;
        if(!today&&!st.done)continue;
        addEntry({id:key,name:event.name},st,'festival',null,'',[objective(title,festivalProgress(s,id,st),goal)],{gold,xp});
      }
    }
    if(v.hunt&&matches('zrix_hunt_'+v.hunt.week)){
      const st=v.hunt;
      addEntry({id:'zrix_hunt_'+st.week,name:'Contrato semanal de caça'},st,'town','npc_zrix','',[objective(questText('Derrote três criaturas','Defeat three creatures'),kills(s)-st.kills,3)],{gold:st.gold??(v.flags.service_unlock_hund_board_bonus?100:80)});
    }
    return entries;
  }
  function trackQuest(s,id){
    if(!id){s.village.trackedQuest=null;return true;}
    if(journal(s,id)[0]?.state!=='active')return false;
    s.village.trackedQuest=id;return true;
  }
  function chainOpportunity(s,area,opt,work,need){
    const v=s.village;
    for(const q of personal){
      const st=v.chainLog[q.id];if(!st||st.done||chainProgress(s,q,st)>=q.qty)continue;
      const payload=targetItem(q),target=q.targetLabel||({candle:'Vela da vigília',temple_litany_fragment:'Fragmento da litania',cave_singing_vein_15:'veio cantante do andar 15'})[q.target]||labels[payload]||q.target.replaceAll('_',' ');
      if((q.kind==='Collect'||q.kind==='Deliver') && q.target!=='festival_feast' && !D.items[payload] && area===(q.kind==='Collect'?'forest':'services')){
        work(area+':objective:'+q.id,'Buscar · '+target,'Pedido de '+D.people[q.npc].name,2,'',()=>{add(s.bag,payload,1);return 'Obtido · '+target;});
      }
      if(q.kind==='Reach'){
        const places={ruin_shallow_anvil:['mine',1,10],cave_entrance_hen:['ascent',1,1],cave_singing_vein_15:['mine',15,15],
          cave_mark_levels:['descent',1,101],lost_patrol_kit:['caveChest',1,101],cave_rescue_level_40:['caveChest',40,40],
          cave_band_2_dream_echo:['mine',11,25],footprints_investigation:['forest'],temple_litany_fragment:['interior','House_Temple'],
          old_wall_investigation:['interior','House_GateKeeper'],statue_garden_night:['residents'],shadowless_guest_investigation:['interior','House_Inn']};
        const [where,low,high]=places[q.target]||[];
        const here=high?s.scene==='cave'&&s.adv.floor>=low&&s.adv.floor<=high:
          low?s.scene==='interior'&&s.house===low:q.target==='statue_garden_night'?s.scene==='town'&&(s.hour<6||s.hour>=20):s.scene==='farm';
        if(area===where&&here&&(!high||caveClue(s,where))){
          const place=[s.scene,s.house||'',s.adv?.floor||1].join('-');
          opt(area+':explore:'+q.id,'Investigar · '+target,'Examinar o local da pista.',st.places?.[place]?'Local já investigado.':'',()=>{
            (st.places||={})[place]=true;st.n++;return 'Pista registrada.';
          });
        }
      }
      if(q.kind==='Craft'&&area==='workshop'){
        opt('workshop:request:'+q.id,'Preparar · '+target,'1 madeira por unidade',need({[wood]:1}),()=>{add(s.bag,wood,-1);st.n++;return 'Encomenda preparada.';});
      }
    }
  }
  function ashwingNest(s){
    const a=s.adv,f=a?.visited?.[a.run+'-'+a.floor],v=s.village;
    if(s.scene!=='cave'||a?.festivalMatch||a?.dead||!v||v.flags.coldEgg||v.eggDay||v.flags.dragon_egg_hatched)return null;
    if(!f?.enemies?.some(e=>e.type==='enemy_ashwing_matriarch'))return null;
    return f.sites?.find(p=>p.kind==='vista')||null;
  }
  function atNimbleIncubator(s){
    if(s.scene!=='interior'||s.house!=='House_Workshop')return false;
    const world=globalThis.Mundo,spot=world?.interiorSpots(s).find(p=>p.furniture==='Station_Carpentry');
    return !!spot&&world.interiorGeo(s).roomAt(s.x,s.y)==='workshop'&&Math.hypot((s.x-spot.x)*1536,(s.y-spot.y)*1024)<=60;
  }
  function merchantActions(s,area,opt,merchant){
    const a=s.adv,v=s.village,flag=v.flags;
    const lines=[['item_material_glowcap',5,'item_consumable_potion_hp_large'],['item_material_frost_core',3,'item_material_frost_core'],['item_material_wyrmling_scale',1,'item_accessory_wyrmling_charm']];
    const idx=v.merchantLists?.done||0;
    if(merchant.secret&&idx<lines.length){const [item,n,reward]=lines[idx],id='scq_merchant_list_'+(idx+1);
      opt(area+':'+id,'Lista do mercador · '+(idx+1),n+' × '+label(item),count(s.bag,item)<n?'Ingredientes insuficientes.':'',()=>{
        add(s.bag,item,-n);add(s.bag,reward,1);v.merchantLists={run:a.run,done:idx+1};flag[id]=true;flag.merchant_discount_10=true;return 'Lista concluída · desconto de 10% no mercador.';
      });
    }
    const offers=merchant.legacy?[['item_consumable_potion_hp_small',1,20]]:merchant.offers;
    for(const [i,[item,quantity,base]] of offers.entries()){
      const price=flag.merchant_discount_10?Math.round(base*.9):base;
      const title=merchant.legacy?'Provisão do mercador errante':'Comprar · '+label(item);
      opt(area+':merchant'+(merchant.legacy?'':':'+i),title,quantity+' × '+label(item)+' · '+price+' ouro',s.gold<price?'Ouro insuficiente.':'',()=>{
        s.gold-=price;paidItem(s,item,quantity,price);return 'Provisão comprada · '+quantity+' × '+label(item)+'.';
      });
    }
  }
  function livingWaterId(s){
    return ['item_agua_viva','item_consumable_agua_viva'].find(id=>s.bag?.[id]>0);
  }
  function secrets(s,area,opt){
    const v=s.village,a=s.adv;
    if(!a)return;
    const flag=v.flags,done=(key)=>!!flag[key],met=(type)=>a.seen?.[type]||a.kills?.[type];
    const oldPanel=area==='battle'||area==='caveChest';
    const merchant=caveMerchant.current(s);
    if(merchant&&(merchant.legacy?oldPanel:area==='wanderingMerchant'&&Math.hypot((merchant.x-s.x)*globalThis.PisoCaverna.width,(merchant.y-s.y)*globalThis.PisoCaverna.height)<=75)){
      merchantActions(s,area,opt,merchant);
    }
    if(oldPanel){
      const depth=a.floor;
      const king=a.visited?.[a.run+'-'+depth]?.enemies?.find(e=>e.type==='enemy_scrounger_king'&&e.hp>0);
      const seen=s.scene==='cave'&&king&&met(king.type)&&Math.hypot((king.x-s.x)*globalThis.PisoCaverna.width,(king.y-s.y)*globalThis.PisoCaverna.height)<150&&globalThis.Aventura?.sight(s,s,king);
      const rare=Object.entries(s.bag).filter(([id])=>/_gold$|mithril|meteor|relic_|essence_|wyrmling_scale|frost_core/.test(id));
      if(seen&&!done('scq_scrounger_bargain'))opt(area+':bargain','Barganha do Rei Sucateiro','Entregue 3 itens raros · anel e mercador no andar',rare.reduce((n,[,qty])=>n+qty,0)<3?'Requer 3 itens raros.':'',()=>{
        let left=3;for(const [id,n] of rare){const spend=Math.min(left,n);add(s.bag,id,-spend);left-=spend;if(!left)break;}
        flag.scq_scrounger_bargain=true;flag.scrounger_floor=depth;add(s.bag,'item_accessory_scrounger_ring',1);return 'O Rei ofereceu seu anel. Agora recebe viajantes neste andar.';
      });
      const wardenNear=s.scene==='cave'&&!a.dead&&!a.festivalMatch&&a.visited?.[a.run+'-'+depth]?.enemies?.some(e=>
        e.type==='enemy_silence_warden'&&e.hp>0&&!e.sealed&&Math.hypot((e.x-s.x)*globalThis.PisoCaverna.width,(e.y-s.y)*globalThis.PisoCaverna.height)<=62&&globalThis.Aventura?.sight(s,s,e));
      if(wardenNear&&!done('scq_warden_offering')){
        const id=livingWaterId(s);
        opt(area+':offering','Oferenda ao Guardião do Silêncio','1 Água Viva',id?'':'Requer Água Viva.',()=>{
          add(s.bag,id,-1);flag.scq_warden_offering=true;flag.warden_peaceful_forever=true;flag.nymirian_engraving_owned=true;add(s.bag,'item_key_nymirian_engraving',1);return 'O Guardião aceitou a oferenda.';
        });
      }
      if(s.scene==='cave'&&!a.festivalMatch&&!done('scq_goblin_truce')){
        const floor=a.visited?.[a.run+'-'+depth],chief=floor?.enemies?.find(e=>e.type==='enemy_goblin_warchief'&&!e.sealed);
        const duel=v.duel?.run===a.run&&v.duel.chiefId?v.duel:null;
        if(duel&&duel.floor===depth&&duel.chiefId===chief?.id){
          if(duel.outcome==='won')opt(area+':truce','Firmar trégua com o bando','Receber a insígnia do chefe','',()=>{
            flag.scq_goblin_truce=true;flag.goblinNeutralRun=a.run;flag.goblinNeutralPack=[...duel.members];
            add(s.bag,'item_accessory_warchief_crest',1);globalThis.Mochila?.sync(s,true);
            return s.bag.item_accessory_warchief_crest?'O bando reconhece sua vitória.':'O bando reconhece sua vitória. Retire a insígnia em Entregas.';
          });
          else if(duel.outcome==='active')opt(area+':ritual','Duelo ritual em andamento','Ataque apenas o chefe. Os integrantes do bando aguardam.','Vença o chefe primeiro.',()=>{});
          else opt(area+':retry','Desafio ritual encerrado',duel.outcome==='failed'?'O bando perdeu um integrante ou seu chefe caiu fora do duelo.':'Você deixou o encontro.','Tente em outra incursão.',()=>{});
        }else if(!duel&&chief?.hp>0&&Math.hypot((chief.x-s.x)*globalThis.PisoCaverna.width,(chief.y-s.y)*globalThis.PisoCaverna.height)<=200&&globalThis.Aventura?.sight(s,s,chief)){
          const members=chief.pack?floor.enemies.filter(e=>e!==chief&&e.pack===chief.pack&&!e.sealed):[];
          const missing=members.some(e=>e.hp<=0);
          const briefing=members.length?'Enfrente o chefe e poupe os guardas ('+members.length+').':'O chefe está sozinho. Vença o duelo ritual.';
          opt(area+':duel','Desafiar o chefe goblin',briefing,missing?'O bando já sofreu baixas nesta incursão.':'',()=>{
            const ids=members.map(e=>e.id);v.duel={run:a.run,floor:depth,chiefId:chief.id,members:ids,outcome:'active'};a.target=chief.id;
            for(const e of members)e.pending=null;
            if(floor.shots)floor.shots=floor.shots.filter(shot=>!ids.includes(shot.id));
            return 'O chefe aceita o duelo. Seu bando baixa as armas.';
          });
        }
      }
      const nest=ashwingNest(s);
      if(nest&&Math.hypot((s.x-nest.x)*globalThis.PisoCaverna.width,(s.y-nest.y)*globalThis.PisoCaverna.height)<=68&&globalThis.Aventura?.sight(s,s,nest))
        opt(area+':egg','Recolher ovo frio','Leve o ovo à incubadora na oficina de Nimble.','',()=>{flag.coldEgg=true;return 'Ovo do ninho recolhido.';});
    }
    if(area==='workshop'&&flag.coldEgg&&atNimbleIncubator(s))opt('workshop:egg','Incubar o ovo na oficina de Nimble','A incubação demora sete dias.','',()=>{flag.coldEgg=false;v.eggDay=s.day;return 'Incubação iniciada.';});
    if(area==='residents'&&v.chosen==='npc_mara'&&routines.plan(s,v.chosen)?.place===(s.scene==='interior'?s.house:s.scene)&&!flag.thrall_name_known&&(a.kills.enemy_blackstone_thrall||a.kills.enemy_mindbound_thrall))opt('residents:thrall','Revelar a Mara o nome do servo','Registrar o nome na memória da cidade.','',()=>{flag.thrall_name_known=true;return 'Mara registrou o nome esquecido.';});
  }
  function eventoNaPraca(s){
    const event=festivals[yearDay(s)];
    if(s.scene!=='town'||!event)return null;
    const host=routines.hostOnDuty(s)?.[0];
    return {id:event.id,name:event.name,objective:festivalMissions[event.id][1],hosts:host&&routines.plan(s,host).route==='festival'?[host]:[]};
  }
  function festivalProgress(s,id,st){
    const v=s.village;
    let n=0;
    if(id==='fq_plantio')n=v.daily.thandra||0;
    if(id==='fq_caravana'||id==='fq_torneio')n=st.wins||0;
    if(id==='fq_luas')n=Object.keys(v.daily).filter(k=>k.startsWith('echo/')).length;
    if(id==='fq_colheita')n=Object.keys(s.bag).some(k=>k.startsWith('item_crop_')&&k.endsWith('_gold'))?1:0;
    if(id==='fq_veus')n=+!!v.daily.veil;
    if(id==='fq_vigilia')n=+!!v.daily.vigil;
    if(id==='fq_anonovo')n=Object.keys(v.daily).filter(k=>k.startsWith('giftnpc_')).length;
    return n;
  }
  function festivalCheckpoint(s){
    if(s.scene!=='town')return null;
    const event=festivals[yearDay(s)],mission=festivalMissions[event?.id];
    if(!mission||!['fq_caravana','fq_torneio'].includes(mission[0]))return null;
    const key=mission[0]+'_y'+calendar(s).year,st=s.village.events[key],stage=st?.wins||0;
    if(!st||st.done||stage>=mission[2])return null;
    const escort=mission[0]==='fq_caravana',addresses=globalThis.EnderecosCidade||require('./enderecos-cidade.js');
    const anchor=escort&&stage===0?addresses.feira:addresses.byId.GateKeeper;
    // Na guarda, a parada fica na rua depois da soleira.
    const offset=anchor===addresses.byId.GateKeeper?12/833:.007;
    return {area:'festival',x:anchor.x,y:anchor.y+offset,label:escort?'Escolta da carga · '+(stage+1)+'/2':'Arena do portão · duelo '+(stage+1)+'/3',key,stage,escort};
  }
  const craftReviews=new WeakMap();
  let craftSerial=0;
  function practiceWork(s){
    if(s.adv?.efficiencyUntil>s.adv?.clock)globalThis.Grimorio?.credit(s.adv,s.adv.grimWork);
  }
  function workEnergy(s,energy){
    return energy>0&&s.adv?.efficiencyUntil>s.adv?.clock?Math.round(100*energy*(1-Math.min(.9,s.adv.efficiency||0)))/100:energy;
  }
  const simples=new Set(['recipe_bread','recipe_egg_breakfast','recipe_grilled_fish','recipe_pumpkin_soup']);
  function noFogaoVelho(s){
    const v=s.village;
    if(s.scene!=='farm'||v.farmArea==='south'||v.inGreenhouse||v.anexo||!v.farmHouseDoor)return false;
    const q=(globalThis.PlantaCabana||require('./planta-cabana')).grade(s);
    if(!q?.stove)return false;
    const u=s.x*1500-q.x,w=s.y*1000-q.y;
    return u>0&&u<q.w*16&&w>=0&&Math.hypot(u-q.stove[0]*16-8,w-q.stove[1]*16-8)<=32;
  }
  function workshopPlan(s,area,id,batches){
    const r=D.recipes[id],v=s.village,station=area==='pocket'?0:v.station;
    if(!['pocket','workshop'].includes(area)||!r||r.station!==station||!Number.isSafeInteger(batches)||batches<1)return null;
    const grilled=id==='recipe_grilled_fish';
    const fish=grilled?Object.keys(s.bag).filter(k=>k.startsWith('item_fish_')&&s.bag[k]>0).sort((a,b)=>basePrice(a)-basePrice(b)||a.localeCompare(b)):[];
    const annex=processorRecipes[id],machine=processing[annex];
    // Fichas antigas continuam consultáveis e pedidos pré-v2 podem ser retirados.
    // Só o anexo inicia novos lotes de queijo e vinho no calendário rural.
    const recipe=machine?{...r,ingredients:{[machine.input]:machine.needed},qty:machine.qty}:
      fish.length?{...r,ingredients:{[fish[0]]:1}}:r;
    const unit=globalThis.Aventura?.craftPlan?.(s,{...recipe,id})||recipe;
    const ingredients=Object.fromEntries(Object.entries(unit.ingredients).map(([key,n])=>[key,n*batches]));
    if(grilled&&fish.length){
      let remaining=batches;for(const item of fish){if(!remaining)break;ingredients[item]=Math.min(s.bag[item],remaining);remaining-=ingredients[item];}
      if(remaining){const fallback=Object.keys(r.ingredients)[0];ingredients[fallback]=(ingredients[fallback]||0)+remaining;}
    }
    const rows=Object.entries(ingredients).map(([key,required])=>{
      const available=s.bag[key]||0;
      return {id:key,available,required,missing:Math.max(0,required-available),left:Math.max(0,available-required)};
    });
    const qty=unit.qty*batches,duration=unit.duration*batches,energy=Math.round(100*workEnergy(s,r.cost)*batches)/100;
    const research=bombPlans.find(([slug])=>slug===r.unlock),lock=!learned(s,r.unlock)?(research?'Estude a fórmula na bancada de nível '+research[2]+'.':forgeGuardians[r.unlock]?'Derrote o guardião do andar '+forgeGuardians[r.unlock]+' da caverna.':'Aprenda a receita antes de fabricar.'):'';
    const capacity=(s.pack?.length||40)*(globalThis.Mochila||require('./mochila.js')).stackLimit(unit.output);
    const invalid=qty>2147483647||!Number.isSafeInteger(qty)||!Number.isSafeInteger(Math.ceil(duration*1000))||rows.some(row=>!Number.isSafeInteger(row.required));
    const blocked=machine?(v.homesBuilt.includes(annex)?'Use a estação da '+blueprint[annex].name+' na fazenda.':'Construa a '+blueprint[annex].name+' na fazenda.'):
      station===2&&s.scene==='farm'&&!v.cabana?.forno?'Construa o forno ou visite a ferraria na cidade.':
      station===3&&s.scene==='farm'&&!v.homesBuilt.includes('kitchen')&&(!simples.has(id)||!noFogaoVelho(s))?
        (simples.has(id)?'Use o fogão da cozinha velha ou visite a cidade.':'Amplie a cozinha para preparar esta receita em casa.'):invalid?'Quantidade inválida.':v.jobs.some(j=>j.station===station)?'Estação ocupada.':lock||unit.error||
      (r.tier>v.tier?'Requer oficina nível '+r.tier+'.':unit.forge&&batches>1?'A Forja Viva transforma uma fabricação por dia.':qty>capacity?'O lote excede a capacidade total da mochila.':
      grilled&&!fish.length&&batches===1?'Falta 1 peixe.':rows.some(i=>i.missing)?'Falta '+fmt(Object.fromEntries(rows.filter(i=>i.missing).map(i=>[i.id,i.missing])))+'.':s.energy<energy?'Energia insuficiente.':'');
    return {id,station,batches,output:unit.output,qty,duration,energy,ingredients,rows,forge:!!unit.forge,grilled,blocked};
  }
  function orderCraft(s,plan){
    const v=s.village,originLots=provenance.deriveCraft(s,plan,input=>liquidation(s,input));
    if(plan.station===3&&!v.archive.recipes.includes(plan.id))v.archive.recipes.push(plan.id);
    spend(s.bag,plan.ingredients);s.energy-=plan.energy;
    if(plan.energy>0)practiceWork(s);
    if(plan.forge)globalThis.Aventura.commitCraft(s,plan);
    v.serial=(v.serial||0)+1;v.jobs.push({id:plan.id,station:plan.station,key:v.serial,originLots,qty:plan.qty,output:plan.output,ready:Date.now()+plan.duration*1000});
    return 'Pedido registrado. Recolha na estação.';
  }
  function craftSignature(s,q){
    const sources=q.rows.map(row=>[s.origin?.stores?.bag?.[row.id],liquidation(s,row.id)]);
    return JSON.stringify([q,sources,s.energy,s.village.serial||0]);
  }
  function reviewCraft(s,area,id,batches){
    craftReviews.delete(s);const q=workshopPlan(s,area,id,batches);
    if(!q)return null;
    const bag={...s.bag};
    for(const row of q.rows)bag[row.id]=row.left;
    const slots=(s.pack||[]).map(p=>{
      if(!p)return null;
      const n=Math.min(p.n,bag[p.id]||0);bag[p.id]-=n;return n?{id:p.id,n}:null;
    });
    const room=(globalThis.Mochila||require('./mochila.js')).roomFor({...s,pack:slots},q.output);
    const token=String(++craftSerial);
    if(!q.blocked)craftReviews.set(s,{area,id,batches,token,signature:craftSignature(s,q)});
    return {...q,room,token:q.blocked?null:token};
  }
  function confirmCraft(s,area,token){
    const stored=craftReviews.get(s);craftReviews.delete(s);
    const q=stored?.area===area&&stored.token===token&&workshopPlan(s,area,stored.id,stored.batches);
    if(!q||q.blocked||craftSignature(s,q)!==stored.signature)return globalThis.Idioma?.escolher('A oficina mudou. Confira a receita novamente.','The workshop changed. Review the recipe again.')||'A oficina mudou. Confira a receita novamente.';
    return orderCraft(s,q);
  }
  const atWell=s=>s.scene==='farm'&&!s.village?.anexo&&(s.village?.inGreenhouse?Math.hypot(s.x*1500-612,s.y*1000-627)<=38:s.village?.farmArea==='south'?!!globalThis.ValeSul?.atWell(s):Math.hypot(s.x*1500-620,s.y*1000-282)<=38&&s.y*1000>=270);
  function list(s,area,contact) {
    const v=init(s),out=[];
    if(Object.hasOwn(rural().modules,area))return rural().actions(s,area);
    function opt(id,title,detail,blocked,run,documento,offer,giftItem){out.push({id:'v:'+id,label:title,detail:detail||'',disabled:blocked||'',run,...(documento&&{documento}),...(offer&&{offer}),...(giftItem&&{giftItem})});}
    recordsWorld?.offer(s,area,opt);
    if(area==='shrine'&&v.epilogue)globalThis.Epilogo.shrine(s,(id,...args)=>opt('shrine:'+id,...args),add);
    function work(id,title,detail,energy,blocked,run){
      if(id.startsWith('plots:')&&energy>0&&lunar.event(s.day)==='alihana'){
        energy=Math.max(1,energy-1);detail=detail.replace(/\d+ energia/,'').trim()+' · Alihana · '+energy+' vigor';
      }
      const efficient=energy>0&&s.adv?.efficiencyUntil>s.adv?.clock&&/^(plots|workshop|pocket):/.test(id);
      if(efficient){
        energy=workEnergy(s,energy);
        detail=detail.replace(/\d+ energia/,'').trim()+' · '+energy+' vigor com a marca';
      }
      opt(id,title,detail,blocked||(s.energy<energy?'Energia insuficiente.':''),()=>{s.energy-=energy;if(efficient)practiceWork(s);return run();});
      if(area==='plots')out[out.length-1].energy=energy;
    }
    const need=(cost)=>has(s.bag,cost)?'':'Falta '+fmt(cost)+'.';
    const once=(key)=>v.daily[key]?'Disponível novamente amanhã.':'';
    function offerVeil(blocked){
      const reason=blocked||(routines.plan(s,'npc_yael').route!=='festival'?'Yael chega às 20h.':'')||once('veil')||(s.gold<15?'Ouro insuficiente.':'');
      opt(area+':veil','Adquirir o véu dos ausentes','Festival dos Véus · 15 ouro',reason,()=>{s.gold-=15;v.daily.veil=true;paidItem(s,'item_veil_that_does_not_exist',1,15);return 'Véu adquirido.';},null,{item:'item_veil_that_does_not_exist',quantity:1,price:15});
    }
    const person=D.people[v.chosen]||D.people.npc_renko;

    switch(area){
    case 'invites':invites.responses(s,opt);break;
    case 'plots': {
      const p=v.plots[v.index],c=crops[p.seed];
      opt('plots:prev','Canteiro anterior','',null,()=>{v.index=(v.index+v.plots.length-1)%v.plots.length;return 'Canteiro '+(v.index+1);});
      opt('plots:next','Próximo canteiro','',null,()=>{v.index=(v.index+1)%v.plots.length;return 'Canteiro '+(v.index+1);});
      if(!p.tilled)work('plots:till','Preparar a terra','Enxada · 3 energia',3,'',()=>{p.tilled=true;return 'Terra preparada.';});
      if(!p.seed && p.tilled)for(const id of Object.keys(crops).filter(id=>count(s.bag,id)||id===wheat||id===carrot)){
        work('plots:seed:'+id,'Plantar '+label(id),(p.zone==='greenhouse'?'Estufa · todas as estações':seasonText(crops[id]))+' · '+wateredDays(s,id,v.index,crops[id].days)+(crops[id].regrow?' · rebrota base de '+crops[id].regrow+' dias regados':'')+(id===orchid?' · sem adubo · pico D'+rural().get('lunar').nextBloom(s.day,0,p.zone==='greenhouse'):''),2,inSeason(s,id,v.index)?(id===orchid&&rural().get('lunar').reason(s,p)||need({[id]:1})):'Fora de estação. Use a estufa.',()=>{add(s.bag,id,-1);if(id===orchid)p.bloom=0;p.seed=id;p.age=0;track(s,'Plant',id);return 'Semente plantada.';});
      }
      if(p.tilled&&(!p.seed||p.age<c.days||p.giantId&&p.giant<2))work('plots:water','Regar','Regador · '+v.water+'/'+rural().capacity(v)+' cargas',2,p.watered?'Já regado.':v.water<=0?(v.inGreenhouse?'Encha o regador no reservatório da estufa.':'Encha o regador no poço ou no lago.'):'',()=>{v.water--;p.watered=true;return 'A terra absorveu a água.';});
      if(p.seed!==orchid&&!p.fert&&!p.mulched&&!p.mulch&&p.seed&&c&&p.age<c.days)for(const [action,id,grade,name] of [['plots:fert',compost,true,'prata'],['plots:fert-improved','fertilizer_improved','improved','ouro']]){
        opt(action,'Adubar · '+name,'+1 unidade · qualidade '+name,need({[id]:1}),()=>{add(s.bag,id,-1);p.fert=grade;return 'Adubo incorporado ao solo.';});
      }
      if(dormant(s,v.index)){
        opt('plots:clear','Remover planta dormente',questText('Perde esta planta e libera o canteiro para outra cultura.','Discard this plant to make room for a new crop.'),'',()=>{
          if(v.homesBuilt.includes('compostBin'))v.waste=Math.min(24,v.waste+1);
          if(v.nyx?.watch)rural().get('nyx').retire(v,v.index);
          Object.assign(p,plot(),{tilled:true});delete p.progress;delete p.mulch;delete p.mulched;delete p.trellisUsed;delete p.mutation;return 'Solo liberado.';
        });
      }
      if(c&&p.age>=c.days&&!p.giantId&&(p.seed!==orchid||p.bloom)){
        const harvest=harvestYield(c,p);
        work('plots:harvest','Colher '+label(p.mutation?harvest.item:c.output),harvest.quantity+(harvest.quantity===1?' unidade':' unidades')+(c.regrow?' · rebrota · '+wateredDays(s,p.seed,v.index,regrowthDays(c,p)):''),2,'',()=>{
          const seed=p.seed;
          if(!c.regrow&&v.homesBuilt.includes('compostBin'))v.waste=Math.min(24,v.waste+1);
          const xp=cultivate(s,p)&&globalThis.Aventura?.firstHarvestXp(s,seed);
          return 'Colheita guardada na mochila.'+(xp?' +'+xp+' XP':'');
        });
        out[out.length-1].harvest=harvest;
      }
      break;
    }
    case 'well':
    case 'water': {
      const well=area==='well';
      if(well?!atWell(s):v.inGreenhouse)break;
      if(well&&s.scene==='farm'&&v.epilogue?.dario==='farm'&&s.hour>=6&&s.hour<12)
        opt('well:dario','Conversar com Dário','Junto à bica','',()=>[
          '“Apertei só a porca de fora. A outra eu queria te mostrar antes.”',
          '“Guardei uns feijões pra semente. Se sobrar um, desta vez você escolhe onde dar o nó.”',
          '“Sua mãe achava que eu não sabia fazer café. Ainda bem que ela não provou o de hoje.”'
        ][s.day%3]);
      const spot=fishingSpot(s),season=calendar(s).season;
      if(s.scene==='farm'){
        const max=rural().capacity(v);
        const remote=!well&&(v.anexo||v.farmArea==='south'||!(Math.hypot((s.x-.663)*1500,(s.y-.646)*1000)<=38));
        opt(area+':fill','Encher o regador',v.water+'/'+max+' → '+max+'/'+max+' cargas',remote?'Aproxime-se do píer.':v.water>=max?'Regador cheio.':'',()=>{v.water=max;return 'Regador cheio.';});
        opt(area+':bottle',well?'Encher o cantil':'Colher água para receitas',well?'1 medida de água para receitas':'1 medida · sem valor comercial',
          remote?'Aproxime-se do píer.':globalThis.Mochila?.roomFor(s,water)<1?'Mochila cheia.':'',()=>{add(s.bag,water,1);return 'Água guardada para cozinhar.';});
      }else if(!spot||Math.hypot((s.x-spot.x)*1536,(s.y-spot.y)*1024)>(65/(globalThis.PisoCaverna?.escala||1)))break;
      if(well)break;
      const table=spot?.table||(season==='Gelo'?'fishing_farm_pond_winter':'fishing_farm_pond');
      const place=spot?s.adv.run+'-'+s.adv.floor:'farm';
      const seasonId={Semeio:'Primavera',Brasa:'Verao','Véu':'Outono',Gelo:'Inverno'}[season];
      const eligible=D.fish[table].filter(f=>(!f.night||s.hour>=20||s.hour<6)&&(!f.seasons.length||f.seasons.includes(seasonId)));
      const backpack=globalThis.Mochila||require('./mochila.js');
      const full='Mochila cheia para a pesca. Guarde ou despache itens.';
      const now=Date.now();
      if(!v.lure||now>v.lure.end||(v.lure.place||'farm')!==place){
        const rain=s.scene==='farm'&&['Chuva','Tempestade'].includes(v.weather);
        const impediment=!eligible.length?'Os peixes só aparecem depois das 20h.':eligible.some(f=>backpack.roomFor(s,f.id)>0)?'':full;
        work('water:cast','Lançar a linha',(rain?'Com a chuva os peixes mordem mais cedo. ':'')+'Recolha em até 4 segundos após a fisgada.',2,impediment,()=>{const t=Date.now()+(rain?1150:1700),index=v.fishingCasts||0;v.fishingCasts=index+1;v.lure={bite:t,end:t+4000,place,fish:hookedFish(s,eligible,place,index)};return 'Linha lançada. Observe a boia!';});
      }else{
        const blocked=v.lure.fish&&!backpack.roomFor(s,v.lure.fish)?full:'';
        opt('water:reel','Recolher a linha',now<v.lure.bite?'Aguardando a fisgada…':'A boia afundou!',blocked,()=>{
          const lure=v.lure,good=Date.now()>=lure.bite&&Date.now()<=lure.end;v.lure=null;if(!good)return 'Cedo demais. O peixe escapou.';
          if(!eligible.length)return 'O peixe escapou ao amanhecer.';
          const catchId=lure.fish||hookedFish(s,eligible,place,v.fishingCasts||0);
          if(!eligible.some(f=>f.id===catchId))return 'O peixe escapou ao amanhecer.';
          add(s.bag,catchId,1);return 'Pescou '+label(catchId)+'!';
        });
        opt('water:cancel','Cancelar pesca','','',()=>{v.lure=null;return 'Linha recolhida.';});
      } break;
    }
    case 'forest': {
      const trees=forest(),available=trees.available(s),cost=trees.axeCost(s),dest=trees.destination(s);
      work('forest:tree','Derrubar árvore','4 madeiras'+(dest.toChest?' no baú':'')+' · '+cost+' vigor · rebrota em 7 dias',cost,
        available<0?'Os tocos ainda estão rebrotando.':dest.reason,()=>trees.fellFromMenu(s,available,dest.toChest,n=>add(s.bag,wood,n)));
      const loose=v.daily.looseWood||0;
      (globalThis.Afloramentos||require('./afloramentos.js')).menu(s,opt);
      for(const [key,title,id,qty] of [['wood','Cortar lenha',wood,2],['forage','Recolher fibras','item_material_fiber',1],['fruit','Colher uvas silvestres',wildFruit,2]]){
        const fruitBlock=key==='fruit'?(calendar(s).season==='Gelo'?'A videira hiberna no Gelo.':s.day<(v.fruitReady||0)?'A videira volta a produzir no dia '+v.fruitReady+'.':''):'';
        const noWood=key==='wood'&&loose>=2?'A lenha avulsa se renova amanhã.':'';
        work('forest:'+key,title,qty+' × '+label(id)+' · 4 energia'+(key==='fruit'?' · rebrota em 3 dias':key==='wood'?' · '+(2-loose)+'/2 hoje':''),4,noWood||fruitBlock||(v.resourceUses>=10?'Recursos se renovam amanhã.':''),()=>{
          add(s.bag,id,qty);v.resourceUses++;
          if(key==='wood')v.daily.looseWood=loose+1;
          if(key==='fruit')v.fruitReady=s.day+3;
          if(key==='forage'&&Math.random()<.12+mark(s,'RareSeedChancePercent')+(lunar.event(s.day)==='alihana'?.12:0)){
            const seeds=Object.keys(crops).filter(id=>inSeason(s,id,0)&&![orchid,'item_seed_shadowroot','item_seed_alihana_tear'].includes(id));
            if(seeds.length){const seed=seeds[Math.floor(Math.random()*seeds.length)];add(s.bag,seed,1);return 'Você encontrou '+label(id)+' e '+label(seed)+'.';}
          }
          return 'Coletou '+qty+' × '+label(id)+'.';
        });
      }
      break;
    }
    case 'animals':{
      const hay=rural().get('hay'),{meals}=hay.plan(s);
      for(const [id,a] of Object.entries(D.animals)){
        const qty=hay.quantity(id),portion=qty+(qty===1?' ração':' rações');
        const cost=Math.max(10,D.items[a.purchase]?.value||35),shelter=shelterFor(id),capacity=shelter==='coop'?[0,4,8,12][v.buildingLevels?.coop||1]:[0,6,10,16][v.buildingLevels?.barn||1];
        const occupied=Object.keys(v.herd).filter(key=>shelterFor(key)===shelter).length+rural().get('care').reserved(v,shelter);
        opt('animals:buy:'+id,'Adotar · '+a.name,cost+' ouro · '+blueprint[shelter].name+' '+occupied+'/'+capacity+' · '+portion+'/dia ('+(qty*hay.prices[1])+' ouro avulso)'+(grazing().portions(id)?' ou '+grazing().portions(id)+' de forragem':'')+' · cresce em '+growingDays[id]+' dias alimentados · depois produz a cada '+animalCycles[id]+' dia(s)',!v.homesBuilt.includes(shelter)?'Construa '+blueprint[shelter].name+'.':(v.buildingLevels?.[shelter]||1)<a.level?'Requer '+blueprint[shelter].name+' II.':occupied>=capacity?'Abrigo lotado.':s.gold<cost?'Ouro insuficiente.':'',()=>{
          let key=id,number=1;while(v.herd[key])key=id+'#'+(++number);
          s.gold-=cost;v.herd[key]={fed:0,neglect:0,days:0,stock:0,growing:growingDays[id],born:s.day};rural().get('care').prepare(s);return a.name+' chegou à fazenda.';
        });
        for(const [key,pet] of Object.entries(v.herd).filter(([key])=>species(key)===id)){
          const name=pet.name||a.name+' '+(key.split('#')[1]||1),care=pet.neglect?' · '+(a.neglect-pet.neglect)+' dia(s) até partir':' · '+(pet.bond||0)+' dia(s) de cuidado';
          const left=pet.growing||Math.max(1,animalCycles[id]-(pet.days||0));
          const progress=(pet.growing?'Crescimento':'Próxima produção')+' em '+left+(left===1?' dia alimentado':' dias alimentados');
          work('animals:feed:'+key,'Alimentar · '+name,portion+' · 1 vigor'+care+' · '+progress,1,pet.fed===s.day?'Já alimentado hoje.':meals.has(key)?'Alimentação garantida · '+meals.get(key)+'.':need({[a.feed]:qty}),()=>{add(s.bag,a.feed,-qty);pet.fed=s.day;return name+' recebeu '+portion+'.';});
          opt('animals:collect:'+key,name+' · recolher '+productNames[id],pet.stock+' disponível · '+(pet.premium||0)+' de primeira',!pet.stock?progress+'.':'',()=>{
            const premium=Math.min(pet.stock,pet.premium||0);
            if(pet.stock>premium)add(s.bag,a.product,pet.stock-premium);
            if(premium)add(s.bag,a.product+'_premium',premium);
            pet.stock=0;pet.premium=0;return 'Produção recolhida.';
          });
        }
      }
      out.push(...hay.supply(s,'animals'));
      break;
    }
    case 'chest':{
      const hasChestSlot=Object.keys(v.chest).length<chestPlan.capacity(s);
      const backpack=globalThis.Mochila||require('./mochila.js');
      for(const put of [true,false]){
        const source=put?s.bag:v.chest,destination=put?v.chest:s.bag;
        for(const [id,n] of Object.entries(source)){
          if(n<=0)continue;
          const existing=count(destination,id),where=put?'Baú':'Mochila';
          let room=Number.MAX_SAFE_INTEGER-existing;
          if(!put)room=backpack.roomFor(s,id);
          else if(!existing&&!hasChestSlot)room=0;
          const transfer={put,available:n,room,token:n+'~'+existing};
          out.push({id:'v:chest:'+(put?'put:':'take:')+id,label:(put?'Guardar · ':'Retirar · ')+label(id),
            detail:(put?'Mochila':'Baú')+' ×'+n,disabled:room?'':(put?'Sem espaço no baú.':'Sem espaço na mochila.'),transfer,
            run(quantity=1){
              if(quantity>room)return where+' sem espaço para essa quantidade.';
              provenance.move(s,put?'bag':'chest',put?'chest':'bag',id,quantity);
              add(source,id,-quantity);add(destination,id,quantity);
              return quantity===1?(put?'Item no baú.':'Item devolvido à mochila.'):
                quantity+' × '+label(id)+(put?' no baú.':' na mochila.');
            }});
        }
      }
      break;
    }
    case 'shipping':{
      const bin=v.shipment;
      for(const [id,n] of Object.entries(s.bag)){
        if(n<=0||basePrice(id)===0||provenance.quote(s,'bag',id,1,0).invalid)continue;
        const full=!Object.hasOwn(bin,id)&&Object.keys(bin).length>=24;
        const unit=provenance.quote(s,'bag',id,1,shipUnit(s,id,nextShipmentBonus(s))).total;
        out.push({id:'v:shipping:put:'+id,label:'Despachar · '+label(id),detail:id.startsWith('item_animal_cow_milk')?'Leite · 6 por dia a preço integral, excedente a 35% · prioridade para primeira':Number(unit.toFixed(2))+' ouro amanhã',
          disabled:full?'Caixa cheia. Retire uma mercadoria para liberar espaço.':'',shipmentItem:id,
          run(quantity=1){
            provenance.move(s,'bag','shipment',id,quantity);add(s.bag,id,-quantity);add(bin,id,quantity);
            return quantity+' × '+label(id)+' na remessa.';
          }});
      }
      for(const [id,n] of Object.entries(bin))opt(area+':take:'+id,'Retirar · '+label(id),'×'+n,'',()=>{provenance.move(s,'shipment','bag',id,1);add(bin,id,-1);add(s.bag,id,1);return 'Item devolvido à mochila.';});
      break;
    }
    case 'bed':case 'calendar':case 'tavern':case 'festival': {
      if(area==='festival'&&!eventoNaPraca(s))break;
      if(area==='tavern'&&s.scene==='town')opt('door:House_Inn','Ir à Estalagem','Hospedagem nos quartos do salão.','',()=>{});
      if(area==='bed'||area==='tavern'){
        const cost=area==='tavern'?50:0;
        const bed=area==='tavern'&&(s.scene!=='interior'||s.house!=='House_Inn'||!['guest_01','guest_02'].includes(v.room))?'Use uma cama no quarto de hóspedes da Estalagem.':'';
        const warning=s.adv&&globalThis.Aventura?.restElder?.(s.adv,true)?' · O Ancião recuperará a vida da fase atual.':'';
        const early=earlyBed(s),price=cost?'50 ouro · ':'',blocked=bed||(s.gold<cost?'Ouro insuficiente.':'');
        if(early)opt(area+':sleepNow','Dormir agora',price+'8 a 10 horas de sono'+warning,blocked,()=>{s.gold-=cost;return rest(s,true);});
        opt(area+':sleep',early?'Dormir até amanhã':'Dormir agora',price+(early?'Deitar às 22h e acordar entre 6h e 8h':'8 a 10 horas de sono')+warning,blocked,()=>{s.gold-=cost;return rest(s);});
      }
      if(area==='bed')stories.bedtime(s,opt);
      if(area!=='festival')opt(area+':wait','Aguardar 1 hora','O horário altera o atendimento da cidade.','',()=>{advanceHours(s);return 'Agora são '+Math.floor(s.hour)+'h.';});
      const event=festivals[yearDay(s)];
      if(area==='festival'&&event){
        const near=p=>p&&Math.hypot((s.x-p.x)*1536,(s.y-p.y)*1024)<65;
        const booth=globalThis.BarracaFestival||require('./barraca-festival.js');
        const checkpoint=festivalCheckpoint(s);
        if(near(checkpoint))opt('festival:bout',checkpoint.label,'Combate com as armas e habilidades equipadas.','',()=>{
          const combat=globalThis.Aventura||require('./aventura.js');combat.init(s);
          return combat.startFestival(s,checkpoint.key,checkpoint.stage,checkpoint.escort);
        });
        if(!near(booth.spot))break;
        occasions?.offer(s,area,eventoNaPraca(s).hosts[0],opt);
        opt(area+':festival','Receber o prato e o presente',event.name,v.daily.festival?'Já recebeu o prato e o presente.':'',()=>{v.daily.festival=true;add(s.bag,event.dish,1);add(s.bag,event.gift,1);return 'Você recebeu o prato e o presente de '+event.name+'.';});
        if(area==='festival'&&event.id==='festival_veus')offerVeil('');
        // A barraca entrega o mesmo par uma única vez. O baú limita tipos distintos.
        const pacote=[event.dish,event.gift];
        const vagas=chestPlan.capacity(s)-Object.keys(v.chest).length;
        const precisa=pacote.filter(item=>!count(v.chest,item)).length;
        const en=globalThis.Idioma?.atual()==='en';
        opt(area+':festival-chest',en?'Send both to the farm chest':'Enviar prato e presente ao baú',
          label(event.dish)+' · '+label(event.gift),v.daily.festival?'Já recebeu o prato e o presente.':
            precisa>vagas?(en?'Not enough room in the chest.':'Falta espaço no baú.'):'',()=>{
          for(const item of pacote)add(v.chest,item,1);
          v.daily.festival=true;
          return en?'Dish and gift sent to the farm chest.':'Prato e presente enviados ao baú da fazenda.';
        });
        const [id,title,goal,gold,xp]=festivalMissions[event.id],key=id+'_y'+calendar(s).year,st=v.events[key];
        if(!st)opt(area+':enroll','Participar · '+event.name,title,'',()=>{
          v.events[key]={kills:kills(s),done:false};if(id==='fq_plantio')add(s.bag,'item_seed_thandra_wheat',5);return 'Inscrição feita. '+title;
        });
        else if(!st.done){
          const n=festivalProgress(s,id,st);
          opt(area+':festival-finish','Entregar · '+event.name,title+' · '+Math.min(n,goal)+'/'+goal,n<goal?title+' · '+n+'/'+goal:'',()=>{
            st.done=true;if(id==='fq_colheita')add(s.bag,Object.keys(s.bag).find(k=>k.startsWith('item_crop_')&&k.endsWith('_gold')),-1);
            s.gold+=gold;globalThis.Aventura?.rewardXp?.(s,xp);return 'Festival concluído · '+gold+' ouro.';
          });
        }
      }
      break;
    }
    case 'shrine':{
      const id=festivals[yearDay(s)]?.id,night=s.hour>=18||s.hour<6;
      if(id==='festival_vigilia')opt('shrine:vigil','Velar junto à Fonte','Festival da Vigília',!night?'Volte à noite.':once('vigil'),()=>{v.daily.vigil=true;return 'A chama da vigília foi acesa.';});
      if(id==='festival_luas'&&s.adv?.ending!=='seal')for(const moon of ['Alihana','Senya','Nyx'])opt('shrine:echo:'+moon,'Ouvir eco de '+moon,'Festival das Luas',!night?'Volte à noite.':once('echo/'+moon),()=>{v.daily['echo/'+moon]=true;return 'O eco de '+moon+' respondeu.';});
      break;
    }
    case 'buildings': {
      for(const [id,b] of Object.entries(blueprint)){
        if(v.homesBuilt.includes(id))continue;
        const price=projectPrice(s,id);
        const days=b.days||1,ready=s.day+days;
        const blocked=v.construction?'Obra em andamento.':
          id==='kitchen'&&!v.cabana.legacy&&!v.homesBuilt.includes('expansion')?'Amplie primeiro o terreno e a sala.':id==='pantry'&&!v.homesBuilt.includes('kitchen')?'Amplie a casa com a cozinha primeiro.':
          s.gold<price?'Faltam '+(price-s.gold)+' de ouro.':need({[wood]:b.wood});
        opt('buildings:'+id,(b.home?'Ampliar casa · ':'Construir · ')+b.name,
          price+' ouro + '+b.wood+' madeiras · '+days+(days===1?' dia':' dias')+' · '+b.benefit+
          (!v.cabana.legacy&&['expansion','kitchen','pantry'].includes(id)?' · '+({expansion:'Sala 9 × 7 incluída',kitchen:'Cozinha 13 × 8',pantry:'Casa 13 × 11'})[id]+' · entrega '+farmDate(ready):''),blocked,()=>{
            s.gold-=price;add(s.bag,wood,-b.wood);v.construction={id,ready};
            return b.name+' em obras até o dia '+farmDate(ready)+'.';
          });
      }break;
    }
    case 'pocket':case 'workshop':{
      const pocket=area==='pocket',station=pocket?0:v.station;
      if(pocket&&s.scene==='farm'&&!v.cabana.bancada){
        const coletou=v.cabana.coletou||count(s.bag,wood)>0||count(v.chest,wood)>0;
        opt('pocket:bancada','Montar bancada no quintal','Primeira montagem gratuita · fabricação e marcenaria',
          coletou?'':'Recolha madeira no bosque primeiro.',()=>{
            v.cabana.bancada=true;
            return 'Bancada montada na trilha ao sul da casa.';
          });
        opt('pocket:compost','Preparar adubo simples','2 fibras vegetais',need({item_material_fiber:2}),()=>{
          transformed(s,{item_material_fiber:2},compost);return 'Adubo preparado.';
        });
      }
      if(!pocket&&s.scene==='farm'&&station===1&&v.cabana.bancada&&!v.cabana.forno){
        opt('workshop:forno','Construir forno no quintal','150 ouro · 10 pedras · 4 madeiras · imediato',
          s.gold<150?'Ouro insuficiente.':need({[stone]:10,[wood]:4}),()=>{
            s.gold-=150;add(s.bag,stone,-10);add(s.bag,wood,-4);v.cabana.forno=true;
            return 'Forno pronto ao lado da bancada.';
          });
      }
      if(!pocket){
        for(const k of [1,2,3,4,6])if(k!==station)opt('workshop:station:'+k,stationNames[k],'Escolher estação',k===3&&s.scene==='farm'&&!v.homesBuilt.includes('kitchen')?'Use o fogão da cozinha velha na cabana.':'',()=>{v.station=k;return stationNames[k];});
        const cost=v.tier*25;
        if(v.tier<5)opt('workshop:upgrade','Ampliar oficina · nível '+(v.tier+1),cost+' ouro + 2 madeiras',s.gold<cost?'Ouro insuficiente.':need({[wood]:2}),()=>{s.gold-=cost;add(s.bag,wood,-2);v.tier++;return 'Oficina ampliada.';});
        opt('workshop:compost','Preparar adubo simples','2 fibras vegetais',need({item_material_fiber:2}),()=>{transformed(s,{item_material_fiber:2},compost);return 'Adubo preparado.';});
        const improvedCost={[compost]:2,[stone]:1};
        opt('workshop:improve-compost','Preparar adubo melhorado',fmt(improvedCost),v.tier<2?'Amplie a oficina ao nível 2.':need(improvedCost),()=>{transformed(s,improvedCost,'fertilizer_improved');return 'Adubo melhorado preparado.';});
        if(station===1)for(const [slug,name,tier] of bombPlans){
          if(v.unlocks[slug])continue;
          const cost=tier*10;
          opt('workshop:study:'+slug,'Estudar bomba · '+name,cost+' ouro · oficina nível '+tier,v.tier<tier?'Amplie a oficina ao nível '+tier+'.':s.gold<cost?'Ouro insuficiente.':'',()=>{
            s.gold-=cost;v.unlocks[slug]=true;return 'Fórmula aprendida na bancada.';
          });
        }
      }
      for(const j of v.jobs.filter(j=>j.station===station)){
        const r=D.recipes[j.id],remaining=Math.max(0,Math.ceil((j.ready-Date.now())/1000));
        opt(area+':collect:'+j.key,'Recolher · '+label(j.output||r.output),remaining?'Pronto em '+remaining+' s':(j.qty||r.qty)+' unidade(s)',remaining?'Trabalho em andamento.':'',()=>{provenance.give(s,'bag',j.output||r.output,j.originLots||provenance.plain('invalid',j.qty||r.qty));add(s.bag,j.output||r.output,j.qty||r.qty);v.jobs=v.jobs.filter(job=>job.key!==j.key);return 'Trabalho recolhido.';});
      }
      const velha=station===3&&noFogaoVelho(s);
      for(const [id,r] of Object.entries(D.recipes).filter(([,r])=>r.station===station)){
        if(velha&&!simples.has(id))continue;
        const plan=workshopPlan(s,area,id,1);
        opt(area+':make:'+id,'Fabricar · '+label(plan.output),fmt(plan.ingredients)+' → ×'+plan.qty+(plan.duration?' · '+plan.duration+' s':''),plan.blocked,()=>orderCraft(s,plan));
        out[out.length-1].recipe=plan;
      }
      if(!pocket)for(const [id,r] of Object.entries(processing)){
        if(!v.homesBuilt.includes(id))continue;
        for(let slot=0;slot<rural().get('projects').nivel(v,id);slot++){
        const key=slot?id+':'+slot:id,store=slot?v.stationJobs:v.process,job=store[key],post=slot?' · posto '+(slot+1):'';
        if(job?.recipe)continue;
        if(job){
          const output=r.output+(id==='wine'&&job.quality===2?'_gold':id==='wine'&&job.quality===1?'_silver':'');
          opt('workshop:finish:'+key,'Recolher · '+label(output)+post,'×'+r.qty+' · dia '+job.ready,s.day<job.ready?'Processamento em andamento.':'',()=>{
            provenance.give(s,'bag',output,job.originLots||provenance.plain('invalid',r.qty));
            add(s.bag,output,r.qty);delete store[key];return 'Produto recolhido.';
          });
        }else{
          const {cost,quality,output}=processingBatch(s,r);
          opt('workshop:process:'+key,r.name+' · '+label(output)+post,fmt(cost)+' → ×'+r.qty+' · '+r.days+' dia(s)',v.construction?.move===id?'Mudança em andamento.':need(cost),()=>{
            const originLots=provenance.derive(s,cost,r.qty,input=>liquidation(s,input));
            spend(s.bag,cost);store[key]={originLots,quality,ready:s.day+r.days};return 'Processamento iniciado.';
          });
        }
        }
      }break;
    }
    case 'market': {
      let shopId=v.shop,shop=D.shops[shopId]||D.shops.shop_renko;const openId=D.shops[shopId]?shopId:'shop_renko';
      if(s.scene!=='interior'&&!v.activeCounter){
        if(v.marketTab==='shops'){
          const listed=new Set();
          for(const [id,store] of Object.entries(D.shops)){
            if(shopLocal(s,id))opt('market:shop:'+id,publicStalls.get(id)||npcName(store.npc),shopHours(id),'',()=>{v.shop=id;v.marketTab='buy';return publicStalls.get(id)||store.name;});
            else{
              const house=routines.plan(s,store.npc)?.place;
              if(!house?.startsWith('House_')||listed.has(house))continue;listed.add(house);
              opt('door:'+house,'Ir a '+homeName(house),'Atendimento no interior',doorReason(s,house),()=>{});
            }
          }
          break;
        }
        opt('market:choose','Escolher comerciante','Consultar os estoques da cidade','',()=>{v.marketTab='shops';return 'Comerciantes de Cindar’s Hope';});
      }else if((s.scene==='interior'&&!indoorShop(s,shopId))||(v.activeCounter&&v.activeCounter!==shop.npc)){
        opt('market:closed','Atendimento externo','O comerciante atende na rua.','Este endereço não oferece essa loja.',()=>{});
        break;
      }
      const reason=!shopOpen(s,openId)?'Loja fechada · '+shopHours(openId)+'.':!shopLocal(s,shopId)?'Este comerciante atende em outro local.':'';
      if(shop.npc==='npc_yael'){
        const blocked=reason||(lunar.event(s.day)!=='nyx'?'A banca lunar só surge no pico de Nyx (dia 21).':!v.flags.nyx?'Descubra o segredo de Maelor.':'');
        for(const seed of ['item_seed_alihana_tear','item_seed_shadowroot'])opt('market:lunar:'+seed,'Banca lunar · '+label(seed),'25 ouro',blocked||(s.gold<25?'Ouro insuficiente.':''),()=>{s.gold-=25;paidItem(s,seed,1,25);return 'Compra na banca de Nyx concluída.';},null,{item:seed,quantity:1,price:25});
      }
      if(festivals[yearDay(s)]?.id==='festival_veus')offerVeil('');
      if(shop.npc==='npc_renko')rural().get('crops').shop(s,opt,reason,paidItem);
      if(shop.npc==='npc_sylveth')for(const id of Object.keys(crops).filter(id=>![orchid,wheat,carrot,'item_seed_sunbell','item_seed_veil_iris','item_seed_frost_turnip','item_seed_snow_radish','item_seed_winter_leek','item_seed_ember_berry','item_seed_shadowroot','item_seed_alihana_tear'].includes(id))){
        if(!v.flags.service_unlock_sylveth_offseason_trade&&!inSeason(s,id,0))continue;
        const price=basePrice(id);opt('market:seed:'+id,'Semente especial · '+label(id),price+' ouro · '+seasonText(crops[id]),reason||(s.gold<price?'Ouro insuficiente.':''),()=>{s.gold-=price;paidItem(s,id,1,price);return 'Semente especial adquirida.';},null,{item:id,quantity:1,price,note:seasonText(crops[id])});
      }
      opt('market:switch',v.marketTab==='sell'?'Ver mercadorias':'Vender da mochila',publicStalls.get(shopId)||shop.name.split(' - ')[0],'',()=>{v.marketTab=v.marketTab==='sell'?'buy':'sell';return v.marketTab==='sell'?'Itens para vender':'Mercadorias';});
      if(v.marketTab==='sell'){
        function offerSale(channel,id,available,unit,blocked=''){
          const stall=channel==='stall';
          out.push({id:'v:market:'+channel+':'+id,label:(stall?'Na sua barraca · ':'Vender · ')+label(id),
            detail:provenance.quote(s,'bag',id,1,unit).total+' ouro · mochila ×'+available+(demand.quote(s,id).text?' · '+demand.quote(s,id).text:''),disabled:blocked,sale:{shop:shopId,unit,available},run:(quantity=1)=>{
              const actual=provenance.quote(s,'bag',id,quantity,unit);
              if(actual.invalid)return 'Origem não verificável. Estes itens permanecem na mochila.';
              if(!Number.isSafeInteger(s.gold+actual.total))return 'Saldo máximo atingido.';
              provenance.take(s,'bag',id,quantity);
              add(s.bag,id,-quantity);demand.record(v,s.day,id,quantity);s.gold+=actual.total;v.saleRevision=(v.saleRevision||0)+1;if(id.startsWith('item_crop_'))v.sales+=quantity;
              if(!stall&&shop.npc==='npc_renko'&&demand.quote(s,id).rate<1)remarks.cheapSale(s);
              return (stall?'Venda na barraca concluída':'Venda concluída')+' · +'+actual.total+' ouro.';
            }});
        }
        if(v.flags.license&&s.scene==='town'){
          const {feira}=globalThis.EnderecosCidade||require('./enderecos-cidade.js');
          const city=globalThis.AvenidasCidade||require('./avenidas-cidade.js');
          if(Math.hypot((s.x-feira.x)*city.width,(s.y-feira.y)*city.height)<58){
            for(const [id,n] of Object.entries(s.bag).filter(([,n])=>n>0)){
              const price=Math.floor(basePrice(id)*demand.quote(s,id).rate*(v.flags.service_unlock_tovin_farm_charters&&farmGrade(id)?1.10:1));
              if(!price)continue;
              offerSale('stall',id,n,price);
            }
          }
        }
        for(const [id,n] of Object.entries(s.bag).filter(([,n])=>n>0)){
          if(!basePrice(id))continue;
          const price=Math.max(1,Math.floor(basePrice(id)*demand.quote(s,id).rate*shop.sell*(1+bonus(s,'GoldGainPercent'))));
          offerSale('sell',id,n,price,reason);
        }
      }else{
        const supplies={};
        if(shop.npc==='npc_thalindra'){
          for(const kind of ['fire','ice','lightning','toxic'])supplies['item_essence_'+kind]=[3,1,0,''];
          for(const kind of ['fire','frost'])supplies['item_weapon_wand_'+kind]=[1,1,0,''];
        }
        if(shop.npc==='npc_renko')supplies.item_material_water=[20,1,0,''];
        if(shopId==='shop_general_store')supplies.item_consumable_potion_hp_medium=[3,1,70,''];
        if(shop.npc==='npc_savra')supplies.item_acc_ring_rootguard=[1,1,0,''];
        if(['npc_brumdar','npc_shop_weapons_armor','npc_zrix'].includes(shop.npc)){
          for(const material of ['wood','iron','steel','silver','fire','frost'])supplies['item_ammo_arrow_'+material]=[12,1,0,''];
        }
        if(['npc_zrix','npc_shop_general_store','npc_renko'].includes(shop.npc)){
          for(const kind of ['improvised_lure','field_dressing','camp_supply','irrigator_charge'])supplies['item_consumable_'+kind]=[6,1,0,''];
        }
        const lot=meetings?.city?.lot(s,shop.npc);
        for(const [id,[limit,finite,override,tag]] of Object.entries({...supplies,...shop.stock})){
          const qty=id.startsWith('item_ammo_arrow_')?10:1;
          const delivery=finite&&orders?.lot(s,shopId,id);
          const extra=(finite&&lot?.item===id?lot.extra:0)+(delivery?.extra||0);
          const note=[crops[id]?seasonText(crops[id]):'',delivery?.discount?(globalThis.Idioma?.atual()==='en'?'First loaf −10%':'Primeiro pão −10%'):'',...[lot?.item===id&&finite&&lot,delivery].filter(Boolean).map(row=>globalThis.Idioma?.atual()==='en'?row.where[1]+' · +'+row.extra+' in stock':row.where[0]+' · +'+row.extra+' no estoque')].filter(Boolean).join(' · ');
          const key=shopId+'/'+id,stock=limit+extra-(v.stock[key]||0),regular=Math.max(1,Math.round((id===feed?rural().get('hay').prices[1]:override||qty*basePrice(id)*shop.buy)*(1-bonus(s,'ShopBuyReductionPercent'))));
          const price=delivery?.discount?Math.max(1,Math.round(regular*.9)):regular;
          const blocked=reason||(tag&&!v.flags[tag]?'Requer '+tag+'.':finite&&stock<=0?'Estoque esgotado.':s.gold<price?'Ouro insuficiente.':'');
          out.push({id:'v:market:buy:'+id,label:'Comprar · '+label(id)+(qty>1?' ×'+qty:''),detail:price+' ouro'+(finite?' · estoque '+stock:'')+(note?' · '+note:''),disabled:blocked,offer:{item:id,quantity:qty,price,stock:finite?stock:null,note,...(extra?{extra}:{})},
            run:()=>{s.gold-=price;paidItem(s,id,qty,price);v.stock[key]=(v.stock[key]||0)+1;return 'Compra concluída · '+label(id)+'.';}});
        }
      }
      opt('market:wait','Aguardar 1 hora','Horário de atendimento '+shopHours(openId),'',()=>{advanceHours(s);return 'Agora são '+Math.floor(s.hour)+'h.';});
      break;
    }
    case 'doors':case 'interior': {
      if(s.scene==='interior'){
        const h=D.homes[s.house];if(h)for(const room of h.rooms){
          if(room===v.room)continue;
          opt('interior:room:'+room,'Visitar · '+roomName(room),homeName(s.house),(globalThis.ProgramaInteriores?.[s.house]?.privateRooms.includes(room)||/bedroom|^cell_/.test(room))?'Acesso reservado.':'',()=>{v.room=room;return roomName(room);});
        }
        opt('leave','Voltar para a rua',homeName(s.house),'',()=>{
          const door=(globalThis.EnderecosCidade||require('./enderecos-cidade.js')).byId[s.house?.slice(6)];
          const back=v.returnPose;
          const valid=back&&Number.isFinite(back.x)&&Number.isFinite(back.y)&&back.x>=0&&back.x<=1&&back.y>=0&&back.y<=1;
          const point=valid?back:door;
          s.scene='town';s.x=point?.x??.505;s.y=point?.y??.848;
          s.house=null;v.room=null;v.door=null;delete v.returnPose;
          return 'De volta à cidade.';
        });
      }else{
        for(const [id,d] of Object.entries(districts))if(id!==v.district)opt('doors:district:'+id,d[0],'Ver endereços','',()=>{v.district=id;v.door=null;return d[0];});
        for(const short of districts[v.district].slice(1)){
          const id='House_'+short;if(v.door===id)opt('cross:'+id,'Atravessar · '+homeName(id),'Porta aberta',doorReason(s,id),()=>enter(s,id));
          else opt('door:'+id,'Caminhar até · '+homeName(id),npcName(D.homes[id]?.owner)||'Edifício público',doorReason(s,id),()=>{v.door=id;return 'Porta aberta. Atravesse a soleira.';});
        }
      }break;
    }
    case 'residents':case 'visitors': {
      const visitor=area==='visitors';
      let available;
      if(visitor)available=visitante(s)?[visitante(s)]:[];
      else available=routines.peopleAt(s,s.scene==='interior'?s.house:s.scene);
      if(!visitor&&s.scene==='town'&&!routines.profiles[v.chosen]&&v.directoryContact===v.chosen&&D.people[v.chosen])available.push(v.chosen);
      if(!available.length)break;
      const chosen=visitor?available[0]:v.chosen;
      for(const id of available.filter(id=>id!==chosen)){
        opt(area+':choose:'+id,npcName(id),'Encontrar na agenda','',()=>{v.chosen=id;v.node=null;return npcName(id);});
      }
      if(!available.includes(chosen))break;
      const p=D.people[chosen],tree=D.dialogues[chosen]||{},node=tree[v.node];
      const addr=Object.entries(D.homes).find(([,h])=>h.residents.includes(chosen))?.[0];
      const plan=routines.plan(s,chosen),awakeHere=plan&&plan.activity!=='sleep'&&plan.place===(s.scene==='interior'?s.house:s.scene);
      const blocked=!visitor&&plan&&!awakeHere?'Está descansando.':'';
      if(awakeHere&&v.epilogue)globalThis.Epilogo.residents(s,area,chosen,opt);
      if(awakeHere&&!sceneReady(s,chosen)){
        const eligible=chosen==='npc_liora'&&friendLevel(v,chosen)>=5&&v.chainLog.sq_liora_3?.done&&
          !social.block(v,chosen)&&partners(v)<2;
        globalThis.FamiliaVaalara?.offerPartner?.(s,area,chosen,opt);
        meetings?.life?.offer(s,area,chosen,opt);
        if(meetings?.memories.offer(s,area,chosen,opt,social))break;
        if(orders?.offer(s,area,chosen,opt,{price:basePrice,label,add,social}))break;
        if(stories.offer(s,area,chosen,opt,eligible))break;
      }
      if(awakeHere){invites.offer(s,area,chosen,opt);occasions?.offer(s,area,chosen,opt);social.offer(s,area,chosen,opt);}
      if(!visitor&&!blocked)affinityService(s,chosen,opt);
      function converse(){
        v.chosen=chosen;v.node=tree.node_greeting?'node_greeting':Object.keys(tree)[0]||null;
        if(!arrivalLine(v,chosen)||!occasions?.birthday(s,chosen)){
          const first=firstClue(v,chosen);
          if(first)v.daily['clue'+chosen]=first[0];
          if(chosen!=='npc_corvus'||!v.quests[plotline.trial]||s.house==='House_Temple')recordTalk(v,chosen);
        }
        track(s,'Talk',chosen);
        if(!v.daily['talk'+chosen]){social.act(v,chosen,'talk');deepen(v,chosen,'talk');v.friend[chosen]=count(v.friend,chosen)+1;v.daily['talk'+chosen]=true;}
        return dailyTalk?.milestone(s,chosen,true)||greeting(s,chosen,!sceneReady(s,chosen))||tree[v.node]?.text||p.hello;
      }
      opt(area+':talk','Conversar com '+p.name,addr?homeName(addr):'Viajante',blocked,converse);
      const clue=arrivalLine(v,chosen);
      if(clue&&v.node==='node_greeting'&&(occasions?.birthday(s,chosen)||!firstClue(v,chosen))){
        opt(area+':say:mission',D.story.find(q=>q.id===clue[0]).name,p.name,blocked,()=>{
          v.node='mission_'+chosen;recordTalk(v,chosen);return clue[1];
        });
      }else if(clue&&(v.node==='node_greeting'||v.node==='mission_'+chosen))opt(area+':say:arrival',clue[2],p.name,blocked,()=>{
        v.node='arrival_'+chosen;return clue[3];
      });
      const inScene=sceneReady(s,chosen);
      const resume=inScene&&(!v.node||v.node==='node_greeting'||v.node==='turn_'+chosen)&&dailyTalk?.milestone(s,chosen);
      if(resume){
        opt(area+':say:resume',globalThis.Idioma?.atual()==='en'?'And your request?':'E o seu pedido?',p.name,blocked,()=>{
          if(v.node!=='turn_'+chosen)converse();
          v.node=null;
          return cenas.pt(inScene.text);
        });
      }
      if(awakeHere&&!inScene&&!remarks.current(s,chosen)){
        returns?.offer(s,area,chosen,opt);
        if(!social.followUp(s,area,chosen,plan,opt))hints.offer(s,area,chosen,plan,opt);
      }
      if(!resume&&(v.node==='turn_'+chosen||v.node==='mission_'+chosen||v.node==='arrival_'+chosen||v.node?.startsWith?.('heard_'+chosen+'_')||hints.reply(s,chosen))&&tree.node_hub){
        opt(area+':say:node_hub','Voltar.',p.name,blocked,()=>{v.node='node_hub';return tree.node_hub.text;});
      }
      if(!resume&&node)for(const [word,next] of node.choices)if(tree[next])opt(area+':say:'+next,word,p.name,blocked,()=>{v.node=next;if(next==='node_role'&&!inScene)social.introduce(v,chosen);return tree[next].text;});
      const gifts=Object.keys(s.bag).filter(id=>count(s.bag,id)>0&&(D.giftItems[id]||/crop_|food_|fish_|^item_gift_/.test(id)));
      const birthday=D.birthdays[chosen]===yearDay(s);
      const multiplier=(v.romance[chosen]?.stage>=2?1.5:1)*(birthday?2:1);
      for(const [i,gift] of (gifts.length?gifts:[null]).entries()){
        const points=gift?Math.round(giftPoints(chosen,gift)*multiplier):0;
        const detail=gift?'Amizade '+(points>0?'+':'')+points+' · um presente por dia':'Um presente por dia';
        opt(area+':gift'+(i?':'+gift:''),'Presentear · '+(gift?label(gift):p.name),detail,blocked||once('gift'+chosen)||(!gift?'Leve um presente na mochila.':''),()=>{
          const preference=social.gift(v,chosen,gift);add(s.bag,gift,-1);v.friend[chosen]=Math.max(0,count(v.friend,chosen)+points);v.daily['gift'+chosen]=true;v.daily['mood'+chosen]=points<=-5?'hatred':points<0?'disdain':points>=4?'love':points>0?'happiness':undefined;if(points>0){deepen(v,chosen,'gift');remarks.gift(s,chosen);}else if(points<0)social.act(v,chosen,'offend');
          if(preference){hints.confirm(v,chosen,gift,preference);v.node='gift_'+chosen;}
          const reaction=preference&&sceneReady(s,chosen)?social.reply(s,chosen)+' ':'';
          return reaction+p.name+' · '+(birthday?'aniversário · ':'')+'amizade '+(points>=0?'+':'')+points+'.';
        },null,null,gift);
      }
      if(chosen!=='npc_liora'&&D.romanceable.includes(chosen)&&!v.romance[chosen]){
        const end=D.chains.find(q=>q.npc===chosen&&q.step===3);
        opt(area+':confess','Confessar sentimentos',p.name,blocked||(friendLevel(v,chosen)<5?'Requer nível 5 de amizade.':end&&!v.chainLog[end.id]?.done?'Conclua a cadeia pessoal deste morador.':social.block(v,chosen)||(partners(v)>=2?'Você já tem dois parceiros.':'')),()=>{
          v.romance[chosen]={stage:1,gift:0,talk:0,day:s.day};social.act(v,chosen,'confess');return p.name+' correspondeu aos seus sentimentos.';
        });
      }
      if(p.shop&&D.shops[p.shop]&&shopLocal(s,p.shop))opt(area+':selectshop','Consultar o comércio de '+p.name,'Ver as mercadorias deste atendente',blocked||(!open(s,chosen)?'Loja fechada · '+hours(chosen):''),()=>{v.activeCounter=chosen;v.shop=p.shop;v.marketTab='buy';return 'Mercado selecionado · '+p.name;});
      if(!blocked&&area==='residents'&&s.scene==='town'&&professions.some(([,who])=>who===chosen)){
        for(const service of list(s,'services',chosen).filter(a=>a.id.startsWith('v:services:profession:')))
          out.push({...service,id:service.id.replace('v:services:','v:residents:')});
      }
      const requests=requestsFor(chosen),q=requests.find(q=>!v.chainLog[q.id]?.done);
      if(q){
        const lesson=q.step===1&&globalThis.Grimorio?.masterEntry?.(chosen),lessonName=lesson&&s.adv?.ranks&&!Grimorio.rank(s.adv,lesson)?Grimorio.catalog[lesson]?.name:'';
        const st=v.chainLog[q.id],desc=describeChain(q)+(q.step===2?' · Prova de confiança':'')+(lessonName?' · Ensina '+lessonName:'');
        const minFriend=q.id==='sq_pip_2'?1:q.friend;
        if(!st)opt(area+':request:'+q.id,'Pedido pessoal '+q.step+'/'+requests.length+' · '+p.name,desc,blocked||(friendLevel(v,chosen)<minFriend?'Nível de amizade necessário: '+minFriend:q.act&&(s.adv?.chapter||1)<=q.act?'Conclua o ato '+q.act+'.':''),()=>{
          v.chainLog[q.id]={n:0,kills:{...(s.adv?.kills||{})},done:false};return 'Pedido pessoal aceito · '+desc;
        });
        else{
          const n=chainProgress(s,q,st);
          const progress=desc+' · '+n+'/'+q.qty;
          const pending=q.kind==='Collect'||q.kind==='Deliver'?progress:'Objetivo pendente.';
          const scene=sceneFor(q.id,v);
          if(scene){
            // A conversa acontece na cena; os outros pedidos chegam à cena ao cumprir o objetivo.
            const wait=blocked||sceneWait(s,q,scene,n);
            if(!resume)for(const c of scene.choices)opt(area+':scene:'+q.id+':'+c.id,wait?'Pedido pessoal '+q.step+'/'+requests.length:cenas.pt(c.label),wait?'':'Escolha · pedido '+q.step+'/'+requests.length,wait,()=>{
              const reward=finishChain(s,q,st,chosen,p);
              st.choice=c.id;social.choice(s,chosen,c);
              if(q.id==='sq_pip_1')v.node='pip_receipt';
              const present=values=>Object.fromEntries(Object.entries(values||{}).filter(([npc])=>!social.absent(v,npc)));
              const direct=present(c.friend);
              for(const [npc,delta] of Object.entries(direct))v.friend[npc]=Math.max(0,count(v.friend,npc)+delta);
              // A escolha reverbera pelos laços entre moradores e pelos valores de quem já conhece o jogador.
              const echo=relacoes&&!social.privateChoice(c)?present(relacoes.propagar(direct,c.tags||[],npc=>count(v.friend,npc)>0,v)):{};
              for(const [npc,delta] of Object.entries(echo))v.friend[npc]=Math.max(0,count(v.friend,npc)+delta);
              const named=sign=>Object.entries(echo).filter(([,d])=>Math.sign(d)===sign).map(([npc])=>npcName(npc));
              const liked=named(1),disliked=named(-1);
              const reactions=(liked.length?' '+liked.join(', ')+(liked.length>1?' aprovaram.':' aprovou.'):'')+(disliked.length?' '+disliked.join(', ')+(disliked.length>1?' não gostaram.':' não gostou.'):'');
              for(const flag of c.flags||[])v.flags[flag]=true;
              remarks.choice(s,c.flags||[]);
              for(const [npc,mood] of Object.entries(present(c.attitude)))(v.attitude??={})[npc]=mood;
              if(c.hours)advanceHours(s,c.hours);
              return cenas.pt(c.result)+reactions+' '+reward;
            });
          }else opt(area+':deliver:'+q.id,'Concluir pedido '+q.step+'/'+requests.length,progress,blocked||(n<q.qty?pending:''),()=>finishChain(s,q,st,chosen,p));
        }
      }
      break;
    }
    case 'services': {
      if(s.scene==='town'&&!contact){
        const destinations=new Set();
        for(const [,who] of professions){
          const place=routines.plan(s,who)?.place;
          if(place==='town')opt('find:'+who,'Encontrar '+npcName(who),'Caminhar até o morador','',()=>{});
          if(place?.startsWith('House_')&&!destinations.has(place)){
            destinations.add(place);opt('door:'+place,'Ir a '+homeName(place),'Serviços no interior',doorReason(s,place),()=>{});
          }
        }
      }
      if(s.scene==='interior'){
        const h=D.homes[s.house];
        if(h)for(const npc of h.inside){
          if(v.activeCounter&&v.activeCounter!==npc)continue;
          const shop=D.people[npc]?.shop;
          if(!D.shops[shop])continue;
          if(v.activeCounter===npc){
            out.push(...list(s,'market'));
            return out;
          }
          opt('services:counter:'+npc,'Negociar com '+npcName(npc),hours(npc),open(s,npc)?'':'Comerciante fora do expediente.',()=>{v.activeCounter=npc;v.shop=shop;v.marketTab='buy';return npcName(npc)+' atende no balcão.';});
        }
        if(s.house==='House_Inn')out.push(...list(s,'tavern'));
      }
      for(const [key,who,base,title,detail] of [['license','npc_tovin',200,'Licença de barraca','Habilita venda na banca urbana'+(v.flags.service_unlock_tovin_farm_charters?' · +10% na produção de qualidade':'')],['registry','npc_mara',100,'Registro de fazenda','+5% nas remessas'+(v.flags.service_unlock_mara_preferred_registry&&s.bag.merithus_seal?' · +10% na produção de qualidade':'')]]){
        const reduced=key==='license'?v.flags.service_unlock_tovin_farm_charters:v.flags.service_unlock_mara_preferred_registry&&s.bag.merithus_seal;
        const cost=reduced?Math.ceil(base*.65):base;
        if(s.scene==='interior'&&!(D.homes[s.house]?.inside||[]).includes(who))continue;
        const office=key==='registry'?'House_Registry':'House_Tovin';
        const reason=v.flags[key]?'Já adquirido.':s.scene!=='interior'||s.house!==office?'Procure '+npcName(who)+' em '+homeName(office)+'.':
          !open(s,who)?'Serviço fechado.':s.gold<cost?'Ouro insuficiente.':'';
        opt('services:'+key,title,cost+' ouro · '+npcName(who)+' · '+detail,reason,()=>{s.gold-=cost;v.flags[key]=true;return 'Documento emitido · '+title+'.';},
          {taxa:cost,emissor:npcName(who),beneficio:detail,emitido:!!v.flags[key],local:homeName(office)});
      }
      for(const [id,npc,title,baseGold,min] of professions){
        if(contact&&contact!==npc)continue;
        if(s.scene==='interior'&&!D.homes[s.house]?.inside.includes(npc))continue;
        const key=id.split('_').slice(2).join('_'),week=Math.floor((s.day-1)/7);
        const gold=key==='premium_pasture'?12*rural().get('hay').needs(v):key==='analysis'&&v.flags.service_unlock_thalindra_double_analysis?baseGold/2:
          key==='book_order'&&v.flags.service_unlock_yael_book_order&&s.bag.nightmarket_rarity?baseGold/2:baseGold;
        const plan=routines.plan(s,npc),place=s.scene==='interior'?s.house:s.scene;
        let location=plan?.place===place?'':'Procure '+npcName(npc)+(plan?.place?.startsWith('House_')?' em '+homeName(plan.place):' durante o expediente')+'.';
        if(!location&&s.scene==='town'&&contact!==npc)location='Fale pessoalmente com '+npcName(npc)+'.';
        if(key==='thermal_bath'&&(place!=='House_Inn'||v.room!=='bath'))location='Use a banheira no cômodo de banho da Estalagem.';
        const species=Object.entries(globalThis.AventuraDados?.enemies||{}).find(([type,e])=>/core|fang|spore|shard|hide|scale|gland|claw/.test(e.drop)&&s.bag[e.drop]&&!v.flags['analysis/'+type]);
        let why='';
        if(key==='analysis'&&!species)why='Leve uma parte de uma criatura ainda não analisada.';
        if(key==='repair_discount'&&v.flags.repairDiscount)why='Desconto de 30% já liberado.';
        if(key==='book_order'&&v.book)why='Entrega prevista para o dia '+v.book.ready+'.';
        if(key==='premium_pasture')why=v.pastureUntil>s.day?'Pasto ativo até '+farmDate(v.pastureUntil-1)+'.':!Object.keys(v.herd).length?'Adote um animal primeiro.':'';
        if(key==='daily_dish'&&v.daily.dish)why='Prato já servido hoje.';
        if(key==='hunt_contract'&&v.hunt?.week===week)why='Contrato desta semana já emitido.';
        if(key==='relic_identification'&&!s.bag.item_unidentified_trinket)why='Leve uma relíquia não identificada.';
        const dish=key==='daily_dish'?innDish(s):null;
        const detail=key==='premium_pasture'?gold+' ouro · 3 dias para o rebanho atual · novas crias e adoções à parte':key==='repair_discount'?'Grátis · 30% de desconto permanente no reparo de armas.':
          dish?label(dish)+' · grátis · '+(globalThis.Mochila?.description(dish)||''):npcName(npc)+' · '+gold+' ouro';
        const friendshipGate='Requer amizade nível '+min+(key==='repair_discount'?' · '+detail:'');
        opt('services:profession:'+id,title,detail,location||why||(!open(s,npc)?'Atendimento '+hours(npc):friendLevel(v,npc)<min?friendshipGate:s.gold<gold?'Ouro insuficiente.':''),()=>{
          s.gold-=gold;
          if(key==='analysis'){add(s.bag,species[1].drop,-1);v.flags['analysis/'+species[0]]=true;s.adv.seen[species[0]]=true;return 'Conhecimento adquirido · '+species[1].name;}
          if(key==='repair_discount')v.flags.repairDiscount=true;
          if(key==='book_order')v.book={id:'tome_ice_studies',originLots:provenance.purchased(1,gold),ready:s.day+(v.flags.service_unlock_yael_book_order&&s.bag.nightmarket_rarity?1:3)};
          if(key==='premium_pasture'){v.pastureUntil=s.day+3;v.hay.eiranUid=v.husbandry.nextUid-1;}
          if(key==='thermal_bath'){s.energy=vitalLimits(s).energy;s.fatigue=0;v.restedUntilSleep=true;}
          if(dish){v.daily.dish=true;paidItem(s,dish,1,gold);return 'Orlan serviu '+label(dish)+'.';}
          if(key==='hunt_contract')v.hunt={week,kills:kills(s),done:false};
          if(key==='relic_identification'){transformed(s,{item_unidentified_trinket:1},'item_acc_charm_stoneheart');}
          return title+' · serviço realizado.';
        });
      }
      if(v.hunt&&!v.hunt.done){
        const gold=v.flags.service_unlock_hund_board_bonus?100:80;
        opt('services:hunt','Entregar contrato de Zrix','Derrote 3 criaturas · '+gold+' ouro',kills(s)-v.hunt.kills<3?'Caça em andamento.':'',()=>{v.hunt.done=true;v.hunt.gold=gold;s.gold+=gold;return 'Caça concluída.';});
      }
      break;
    }
    case 'quests':{
      const q=D.story.find(q=>!v.quests[q.id]?.done);
      if(q){
        const st=v.quests[q.id];
        if(!st)opt('quests:story:'+q.id,'Campanha · '+q.name,q.desc,'',()=>{v.quests[q.id]={done:false,spoken:false,kills:kills(s)};return 'Capítulo iniciado · '+q.name;});
        else{
          if(q.id===plotline.trial&&v.continuity?.recess&&v.continuity.bargain&&!v.continuity.book){
            const en=globalThis.Idioma?.atual()==='en';
            opt('quests:council',en?'Bring the book to the council':'Levar o livro à Câmara',
              en?'You decide what to publish.':'Você decide o que será publicado.','',()=>{
                delete v.continuity.recess;
                return en?'The council is listening.':'A Câmara está ouvindo.';
              });
          }
          const needs=storyNeeds(s,q,st);
          const rescue=q.id===meetings?.life?.crisis&&meetings.life.active(s);
          if(rescue&&!needs.length)meetings.life.review(s,opt);
          if(rescue&&!v.rescue?.plan)needs.push('Reveja o resgate antes de autorizar a descarga.');
          const submit=rescue?(globalThis.Idioma?.atual()==='en'?'Confirm discharge':'Confirmar descarga'):'Concluir · '+q.name;
          opt('quests:finish:'+q.id,submit,needs.join(' · ')||q.desc,needs[0],()=>{
            if(q.cost)spend(s.bag,q.cost);s.gold+=q.gold;st.done=true;st.finishedDay=s.day;
            if(rescue){meetings.life.resolve(s);init(s);}
            // O capítulo seguinte começa e passa a ser acompanhado, como a própria história pede.
            const next=D.story.find(x=>!v.quests[x.id]?.done);
            if(next&&!v.quests[next.id]){v.quests[next.id]={done:false,spoken:false,kills:kills(s)};v.trackedQuest=next.id;}
            return q.name+' concluída · '+q.gold+' ouro.'+(next?' Próximo capítulo · '+next.name+'.':'');
          });
        }
      }
      for(const [i,q] of quests.entries()){
        const st=v.quests[q.id];
        if(!st)opt('quests:accept:'+q.id,'Aceitar · '+q.name,q.who+' · '+questStory(v,q),!questOpen(v,i)?'Conclua '+quests[i-1].name+'.':'',()=>{v.quests[q.id]={done:false,sales:v.sales};if(i===2)v.visitedCave=false;return 'Missão aceita · '+q.name;});
        else if(!st.done){
          const ready=civicObjectives(s,i,st).every(r=>r.current===r.goal);
          opt('quests:deliver:'+q.id,'Entregar · '+q.name,q.requirements+' · '+q.gold+' ouro',ready?'':'Objetivo pendente.',()=>{if(i===0)spend(s.bag,{[wood]:2,[stone]:2});st.done=true;s.gold+=q.gold;return q.name+' concluída · +'+q.gold+' ouro.';});
        }
      }break;
    }
    case 'companions':{
      const ids=Object.keys(routines.profiles).filter(id=>!social.absent(v,id)&&(friendLevel(v,id)>=1||Object.hasOwn(v.companions,id)));
      const selected=v.focus,workers=farmWorkers(v);
      if(selected&&Object.hasOwn(v.companions,selected)){
        const active=v.party.includes(selected);
        opt('companions:'+(active?'stay:':'follow:')+selected,(active?'Voltar à rotina · ':'Acompanhar na caverna · ')+npcName(selected),
          active?'Retoma o trabalho se houver vaga.':'O trabalho na fazenda fica pausado enquanto ocupar a vaga da caverna.',
          s.scene==='cave'?'Termine a expedição antes de trocar.':active?'':v.party.length?'A vaga é de '+npcName(v.party[0])+'. Libere-a primeiro.':requirement(v,selected,true),()=>{
            v.party=active?[]:[selected];
            if(active&&workers.length===3&&v.companions[selected]>=0){
              const job=v.companions[selected];delete v.companions[selected];v.companions[selected]=job;
            }
            return npcName(selected)+(active?' voltou à rotina.':' acompanhará você na caverna.');
          });
        if(v.companions[selected]>=0)opt('companions:release:'+selected,'Liberar trabalho · '+npcName(selected),roles[v.companions[selected]],'',()=>{
          v.companions[selected]=-1;return 'Trabalho liberado.';
        });
      }
      for(const id of ids){
        if(!Object.hasOwn(v.companions,id))opt('companions:recruit:'+id,'Convidar · '+npcName(id),'Amizade '+v.friend[id],requirement(v,id,false),()=>{v.companions[id]=-1;v.focus=id;return 'Companheiro recrutado.';});
        else opt('companions:focus:'+id,npcName(id),assignment(v,id),'',()=>{v.focus=id;return npcName(id);});
      }
      if(v.focus&&Object.hasOwn(v.companions,v.focus))for(const [i,role] of roles.entries())opt('companions:job:'+i,role,npcName(v.focus)+(v.party.includes(v.focus)?' · pausado durante a viagem':' · execução ao amanhecer'),v.party.includes(selected)?'Libere a vaga da caverna primeiro.':v.companions[selected]===i?'Já atribuído.':workers.length>=3&&!workers.includes(selected)?'Fazenda cheia. Libere um trabalho primeiro.':'',()=>{v.companions[selected]=i;return 'Trabalho atribuído.';});
      break;
    }
    }
    if(s.adv?.festivalMatch){
      if(area==='battle')opt('battle:withdraw','Sair do encontro','Voltar ao portão sem registrar vitória.','',()=>globalThis.Aventura.leaveFestival(s));
      return out;
    }
    chapterOpportunity(s,area,opt);chainOpportunity(s,area,opt,work,need);secrets(s,area,opt);
    if(v.previewAction)out.sort((a,b)=>Number(b.id===v.previewAction)-Number(a.id===v.previewAction));
    return out;
  }
  // Piso de venda da cozinha v2 acima dos ingredientes próprios, em passos de 5.
  // Itens comprados continuam sujeitos ao teto de revenda da procedência.
  for(const [dish,value] of Object.entries({shadow_salad:85,grape_juice:48,goat_cheese:125,hearty_omelette:175,pepper_feast:160,thandra_loaf:85,miners_ration:55})){
    D.items['item_consumable_food_'+dish].value=value;
  }
  const standardValues={
    item_consumable_food_bread:30,item_consumable_food_carrot_stew:35,item_consumable_food_moonbean_soup:50,
    item_consumable_food_spicy_sunpepper:70,item_consumable_food_starroot_pie:105,item_consumable_food_crystal_jam:115,
    item_consumable_potion_hp_small:40,item_crop_wheat:12,item_crop_carrot:16,
    item_material_stone:2,item_material_wood:3,item_material_iron_ore:15
  };
  // Esses objetos têm uso próprio ou canal especial, inclusive quando o catálogo informa valor-base.
  const outsideOrdinaryTrade=new Set(['item_agua_viva','item_consumable_agua_viva','item_goddess_tear','item_fruto_mana','item_blackstone_corrupted_shard']);
  const protectedItem=id=>outsideOrdinaryTrade.has(id)||Object.hasOwn(keepsakes,id)||id.startsWith('item_quest_')||id.startsWith('item_key_');
  const basePrice=id=>id===feed?1:id===water||protectedItem(id)?0:(D.items[id]?.value||standardValues[id]||1);
  const roomMap={sacristy:'Sacristia',vestibule:'Vestíbulo',consultation:'Atendimento',nave:'Nave central',shop:'Loja',bedroom:'Quarto particular',reception:'Recepção',chapel:'Capela',forge:'Forja',service:'Área de serviço',lab:'Laboratório',research:'Pesquisa',archive:'Arquivo',library:'Biblioteca',office:'Escritório',cell_01:'Cela 1',cell_02:'Cela 2',salon:'Salão público',kitchen:'Cozinha',bath:'Banho',corridor:'Corredor',pantry:'Despensa',entrance:'Entrada',visiting:'Sala de visitas',domestic:'Sala da família',workbench:'Bancada',display:'Mostruário',stock:'Estoque',equipment:'Equipamento'};
  const roomName=id=>roomMap[id]||id.replace(/_bedroom$/,' · quarto').replace('guest_','Quarto de hóspedes ').replaceAll('_',' ');
  function info(s,area){
    if(Object.hasOwn(rural().modules,area))return rural().get(area).info?.(s)||[];
    const v=init(s),p=v.plots[v.index],crop=crops[p.seed],c=calendar(s),home=D.homes[s.house];
    const plotLine='Canteiro '+(v.index+1)+' de '+v.plots.length+' · '+(crop?label(crop.output+(lunar.suffix[p.mutation]||''))+' · '+(p.seed===orchid&&p.age>=6&&!p.bloom?'botão · pico D'+rural().get('lunar').nextBloom(s.day,p.age,p.zone==='greenhouse')+' às 18h':p.age>=crop.days?'maduro':(p.age+(p.progress||0)/100).toFixed(2).replace(/\.00$/,'').replace('.',',')+'/'+crop.days+' dias-base')+' · '+(p.watered?'regado':'seco'):(p.tilled?'terra preparada':'terra firme'));
    switch(area){
      case 'shrine':{
        const reading=recordsWorld?.info(s,area)||[];
        if(reading.length)return reading;
        if(v.epilogue)return globalThis.Epilogo.status(s);
        const records=v.quests.mq_act1_02_registros_perdidos;
        return s.scene==='farm'&&(records?.spoken||records?.done)&&!v.quests.mq_act1_03_eco_da_agua?.done
          ?['Como Maelor pediu, você conta os reflexos. Um deles continua ali mesmo quando sua mão cobre o céu.']:[];
      }
      case 'festival':{
        const event=eventoNaPraca(s);
        if(!event)return ['A festa terminou.'];
        const [id,title,goal]=festivalMissions[event.id],mission=v.events[id+'_y'+c.year];
        const progress=mission&&!mission.done?' · '+Math.min(goal,festivalProgress(s,id,mission))+'/'+goal:'';
        return [event.name,...event.hosts.map(id=>D.people[id].name+' · '+routines.plan(s,id).intent),mission?.done?'Objetivo concluído neste ano.':title+progress];
      }
      case 'plots':{
        const wait=Math.ceil((s.adv?.surfaceVigorReady||0)-(s.adv?.clock||0));
        const line=plotLine+(greenhouse(v,v.index)?' · estufa':crop&&!inSeason(s,p.seed,v.index)&&p.age<crop.days?' · dormência até '+seasonText(crop):'')+(p.fert?' · adubado':'');
        if(dormant(s,v.index))return [line,questText(
          'A rega não faz crescer agora. Guarde a planta até a estação voltar ou remova para replantar.',
          'Watering won’t grow this crop now. Keep it for next season or remove it to replant.')];
        return wait>0?[line,'Recuperação de vigor em '+wait+' s de atividade fora do menu.']:[line];
      }
      case 'forest':return ['Bosque e afloramentos · '+(10-v.resourceUses)+' coletas disponíveis hoje.'];
      case 'well':return ['Regador · '+v.water+'/'+rural().capacity(v)+' cargas · Água na mochila · '+(s.bag[water]||0)];
      case 'water':return [(fishingSpot(s)?.name||'Lago da fazenda')+' · '+(v.lure?(Date.now()<v.lure.bite?'Boia na superfície':Date.now()<=v.lure.end?'Fisgada! Recolha agora.':'O peixe escapou.'):'Água tranquila')];
      case 'calendar':return ['Ano '+c.year+' · '+c.season+' '+c.day+' · Dia da semana '+c.week,'Lua '+c.moon+' · '+v.weather+' · Amanhã: '+climate(s.day+1),...lunar.forecast(s.day),demand.bulletin(s),...(v.dreamMonth===Math.floor((s.day-1)/28)?['Sonho de Alihana · '+Object.entries(festivals).filter(([day])=>Math.floor((+day-1)/28)===Math.floor((yearDay(s)-1)/28)).map(([day,event])=>((+day-1)%28+1)+' · '+event.name).join(' / ')]:[]),c.festival||'Próxima festa · '+(Object.entries(festivals).find(([day])=>+day>yearDay(s))?.[1]||festivals[7]).name];
      case 'chest':return [Object.keys(v.chest).length+' de '+chestPlan.capacity(s)+' espaços ocupados.'];
      case 'shipping':return ['Caixa de remessas · '+Math.round(shipmentValue(s,nextShipmentBonus(s)))+' ouro previsto ao amanhecer.',rural().get('hay').maintenance(v)];
      case 'animals':{
        const n=Object.keys(v.herd).length,r=count(s.bag,feed);
        return [n+(n===1?' animal':' animais')+' · '+r+(r===1?' ração':' rações')+' na mochila.',...rural().get('hay').budget(s)];
      }
      case 'bed':{
        const tomorrow=s.day+1,visitor=scheduledVisitor(tomorrow,v);
        return ['Próxima manhã · '+climate(tomorrow)+(visitor?' · Visita de '+D.people[visitor].name:''),lunar.name(tomorrow)&&lunar.forecast(tomorrow)[0],rural().get('nyx')?.forecast(s),rural().get('hay').upkeep(v)&&rural().get('hay').maintenance(v)].filter(Boolean);
      }
      case 'tavern':return ['Estalagem Panela-Funda · o salão público abre 24 horas.'];
      case 'buildings':return [v.construction?(blueprint[v.construction.id]?.name||v.construction.name||'Reserva de feno')+' ficará pronta no dia '+farmDate(v.construction.ready)+'.':'Escolha uma obra para a fazenda. Você tem '+s.gold+' de ouro e '+count(s.bag,wood)+' madeiras.',v.homesBuilt.map(id=>blueprint[id]?.name||id).join(' · ')||'Fazenda inicial'];
      case 'pocket':return ['Fabricação de bolso'];
      case 'workshop':return [stationNames[v.station]+' · Oficina nível '+v.tier];
      case 'market':return [(publicStalls.get(v.shop)||D.shops[v.shop]?.name||'Mercado')+' · '+(shopOpen(s,v.shop)&&shopLocal(s,v.shop)?'Aberto':'Fechado')+' · '+shopHours(v.shop)];
      case 'doors':return [districts[v.district][0]];
      case 'interior':return [homeName(s.house),v.room?roomName(v.room):'Entrada',...(recordsWorld?.info(s,area)||[]),home?.residents.filter(id=>!social.absent(v,id)).map(id=>D.people[id]?.name).join(' · ')||'Edifício público'];
      case 'residents':case 'visitors':{
        let id=area==='visitors'?visitante(s):v.chosen;
        if(area==='residents'&&s.scene==='interior'){const here=routines.peopleAt(s,s.house);if(!here.includes(id))id=here[0];}
        if(social.absent(v,id))return ['Ninguém por aqui neste horário.'];
        const person=D.people[id],relationship=v.romance[id],intent=routines.plan(s,id)?.intent;
        return person?[person.name+' · Amizade nível '+friendLevel(v,id)+' ('+count(v.friend,id)+' pontos)'+(yearDay(s)===D.birthdays[id]?' · Aniversário hoje':''),returns?.reply(v,id)||arrivalReply(s,id)||(sceneReady(s,id)&&cenas.pt(sceneReady(s,id).text))||meetings?.life?.reply(s,id)||(v.node==='vida_echo'&&meetings?.life?.line(s,id))||meetings?.memories.reply(s,id)||orders?.reply(s,id)||globalThis.FamiliaVaalara?.partnerReply?.(s,id)||stories.reply(s,id)||hints.reply(s,id)||social.reply(s,id)||(!v.node||v.node==='node_greeting'?greeting(s,id):null)||D.dialogues[id]?.[v.node]?.text||person.hello,...(intent?[intent]:[]),...(routines.profiles[id]?[inviteHint(v,id)]:[]),...(relationship?[(stories.married(v,id)?'Casamento':stages[relationship.stage])+(id!=='npc_liora'&&relationship.stage<3?' · '+relationship.talk+'/3 interações · '+relationship.gift+'/1 presente':'')]:[])]:['Ninguém por aqui neste horário.'];
      }
      case 'services':return s.scene==='town'?['Consulte os endereços e caminhe até o atendimento.']:['Serviços de '+homeName(s.house)+'.'];
      case 'quests':return [...D.story,...quests].filter(q=>v.quests[q.id]).map(q=>q.name+' · '+(v.quests[q.id].done?'Concluída':q.requirements||q.desc)).concat(personal.filter(q=>v.chainLog[q.id]&&!v.chainLog[q.id].done).map(q=>D.people[q.npc].name+' · '+describeChain(q)));
      case 'companions':return [
        'Caverna '+v.party.length+'/1 · '+(v.party.map(npcName).join('')||'Sem acompanhante'),
        'Fazenda '+farmWorkers(v).length+'/3 · '+(farmWorkers(v).map(id=>npcName(id)+' ('+roles[v.companions[id]]+')').join(' · ')||'Escolha um morador e atribua um trabalho ao amanhecer.'),
        ...(social.absent(v,'npc_pip')?[]:['Primeiro aliado · Pip Semente-Solta aceita o convite com 10 pontos e o primeiro pedido. Para a caverna, faça o segundo e alcance 20 pontos.']),
        'Outros moradores · 30 pontos e primeiro pedido para convidar. Caverna · 60 pontos e segundo pedido como prova de confiança.',
        'Por dia · conversa +1 e um presente. Favorito +4, apreciado +2, neutro 0, indesejado −2 ou detestado −6. Aniversário dobra o efeito. Pedido concluído +8.',
        ...Object.keys(routines.profiles).filter(id=>!social.absent(v,id)&&v.friend[id]>0&&v.friend[id]<10&&!Object.hasOwn(v.companions,id)).map(id=>npcName(id)+' · '+inviteHint(v,id))
      ];
      default:return [];
    }
  }
  function actions(s,area){
    if(area.startsWith('door:')){
      const id=area.slice(5);if(!D.homes[id])return [];
      const reason=doorReason(s,id),opened=init(s).door===id;
      return [{id:'v:'+(opened?'cross:':'door:')+id,label:(opened?'Atravessar · ':'Abrir · ')+homeName(id),detail:opened?'A porta está aberta.':'Soleira',disabled:reason}];
    }
    const rows=list(s,area).map(({run,...a})=>a);
    if(area==='market'||area==='festival'||area==='plots'){
      const pack=globalThis.Mochila||require('./mochila.js');
      for(const row of rows){
        const incoming=row.offer||row.harvest;
        if(incoming&&!row.disabled&&pack.roomFor(s,incoming.item)<incoming.quantity)
          row.disabled='Mochila cheia. Guarde um item no baú para liberar espaço.';
      }
    }
    return rows;
  }
  function act(s,id){
    if(typeof id!=='string'||!id.startsWith('v:'))return null;
    const parts=id.split(':'),v=init(s),[,area,key]=parts;
    if(area==='care'&&key==='rename'&&s.scene==='farm'&&parts.length===5){
      let name;try{name=decodeURIComponent(parts[4]);}catch{return 'Nome inválido.';}
      return rural().get('care').rename(s,parts[3],name);
    }
    if(area==='outcrop'&&parts.length===3)return (globalThis.Afloramentos||require('./afloramentos.js')).strike(s,key);
    if(area==='stroke')return rural().get('tools').applyStroke(s,parts);
    if(area==='land')return land().apply(s,parts,plot,list,n=>add(s.bag,wood,n));
    if((area==='workshop'||area==='pocket')&&key==='batch')return confirmCraft(s,area,parts[3]);
    if(area==='market'&&key==='basket')return sellReviewedStacks(s,parts[3]);
    if(area==='shipping'&&key==='put'){
      const item=parts[3],quantity=parts.length===4?1:Number(parts[4]);
      if(![4,6].includes(parts.length)||!Number.isSafeInteger(quantity)||quantity<1)return 'Quantidade inválida.';
      const row=list(s,area).find(option=>option.shipmentItem===item);
      if(!row||row.disabled)return row?.disabled||'Envio indisponível.';
      const quote=shipmentQuote(s,item,quantity);
      if(!quote||(parts.length===6&&parts[5]!==quote.token))return 'A remessa mudou. Confira a previsão antes de enviar.';
      return row.run(quantity);
    }
    if(area==='chest'&&key==='basket')return chestPlan.apply(s,parts[3]);
    if(area==='chest'&&parts.length>4){
      const quantity=Number(parts[4]),item=parts[3];
      if(parts.length!==6||!Number.isSafeInteger(quantity)||quantity<1)return 'Quantidade inválida.';
      const row=list(s,area).find(row=>row.id==='v:chest:'+key+':'+item);
      if(!row?.transfer||row.transfer.token!==parts[5])return 'O conteúdo da mochila ou do baú mudou. Confira a quantidade.';
      if(quantity>row.transfer.available)return 'Quantidade maior que o estoque de origem.';
      return row.disabled||row.run(quantity);
    }
    if(area==='market'&&(key==='sell'||key==='stall')&&parts.length>4){
      const [, , , item,amount,quotedUnit,shop]=parts,quantity=Number(amount);
      if(![7,8].includes(parts.length)||!Number.isSafeInteger(quantity)||quantity<1)return 'Quantidade inválida.';
      const offer=list(s,'market').find(row=>row.id==='v:market:'+key+':'+item);
      if(!offer?.sale||offer.disabled)return offer?.disabled||'Venda indisponível.';
      if(offer.sale.shop!==shop||offer.sale.unit!==Number(quotedUnit))return 'O preço ou o comerciante mudou. Confira o total.';
      if(quantity>offer.sale.available)return 'A mochila já não tem essa quantidade.';
      if(parts[7]&&parts[7]!==confirmedSale(s,item,quantity,offer.sale.unit).token)return 'O lote ou o saldo mudou. Confira o total.';
      return offer.run(quantity);
    }
    if(['enter','cross','door'].includes(area)){
      const reason=doorReason(s,key);
      if(reason)return reason;
      if(s.scene!=='town')return 'Esta porta fica na cidade.';
      if(area==='door'){v.door=key;return 'Porta aberta. Atravesse a soleira.';}
      if(area==='cross'&&v.door!==key)return 'Abra a porta primeiro.';
      return enter(s,key);
    }
    const option=list(s,area==='leave'?'interior':area).find(a=>a.id===id);
    if(!option||option.disabled)return option?.disabled||'Ação indisponível neste estado.';
    const result=option.run();
    const tracked=v.trackedQuest;
    if(tracked&&(v.quests[tracked]?.done||v.chainLog[tracked]?.done||v.events[tracked]?.done||
      tracked==='zrix_hunt_'+v.hunt?.week&&v.hunt?.done))v.trackedQuest=null;
    return result;
  }
  const scenarios={
    'v-semeio':['Primeiro plantio','plots','farm'],
    'v-colheita':['Colheita e remessa','plots','farm'],
    'v-pesca':['Pesca no píer','water','farm'],
    'v-animais':['Rebanho e produção','animals','farm'],
    'v-estufa':['Construção da estufa','buildings','farm'],
    'v-oficina':['Oficina e processamento','workshop','farm'],
    'v-festival':['Festa do Plantio','festival','town'],
    'v-visita':['Visita à fazenda','visitors','farm'],
    'v-mercado':['Mercado de Renko','market','town'],
    'v-noite':['Mercado noturno','market','town'],
    'v-distritos':['Distritos e endereços','doors','town'],
    'v-renko':['Armazém de Renko','residents','interior','House_Residential_2'],
    'v-carvalho':['Carvalho Torto','residents','interior','House_CarvalhoTorto'],
    'v-guarda':['Posto do Guardião','interior','interior','House_GateKeeper'],
    'v-amizade':['Companheiros e trabalhos','companions','town'],
    'v-romance':['Confissão e compromisso','residents','town'],
    'v-missao':['Suprimentos para Cindar','quests','town']
  };
  function preset(s,id){
    const def=scenarios[id];if(!def)return false;
    const v=init(s);s.scene=def[2];s.hour=10;s.x=.51;s.y=.60;
    if(def[3])enter(s,def[3]);
    if(id==='v-carvalho')s.hour=20;
    if(id==='v-semeio'){v.index=0;v.plots[0]=plot();add(s.bag,wheat,1);}
    if(id==='v-colheita'){v.index=0;v.plots[0]={tilled:true,seed:wheat,age:3,fert:true,watered:true};}
    if(id==='v-pesca')v.lure=null;
    if(id==='v-animais'){v.homesBuilt=[...new Set([...v.homesBuilt,'barn','coop'])];for(const k of Object.keys(D.animals))v.herd[k]={fed:0,days:0,stock:1,neglect:0};}
    if(id==='v-estufa'){s.gold+=blueprint.greenhouse.gold;add(s.bag,wood,blueprint.greenhouse.wood);}
    if(id==='v-oficina'){v.homesBuilt=[...new Set([...v.homesBuilt,'cheese','wine'])];v.tier=4;v.station=2;for(const id of ['item_material_iron_ore','item_animal_goat_milk','item_crop_brigandini_grape'])add(s.bag,id,6);}
    if(id==='v-festival'){s.day=7;s.hour=10;s.x=308/1250;s.y=399/833;v.weather=climate(7);v.visitor=null;}
    if(id==='v-mercado'){enter(s,'House_Residential_2');v.shop='shop_renko';v.marketTab='buy';}
    if(id==='v-noite'){s.day=21;s.hour=23;v.flags.nyx=true;v.shop='shop_yael';v.marketTab='buy';}
    if(id==='v-visita'){s.hour=8;v.visitor='npc_renko';v.chosen='npc_renko';}
    if(id==='v-amizade'){v.friend.npc_renko=60;v.chosen='npc_renko';for(const q of requestsFor(v.chosen).slice(0,2))v.chainLog[q.id]={done:true};}
    if(id==='v-romance'){v.chosen='npc_sylveth';v.friend.npc_sylveth=150;for(const q of D.chains.filter(q=>q.npc===v.chosen))v.chainLog[q.id]={done:true};add(s.bag,'item_crop_carrot',5);}
    if(id==='v-missao'){add(s.bag,wood,2);add(s.bag,stone,2);}
    return true;
  }
  function preview(s,group,id){
    const v=init(s);s.x=.5;s.y=.6;s.hour=10;v.previewAction=null;
    if(group==='recipes'&&D.recipes[id]){
      if(processorRecipes[id]){
        const annex=processorRecipes[id],r=processing[annex];
        s.scene='farm';if(!v.homesBuilt.includes(annex))v.homesBuilt.push(annex);
        s.bag[r.input]=Math.max(r.needed,count(s.bag,r.input));
        v.previewAction='v:workshop:'+(v.process[annex]?'finish:':'process:')+annex;
        return 'workshop';
      }
      const r=D.recipes[id];s.scene='farm';if(r.station===2){v.cabana.bancada=true;v.cabana.forno=true;}if(r.station===3&&!v.homesBuilt.includes('kitchen'))v.homesBuilt.push('kitchen');v.station=r.station;v.tier=Math.max(r.tier,v.tier);v.jobs=v.jobs.filter(j=>j.station!==r.station);s.energy=100;
      if(r.unlock)v.unlocks[r.unlock]=true;
      for(const [item,n] of Object.entries(r.ingredients))s.bag[item]=Math.max(n,count(s.bag,item));
      const area=r.station===0?'pocket':'workshop';v.previewAction='v:'+area+':make:'+id;return area;
    }
    if(group==='shops'&&D.shops[id]){
      s.scene='town';s.hour=nightNpc(D.shops[id].npc)?21:10;
      const place=routines.plan(s,D.shops[id].npc)?.place;if(!publicStalls.has(id)&&place?.startsWith('House_'))enter(s,place);
      v.shop=id;v.marketTab='buy';v.stock={};s.gold=Math.max(s.gold,2000);return 'market';
    }
    if(group==='people'&&D.people[id]){
      s.scene='town';s.hour=nightNpc(id)?21:10;
      if(id==='npc_nymiriano')v.quests.mq_act3_05_fragment_of_life={done:true};
      const place=routines.plan(s,id)?.place;if(place?.startsWith('House_'))enter(s,place);
      v.chosen=id;v.node=null;v.directoryContact=id;return 'residents';
    }
    if(group==='animals'&&D.animals[id]){
      s.scene='farm';v.homesBuilt=[...new Set([...v.homesBuilt,'barn','coop'])];v.herd[id]={stock:1,fed:0,days:0,neglect:0};add(s.bag,feed,1);return 'animals';
    }
    if(group==='homes'&&D.homes[id]){s.scene='town';if(doorReason(s,id))s.hour=21;enter(s,id);return 'interior';}
    return null;
  }
  const api={climate,farmDate,workshopPlan,orderCraft,rest,projectPrice,init,actions,act,info,journal,trackQuest,reviewCraft,chestStacks:chestPlan.chestStacks,reviewChest:chestPlan.reviewChest,reviewSale,stackSaleQuote,preset,preview,fishingSpot,shipmentQuote,pendingShipment:s=>Math.round(shipmentValue(s,nextShipmentBonus(s))),presets:Object.entries(scenarios).map(([id,[name]])=>[id,name]),presetArea:id=>scenarios[id]?.[1],
    animalCycles,growingDays,shelterFor,plotEnergy:workEnergy,practiceWork,
    plotChoice(s,index,id){
      const v=s.village,old=v.index;
      try{v.index=index;return actions(s,'plots').find(a=>a.id==='v:plots:'+id);}
      finally{v.index=old;}
    },
    blueprint,projectReturn,advanceHours,earlyBed,calendar,eventoNaPraca,visitante,shopLocal,bancaNyx,
    dormant,canRegrow:(s,i)=>{const id=s.village.plots[i]?.seed;return !!crops[id]?.regrow&&inSeason(s,id,i);},
    cropDays:id=>crops[id]?.days,unlock:(s,id)=>{init(s).unlocks[id]=true;},label,homeName,roomName};
  // Inclui os itens concedidos por encontros e pedidos que não têm ficha de loja.
  const encounterItems=new Set(['item_accessory_wyrmling_charm','item_accessory_scrounger_ring','item_accessory_warchief_crest','item_agua_viva','item_veil_that_does_not_exist','item_material_iron','item_material_iron_bar','item_material_wheat',...D.chains.map(targetItem)]);
  encounterItems.add('item_festival_cake'); // Entrega obtida nos Serviços em partidas anteriores.
  api.knownItem=id=>typeof id==='string'&&(Object.hasOwn(D.items,id)||Object.hasOwn(labels,id)||encounterItems.has(id));
  api.saleQuote=(s,action,n)=>{
    const offer=typeof action==='string'?list(s,'market').find(row=>row.id===action):action;
    if(!offer?.sale||!Number.isSafeInteger(n)||n<1||n>offer.sale.available)return null;
    return confirmedSale(s,offer.id.split(':')[3],n,offer.sale.unit);
  };
  api.farmWorkers=farmWorkers;api.assignment=assignment;
  api.companionRole=job=>roles[job]||'Disponível';
  api.protectedItem=protectedItem;
  api.atWell=atWell;api.feicao=feicao;api.livingWaterId=livingWaterId;api.ashwingNest=ashwingNest;api.festivalCheckpoint=festivalCheckpoint;globalThis.Aldeia=api;
  if(typeof module!=='undefined')module.exports=api;
})();


