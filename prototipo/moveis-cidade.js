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
  // Folhas de interior mostram tampo e frente no eixo horizontal. Os pares de
  // cadeiras da estalagem continuam voltados um para o outro nas mesas.
  const casas={
    AnimalYard:['apoio',{'support/meal_table':[0,60,46],clean_equipment_store:[1,53,46],feed_store:[2,52,45]},3],
    Prison:['apoio',{register_table:[9,58,48],visitor_bench:[13,57,38],uniform_chest:[7,49,38],decor_weapon_rack:[8,44,45],cell_bench_01:[5,56,38],cell_bench_02:[5,56,38],decor_cell_wash_01:[6,42,39],decor_cell_wash_02:[6,42,39],service_store:[7,43,39],barred_gate_01:[4,49,56],barred_gate_02:[4,49,56]}],
    Temple:['solenes',{bench_01:[0,117,55],bench_02:[0,117,55],bench_03:[0,117,55],bench_04:[0,117,55],kanthor_altar:[1,86,70],decor_niche_w:[2,49,58],decor_niche_e:[2,49,58],counter_npc_corvus:[4,89,53],offerings_store:[5,43,40],materials_cabinet:[7,60,73,'escrita'],consultation_table:[7,57,51],archive_shelf:[1,54,68,'escrita']},3],
    Chamber:['solenes',{council_table:[8,68,51],council_chair_01:[9,34,40],council_chair_02:[9,34,40],council_chair_03:[9,34,40],council_chair_04:[9,34,40],velorin_desk:[10,63,49],decor_seal:[11,49,51],archive_shelf_01:[1,51,66,'escrita'],archive_shelf_02:[7,55,68,'escrita'],decor_notice_board:[15,62,56,'escrita']},3],
    Manor:['solenes',{stove:[12,46,55,'apoio'],linen_store:[7,46,38,'apoio'],sofa:[12,64,48],chair_01:[13,34,42],chair_02:[13,34,42],visiting_table:[14,56,47],study_desk:[10,58,48],library_shelf:[1,54,68,'escrita'],decor_map:[12,62,54,'escrita'],dining_table:[8,59,45]},15],
    MarketHall:['comercio',{display_table_01:[0,78,76],display_table_02:[1,78,76],decor_goods_01:[2,44,40],decor_goods_02:[6,47,42],Station_Workbench:[8,60,51,'oficios'],stock_shelf:[3,78,82],decor_notice_board:[15,57,55,'escrita']}],
    Residential_2:['comercio',{display_01:[2,68,50],display_02:[6,68,50],display_03:[7,68,50],counter_npc_renko:[14,135,65,'escrita'],stock_shelf:[3,74,78]}],
    Residential_3:['comercio',{decor_mannequin:[8,36,65],counter_npc_mirela:[9,91,57],cutting_table:[10,58,48],fabric_roll_01:[11,44,47],fabric_roll_02:[11,44,42],Station_Sewing:[12,64,57]}],
    Fishery:['comercio',{basket_store:[10,68,52,'apoio'],decor_mill_mechanism:[11,55,47,'apoio'],net_rack:[13,77,71],rod_rack:[14,75,68],cleaning_table:[15,170,83]}],
    Archive:['escrita',{counter_npc_thalindra:[0,85,56],book_shelf_w:[1,67,78],book_shelf_e:[1,67,78],research_table:[2,58,48],analysis_bench:[3,56,48],decor_scrolls:[4,42,44],decor_specimens:[5,43,40],service_thalindra_analysis:[3,55,46]}],
    Registry:['escrita',{form_shelf:[10,65,65],authentication_table:[8,56,46],counter_npc_mara:[6,85,56],farm_registry:[9,57,48],closed_archive_shelf_01:[7,66,74],closed_archive_shelf_02:[7,66,74]}],
    Pip:['escrita',{letter_sorting_table:[10,83,65],visitor_bench:[13,78,46],decor_route_bags:[11,59,54]}],
    Tovin:['escrita',{decor_license_board:[15,58,54],counter_npc_tovin:[14,86,56],market_license:[8,57,47],personal_archive:[7,46,52]}],
    GateKeeper:['escrita',{decor_gate_map:[12,67,57],equipment_rack:[14,46,53,'apoio']}],
    Blacksmith:['oficios',{Station_Forge:[0,71,76],anvil:[1,60,53],ore_store:[2,46,44],counter_npc_brumdar:[3,85,54],decor_tools:[4,35,46],decor_heat_zone:[5,41,43],service_brumdar_repair_discount:[6,62,50],tool_display:[7,51,43],tool_reserve:[4,36,43]}],
    Workshop:['oficios',{order_desk:[8,55,46,'escrita'],counter_npc_nimble:[10,85,55],bench:[6,54,46],wood_store:[9,47,41],decor_saws:[11,46,49],Station_Carpentry:[8,60,51]}],
    Tannery:['oficios',{leather_display:[12,55,43],decor_barrels:[14,37,40],counter_npc_hess:[12,85,52],hide_rack:[13,39,55],work_table:[15,59,46],vat_01:[14,40,40],vat_02:[14,40,40]}],
    AlchemyLab:['ervas',{counter_npc_ozzra:[0,85,55],display_shelf:[1,52,67],workbench:[2,60,51],Station_Alchemy:[3,54,55],decor_vials_01:[4,40,26],decor_vials_02:[4,35,22],service_ozzra_relic_identification:[5,50,48],reagent_cabinet:[7,58,68]},6],
    Dagna:['ervas',{mining_gear_niche:[12,42,44],decor_stone_samples:[13,45,43]}],
    Residential_1:['ervas',{visiting_table:[14,54,44],seed_table:[10,57,49],seed_store:[11,43,42],decor_seed_labels:[15,46,35]}],
    Residential_4:['ervas',{herb_niche:[9,45,52],decor_dried_herbs:[8,46,44],visiting_table:[14,53,45]}],
    Inn:['estalagem',{
      lareira:[12,94,85,'apoio'],tonel:[6,70,64],adega:[3,62,67,'comercio'],
      despensa:[2,63,67,'domestico'],malas:[6,53,38,'domestico'],barris:[6,62,57],
      seat_01:[6,31,47,'balcao'],seat_02:[7,31,47,'balcao'],
      seat_03:[6,31,47,'balcao'],seat_04:[7,31,47,'balcao'],
      seat_05:[6,31,47,'balcao'],seat_06:[7,31,47,'balcao'],
      service_orlan_daily_dish:[15,68,52,'apoio'],service_gruta_thermal_bath:[6,41,33,'apoio'],counter_npc_orlan:[0,100,56],counter_npc_gruta:[0,90,56],table_01:[1,77,69],table_02:[1,83,57],table_03:[1,79,56],
      bath_tub:[3,97,65],privacy_screen:[4,54,65],Station_CookingStation:[5,50,55],food_store:[2,43,43,'domestico']
    },8],
    CarvalhoTorto:['estalagem',{
      guard_rack:[14,48,54,'apoio'],work_tool_store:[4,42,48,'oficios'],family_table:[15,59,43,'apoio'],seat_01:[7,29,43],seat_02:[7,29,43],seat_03:[7,29,43],seat_04:[7,29,43]
    },8],
    Bakery:['padaria',{
      counter_npc_mella:[0,85,46],oven:[1,88,84],preparation_table:[2,76,47],
      bread_display:[3,68,48],flour_store:[4,43,39],bread_shelf:[5,67,73],
      customer_seat_01:[6,23,35],customer_seat_02:[6,23,35]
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
    d.id=id;
    d.colcha=colcha[id];
  }
  const fontes=new Map(),texturas=new Map();
  // A cadeira olha para o tampo da própria sala. Na espera e na recepção
  // voltamos para o centro do espaço livre, sem mirar balcões distantes.
  function sentido(geo,p){
    if(p.sprite!=='chair'||p.facing!=null)return p;
    let dx=0,dy=0,perto=120;
    for(const mesa of geo.furniture){
      if(mesa.room!==p.room||mesa.sprite!=='table'||!/table/.test(mesa.name))continue;
      const x=mesa.x-p.x,y=mesa.y-p.y,d=Math.hypot(x,y);
      if(d<perto){perto=d;dx=x;dy=y;}
    }
    if(!dx&&!dy){
      const sala=geo.rectangles.find(s=>s.id===p.room);
      if(!sala)return p;
      dx=(sala.l+sala.r)/2-p.x;dy=(sala.t+sala.b)/2-p.y;
    }
    return {...p,facing:Math.abs(dx)>Math.abs(dy)?(dx>0?3:1):(dy>0?0:2)};
  }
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
      // Aproximar os tons alaranjados da madeira antiga antes de guardar a
      // miniatura. A folhagem, a arquitetura e os objetos de rua ficam intactos.
      if(nome!=='paredes'&&nome!=='rua')ctx.filter='saturate(78%) brightness(94%) contrast(108%)';
      ctx.drawImage(img,a,b,c,d,0,0,w,h);
      texturas.set(chave,nativa);
    }
    g.drawImage(nativa,Math.round(x-w/2),Math.round(y-h));
    return true;
  }
  // Cama vista dos pés. Cabeceira e travesseiro ficam acima da faixa
  // que InterioresJogo.quilt redesenha por cima do morador adormecido.
  // O topo da dobra em -49 passa para -46 após a escala e o recuo de 3 px.
  function cama(g,p,dados){
    const n=dados.colcha;
    const cor=['#533a87','#5c7a38','#315c89','#b56029','#8c3033','#336044','#3a5978','#257272',
      '#36456d','#8b3344','#692a57','#934728','#61783c','#335744','#903e65','#214d77'][n];
    const linha=['#e2a3f7','#ffd587','#9ed6d9','#ffcf82','#f5a76c','#abce72','#a7d5ef','#6ad8ce',
      '#c4dbff','#f7a8a1','#e6afd8','#ffcb85','#c1df87','#fadd86','#efafcf','#81cde2'][n];
    g.save();g.translate(Math.round(p.x),Math.round(p.y)-3);g.scale(.84,.88);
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
  // Conservar a largura do apoio e os adornos em escala. Nas bancadas
  // compridas a marcenaria ocupa as pontas, com o expositor no centro.
  function bancada(g,nome,i,x,y,w,h){
    const [,,sw,sh]=caixas[nome][i],natural=h*sw/sh;
    if(w<=natural*1.25||!globalThis.MoveisVale?.sheet.naturalWidth)return desenhar(g,nome,i,x,y,w,h);
    const frente=Math.round(natural*1.08),altura=Math.round(h*.73);
    const lateral=Math.round(altura*1.45);
    for(const side of [-1,1]){
      const centro=x+side*(w-lateral)/2;
      g.save();g.beginPath();g.rect(side<0?x-w/2:x,y-altura-1,w/2,altura);g.clip();
      MoveisVale.sprite(g,'table',centro,y-1,altura,lateral);
      g.restore();
    }
    return desenhar(g,nome,i,x,y,frente,h);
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
    if(virar){g.translate(2*x,0);g.scale(-1,1);}
    if(/^counter_npc_|^cleaning_table$/.test(p.name))bancada(g,nome,i,x,y,w,h);
    else desenhar(g,nome,i,x,y,w,h);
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
  if(typeof module!=='undefined')module.exports={caixas,casas,sentido};
  globalThis.MoveisCidade={sentido,pecas:house=>casas[house.slice(6)]?.[1],rua(g,i,w,h){
    carregar('rua');g.save();g.imageSmoothingEnabled=false;g.scale(1/3,1/3);
    const ok=desenhar(g,'rua',i,0,0,3*w,3*h);g.restore();return ok;
  },pronto,estilo,item,desenhar,get versao(){return versao;}};
})();
