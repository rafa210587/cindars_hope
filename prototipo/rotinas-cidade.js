// Rotinas do elenco. Os horários vêm do relógio da campanha e as visitas nunca substituem um plantão no balcão.
(() => {
  'use strict';
  // O catálogo de animações também carrega as rotinas sem o módulo de encontros.
  const meetings=globalThis.EncontrosMoradores||(typeof require==='function'?require('./encontros-moradores.js'):null);
  const absent=(v,id)=>(meetings||globalThis.EncontrosMoradores)?.absent(v,id);
  const profiles={};
  function resident(id,street,speed,pause,work,after){
    profiles['npc_'+id]={street,speed,pause,work,after};
  }
  // Cada ação traz um verbo para a animação e, quando existe, o móvel correspondente.
  resident('alaric',true,27,1.1,['guard','Vigia a entrada e confere quem passa.'],['examine','Confere a rota da próxima ronda.','decor_gate_map']);
  resident('brumdar',false,18,2.6,['craft','Confere o fio das ferramentas antes de entregá-las.'],['examine','Separa o minério de procedência conhecida.','ore_store']);
  resident('corvus',false,16,3.2,['listen','Ouve quem chegou para uma consulta.'],['pray','Recolhe-se diante da balança de Kanthor.','kanthor_altar']);
  resident('dagna',true,21,2.9,['examine','Compara a cor e o grão das amostras de pedra.'],['examine','Separa os fragmentos de minério por veios.','decor_stone_samples']);
  resident('eiran',true,17,2.8,['tend','Espera o gato se aproximar antes de voltar a andar.'],['tend','Separa a ração para os animais.','feed_store']);
  resident('gruta',false,23,1.6,['cook','Serve uma porção quente a quem chega.'],['cook','Confere o caldo e separa os ingredientes.','Station_CookingStation']);
  resident('gurd',true,26,1.2,['craft','Verifica quais suportes precisam de reforço.'],['craft','Escolhe as ferramentas do próximo reparo.','work_tool_store']);
  resident('hess',false,15,3.5,['craft','Testa a flexibilidade de uma pele já curtida.'],['tend','Inspeciona as peles penduradas para secar.','hide_rack']);
  resident('hund',true,20,2.8,['guard','Para para ouvir antes de prosseguir a ronda.'],['guard','Confere as correias do equipamento de vigia.','guard_rack']);
  resident('liora',true,20,3.1,['play','Experimenta uma melodia e escuta seu eco.'],['listen','Deixa a última nota se perder antes de prosseguir.']);
  resident('maelor',true,17,3.5,['listen','Espera o movimento passar antes de seguir uma pista.'],['examine','Examina em silêncio um trecho da estrada.']);
  resident('mara',false,21,2.1,['read','Confere nomes e propriedades antes de assinar.'],['read','Compara os selos das escrituras.','authentication_table']);
  resident('mella',true,24,1.5,['trade','Separa um pão para quem ainda não comeu.'],['cook','Confere a fornada antes de abrir a padaria.','oven']);
  resident('mirela',false,23,1.7,['craft','Mede a costura no ponto que suporta mais peso.'],['craft','Corta o tecido na direção da trama.','cutting_table']);
  resident('nimble',false,25,1.6,['craft','Confere as medidas antes de aceitar a encomenda.'],['craft','Verifica o esquadro da peça na bancada.','Station_Carpentry']);
  resident('orlan',false,20,2.1,['read','Confere as chaves com o livro de hóspedes.'],['examine','Confere o salão antes da próxima hospedagem.','table_01']);
  resident('ozzra',false,24,2.2,['examine','Compara a cor das misturas antes de oferecê-las.'],['craft','Separa frascos de reagentes incompatíveis.','reagent_cabinet']);
  resident('pip',true,32,.8,['deliver','Leva a próxima carta sem perder de vista a saída.'],['read','Ordena os envelopes pelo trajeto de entrega.','letter_sorting_table']);
  resident('renko',true,24,1.4,['trade','Avalia a oferta antes de dizer o preço.'],['examine','Reconta o estoque reservado para a banca.','stock_shelf']);
  resident('sael',true,16,3.5,['fish','Observa a corrente e deixa a linha assentar.'],['craft','Desembaraça as redes antes da próxima pesca.','net_rack']);
  resident('savra',true,19,2.5,['examine','Distingue a erva medicinal da variedade irritante.'],['tend','Separa as ervas já secas.','herb_niche']);
  resident('sylveth',true,18,2.9,['tend','Testa a umidade da terra antes de mexer nas mudas.'],['tend','Seleciona sementes para o próximo plantio.','seed_table']);
  resident('thalindra',false,18,3.1,['read','Compara o relato da criatura com as fichas do arquivo.'],['examine','Ordena as amostras sobre a mesa de pesquisa.','research_table']);
  resident('tibbet',true,19,2.7,['tend','Cuida das velas e limpa o caminho das sepulturas.'],['pray','Recolhe as velas na sacristia.','materials_cabinet']);
  resident('tovin',true,22,1.9,['read','Verifica assinatura e selo antes de liberar a licença.'],['read','Ordena os pedidos por selo de entrada.','personal_archive']);
  resident('vaalara_wanderer_01',true,20,2.4,['examine','Estuda o caminho por onde chegaram os viajantes.'],['listen','Escuta as notícias de quem vem pela estrada.']);
  resident('nymiriano',false,16,3,['listen','Escuta a água junto ao altar.'],['read','Estuda os registros da Fonte.']);
  resident('velorin',true,16,3.2,['listen','Escuta as demandas dos moradores antes do conselho.'],['read','Revê as decisões registradas na Câmara.','velorin_desk']);
  resident('yael',true,22,2.5,['trade','Espera uma abertura discreta antes de negociar.'],['listen','Confere se alguém a segue antes de prosseguir.']);
  resident('zrix',true,27,1.3,['examine','Confere sinais de passagem antes de escolher o caminho.'],['read','Repassa os desvios conhecidos da estrada.']);
  const addresses={},data=globalThis.AldeiaDados||require('./aldeia-dados.js');
  for(const [house,h] of Object.entries(data.homes)){
    for(const id of h.residents)(addresses[id]??={}).home=house;
    for(const id of h.inside)(addresses[id]??={}).counter=house;
  }
  const night=id=>id==='npc_yael'||id==='npc_maelor';
  // Hóspedes permanentes e viajantes sem casa própria. Deslocamentos na planta
  // interna do dormitório, sem ocupar as duas camas alugáveis da estalagem.
  const lodgings={
    npc_liora:['House_Inn','orlan_bedroom',229,65],
    npc_vaalara_wanderer_01:['House_Inn','gruta_bedroom',229,65],
    npc_tibbet:['House_Temple','bedroom',193,65],
    npc_nymiriano:['House_Archive','bedroom',218,65],
    npc_zrix:['House_Residential_2','bedroom',343,65],
    npc_yael:['House_Residential_4','bedroom',313,65],
    npc_maelor:['House_CarvalhoTorto','hund_bedroom',197,65]
  };
  function addLodgings(house,geom){
    for(const [id,[address,room,x,y]] of Object.entries(lodgings)){
      if(house!==address)continue;
      const name='bed_'+id;
      const bounds=geom.rectangles.find(r=>r.id===room);
      if(!bounds||geom.furniture.some(f=>f.name===name))continue;
      // O piso do quarto já é privado. Não acrescente um segundo obstáculo.
      geom.furniture.push({room,name,sprite:'bed',x:bounds.l+x,y:bounds.t+y,height:76,support:null,supplemental:true});
    }
  }
  const vigil=(s,id)=>id==='npc_gruta'&&s.village?.rescue?.lost==='npc_liora'&&s.day===s.village.rescue.resolved+1&&s.hour>=18;
  const open=(s,id)=>!absent(s.village,id)&&!vigil(s,id)&&(night(id)?s.hour>=20||s.hour<2:s.hour>=9&&s.hour<22);
  // A cozinha da estalagem fica na outra ponta do salão. Gruta leva mais tempo na reposição.
  const stockEnd=id=>id==='npc_gruta'?17:16;
  const festivalHosts={
    festival_plantio:['npc_sylveth',8,20,'tend','Separa as sementes de trigo Thandra para o plantio.'],
    festival_caravana:['npc_zrix',8,20,'examine','Mostra aos viajantes a rota da caravana.'],
    festival_luas:['npc_liora',18,24,'play','Acompanha os ecos das luas com uma melodia.'],
    festival_torneio:['npc_alaric',8,20,'guard','Organiza a fila dos participantes do torneio.'],
    festival_colheita:['npc_sylveth',8,20,'tend','Examina a qualidade da colheita entregue.'],
    festival_veus:['npc_yael',20,24,'trade','Estende o véu dos ausentes na banca.'],
    festival_vigilia:['npc_tibbet',18,24,'pray','Distribui as velas para a vigília na Fonte.'],
    festival_ano_novo:['npc_pip',8,22,'deliver','Ajuda a distribuir os presentes de ano novo.']
  };
  function hostOnDuty(s){
    const host=festivalHosts[data.festivals[(s.day-1)%112+1]?.id];
    return host&&!absent(s.village,host[0])&&s.hour>=host[1]&&s.hour<host[2]?host:null;
  }
  function basePlan(s,id){
    const profile=profiles[id];if(!profile)return null;
    const {home,counter}=addresses[id]||{},hour=s.hour,working=open(s,id),v=s.village;
    if(absent(v,id))
      return {place:undefined,activity:'listen',intent:'',route:id,speed:profile.speed,pause:profile.pause};
    if(vigil(s,id))return {place:undefined,activity:'sleep',intent:'',route:id,speed:profile.speed,pause:profile.pause};
    const rain=v?.weather==='Chuva'||v?.weather==='Tempestade';
    let place=home,action=profile.after,route=id,stage;
    const host=hostOnDuty(s);
    // O turno dos dois comerciantes noturnos acaba às 2h, inclusive em
    // dias com encomendas depois da meia-noite. Mantêm oito horas de sono.
    const late=id==='npc_thalindra'&&v?.encounters?.copia;
    const resting=night(id)?hour>=2&&hour<10:hour>=(late===s.day?23:22)||hour<(late===s.day-1?7:6);
    const bedroom=home||lodgings[id]?.[0];
    if(bedroom&&resting&&host?.[0]!==id&&
      (id!=='npc_nymiriano'||v?.quests?.mq_act3_05_fragment_of_life?.done)){
      return {place:bedroom,activity:'sleep',intent:'Descansa em casa.',anchor:'bed_'+id,route,speed:profile.speed,pause:profile.pause};
    }
    if(id==='npc_nymiriano'){
      const unlocked=!!v?.quests?.mq_act3_05_fragment_of_life?.done;
      place=unlocked?(hour>=8&&hour<14?'House_Temple':'House_Archive'):undefined;
      const plan={place,activity:hour<14?'listen':'read',intent:(hour<14?profile.work:profile.after)[1],route,speed:profile.speed,pause:profile.pause};
      const shifted=unlocked&&!data.festivals[(s.day-1)%112+1]&&meetings?.memories?meetings.memories.shift(s,id,plan):plan;
      return shifted===plan?plan:{...shifted,reserved:true};
    }
    if(counter&&working){
      place=counter;
      // A bancada divide o mesmo endereço com o balcão. Um pedido de atendimento tem prioridade.
      const end=stockEnd(id),atBench=hour>=15&&hour<end&&v?.activeCounter!==id;
      stage=atBench?'work':hour<9+1/6&&v?.activeCounter!==id?'front':'back';
      action=atBench?profile.after:profile.work;
      if(id==='npc_mara'&&v?.flags?.thrall_name_known&&atBench)
        action=['read','Confere no registro o nome do servo que você recuperou.','authentication_table'];
    }
    else if(v?.visitor===id&&hour>=6&&hour<20&&!working){place='farm';action=['greet','Faz uma visita à fazenda.'];}
    else if(host?.[0]===id){place='town';route='festival';action=host.slice(3);}
    else if(id==='npc_liora'&&hour>=18&&hour<22){place='House_Inn';action=['play','Canta no salão da estalagem.','table_02'];}
    else if((id==='npc_hund'||id==='npc_gurd')&&hour>=19&&hour<22){place=home;}
    else if(id==='npc_velorin'&&hour>=12&&hour<17){place='House_Chamber';}
    else if(id==='npc_dagna'&&hour>=16&&hour<18){place='House_Blacksmith';action=['examine','Compara suas amostras com o minério de Brumdar.','ore_store'];}
    else if(id==='npc_tibbet'&&((hour>=18&&hour<22)||rain&&hour>=6&&hour<22)){place='House_Temple';}
    else if(id==='npc_mella'&&hour>=6&&hour<9){place=home;}
    else if(rain&&hour>=6&&hour<22&&['npc_sael','npc_sylveth','npc_savra'].includes(id)){
      place=home;
      if(id==='npc_sael'&&working&&(hour<14||v?.activeCounter===id))
        action=['trade','Atende no balcão e confere as redes enquanto chove no cais.','net_rack'];
    }
    else if(profile.street&&(night(id)?working:hour>=6&&hour<22)){
      place='town';action=hour<18||night(id)?profile.work:profile.after;
      if(id==='npc_renko'&&hour>=8&&hour<9){route='renko_fundos';action=['examine','Confere o acesso aos fundos do armazém antes de abrir.'];}
      if(id==='npc_hund'&&!absent(v,'npc_pip')&&hour>=14&&hour<16){route='npc_pip';action=['guard','Acompanha de perto o trajeto de entregas de Pip.'];}
    }
    const p={place,activity:action[0],intent:action[1],anchor:action[2],stage,route,speed:profile.speed,pause:profile.pause};
    if(host||!v||!meetings?.city)return p;
    const visit=meetings.city.visit(s,id,p);
    if(visit!==p)return {...visit,reserved:true};
    if(data.festivals[(s.day-1)%112+1])return p;
    const seasonal=meetings.districts.shift(s,id,meetings.square.visit(s,id,p));
    const shifted=meetings.memories.shift(s,id,seasonal);
    return shifted===seasonal?seasonal:{...shifted,reserved:true};
  }
  function plan(s,id){
    const p=basePlan(s,id);
    if(!p||!s.village)return p;
    if(s.scene==='farm'&&s.village.fountainHelpers?.includes(id)&&!absent(s.village,id)&&s.village.rescue?.lost!==id)
      return {...p,place:'farm',activity:'listen',intent:'Ficou ao seu lado na Fonte de Anya.',reserved:true,anchor:undefined};
    const q=globalThis.EncontrosMoradores?.active(s);
    if(!q?.present.includes(id)){
      const base=!q&&meetings?.square?meetings.square.approach(s,id,p,api,meetings):p;
      if(base!==p||base.reserved||!s.village.stories||p.activity!=='sleep'&&data.festivals[(s.day-1)%112+1])return base;
      return globalThis.FamiliaVaalara?.shift(s,id,p,night(id))||p;
    }
    return {...p,place:q.place,route:q.route||id,activity:'listen',meeting:q.id,
      anchor:p.place===q.place?p.anchor:undefined,intent:q.where[globalThis.Idioma?.atual()==='en'?1:0]};
  }
  // O expediente controla a loja. Fora dele os dois plantonistas ainda
  // percorrem a rua, sem oferecer atendimento.
  function presence(s,id){
    const p=plan(s,id);
    return night(id)&&!p.place&&!absent(s.village,id)?{...p,place:'town',activity:'listen',intent:'Fora de serviço.'}:p;
  }
  function peopleAt(s,space){return Object.keys(profiles).filter(id=>plan(s,id).place===space);}
  const api={plan,basePlan,presence,peopleAt,profiles,open,night,stockEnd,hostOnDuty,addLodgings};globalThis.RotinasCidade=api;
  if(typeof module!=='undefined')module.exports=api;
})();
