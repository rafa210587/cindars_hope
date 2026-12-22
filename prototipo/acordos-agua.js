// O destino original identifica a disputa. Só o último ato usa o acordo revisto.
(()=>{
  'use strict';
  const stages=[
    ['prata','mq_act2_01_records_of_silver','mq_act2_05_fragment_of_memory'],
    ['conta','mq_act3_01_blackstone_ledger','mq_act3_05_fragment_of_life'],
    ['pacto','mq_act4_01_litany_complete','mq_act4_05_final_choice']
  ];
  const branches=['local','trade','split'];
  const scenes=[];
  function arc(key,a,b,place,hour,route,chapters){
    for(const [i,[title,rows]] of chapters.entries()){
      const [stage,gate,end]=stages[i];
      for(const [j,answer] of branches.entries()){
        const [pt,en,reply,response,note,trace]=rows[j];
        scenes.push({id:key+'_'+stage+'_'+answer,key,stage,gate,end,answer,place,hour,route,title,
          lines:[['npc_'+a,pt,en],['npc_'+b,reply,response]],after:[note,trace]});
      }
    }
  }
  arc('agua_carroca','renko','mella','House_Bakery',7,null,[
    [['A conta da primeira fornada','The first batch'],[
      ['Trouxe a conta do eixo. Aceito pão como pagamento.','I brought the axle bill. I take bread in payment.',
       'Você já comeu a prestação de amanhã.','You’ve already eaten tomorrow’s instalment.',
       'Duas migalhas grudadas no recibo.','Two crumbs stuck to the receipt.'],
      ['A fila da água rendeu. Posso encomendar o dobro?','Water sales went well. Can I order twice as much?',
       'Pode. E vai buscar o dobro de água no poço.','Sure. And you can haul twice the water from the well.',
       'Renko deixou dois baldes junto à porta.','Renko left two buckets by the door.'],
      ['Metade do frete pra cada um. Justo?','Half the freight each. Fair?',
       'Você bebeu dos dois cantis, Renko.','You drank from both flasks, Renko.',
       'Dois cantis e uma conta por acertar.','Two flasks and an unsettled bill.']
    ]],
    [['O preço do eixo','The price of an axle'],[
      ['O primeiro pão sai barato. Quem paga a próxima roda?','The first loaf is cheap. Who pays for the next wheel?',
       'Você cobra por viagem. Desde quando a roda viaja a pé?','You charge per trip. Since when does the wheel walk?',
       'Mella circulou a cobrança da roda.','Mella circled the wheel charge.'],
      ['Se a pipa parar aqui primeiro, perco a fila.','If the barrel stops here first, I lose the queue.',
       'Se não parar, perco o ponto da massa. Põe isso na conta.','If it doesn’t, I lose the dough. Put that in your ledger.',
       'Uma marca de farinha cobre o total.','Flour obscures the total.'],
      ['Dois destinos, duas taxas de entrega.','Two stops, two delivery fees.',
       'Uma carroça. Quer que eu conte de novo?','One cart. Shall I count again?',
       'Uma das taxas foi riscada a unha.','A fingernail scratched out one fee.']
    ]],
    [['A primeira parada','The first stop'],[
      ['Primeiro o forno. Até pintei uma seta na carroça.','Oven first. I even painted an arrow on the cart.',
       'Aponta pra cá, Renko. Não pro seu prato.','Point it this way, Renko. Not at your plate.',
       'A seta aponta para a padaria.','The arrow points to the bakery.'],
      ['Primeiro o balcão. E trouxe os baldes.','Counter first. And I brought the buckets.',
       'Ótimo. Avental no gancho. Hoje você amassa.','Good. Apron on the hook. You knead today.',
       'Um avental curto seca sobre os baldes.','A short apron dries over the buckets.'],
      ['Uma viagem, duas paradas. Só cobrei uma vez.','One trip, two stops. I charged just once.',
       'Vou emoldurar esse recibo.','I’m framing that receipt.',
       'Um recibo preso entre duas ripas.','A receipt pinned between two slats.']
    ]]
  ]);
  arc('agua_calha','sylveth','tibbet','town',11,'npc_sylveth',[
    [['Uma volta no jardim','A garden round'],[
      ['Com a calha pro templo, sobrou tempo pro concurso?','With the channel running to the temple, time for the contest?',
       'Sobrou. E fiz um vaso menor. Você sempre olha o vaso primeiro.','Yes. I made a smaller pot. You always look at the pot first.',
       'Um vaso pequeno ao lado das mudas.','A small pot beside the seedlings.'],
      ['Guardei as primeiras cenouras pra você.','I saved the first carrots for you.',
       'Põe no balde vazio. Na volta levo água no outro.','Put them in the empty bucket. I’ll carry water back in the other.',
       'Folhas de cenoura no fundo de um balde.','Carrot tops at the bottom of a bucket.'],
      ['Dividimos a água e a sua rosa ainda cresceu mais.','We shared the water and your rose still grew taller.',
       'Você mediu com o vaso?','Did you count the pot?',
       'Dois riscos quase juntos na régua.','Two close marks on a ruler.']
    ]],
    [['A medida da calha','Measuring the channel'],[
      ['A horta bebe antes das mudas. E quem me devolve as bandejas secas?','The garden drinks first. Who replaces my dried trays?',
       'Posso regar antes do sino. Não posso vender o pão do templo.','I can water before the bell. I can’t sell the temple bread.',
       'Uma bandeja de mudas à espera do sino.','A seed tray waiting for the bell.'],
      ['Se eu perder a vez, não entrego as sementes.','If I lose my turn, I can’t supply the seeds.',
       'E se eu carregar água até a noite, quem busca o pão?','If I haul water till dark, who collects the bread?',
       'Uma cesta de pão com a alça molhada.','A bread basket with a wet handle.'],
      ['Seu balde é maior. Assim fica fácil dividir.','Your bucket is bigger. Easy to share that way.',
       'Então troca comigo. Quero ver você levar o meu até lá.','Then swap. I’d like to see you carry mine all the way.',
       'Os nomes nos baldes foram trocados.','The names on the buckets have switched.']
    ]],
    [['Depois do sino','After the bell'],[
      ['A curva ficou pro templo. Trouxe mudas pra sua horta.','The bend goes to the temple. I brought starts for your garden.',
       'Pode plantar. As rosas do concurso ficam do outro lado.','Plant them here. The contest roses stay on the other side.',
       'Uma fileira nova acompanha a calha.','A new row follows the channel.'],
      ['As mudas recebem primeiro. O carrinho fica com você.','Seedlings first. You keep the cart.',
       'Se couberem dois baldes, até devolvo antes do sino.','If it fits two buckets I’ll even bring it back before the bell.',
       'Dois aros de balde marcados na madeira.','Two bucket rings on the wood.'],
      ['Dois baldes iguais. Agora não tem desculpa.','Two identical buckets. No excuses now.',
       'Pro concurso? Nunca precisei de uma.','For the contest? Never needed one.',
       'Dois baldes com a mesma marca de nível.','Two buckets with matching waterlines.']
    ]]
  ]);
  arc('agua_ceia','gruta','orlan','House_Inn',18,null,[
    [['A mesa comprida','The long table'],[
      ['Quem foi que desceu dos quartos e comeu o pão todo?','Who came downstairs and ate all the bread?',
       'O hóspede que ia embora hoje. Pagou mais uma noite.','The guest who was leaving today. He paid for another night.',
       'Uma diária a mais na página da ceia.','Another night on the supper page.'],
      ['Você cobrou até pela subida da bandeja?','Did you charge for taking the tray upstairs?',
       'Só pela subida. A descida foi por minha conta.','Only for the trip up. Coming down was on me.',
       'Uma moeda debaixo da bandeja.','A coin beneath the tray.'],
      ['Faltou um pão de chapa.','One flatbread short.',
       'Você mandou dividir. Dividi com o cozinheiro.','You said to share. I shared with the cook.',
       'Duas metades de pão atrás do balcão.','Two halves of a flatbread behind the counter.']
    ]],
    [['Quem paga a ceia?','Who pays for supper?'],[
      ['O primeiro pão continua barato. Pode tirar essa taxa.','The first loaf stays cheap. Strike that fee.',
       'E boto a lenha na conta de quem?','Whose bill gets the firewood, then?',
       'Uma conta de lenha entre os pratos.','A firewood bill between the plates.'],
      ['Os quartos pagam bem. E o povo daqui come o quê?','Rooms pay well. What do the locals eat?',
       'Se eu perder os hóspedes, a gente come a bandeja.','If I lose the guests, we eat the tray.',
       'A bandeja vazia ocupa um lugar à mesa.','The empty tray has a seat at the table.'],
      ['Metade sobe, metade fica. Quem decidiu que a metade grande sobe?','Half goes up, half stays. Who sends the big half up?',
       'As escadas dão fome, Gruta.','Stairs make you hungry, Gruta.',
       'Uma faca marca o meio da tábua.','A knife marks the middle of the board.']
    ]],
    [['A última bandeja','The last tray'],[
      ['Mesa primeiro. Arruma mais um lugar.','Table first. Set another place.',
       'Já arrumei. É o seu. Senta.','Already did. It’s yours. Sit down.',
       'O avental de Gruta no encosto de uma cadeira.','Gruta’s apron on a chair back.'],
      ['Quartos primeiro. Mas a bandeja volta cheia.','Rooms first. But the tray comes back full.',
       'De moedas, eu espero.','Of coins, I hope.',
       'O tilintar da bandeja chega até a cozinha.','The tray jingles all the way to the kitchen.'],
      ['Mesma porção pra cima e pra baixo. Conferiu?','Same portion upstairs and down. Checked?',
       'Duas vezes. Agora faltam duas fatias.','Twice. Now we’re two slices short.',
       'Duas fatias a menos e duas cadeiras juntas.','Two slices missing and two chairs together.']
    ]]
  ]);
  const latestFirst=[...stages].reverse();
  function stage(v){
    const done=key=>v.quests?.[key]?.done;
    for(const [id,gate,end] of latestFirst){
      if(done(end))return;
      if(done(gate))return id;
    }
  }
  function eligible(s,row){
    const v=s.village,r=v.waterOrders?.[row.key];
    if(!r?.answer||!s.adv?.fragments?.includes('water')||s.day-r.day<7)return false;
    if(stage(v)!==row.stage||(r.signed!=null&&s.day<=r.signed))return false;
    const answer=row.stage==='pacto'?r.pact||r.answer:r.answer;
    return row.answer===answer;
  }
  function round(v,key,r){
    return v?.encounters?.[key+'_conta_'+r.answer];
  }
  function pending(s,key,r){
    if(!r?.answer||r.pact||stage(s.village)!=='conta')return false;
    const date=round(s.village,key,r);
    return date>=r.day+7&&date<s.day;
  }
  // A reposição é a da manhã seguinte. Uma nova rodada substitui a anterior.
  function shipment(s,key,r){
    let start=r.day,answer=r.answer;
    for(const [id] of stages){
      const route=id==='pacto'?r.pact||r.answer:r.answer;
      const day=s.village.encounters?.[key+'_'+id+'_'+route];
      if(day>=r.day+7&&day<s.day&&day+1>start){start=day+1;answer=route;}
    }
    if(r.pact&&r.signed<s.day&&r.signed+1>=start){start=r.signed+1;answer=r.pact;}
    return start<=s.day&&s.day-start<7?answer:null;
  }
  function consistent(v){
    for(const row of scenes){
      const day=v.encounters?.[row.id];
      if(!day)continue;
      const r=v.waterOrders?.[row.key];
      if(!r?.answer||day<r.day+7||!v.quests?.[row.gate]?.done)return false;
      if(row.stage==='pacto'&&r.pact){
        if(row.answer!==r.pact||day<=r.signed)return false;
      }else if(row.answer!==r.answer)return false;
    }
    return true;
  }
  const api={scenes,eligible,round,pending,shipment,consistent};
  globalThis.AcordosAgua=api;
  if(typeof module!=='undefined')module.exports=api;
})();
