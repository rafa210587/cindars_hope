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
  function block(s,destination){
    const v=s.village;
    if(!v?.quests||destination<=s.adv.floor||destination<=v.legacyDepth)return '';
    const need=id=>{
      if(completed(s,id))return '';
      const name=globalThis.AldeiaDados.story.find(q=>q.id===id).name;
      return tr('Conclua “'+name+'”','Complete “'+(globalThis.Idioma?.texto(name)||name)+'”');
    };
    if(destination>60&&!completed(s,'mq_act3_04_warden_of_silence'))return need('mq_act3_04_warden_of_silence');
    for(const [i,[floor,,,prior,end]] of stages.entries()){
      if(destination<floor)break;
      // Confira a passagem que a viagem cruza, sem impedir circulação no trecho já aberto.
      const last=floor===75?80:floor;
      if(s.adv.floor>last)continue;
      if(completed(s,end))continue;
      const reason=[need(prior),wait(s,i)].filter(Boolean).join(' · ');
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
  const api={stages,due,phase,migrate,wait,block,status};
  globalThis.RitmoCampanha=api;
  if(typeof module!=='undefined')module.exports=api;
})();
