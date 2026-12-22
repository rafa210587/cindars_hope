// O retorno confirma que os dois moradores conhecem o acordo. O relógio e o estoque continuam os da aldeia.
(()=>{
  'use strict';
  const arcs=[],byActor={},byShop={};
  const water='mq_act1_05_fragmento_da_agua',memory='mq_act2_05_fragment_of_memory',
    life='mq_act3_05_fragment_of_life',crisis='mq_act4_03_vel_karaum';
  function arc(key,a,b,where,place,route,hour,gate,visitor,shift,shop,items,branches){
    const row={key,visitor:'npc_'+visitor,shop:'npc_'+shop,a:'npc_'+a,b:'npc_'+b,where,place,route:route&&'npc_'+route,hour,gate,shift,items,branches};
    arcs.push(row);
    (byActor[row.visitor]??=[]).push(row);
    (byShop[row.shop]??=[]).push(row);
  }
  // Cada linha define o gesto, o lote adicional, a tarefa observável e as duas falas do reencontro.
  arc('ford','vaalara_wanderer_01','zrix',['Mapa da travessia','Crossing map'],'town','zrix',11,memory,
    'vaalara_wanderer_01',14,'zrix',['item_consumable_food_bread','item_consumable_repair_kit_basic'],{
    date_legend:['read',0,'Confere a legenda na banca de Zrix.','Checks the key at Zrix’s stall.',
      'Hoje a água bateu no segundo risco.','Water reached the second notch today.',
      'Então apago o primeiro. Carvão custa menos que uma bota.','Then I’ll rub out the first. Charcoal costs less than boots.'],
    date_post:['craft',1,'Troca o aviso molhado da travessia.','Replaces the damp crossing notice.',
      'Levaram o aviso pra secar.','They took the notice down to dry.',
      'Desta vez preguei o telhadinho primeiro.','This time I put the little roof up first.'],
    edition_share:['trade',0,'Conta as cópias vendidas com Zrix.','Counts copies sold with Zrix.',
      'Com a minha parte paguei mais uma noite.','My share paid for another night.',
      'Fica duas. A margem mudou de novo.','Stay two. The bank shifted again.'],
    edition_keep:['deliver',1,'Deixa uma correção junto aos mapas à venda.','Leaves a correction by the maps for sale.',
      'Desta vez trouxe só as curvas que mudaram.','This time I only brought the bends that changed.',
      'Basta. Quem vendeu a folha que pague a tinta.','Enough. Whoever sold the sheet can pay for ink.']
  });
  arc('bloom','sylveth','tibbet',['Mesa das rosas','Rose table'],'town','sylveth',11,water,
    'tibbet',15,'sylveth',['item_seed_carrot','item_seed_wheat'],{
    pair_turn:['tend',0,'Gira a mesa sobre as rodas do vaso.','Turns the table on the pot wheels.',
      'Meia volta. O botão ainda tá na sombra.','Half a turn. The bud is still in the shade.',
      'Eu sei. Estou guardando um pouco pra mim.','I know. I’m saving some shade for myself.'],
    pair_cut:['tend',1,'Verifica a muda de rosa na banca.','Checks the rose cutting at the stall.',
      'Olha. A sua pegou aqui também.','Look. Yours took root here too.',
      'Posso vir regar às terças?','May I water it on Tuesdays?'],
    rent_trail:['craft',0,'Refaz as setas que levam ao jardim.','Retraces the arrows leading to the garden.',
      'Seguiram as setas até de costas.','They followed the arrows even walking backwards.',
      'É que você pôs uma no fundo do regador.','You put one on the bottom of the watering can.'],
    rent_wait:['deliver',1,'Recolhe regadores dos ajudantes atrás da banca.','Collects the helpers’ watering cans behind the stall.',
      'Da frente eu ouço mais risada que pedido.','Out front I hear more laughter than orders.',
      'Tem lugar aqui atrás. Trouxe luvas?','There’s room back here. Brought gloves?']
  });
  arc('measure','nimble','orlan',['Corredor do seis','Hall by room six'],'House_Inn',null,7,water,
    'nimble',8,'nimble',['item_material_wood','item_material_processed_wood'],{
    check_hall:['examine',0,'Mede a espessura do reboco no corredor.','Measures the plaster in the hall.',
      'Dois dedos de reboco. Quer que eu tire?','Two fingers of plaster. Want it gone?',
      'E ouvir o ronco do cinco daqui? Deixa.','And hear room five snore from here? Leave it.'],
    check_wait:['craft',1,'Marca no chão o arco da porta do seis.','Marks the swing of the door to room six.',
      'Agora fecha a porta. Devagar.','Now close the door. Slowly.',
      'Deu certinho. O hóspede vai ganhar o café.','Exact fit. Breakfast is on me for that guest.'],
    expert_honest:['examine',0,'Confere a trena emprestada à estalagem.','Checks the tape lent to the inn.',
      'Minha trena voltou com um nó.','My tape came back with a knot.',
      'É onde acaba o quarto. Assim não erro de novo.','That’s where the room ends. I won’t get it wrong twice.'],
    expert_sell:['craft',1,'Ajusta a placa nova na entrada do seis.','Adjusts the new sign outside room six.',
      'A placa coube por um fio.','The sign barely fit.',
      'Pois já me perguntaram quanto custa a vista.','Someone already asked what I charge for the view.']
  });
  arc('beam','dagna','brumdar',['Vistoria das escoras','Brace inspection'],'House_Blacksmith',null,16,life,
    'dagna',8,'brumdar',['item_consumable_repair_kit_basic','item_consumable_repair_kit_standard'],{
    plate_ring:['examine',0,'Testa com o polegar o relevo do aro.','Feels the raised stamp on the ring.',
      'Li a data no escuro. Agora tenta de luva.','Read the date in the dark. Now try with gloves.',
      'Me dá a grossa. A fina é trapaça.','Give me the thick pair. Thin ones are cheating.'],
    plate_clasp:['examine',1,'Testa a corrente do fecho na forja.','Tests the clasp chain at the forge.',
      'Segurou mais uma queda.','Held through another fall.',
      'Da chapa, espero.','The plate fell, I hope.'],
    ledger_chalk:['craft',0,'Renova a data a giz na porta da forja.','Refreshes the chalk date on the forge door.',
      'Só a data, Brumdar.','Just the date, Brumdar.',
      'O resto é a conta do carvão. Vou apagar.','The rest is my charcoal bill. I’ll wipe it off.'],
    ledger_copy:['read',1,'Compara uma cópia com a folha de vistoria.','Checks a copy against the inspection sheet.',
      'Três mãos, uma cópia. Quanto entrou?','Three hands, one copy. What did we earn?',
      'Uma cópia. Cobro papel, não cobro olho.','One copy. I charge for paper, not eyes.']
  });
  arc('loaves','mella','renko',['Fornada da manhã','Morning batch'],'House_Bakery',null,7,water,
    'renko',6,'mella',['item_consumable_food_bread','item_consumable_food_thandra_loaf'],{
    half_plain:['craft',0,'Dobra seis sacos sem marca na padaria.','Folds six unmarked bags at the bakery.',
      'Virou o saco do avesso de novo?','Turned the bag inside out again?',
      'Fica até mais bonito sem a minha cara.','Looks even better without my face on it.'],
    half_basket:['deliver',1,'Devolve a cesta coberta à padaria.','Returns the covered basket to the bakery.',
      'Quem deixou maçãs pode levar duas fatias.','Whoever left apples can take two slices.',
      'Então corta pra rua toda. Não perguntei quem foi.','Better slice enough for the street. I didn’t ask who.'],
    tickets_split:['read',0,'Separa os meios vales na padaria.','Sorts half tickets at the bakery.',
      'Duas metades. Vai contar como duas vendas?','Two halves. Will you count two sales?',
      'Um pão. Duas manteigas.','One loaf. Two pats of butter.'],
    tickets_roll:['read',1,'Confere o vale da véspera antes da primeira fornada.','Checks yesterday’s ticket before the first batch.',
      'Esse aqui já tem dono.','This one’s spoken for.',
      'E o vale tem minha rubrica. Hoje eu espero na fila.','And the ticket has my initials. Today I’ll stand in line.']
  });
  arc('post','sael','maelor',['Correio do cais','Dock mail'],'town','sael',20,crisis,
    'maelor',21,'sael',['item_fish_river_perch','item_consumable_food_grilled_fish'],{
    ask_wait:['examine',0,'Confere do cais se a água subiu até a prateleira.','Checks the waterline below the shelf.',
      'Ainda está seco. Quer levar?','Still dry. Taking it?',
      'Hoje só vim ver o rio.','Just here to see the river today.'],
    ask_tag:['read',1,'Compara a hora na etiqueta com a maré.','Checks the time label against the tide.',
      'A que horas a água vira?','When does the tide turn?',
      'Desta vez eu sei. Posso guardar a etiqueta?','This time I know. May I keep the tag?'],
    freight_return:['deliver',1,'Verifica a volta dos tubos lacrados no cais.','Checks the return of sealed tubes at the docks.',
      'Ida e volta. O lacre aguentou.','There and back. The seal held.',
      'O chá também. Dá pra sentir daqui.','So did the tea. I can smell it from here.'],
    freight_box:['examine',0,'Testa a chave do escaninho no cais.','Tests the dock locker key.',
      'Óleo na dobradiça?','Oil for the hinge?',
      'Uma gota. Eu mesmo ponho.','One drop. I’ll do it myself.']
  });
  const marks={
    date_legend:['Uma legenda a carvão acompanha o mapa.','A charcoal key sits beside the map.'],
    date_post:['Um aviso datado seca junto às botas.','A dated notice dries beside the boots.'],
    edition_share:['O livro de vendas tem duas colunas de pagamento.','The sales book has two pay columns.'],
    edition_keep:['Correções avulsas se acumulam sob um peso.','Loose corrections pile up under a weight.'],
    pair_turn:['As rodas riscaram um círculo na terra.','Wheels drew a circle in the dirt.'],
    pair_cut:['Duas roseiras dividem a mesma terra.','Two rose bushes share the soil.'],
    rent_trail:['Setas pintadas apontam para o jardim.','Painted arrows point to the garden.'],
    rent_wait:['Luvas de vários tamanhos secam atrás da mesa.','Gloves of all sizes dry behind the table.'],
    check_hall:['Dois riscos no reboco ficam a dois dedos de distância.','Two marks in the plaster sit two fingers apart.'],
    check_wait:['Um arco a lápis mostra até onde a porta abre.','A pencil arc marks the swing of the door.'],
    expert_honest:['Uma trena emprestada pende do balcão.','A borrowed tape hangs from the counter.'],
    expert_sell:['A placa nova do seis ocupa o batente inteiro.','The new sign for six fills the door frame.'],
    plate_ring:['A data em relevo cabe sob o polegar.','The raised date fits under a thumb.'],
    plate_clasp:['Uma corrente prende a chapa à bancada de teste.','A chain holds the plate to the test bench.'],
    ledger_chalk:['Na porta, só a data a giz.','Only a chalk date on the door.'],
    ledger_copy:['Uma folha para consulta, cópias à venda.','One sheet to read, copies for sale.'],
    half_plain:['Seis embrulhos iguais, todos sem nome.','Six matching parcels, all unmarked.'],
    half_basket:['A cesta tem tampa e cheira a maçã.','The lidded basket smells of apples.'],
    tickets_split:['Dois meios vales juntos sob o saleiro.','Two half tickets under the salt shaker.'],
    tickets_roll:['O primeiro vale de hoje tem a data de ontem.','Today’s first ticket bears yesterday’s date.'],
    ask_wait:['A prateleira fica acima da marca da cheia.','The shelf sits above the flood mark.'],
    ask_tag:['Na etiqueta só se lê a hora.','The tag shows only the time.'],
    freight_return:['A caixa de devoluções tem um leve cheiro de chá.','The returns box smells faintly of tea.'],
    freight_box:['Um escaninho fechado, sem nome na porta.','A locked compartment with no name on the door.']
  };
  // Os dois interlocutores conhecem o acordo. Cada visita usa um horário livre ou o próprio local de atendimento.
  const other={...(globalThis.VestigiosOficios||require('./vestigios-oficios.js')),
    ...(globalThis.VestigiosBairros||require('./vestigios-bairros.js'))};
  const props={
    ford:['map','scroll','coin','feather'],bloom:['flower','flower','wood','bag'],
    measure:['wood','tool','ring','scroll'],beam:['ring','metal','scroll','book'],
    loaves:['bag','basket','bread','scroll'],post:['box','scroll','bag','key']
  };
  for(const row of arcs)row.objects=Object.fromEntries(Object.keys(row.branches).map((k,i)=>[k,props[row.key][i]]));
  const materials=['material_wood','material_stone'],food=['consumable_food_bread','consumable_potion_hp_small'],
    archive=['material_processed_wood','material_stone'],road=['consumable_repair_kit_basic','consumable_food_bread'];
  function trade(key,a,b,pt,en,local,hour,gate,visitor,shift,shop,items,verb){
    const branches={},objects={};
    for(const [answer,[i,shape,mark,translation,...lines]] of Object.entries(other[key])){
      marks[answer]=[mark,translation];objects[answer]=shape;
      branches[answer]=[verb,i,mark,translation,...lines];
    }
    const street=!local.startsWith('House_');
    arc(key,a,b,[pt,en],street?'town':local,street?local:null,hour,gate,visitor,shift,shop,items.map(x=>'item_'+x),branches);
    arcs.at(-1).objects=objects;
  }
  trade('stamp','brumdar','dagna','Punção da forja','Forge stamp','House_Blacksmith',17,water,'dagna',7,'dagna',['material_copper_ore','material_iron_ore'],'examine');
  trade('tracks','eiran','savra','Trilha do estábulo','Stable trail','House_AnimalYard',7,water,'eiran',8,'eiran',['animal_feed','seed_wheat'],'tend');
  trade('leather','hess','mirela','Bancada de couro','Leather bench','House_Tannery',8,water,'mirela',7,'hess',['material_leather','material_hide'],'craft');
  trade('carbon','tovin','mara','Recibos do registro','Registry receipts','House_Registry',8,memory,'tovin',6,'mara',materials,'read');
  trade('batch','renko','mella','Conta da farinha','Flour account','House_Bakery',6,water,'renko',7,'renko',['seed_wheat','consumable_food_bread'],'deliver');
  trade('tide','ozzra','sael','Régua de maré','Tide gauge','House_AlchemyLab',7,water,'sael',8,'ozzra',['material_copper_ore','material_iron_ore'],'examine');
  trade('vigil','corvus','velorin','Ceia do templo','Temple supper','House_Temple',19,water,'velorin',18,'corvus',food,'deliver');
  trade('minutes','velorin','tovin','Mesa de consulta','Reading desk','House_Chamber',7,memory,'tovin',8,'tovin',materials,'read');
  trade('notice','tovin','alaric','Livro da ronda','Watch ledger','House_Tovin',11,water,'alaric',10,'tovin',materials,'examine');
  trade('patrol','alaric','velorin','Relatório da guarda','Guard report','House_Chamber',13,memory,'alaric',14,'gurd',materials,'read');
  trade('tables','gruta','orlan','Mesas da estalagem','Inn tables','House_Inn',18,water,'gruta',7,'gruta',food,'cook');
  trade('supper','orlan','gruta','Conta da ceia','Supper tab','House_Inn',19,water,'orlan',8,'orlan',food,'read');
  trade('knock','hund','gurd','Ronda do portão','Gate watch','hund',11,water,'gurd',12,'hund',food,'guard');
  trade('brace','gurd','hund','Degrau da guarda','Guard step','gurd',10,water,'hund',11,'gurd',materials,'examine');
  trade('receipt','mara','yael','Canhotos do balcão','Counter stubs','House_Registry',18,memory,'yael',17,'mara',materials,'read');
  trade('coat','yael','mirela','Conserto do casaco','Coat repairs','House_Residential_3',19,memory,'yael',18,'yael',['consumable_food_bread','material_copper_ore'],'examine');
  trade('ribbon','mirela','savra','Laços da oficina','Workshop ribbons','House_Residential_3',8,water,'savra',7,'mirela',['material_processed_wood','consumable_food_bread'],'craft');
  trade('hours','savra','mara','Escala do registro','Registry hours','House_Registry',7,memory,'savra',8,'savra',['material_copper_ore','consumable_potion_hp_small'],'read');
  trade('reflection','maelor','zrix','Sinais da estrada','Road signals','zrix',21,memory,'zrix',20,'zrix',road,'guard');
  trade('margin','thalindra','maelor','Margem da página','Page margin','House_Archive',18,life,'maelor',19,'thalindra',archive,'read');
  trade('atlas','zrix','thalindra','Mesa de mapas','Map table','House_Archive',7,memory,'zrix',8,'thalindra',archive,'read');
  trade('markers','nymiriano','zrix','Marcas na pedra','Stone markings','House_Archive',6,crisis,'zrix',7,'zrix',road,'examine');
  const requirements={beam:water,patrol:water,markers:life};
  function outcome(s,row){
    const v=s.village,entry=v?.stories?.[row.key+'_return'];
    if(entry?.day<s.day&&row.branches[entry.answer]&&v.quests?.mq_act1_00?.done&&
      (!requirements[row.key]||v.quests[requirements[row.key]]?.done))return entry.answer;
  }
  function lot(s,npc){
    // Quando o mesmo balcão atende vários acordos, os lotes se revezam a cada reposição diária.
    const rows=byShop[npc]?.filter(r=>outcome(s,r));
    if(!rows?.length)return;
    const row=rows[(s.day-1)%rows.length],answer=outcome(s,row);
    if(!answer)return;
    const index=row.branches[answer][1];
    return {item:row.items[index],extra:index?1:2,where:row.where};
  }

  // Só o próprio morador guarda a lembrança. Não entra no comércio nem transmite confidências.
  const personal={
    pip:['House_Pip',17,'read',{
      farm:['letter','Uma pegada no canto de um envelope.','A footprint on one corner of an envelope.'],
      table:['scroll','Uma carta dobrada até caber debaixo do prato.','A letter folded small enough to fit under a plate.'],
      hand:['boot','Botinhas com os cadarços bem apertados.','Tiny boots with tightly tied laces.'],
      bag:['bag','Uma mochila com um bolso novo.','A pack with a new pocket.']}],
    tibbet:['House_Temple',18,'tend',{
      together:['tool','Uma pá a mais junto das mudas.','One extra spade by the cuttings.'],
      alone:['flower','Uma muda com um bilhete assinado.','A cutting with a signed note.'],
      space:['flower','Flores deixadas junto à grade.','Flowers left by the gate.'],
      open:['flower','Uma rosa já aberta do lado de dentro.','An open rose on the inside of the gate.']}],
    liora:['House_Inn',20,'play',{
      beat:['spoon','Uma colher de madeira com duas marcas.','A wooden spoon bearing two marks.'],
      mime:['fish','Um peixe de pano junto às partituras.','A cloth fish by the sheet music.']}]
  };
  function keepsake(s,name){
    const h=s.village?.stories;
    if(!h)return;
    let key,choice;
    if(name==='pip'){
      key=[h.home?.answer,h.letters?.answer].find(k=>k&&h[k]);choice=key;
    }else if(name==='tibbet'){
      key=h.open?'open':h.space?'space':h.rose?'rose':null;
      choice=key==='rose'?h.rose.answer:key;
    }else if(name==='liora'){key='song';choice=h.song?.answer;}
    const item=personal[name]?.[3]?.[choice];
    if(!item||!key||!(h[key]?.day<s.day))return;
    return {day:h[key].day,shape:item[0],note:item.slice(1)};
  }
  function personalVisit(s,id,p){
    const name=id.slice(4),r=personal[name];
    if(!r||Math.floor(s.hour)!==r[1]||s.village.visitor===id||s.village.party?.includes(id)||
      p.stage||!p.place||p.route!==id||p.activity==='sleep')return p;
    const item=keepsake(s,name);
    if(!item)return p;
    return {...p,place:name==='pip'?p.place:r[0],activity:r[2],anchor:undefined,intent:item.note[globalThis.Idioma?.atual()==='en'?1:0]};
  }
  function visit(s,id,p){
    if(personal[id.slice(4)]?.[1]===Math.floor(s.hour))return personalVisit(s,id,p);
    const row=byActor[id]?.find(r=>r.shift===Math.floor(s.hour));
    if(!row||p.stage||p.activity==='sleep'||p.route!==id||
      s.village.visitor===id||s.village.party?.includes(id)||s.village.activeCounter===id||
      row.route&&['Chuva','Tempestade'].includes(s.village.weather))return p;
    const answer=outcome(s,row);
    if(!answer)return p;
    const [activity,,pt,en]=row.branches[answer];
    return {...p,place:row.place,route:row.route||id,anchor:undefined,
      intent:globalThis.Idioma?.atual()==='en'?en:pt,activity};
  }
  function register(texts,add){
    for(const row of arcs)for(const [answer,[,,,,pt,en,reply,response]] of Object.entries(row.branches)){
      const id=row.key+'_'+answer;
      texts[id]={lines:[[row.a,pt,en],[row.b,reply,response]],after:marks[answer]};
      add(id,row,answer);
    }
  }
  function traces(s,place,npc){
    const result=[];
    for(const [name,[house]] of Object.entries(personal)){
      if(place!==house||npc&&npc!=='npc_'+name)continue;
      const item=keepsake(s,name);
      if(item)result.push({day:item.day,note:item.note,where:['Lembrança','Keepsake']});
    }
    for(const row of arcs){
      if(row.place!==place||npc&&npc!==row.a&&npc!==row.b)continue;
      const answer=outcome(s,row);
      if(answer&&!s.village.encounters?.[row.key+'_'+answer])
        result.push({day:s.village.stories[row.key+'_return'].day,where:row.where,note:marks[answer]});
    }
    return result;
  }
  const api={register,outcome,lot,visit,traces,arcs,requirements,keepsake};
  globalThis.RepercussoesCidade=api;
  if(typeof module!=='undefined')module.exports=api;
})();
