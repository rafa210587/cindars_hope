// A Fonte voltou. A carroça, a calha e o forno ainda têm capacidade limitada.
(()=>{
  'use strict';
  const tr=pair=>pair[globalThis.Idioma?.atual()==='en'?1:0];
  const deals=globalThis.AcordosAgua||require('./acordos-agua.js');
  const water='item_material_water',bread='item_consumable_food_bread';
  const orders=[
    {key:'agua_carroca',owner:'npc_renko',item:'item_material_wood',qty:4,
      title:['Uma carroça, dois destinos','One cart, two stops'],
      ask:['Com quatro tábuas eu salvo o eixo. Só cabe uma pipa. A Mella quer amassar o pão e eu tenho uma fila de fregueses. Quem recebe primeiro?','Four pieces of wood will save the axle. Room for one barrel. Mella needs to knead dough and I have customers waiting. Who goes first?'],
      local:['npc_mella',bread,['Forno da Mella','Mella’s oven'],
        ['Pão quente vende bem. Vou entrar na fila dela.','Hot bread sells. I’ll join her queue.'],
        ['A massa cresceu antes de o sol bater no forno. Guarda um pedaço pra você.','The dough rose before the sun reached the oven. Save yourself a slice.']],
      trade:['npc_renko',water,['Balcão do Renko','Renko’s counter'],
        ['Água de graça na praça. Aqui se paga pelo caminho. Sua parte tá contada.','Free water in the square. Here they pay for delivery. Your share is counted.'],
        ['A pipa passou direto. Fui ao poço e perdi a primeira fornada. Amanhã acendo o forno mais cedo.','The cart went right by. I went to the well and missed the first batch. Tomorrow I’ll light the oven earlier.']],
      split:['Eu levo a pipa. Você leva os cantis pra fila. E a Mella me deve um pão.','I’ll take the barrel. You take the flasks to the queue. Mella owes me a loaf.']},
    {key:'agua_calha',owner:'npc_sylveth',item:'item_material_stone',qty:6,
      title:['A curva da calha','A bend in the channel'],
      ask:['Seis pedras seguram a curva. Se a água virar pro canteiro do Tibbet, minhas mudas de cenoura esperam. Se vier pra cá, ele carrega baldes até escurecer.','Six stones hold the bend. If the water runs to Tibbet’s bed, my carrot seedlings wait. If it comes here, he’ll haul buckets until dark.'],
      local:['npc_tibbet',bread,['Horta do templo','Temple garden'],
        ['Vou cobrir as mudas com palha. Diz ao Tibbet que agora ele pode ajudar com o pão.','I’ll mulch the seedlings. Tell Tibbet he can help with the bread now.'],
        ['Hoje deu tempo de buscar os pães pro padre. E de sentar um pouco.','Today I had time to fetch the bread for Father. And sit for a bit.']],
      trade:['npc_sylveth','item_seed_carrot',['Mudas de Sylveth','Sylveth’s seedlings'],
        ['Olha a cor dessas folhas. O frete sai da primeira venda.','Look at the colour of those leaves. First sale pays your freight.'],
        ['Fiz seis viagens. Na última, o padre pegou o outro balde sem dizer nada.','Six trips. On the last one Father took the other bucket without a word.']],
      split:['Duas medidas à mão dão às mudas tempo de pegar. Pode virar a calha pro templo.','Two measures by hand will tide the seedlings over. Turn the channel toward the temple.']},
    {key:'agua_ceia',owner:'npc_gruta',item:'item_crop_wheat',qty:1,
      title:['Antes da ceia','Before supper'],
      ask:['Um trigo e a última jarra. Faço pão pra mesa comprida ou mando a fornada pros quartos? Orlan paga a entrega. E já contou as moedas duas vezes.','One wheat and the last jug. Bread for the long table or a batch for the rooms? Orlan pays for delivery. He’s counted the coins twice.'],
      local:['npc_gruta',bread,['Mesa de Gruta','Gruta’s table'],
        ['Puxa o banco. Quem chega sozinho hoje come no meio.','Pull up a bench. Anyone arriving alone sits in the middle tonight.'],
        ['Servi fruta nos quartos. Dois hóspedes desceram pra jantar com a gente.','I served fruit upstairs. Two guests came down to eat with us.']],
      trade:['npc_orlan',bread,['Quartos de Orlan','Orlan’s rooms'],
        ['Leva enquanto tá quente. Eu estico o caldo aqui embaixo.','Take it while it’s hot. I’ll stretch the broth down here.'],
        ['Pão na porta antes de pedirem. Até o homem do seis deixou gorjeta.','Bread at the door before they asked. Even the man in six left a tip.']],
      split:['Com essa água, afino a massa. Pão de chapa pros quartos e pra mesa.','With that water I can thin the dough. Flatbread for the rooms and the table.']}
  ];
  const integrated=s=>s.adv?.fragments?.includes('water');
  const open=s=>integrated(s)&&!s.village.quests.mq_act2_05_fragment_of_memory?.done&&
    !s.village.quests.mq_act3_04_warden_of_silence?.done;
  const byKey=new Map(orders.map(o=>[o.key,o]));
  const result=(o,answer)=>tr(answer==='split'?o.split:o[answer][3]);
  const branches=['local','trade','split'];
  function valid(log,day,v){
    return !!log&&typeof log==='object'&&!Array.isArray(log)&&Object.entries(log).every(([key,r])=>
      byKey.has(key)&&r&&Number.isSafeInteger(r.start)&&r.start>=1&&r.start<=day&&
      (Object.keys(r).length===1||Object.keys(r).length===3+Number(r.heard!=null)+(r.pact?2:0)&&branches.includes(r.answer)&&
        (!r.pact||branches.includes(r.pact)&&Number.isSafeInteger(r.signed)&&r.signed<=day&&
          deals.round(v,key,r)>=r.day+7&&deals.round(v,key,r)<r.signed)&&
        (r.heard==null||Number.isSafeInteger(r.heard)&&r.heard>r.day&&r.heard<=day&&r.heard-r.day<7)&&
        Number.isSafeInteger(r.day)&&r.day>=r.start&&r.day<=day));
  }
  function destinations(o,answer){
    return answer==='split'?[o.local,o.trade]:[o[answer]];
  }
  const amount=answer=>answer==='split'?1:2;
  // Frete da conta da farinha. Reembolso pelo valor-base da entrega em qualquer rota.
  const pay=(o,answer,price)=>price(o.item)*o.qty+(answer==='trade'?12:0);
  function lot(s,shop,item){
    if(!integrated(s))return;
    for(const o of orders){
      const r=s.village.waterOrders?.[o.key];
      const answer=r?.answer&&deals.shipment(s,o.key,r);
      if(!answer)continue;
      for(const [npc,id,where] of destinations(o,answer)){
        if(shop==='shop_'+(npc==='npc_tibbet'?'corvus':npc.slice(4))&&item===id)
          return {where,extra:amount(answer),discount:answer==='local'&&!s.village.stock[shop+'/'+item]};
      }
    }
  }
  const proposals={
    agua_carroca:['Mella quer a primeira parada. Minha fila quer a mesma coisa. Onde eu descarrego amanhã?','Mella wants the first stop. So does my queue. Where do I unload tomorrow?'],
    agua_calha:['Tibbet mediu a calha três vezes. Eu medi quatro. Pra onde a gente vira a água amanhã?','Tibbet measured the channel three times. I measured it four. Which way do we turn it tomorrow?'],
    agua_ceia:['Orlan trouxe as contas. Eu trouxe a faca de pão. Como corto a próxima fornada?','Orlan brought the accounts. I brought the bread knife. How do I cut the next batch?']
  };
  function terms(o,a){
    if(a==='split')return tr(['Dividir · +1 em cada','Share · +1 each']);
    const goods=o[a][1];
    const units=goods===water?tr(['águas','water']):goods===bread?tr(['pães','loaves']):tr(['sementes','seeds']);
    return tr(o[a][2])+' · +2 '+units+(a==='local'?' · −10%':'');
  }
  function negotiate(s,area,o,r,opt,social){
    const v=s.village,node='pacto_'+o.key,prefix=area+':say:'+node;
    if(v.node!==node){
      opt(prefix,tr(['Rever a distribuição','Review the allocation']),'','',()=>{
        v.node=node;return tr(proposals[o.key]);
      });
      return false;
    }
    for(const a of branches){
      const keep=a===r.answer?tr(['Manter · ','Keep · ']):'';
      opt(prefix+'_'+a,keep+terms(o,a),'','',()=>{
        r.pact=a;r.signed=s.day;
        const peer=o.local[0]===o.owner?o.trade[0]:o.local[0];
        const included=a==='split'||o[a][0]===peer;
        social.consequence(v,o.owner,a===r.answer?1:0,1,0);
        if(peer!=='npc_tibbet'||!v.flags.tibbet_traido||v.stories?.open)
          social.consequence(v,peer,included?1:0,0,included?-1:r.answer!==a?1:0);
        return reply(s,o.owner);
      });
    }
    opt(prefix+'_later',tr(['Depois.','Later.']),'','',()=>{v.node=null;return '';});
    return true;
  }
  function reply(s,id){
    const v=s.village,o=byKey.get(v.node);
    if(v.node==='agua_retorno')return echo(s,id,true);
    if(v.node?.startsWith?.('pacto_')&&integrated(s)){
      const row=byKey.get(v.node.slice(6)),r=row&&v.waterOrders?.[row.key];
      if(row?.owner!==id)return;
      if(deals.pending(s,row.key,r))return tr(proposals[row.key]);
      if(r?.signed===s.day)return tr(['Combinado. Sete dias, a partir de amanhã.','Deal. Seven days, starting tomorrow.']);
      return;
    }
    if(!o||o.owner!==id||!integrated(s))return;
    const r=v.waterOrders?.[o.key];
    if(r?.answer)return r.day===s.day?result(o,r.answer):null;
    if(!r&&!open(s))return;
    return prompt(v,o);
  }
  function prompt(v,o){
    if(o.key==='agua_calha'&&v.flags.roseira_dupla)
      return tr(['Seis pedras e a calha vira. Tibbet já tem duas roseiras pra regar. Mando a água pra ele ou salvo primeiro as mudas de cenoura?','Six stones turn the channel. Tibbet already has two rosebushes to water. Send it his way or save the carrot seedlings first?']);
    if(o.key==='agua_carroca'&&v.chainLog.sq_renko_1?.done&&v.chainLog.sq_renko_1.choice==='pote')
      return tr(['Guarda o pano. O pote da padaria paga a pipa, mas faltam quatro tábuas pro eixo. Levo pra Mella ou atendo a fila daqui?','Put the cloth away. The bakery jar covers the barrel, but I need four pieces of wood for the axle. Mella or the queue here?']);
    if(o.key==='agua_ceia'&&v.chainLog.sq_gruta_1?.done&&v.chainLog.sq_gruta_1.choice==='peixe')
      return tr(['Nem vem com peixe. Já basta o casório da cantiga. Com um trigo e a última jarra eu faço pão pra mesa ou pros quartos. Orlan paga o frete.','No fish. One wedding song is plenty. With one wheat and the last jug I can bake for the table or the rooms. Orlan pays freight.']);
    return tr(o.ask);
  }
  function echo(s,id,replay=false){
    if(!integrated(s))return;
    const v=s.village;
    for(const o of orders){
      const r=v.waterOrders?.[o.key];
      if(!r?.answer||s.day<=r.day||s.day-r.day>=7||id===o.owner)continue;
      if(replay?r.heard!==s.day:r.heard)continue;
      if(id===o.local[0]||id===o.trade[0]){
        if(id==='npc_tibbet'&&v.flags.tibbet_traido&&!v.stories?.open)
          return tr(r.answer==='trade'?['Carreguei os baldes. Era isso que queria saber?','I carried the buckets. Is that what you wanted to know?']:['A água chegou. Agradeci à Sylveth.','The water came through. I thanked Sylveth.']);
        if(r.answer==='split')return tr([
          {agua_carroca:'A pipa veio até o forno. Disseram que você cuidou da fila.',agua_calha:'Vi a água dobrar a curva. As mudas da Sylveth também pegaram!',agua_ceia:'Devolvi a bandeja vazia. Gruta já tinha guardado um pão pra mim.'}[o.key],
          {agua_carroca:'The barrel reached the oven. They said you took care of the queue.',agua_calha:'I saw the water turn the bend. Sylveth’s seedlings took too!',agua_ceia:'I returned the tray empty. Gruta had saved me a flatbread.'}[o.key]]);
        return tr(o[r.answer][4]);
      }
    }
  }
  function offer(s,area,id,opt,{price,label,add,social}){
    if(!integrated(s))return false;
    if(echo(s,id)){
      const row=orders.find(x=>x.owner!==id&&(x.local[0]===id||x.trade[0]===id));
      opt(area+':say:agua_retorno',tr(['E a entrega de água?','How did the water delivery go?']),'','',()=>{
        s.village.waterOrders[row.key].heard=s.day;
        s.village.node='agua_retorno';
        return echo(s,id,true);
      });
    }
    const o=orders.find(x=>x.owner===id);
    if(!o)return false;
    const v=s.village,key=o.key,r=v.waterOrders?.[key],prefix=area+':say:'+key;
    if(deals.pending(s,key,r))return negotiate(s,area,o,r,opt,social);
    if(r?.answer||!r&&!open(s))return false;
    const need=o.qty+' × '+label(o.item);
    if(v.node!==key){
      opt(prefix,tr(o.title)+(r?' · '+need:''),'','',()=>{v.node=key;return reply(s,id);});
      return false;
    }
    if(!r){
      opt(prefix+'_accept',tr(['Assumir pedido','Take request'])+' · '+need,'','',()=>{
        (v.waterOrders??={})[key]={start:s.day};
        return reply(s,id);
      });
    }else for(const answer of branches){
      const split=answer==='split',gold=pay(o,answer,price);
      const target=split?tr(['Dividir · usar 2 águas','Share · use 2 water']):tr(o[answer][2])+
        (answer==='local'?tr([' · pão −10%',' · bread −10%']):tr([' · frete',' · freight']));
      const missing=s.bag[o.item]>=o.qty?'':need;
      const blocked=missing||(split&&!(s.bag[water]>=2)?'2 × '+label(water):'');
      opt(prefix+'_'+answer,target+' · +'+gold+tr([' ouro',' gold']),'',blocked,()=>{
        add(s.bag,o.item,-o.qty);
        if(split)add(s.bag,water,-2);
        s.gold+=gold;r.answer=answer;r.day=s.day;
        if(v.trackedQuest===key)v.trackedQuest=null;
        const peer=o.local[0]===id?o.trade[0]:o.local[0];
        social.consequence(v,id,answer==='local'?2:1,answer==='trade'?2:1,0);
        const helped=split||o[answer][0]===peer;
        if(peer!=='npc_tibbet'||!v.flags.tibbet_traido||v.stories?.open)
          social.consequence(v,peer,helped?2:0,helped?1:0,answer==='trade'&&!helped?1:0);
        return result(o,answer);
      });
    }
    opt(prefix+'_later',tr(['Depois.','Later.']),'','',()=>{v.node=null;return '';});
    return true;
  }
  function journal(s,matches,addEntry,objective,label,price){
    for(const o of orders){
      const r=s.village.waterOrders?.[o.key];
      if(!r||!matches(o.key))continue;
      const a=r.answer;
      let desc=a?result(o,a):prompt(s.village,o);
      if(deals.pending(s,o.key,r))desc+=tr([' Volte para negociar a distribuição.',' Come back to negotiate the allocation.']);
      if(r.pact)desc+=tr([' Acordo · ',' Agreement · '])+terms(o,r.pact)+'.';
      const service=a?destinations(o,a).map(row=>tr(row[2])+' +'+amount(a)).join(' · ')+tr([' por dia, 7 dias',' per day, 7 days'])+
        (a==='local'?tr([' · primeiro pão do dia −10%',' · first loaf each day −10%']):''):
        tr(['Primeiro pão do dia −10%, frete +12 ouro ou divisão por 2 águas. Estoque extra por 7 dias.','First loaf each day −10%, freight +12 gold or share for 2 water. Extra stock for 7 days.']);
      addEntry({id:o.key,name:tr(o.title)},{done:!!a},'personal',o.owner,desc,
        [objective(label(o.item),s.bag[o.item],o.qty,o.item)],{gold:pay(o,a,price),service});
    }
  }
  const api={valid,lot,offer,reply,journal};
  globalThis.PedidosAgua=api;
  if(typeof module!=='undefined')module.exports=api;
})();
