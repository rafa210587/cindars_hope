// Dias absolutos, inclusive depois da virada do ano. A conclusão tardia desloca o próximo prazo.
(()=>{
  'use strict';
  const stages=[
    [20,'Água','Water','mq_act1_04_guardiao_da_agua','mq_act1_05_fragmento_da_agua'],
    [50,'Memória','Memory','mq_act2_04_gate_of_frost','mq_act2_05_fragment_of_memory'],
    [75,'Vida','Life','mq_act3_01_blackstone_ledger','mq_act3_05_fragment_of_life'],
    [95,'Crise familiar','Family crisis','mq_act4_02_the_jailer','mq_act4_03_vel_karaum']
  ];
  const tr=(pt,en)=>globalThis.Idioma?.atual()==='en'?en:pt;
  const completed=(s,id)=>s.village.quests[id]?.done;
  function due(s,i){
    const last=s.village.quests[i?stages[i-1][4]:'mq_act1_00']?.finishedDay;
    return Math.max(1+28*i,last||1)+28;
  }
  function phase(s){
    const i=stages.findIndex(row=>!completed(s,row[4]));
    return i<0?4:i;
  }
  function migrate(s){
    const v=s.village,a=s.adv;
    if(v.legacyDepth!=null)return;
    // Somente partidas anteriores ao calendário. Nenhum andar ou marco é criado aqui.
    v.legacyDepth=Math.max(0,...(a?.checkpoints||[]),s.scene==='cave'?a?.floor||0:0,
      ...Object.values(a?.visited||{}).map(f=>f.depth||0));
    for(const [floor,fragment,boss] of [[20,'water','enemy_fungal_patriarch'],[50,'memory','enemy_cindershard_wyrm']]){
      if(v.legacyDepth>=floor&&a?.kills?.[boss]&&!a.fragments.includes(fragment)&&!a.carried.includes(fragment))
        a.carried.push(fragment);
    }
  }
  function wait(s,i){
    const [floor]=stages[i],n=due(s,i)-s.day;
    if(n<=0||s.village.legacyDepth>=floor)return '';
    return tr('Andar '+floor+' · dia '+due(s,i)+' · '+n+(n===1?' dia restante':' dias restantes'),
      'Floor '+floor+' · day '+due(s,i)+' · '+n+(n===1?' day left':' days left'));
  }
  function suggestion(s,i){
    const v=s.village;
    if(i===0&&s.adv.pick<3)return tr('Prepare a picareta na oficina. Guarde cobre e ferro para as melhorias.','Upgrade your pick at the workshop. Save copper and iron for the upgrades.');
    if(i===0)return tr('A picareta está pronta. Veja os pedidos dos moradores ou prepare a próxima safra.','Your pick is ready. Check local requests or prepare your next crop.');
    if(i===1)return tr('Volte ao mercado ou visite a taverna. Confira os convites no calendário.','Visit the market or tavern. Check your calendar for invitations.');
    if(i===2)return tr('Revise os registros no Arquivo ou prepare poções para a descida.','Review records at the Archive or prepare potions for the descent.');
    const help=globalThis.VidaMoradores?.progress(s);
    return help?help.split('\n').slice(0,2).join(' · '):tr('Confira os pedidos na cidade e repare seu equipamento.','Check requests in town and repair your gear.');
  }
  function block(s,destination){
    const v=s.village;
    if(!v?.quests||destination<=s.adv.floor||destination<=v.legacyDepth)return '';
    const need=id=>{
      if(completed(s,id))return '';
      const story=globalThis.AldeiaDados.story;
      const gate=story.findIndex(q=>q.id===id);
      const name=story.slice(0,gate+1).find(q=>!completed(s,q.id)).name;
      return tr('Conclua “'+name+'”','Complete “'+(globalThis.Idioma?.texto(name)||name)+'”');
    };
    if(destination>60&&!completed(s,'mq_act3_04_warden_of_silence'))return need('mq_act3_04_warden_of_silence');
    for(const [i,[floor,,,prior,end]] of stages.entries()){
      if(destination<floor)break;
      // Confira a passagem que a viagem cruza, sem impedir circulação no trecho já aberto.
      const last=floor===75?80:floor;
      if(s.adv.floor>last)continue;
      if(completed(s,end))continue;
      const missing=need(prior),time=wait(s,i);
      const reason=[missing,time,!missing&&time&&suggestion(s,i)].filter(Boolean).join(' · ');
      if(reason)return reason;
      // Permitir o retorno ao setor mesmo antes de integrar a Vida.
      if(destination>last)return need(end);
    }
    return '';
  }
  function status(s){
    const i=phase(s);
    if(i===4)return tr('Ato IV · Esperança · andares 100–101','Act IV · Hope · floors 100–101');
    const [floor,pt,en]=stages[i];
    const prefix=['I','II','III','III'][i]+' · '+tr(pt,en)+' · ';
    return prefix+(wait(s,i)||tr('Andar '+floor+' · estação cumprida','Floor '+floor+' · season complete'));
  }
  const api={stages,due,phase,migrate,wait,block,status,suggestion};
  globalThis.RitmoCampanha=api;
  if(typeof module!=='undefined')module.exports=api;
})();
