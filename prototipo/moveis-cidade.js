// Cada peça usa o mesmo ponto de apoio do catálogo de interiores.
// A unidade das caixas de origem é o pixel da folha transparente.
(()=>{
  'use strict';
  const caixas={
    leitos:[[34,16,264,290],[349,16,262,290],[661,16,264,290],[976,16,262,290],[34,330,264,288],[349,330,262,288],[663,330,262,288],[976,330,262,288],[34,643,264,290],[349,643,262,290],[661,643,264,290],[976,643,262,290],[34,956,264,290],[349,956,262,290],[663,956,262,290],[976,956,262,290]],
    cais:[[30,18,266,294],[343,14,260,290],[641,58,300,244],[952,12,290,296],[14,334,292,288],[331,320,274,296],[635,336,286,280],[952,342,292,266],[18,633,282,302],[327,637,282,288],[641,639,276,294],[962,641,272,286],[18,942,268,308],[335,950,272,294],[641,1032,286,200],[952,1024,290,212]],
    botica:[[36,20,262,290],[375,10,208,308],[641,22,274,294],[976,8,248,304],[32,347,272,250],[335,335,272,270],[643,365,284,238],[974,319,240,298],[28,630,264,296],[347,632,240,288],[639,636,280,282],[964,642,272,272],[26,946,272,288],[345,938,260,308],[639,942,278,300],[964,958,274,268]],
    nobre:[[32,38,284,266],[311,10,298,292],[681,12,222,298],[1000,24,214,282],[24,332,280,284],[375,326,212,290],[681,330,234,286],[1006,338,208,258],[12,643,304,280],[311,633,276,292],[641,649,290,266],[1012,643,186,274],[20,972,296,266],[311,948,278,292],[649,950,250,290],[962,952,274,290]],
    estudos:[[18,32,286,278],[357,10,236,300],[639,8,284,302],[956,12,284,298],[56,326,202,296],[337,318,260,304],[633,328,302,294],[974,320,254,302],[14,627,290,298],[327,629,294,296],[639,625,298,308],[956,637,290,284],[18,934,274,310],[331,962,284,278],[633,950,302,284],[972,940,266,304]],
    rua:[[110,12,146,294],[375,12,206,284],[749,68,88,220],[1036,42,130,248],[46,358,244,232],[331,356,282,228],[657,338,270,260],[988,350,238,234],[26,639,274,290],[341,635,272,292],[647,677,280,228],[972,633,252,288],[26,954,282,282],[347,950,278,284],[697,954,176,282],[960,960,270,272]],
    artesaos:[[30,12,272,308],[365,72,224,244],[657,62,252,246],[956,18,268,292],[44,332,238,292],[369,334,198,288],[631,354,294,262],[960,332,278,288],[20,649,282,274],[345,641,250,282],[631,635,296,290],[968,643,256,278],[16,955,290,284],[345,943,244,294],[643,947,258,292],[946,955,298,278]],
    balcao:[[20,32,290,288],[338,6,273,313],[640,64,300,255],[959,28,285,291],[32,320,249,301],[345,320,267,298],[688,327,205,286],[999,327,199,285],[39,622,243,308],[312,633,316,286],[647,625,282,298],[958,650,275,254],[14,925,295,318],[321,924,296,323],[634,923,299,320],[947,924,301,322]],
    quartos:[[38,0,245,307],[351,0,245,307],[665,0,245,307],[978,0,245,307],[38,313,245,307],[351,313,245,307],[665,313,245,307],[978,313,245,307],[38,627,245,307],[351,627,245,307],[665,627,245,307],[978,627,245,307],[38,940,245,307],[351,940,245,307],[665,940,245,307],[978,940,245,307]],
    paredes:[[33,25,260,282],[340,33,262,274],[658,29,250,270],[969,21,256,284],[15,346,286,266],[330,336,280,278],[638,346,292,252],[959,334,278,276],[97,640,124,292],[416,640,110,292],[644,680,278,234],[953,680,288,212],[19,989,278,232],[332,985,266,230],[642,953,282,272],[959,951,276,280]],
    apoio:[[9,39,296,256],[332,41,278,246],[644,63,282,230],[963,25,270,272],[23,328,270,284],[322,364,296,226],[642,356,284,242],[957,376,280,226],[29,656,256,256],[320,656,296,258],[646,656,274,262],[949,656,296,254],[21,945,272,292],[328,1047,284,148],[648,947,268,284],[941,969,308,260]],
    solenes:[[25,71,280,210],[336,19,274,270],[666,21,238,266],[991,13,214,278],[15,352,290,248],[340,356,264,240],[684,314,198,298],[987,358,222,244],[9,656,308,260],[310,634,258,282],[634,670,298,240],[1013,646,176,270],[9,981,306,244],[368,969,208,258],[636,967,278,264],[971,943,254,296]],
    comercio:[[27,33,262,262],[340,33,262,262],[656,55,256,234],[971,17,254,288],[13,338,292,268],[320,338,296,266],[638,344,292,256],[953,360,288,238],[71,638,172,284],[318,666,298,236],[634,662,300,244],[967,636,260,278],[17,953,278,280],[338,965,262,256],[640,951,286,272],[947,999,298,216]],
    escrita:[[15,43,294,260],[342,15,258,292],[638,31,284,274],[953,25,286,278],[55,328,206,288],[322,342,294,258],[634,338,300,272],[979,328,238,284],[15,644,292,268],[328,658,284,254],[642,636,284,284],[949,654,296,250],[19,947,282,278],[326,979,288,238],[630,951,306,276],[961,947,272,282]],
    oficios:[[31,21,272,286],[358,81,220,224],[664,61,234,240],[945,25,300,280],[33,328,266,276],[350,338,248,264],[630,346,296,258],[953,350,286,254],[9,640,308,274],[310,660,306,244],[632,640,296,272],[961,628,272,280],[11,957,304,280],[334,945,270,292],[648,947,296,290],[937,945,308,288]],
    ervas:[[17,21,282,276],[356,15,230,282],[642,37,282,258],[977,35,242,260],[15,394,286,168],[344,340,252,270],[640,328,290,284],[957,328,280,280],[13,674,288,228],[340,642,262,280],[642,652,284,266],[949,658,294,258],[23,965,270,264],[328,959,284,276],[638,957,282,272],[945,989,302,226]],
    estalagem:[[12,20,406,387],[435,21,387,387],[840,137,402,220],[20,475,392,332],[443,432,370,383],[850,425,371,390],[16,859,402,361],[490,840,273,390],[838,841,391,387]],
    padaria:[[18,80,384,312],[452,20,349,383],[845,94,397,300],[30,478,360,320],[449,472,360,339],[872,426,346,390],[105,867,214,355],[472,864,309,350],[871,846,332,376]],
    domestico:[[83,21,304,395],[486,16,280,401],[853,23,335,393],[35,429,404,385],[452,434,350,383],[879,427,303,389],[47,896,378,301],[508,836,240,397],[878,840,286,382]]
  };
  // Nome da folha e pares largura/altura no espaço lógico da planta.
  const casas={
    AnimalYard:['apoio',{'support/meal_table':[4,60,46,'cais'],clean_equipment_store:[5,53,46,'cais'],feed_store:[6,52,45,'cais']},3],
    Prison:['apoio',{register_table:[0,58,48,'estudos'],visitor_bench:[14,57,38,'cais'],uniform_chest:[7,49,38],decor_weapon_rack:[8,44,45],cell_bench_01:[15,56,38,'cais'],cell_bench_02:[15,56,38,'cais'],decor_cell_wash_01:[6,42,39],decor_cell_wash_02:[6,42,39],service_store:[7,43,39],barred_gate_01:[15,49,56,'nobre'],barred_gate_02:[15,49,56,'nobre']}],
    Temple:['solenes',{bench_01:[0,117,55,'nobre'],bench_02:[0,117,55,'nobre'],bench_03:[0,117,55,'nobre'],bench_04:[0,117,55,'nobre'],kanthor_altar:[1,86,70,'nobre'],decor_niche_w:[2,49,58,'nobre'],decor_niche_e:[2,49,58,'nobre'],counter_npc_corvus:[4,89,53,'nobre'],offerings_store:[5,43,40],materials_cabinet:[5,60,73,'nobre'],consultation_table:[6,57,51,'nobre'],archive_shelf:[1,54,68,'estudos']},3],
    Chamber:['solenes',{council_table:[8,68,51,'nobre'],council_chair_01:[9,34,40,'nobre'],council_chair_02:[9,34,40,'nobre'],council_chair_03:[9,34,40,'nobre'],council_chair_04:[9,34,40,'nobre'],velorin_desk:[10,63,49,'nobre'],decor_seal:[11,49,51,'nobre'],archive_shelf_01:[1,51,66,'estudos'],archive_shelf_02:[7,55,68,'estudos'],decor_notice_board:[15,62,56,'estudos']},3],
    Manor:['solenes',{stove:[12,46,55,'apoio'],linen_store:[7,46,38,'apoio'],sofa:[12,64,48,'nobre'],chair_01:[13,34,42,'nobre'],chair_02:[13,34,42,'nobre'],visiting_table:[14,56,47,'nobre'],study_desk:[10,58,48,'nobre'],library_shelf:[1,54,68,'estudos'],decor_map:[12,62,54,'estudos'],dining_table:[8,59,45,'nobre']},15],
    MarketHall:['comercio',{display_table_01:[8,78,76,'rua'],display_table_02:[9,78,76,'rua'],decor_goods_01:[10,44,40,'rua'],decor_goods_02:[12,47,42,'rua'],Station_Workbench:[8,60,51,'artesaos'],stock_shelf:[11,78,82,'rua'],decor_notice_board:[15,57,55,'estudos']}],
    Residential_2:['comercio',{display_01:[10,68,50,'rua'],display_02:[12,68,50,'rua'],display_03:[13,68,50,'rua'],counter_npc_renko:[14,135,65,'estudos'],stock_shelf:[11,74,78,'rua']}],
    Residential_3:['comercio',{decor_mannequin:[14,36,65,'rua'],counter_npc_mirela:[13,91,57,'rua'],cutting_table:[15,58,48,'artesaos'],fabric_roll_01:[13,44,47,'rua'],fabric_roll_02:[13,44,42,'rua'],Station_Sewing:[15,64,57,'rua']}],
    Fishery:['comercio',{basket_store:[7,68,52,'cais'],decor_mill_mechanism:[3,55,47,'cais'],net_rack:[0,77,71,'cais'],rod_rack:[1,75,68,'cais'],cleaning_table:[2,170,83,'cais']}],
    Archive:['estudos',{counter_npc_thalindra:[0,85,56],book_shelf_w:[1,67,78],book_shelf_e:[1,67,78],research_table:[2,58,48],analysis_bench:[3,56,48],decor_scrolls:[4,42,44],decor_specimens:[5,43,40],service_thalindra_analysis:[3,55,46]}],
    Registry:['estudos',{form_shelf:[10,65,65],authentication_table:[8,56,46],counter_npc_mara:[6,85,56],farm_registry:[9,57,48],closed_archive_shelf_01:[7,66,74],closed_archive_shelf_02:[7,66,74]}],
    Pip:['estudos',{letter_sorting_table:[10,83,65],visitor_bench:[14,78,46,'cais'],decor_route_bags:[11,59,54]}],
    Tovin:['estudos',{decor_license_board:[15,58,54],counter_npc_tovin:[14,86,56],market_license:[8,57,47],personal_archive:[7,46,52]}],
    GateKeeper:['estudos',{decor_gate_map:[12,67,57],equipment_rack:[13,46,53,'cais']}],
    Blacksmith:['artesaos',{Station_Forge:[0,71,76],anvil:[1,60,53],ore_store:[2,46,44],counter_npc_brumdar:[3,85,54],decor_tools:[4,35,46],decor_heat_zone:[5,41,43],service_brumdar_repair_discount:[6,62,50],tool_display:[7,51,43],tool_reserve:[4,36,43]}],
    Workshop:['artesaos',{order_desk:[7,55,46],counter_npc_nimble:[10,85,55],bench:[6,54,46],wood_store:[9,47,41],decor_saws:[11,46,49],Station_Carpentry:[8,60,51]}],
    Tannery:['artesaos',{leather_display:[12,55,43],decor_barrels:[14,37,40],counter_npc_hess:[12,85,52],hide_rack:[13,39,55],work_table:[15,59,46],vat_01:[14,40,40],vat_02:[14,40,40]}],
    AlchemyLab:['ervas',{counter_npc_ozzra:[0,85,55,'botica'],display_shelf:[1,52,67,'botica'],workbench:[2,60,51,'botica'],Station_Alchemy:[3,54,55,'botica'],decor_vials_01:[4,40,26,'botica'],decor_vials_02:[4,35,22,'botica'],service_ozzra_relic_identification:[5,50,48,'botica'],reagent_cabinet:[7,58,68,'botica']},6],
    Dagna:['botica',{mining_gear_niche:[12,42,44],decor_stone_samples:[13,45,43]}],
    Residential_1:['botica',{visiting_table:[14,54,44],seed_table:[10,57,49],seed_store:[11,43,42],decor_seed_labels:[15,46,35]}],
    Residential_4:['botica',{herb_niche:[9,45,52],decor_dried_herbs:[8,46,44],visiting_table:[14,53,45]}],
    Inn:['estalagem',{
      lareira:[1,94,85,'balcao'],tonel:[6,70,64],adega:[4,62,67,'balcao'],
      despensa:[5,63,67,'balcao'],malas:[11,53,38,'balcao'],barris:[6,62,57],
      seat_01:[6,31,47,'balcao'],seat_02:[7,31,47,'balcao'],
      seat_03:[6,31,47,'balcao'],seat_04:[7,31,47,'balcao'],
      seat_05:[6,31,47,'balcao'],seat_06:[7,31,47,'balcao'],
      service_orlan_daily_dish:[15,68,52,'apoio'],service_gruta_thermal_bath:[6,41,33,'apoio'],counter_npc_orlan:[8,100,56,'cais'],counter_npc_gruta:[0,90,56],table_01:[1,77,69],table_02:[9,83,57,'balcao'],table_03:[9,79,56,'cais'],
      bath_tub:[10,97,65,'cais'],privacy_screen:[11,54,65,'cais'],Station_CookingStation:[12,50,55,'cais'],food_store:[6,43,43]
    },8],
    CarvalhoTorto:['estalagem',{
      guard_rack:[13,48,54,'cais'],work_tool_store:[4,42,48,'artesaos'],family_table:[9,59,43,'cais'],seat_01:[7,29,43],seat_02:[7,29,43],seat_03:[7,29,43],seat_04:[7,29,43]
    },8],
    Bakery:['padaria',{
      counter_npc_mella:[0,85,46,'balcao'],oven:[1,88,84,'balcao'],preparation_table:[2,76,47,'balcao'],
      bread_display:[3,68,48,'balcao'],flour_store:[4,43,39],bread_shelf:[5,67,73,'balcao'],
      customer_seat_01:[6,23,35,'balcao'],customer_seat_02:[7,23,35,'balcao']
    },8,7]
  };
  for(const d of Object.values(casas))d.folhas=new Set([d[0],...Object.values(d[1]).map(a=>a[3]).filter(Boolean)]);
  const domestico=[
    [/^(bed_|GuestBed)/,0,65,86],[/^storage_/,1,45,67],[/^(domestic_pantry|pantry)$/,2,48,65],
    [/^(meal_table|dining_table)$/,3,57,43],[/^washstand$/,4,59,55],
    [/lamp|luz_de_cabeceira/,5,19,29],[/chest/,6,45,33],[/^(consultation_seat|assento_|seat_|chair_|customer_seat|waiting_seat|visitor_seat)/,7,20,32]
  ];
  // Janela, enfeites alternados das divisórias e material dos pilares.
  const acabamento={
    AlchemyLab:[null,7,5],AnimalYard:[null,12,6],Archive:[3,4,14,true],
    Bakery:[null,6,12],Blacksmith:[2,12,14,true],CarvalhoTorto:[1,15,10],
    Chamber:[null,11,14,true],Dagna:[0,14,4],Fishery:[0,13,13],
    GateKeeper:[3,14,4,true],Inn:[null,6,12],Manor:[null,15,11,true],
    MarketHall:[1,6,5],Pip:[1,14,4],Prison:[null,null,null,true],
    Registry:[3,4,14,true],Residential_1:[1,10,5],Residential_2:[0,6,4],
    Residential_3:[1,15,10],Residential_4:[0,5,10],Tannery:[2,12,14],
    Temple:[null,11,4,true],Tovin:[3,14,4],Workshop:[0,14,12]
  };
  // Acabamento da parede posterior e nichos nas duas alas, na ordem da planta.
  const paineis={
    AlchemyLab:['#644473',7,5],AnimalYard:['#547337',10,6],Archive:['#304f57',4,14],
    Bakery:['#a95228',6,12],Blacksmith:['#703338',14,12],CarvalhoTorto:['#465a31',15,10],
    Chamber:['#1d4876',11,4],Dagna:['#3d6072',15,14],Fishery:['#256570',13,14],
    GateKeeper:['#34476b',14,4],Inn:['#852f43',15,6],Manor:['#593357',11,15],
    MarketHall:['#1d706a',6,5],Pip:['#a34d32',4,14],Prison:['#464555',null,null],
    Registry:['#633c32',4,11],Residential_1:['#52753b',5,10],Residential_2:['#a56835',6,4],
    Residential_3:['#754173',11,10],Residential_4:['#326c63',10,5],Tannery:['#7f462a',12,14],
    Temple:['#19486b',11,11],Tovin:['#325a44',14,4],Workshop:['#825724',14,12]
  };
  const colcha={
    AlchemyLab:0,AnimalYard:1,Archive:2,Bakery:3,Blacksmith:4,CarvalhoTorto:5,
    Dagna:6,Fishery:7,GateKeeper:8,Inn:9,Manor:10,Pip:11,Registry:2,
    Residential_1:12,Residential_2:13,Residential_3:14,Residential_4:5,
    Tannery:4,Temple:15,Tovin:13,Workshop:1
  };
  for(const [id,d] of Object.entries(casas)){
    d.acabamento=acabamento[id];
    d.painel=paineis[id];
    d.id=id;d.folhas.add('balcao');
    d.colcha=colcha[id];
  }
  const fontes=new Map(),texturas=new Map();
  let versao=0;
  function carregar(nome){
    if(fontes.has(nome))return fontes.get(nome);
    if(typeof Image!=='undefined'){
      if(fontes.size>=10){
        const antiga=[...fontes.keys()].find(k=>k!=='domestico'&&k!=='paredes'&&k!=='leitos'&&k!=='balcao');
        fontes.delete(antiga);
      }
      const img=new Image();
      img.onload=()=>{versao++;};
      img.src='arte/interiores/'+nome+'.png';
      fontes.set(nome,img);
    }
    return fontes.get(nome);
  }
  function estilo(s){
    const dados=casas[s.address?.replace(/^House_/,'')];
    if(!dados)return;
    dados.projecao=globalThis.ProjecaoInteriores?.planta(s.geometry);
    for(const folha of dados.folhas)carregar(folha);
    carregar('domestico');carregar('paredes');
    return dados;
  }
  function desenhar(g,nome,i,x,y,w,h){
    const img=fontes.get(nome);
    if(!img?.complete||!img.naturalWidth)return false;
    const [a,b,c,d]=caixas[nome][i];
    // Redução única para o tamanho nativo. A ampliação pelo jogo continua inteira.
    const chave=[nome,i,w,h].join('/');
    let nativa=texturas.get(chave);
    if(!nativa){
      nativa=document.createElement('canvas');nativa.width=w;nativa.height=h;
      const ctx=nativa.getContext('2d');
      ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
      ctx.drawImage(img,a,b,c,d,0,0,w,h);
      texturas.set(chave,nativa);
    }
    g.drawImage(nativa,Math.round(x-w/2),Math.round(y-h));
    return true;
  }
  // Cama vista dos pés. Cabeceira e travesseiro ficam acima da faixa
  // que InterioresJogo.quilt redesenha por cima do morador adormecido.
  function cama(g,p,dados){
    const n=dados.colcha;
    const cor=['#533a87','#5c7a38','#315c89','#b56029','#8c3033','#336044','#3a5978','#257272',
      '#36456d','#8b3344','#692a57','#934728','#61783c','#335744','#903e65','#214d77'][n];
    const linha=['#e2a3f7','#ffd587','#9ed6d9','#ffcf82','#f5a76c','#abce72','#a7d5ef','#6ad8ce',
      '#c4dbff','#f7a8a1','#e6afd8','#ffcb85','#c1df87','#fadd86','#efafcf','#81cde2'][n];
    g.save();g.translate(Math.round(p.x),Math.round(p.y));
    const rect=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h);};
    const borda='#301b18',mel='#cf8540',madeira='#884323',luz='#ffc777';
    rect('#170e1655',-28,-52,59,55);
    rect(borda,-26,-75,52,73);rect(madeira,-24,-73,48,68);
    for(let x=-22;x<=22;x++){
      const y=-82+Math.floor(x*x/70);
      rect(borda,x,y,1,16);rect(mel,x,y+2,1,13);rect(luz,x,y+2,1,1);
      rect(x%7?'#a35629':'#72341e',x,y+5,1,12);
    }
    for(const side of [-1,1]){
      const x=side*24;
      rect(borda,x-3,-79,7,78);rect(mel,x-2,-78,4,73);rect(luz,x-2,-77,1,71);
      rect(borda,x-4,-80,9,6);rect(mel,x-3,-79,7,4);rect(luz,x-2,-79,4,2);
    }
    rect('#67362b',-22,-68,44,57);rect('#d3ae87',-21,-66,42,53);
    rect('#fff1cf',-20,-65,40,49);rect('#ac7852',-18,-62,36,15);
    rect('#ecd5b1',-18,-64,36,14);rect('#fff8dc',-16,-65,32,12);
    for(const x of [-16,13])rect('#dfbf94',x,-62,3,7);
    rect(borda,-24,-49,48,39);rect(cor,-23,-48,46,37);
    for(const x of [-22,-19,17,20])rect('#260e214a',x,-47,2,34);
    rect('#f5ddba',-23,-49,46,6);rect('#fff5d2',-21,-49,42,2);
    rect('#200c1b55',-23,-43,46,2);
    for(const y of [-40,-18])rect(linha,-20,y,40,1);
    for(const x of [-18,17])rect(linha,x,-40,1,23);
    for(const x of [-11,0,11])for(let i=-5;i<=5;i++){
      const d=5-Math.abs(i);
      rect(linha,x-d,-29+i,2*d+1,1);
      if(d>1)rect(cor,x-d+2,-29+i,2*d-3,1);
    }
    rect('#fff6cd',-1,-30,3,3);
    rect(borda,-26,-16,52,14);rect(madeira,-24,-14,48,10);
    rect(mel,-23,-13,46,2);rect(luz,-23,-14,46,1);
    for(const x of [-24,24]){
      rect(borda,x-3,-19,7,19);rect(mel,x-2,-18,4,15);
      rect(luz,x-2,-18,3,3);rect('#57271c',x+1,-14,1,11);
    }
    for(const x of [-17,16])rect(luz,x,-9,2,2);
    // Luz lateral nos torneados e pregas verticais na dobra do tecido.
    for(const side of [-1,1]){
      const x=24*side;
      for(const y of [-79,-18]){
        rect(borda,x-2,y-3,5,3);rect('#b46d27',x-2,y-2,5,4);
        rect('#ffda82',x-1,y-2,2,2);rect('#4d2418',x-3,y+4,7,2);
        rect(mel,x-2,y+4,5,1);
      }
      rect('#ad805a',17*side,-63,1,11);
      rect('#fffbde',15*side,-63,1,6);
      rect('#d9b582',13*side,-54,2,2);
      rect('#2b131b77',20*side,-43,2,26);
      rect('#fedc993d',15*side,-40,1,19);
      for(let i=0;i<5;i++){
        rect('#30102345',(3+i*3)*side,-43,1,2+(i+n)%4);
        rect(linha,(3+i*3)*side,-21,1,1);
      }
      rect('#451f16',side<0?-20:3,-12,17,7);
      rect('#b5642b',side<0?-19:4,-11,15,5);
      rect('#e39747',side<0?-18:5,-11,13,1);
    }
    for(const y of [-75,-9]){
      for(let i=-3;i<=3;i++)rect('#643419',Math.abs(i)-4,y+i,9-2*Math.abs(i),1);
      rect('#e99a38',-2,y-1,5,3);rect('#ffdf8c',-1,y-2,3,4);
    }
    rect('#fffbe7',-12,-63,24,2);rect('#c49364',-15,-52,30,2);
    rect('#fff6ce',-19,-48,38,2);rect('#ce9b69',-20,-44,40,1);
    for(let x=-14;x<=14;x+=4)rect('#ffffff40',x,-37,2,1);
    g.restore();
  }
  function item(g,dados,p,t,acesa){
    let [nome,pecas]=dados;
    let spec=pecas[p.room+'/'+p.name]||pecas[p.name];
    if(dados.colcha!=null&&/^(bed_|GuestBed)/.test(p.name)){
      cama(g,p,dados);return true;
    }
    if(!spec){
      const base=domestico.find(([rx])=>rx.test(p.name));
      if(!base)return false;
      spec=base.slice(1);nome='domestico';
    }
    const base=/^storage_/.test(p.name)?8:/^(domestic_pantry|pantry)$/.test(p.name)?4:
      p.name==='meal_table'?9:p.name==='washstand'?10:/chest/.test(p.name)?11:
      /^assento_/.test(p.name)?(p.name.endsWith('_-1')?6:7):null;
    if(!p.seat&&/^(waiting_seat|visitor_seat|consultation_seat|seat_)/.test(p.name))
      spec=[Number(p.name.slice(-1))%2?6:7,23,33,'balcao'];
    if(base!==null&&!pecas[p.room+'/'+p.name])spec=[base,spec[1],spec[2],'balcao'];

    nome=spec[3]||nome;
    const [i,w,h]=spec,x=Math.round(p.x),y=Math.round(p.y);
    if(!fontes.get(nome)?.naturalWidth)return false;
    g.save();g.imageSmoothingEnabled=false;
    for(const [k,cor] of [[.56,'#1e101537'],[.44,'#16090958']]){
      g.beginPath();g.ellipse(x,y-Math.min(7,w*.09),w*k,Math.min(9,Math.max(3,w*.09*k*2)),0,0,Math.PI*2);
      g.fillStyle=cor;g.fill();
    }
    g.save();
    const virar=!p.seat&&/^(chair_02|council_chair_02|seat_02)$/.test(p.name);
    if(virar&&(nome!=='balcao'||(i!==6&&i!==7))){g.translate(2*x,0);g.scale(-1,1);}
    desenhar(g,nome,i,x,y,w,h);
    g.restore();
    if(acesa&&(['oven','Station_Forge','Station_Alchemy'].includes(p.name)||p.sprite==='room_lamp')){
      const r=p.sprite!=='room_lamp'?51+Math.sin(t*5)*3:28;
      const halo=g.createRadialGradient(x,y-h*.45,0,x,y-h*.45,r);
      halo.addColorStop(0,p.name==='Station_Alchemy'?'#c865ff66':'#ffb92966');halo.addColorStop(1,'#ff891400');
      g.fillStyle=halo;g.fillRect(x-r,y-h*.45-r,2*r,2*r);
    }
    g.restore();return true;
  }
  function pronto(s,p){
    const dados=estilo(s);
    return !!(dados?.[1][p.name]&&fontes.get(dados[1][p.name][3]||dados[0])?.naturalWidth);
  }
  if(typeof module!=='undefined')module.exports={caixas,casas};
  globalThis.MoveisCidade={pecas:house=>casas[house.slice(6)]?.[1],rua(g,i,w,h){
    carregar('rua');g.save();g.imageSmoothingEnabled=false;g.scale(1/3,1/3);
    const ok=desenhar(g,'rua',i,0,0,3*w,3*h);g.restore();return ok;
  },pronto,estilo,item,desenhar,get versao(){return versao;}};
})();
