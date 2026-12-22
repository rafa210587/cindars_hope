// Cada diálogo tem uma única ocorrência. Os dias gravados também determinam os vínculos.
(() => {
  'use strict';
  const texts=globalThis.FalasEncontros||require('./encontros-falas.js');
  const network=globalThis.RelacoesMoradores||require('./relacoes-moradores.js');
  const data=globalThis.AldeiaDados||require('./aldeia-dados.js');
  const scenes=[];
  function add(id,phase,hour,place,pt,en,route){
    const cast=[...new Set(texts[id].lines.map(line=>line[0]))];
    const present=id==='ingressos'?['npc_gruta']:cast;
    const pairs=[];
    for(const [i,a] of present.entries())for(const b of present.slice(i+1)){
      if(network.sente(a,b).length||network.sente(b,a).length)pairs.push([a,b]);
    }
    scenes.push({id,phase,hour,place,where:[pt,en],route,cast,present,pairs});
  }
  add('sementes',0,11,'town','Banca de Sylveth','Sylveth’s stall','npc_sylveth');
  add('correia',0,8,'House_Residential_3','Oficina de Mirela','Mirela’s workshop');
  add('martelos',0,16,'House_Blacksmith','Forja','Forge');
  add('xicaras',0,19,'House_Temple','Sacristia','Sacristy');
  add('farinha',1,8,'House_Bakery','Padaria','Bakery');
  add('parede',1,8,'House_AnimalYard','Estábulo','Stable');
  add('camas',1,8,'House_Inn','Hospedaria','Inn');
  add('mares',1,7,'town','Cais','Docks','npc_sael');
  add('turno',1,7,'House_Residential_4','Enfermaria de Savra','Savra’s infirmary');
  add('ponte',1,15,'town','Estrada','Road','npc_zrix');
  add('copia',2,22,'town','Mercado noturno','Night market','npc_yael');
  add('nomes',2,8,'House_Tovin','Cozinha de Tovin','Tovin’s kitchen');
  add('pedra',2,10,'town','Cemitério','Cemetery','npc_tibbet');
  add('ingressos',2,20,'House_Inn','Lembrança de um ensaio','A rehearsal remembered');

  add('badalo',0,8,'House_Temple','Torre do sino','Bell tower');
  add('arreio',0,7,'House_AnimalYard','Estábulo','Stable');
  add('dobra',0,8,'House_Tovin','Mesa de Tovin','Tovin’s desk');
  add('travesseiro',1,7,'House_Inn','Hospedaria','Inn');

  // Uma decisão concluída permanece válida nos atos seguintes. Cada versão deixa seu próprio vestígio.
  function branches(request,choices,minPhase,hour,place,pt,en){
    for(const [choice,id] of Object.entries(choices)){
      add(id,minPhase,hour,place,pt,en);
      Object.assign(scenes.at(-1),{request,choice});
    }
  }
  branches('sq_brumdar_3',{credito:'janela',guardar:'bainha'},1,8,'House_Blacksmith','Forja','Forge');
  branches('sq_eiran_3',{soltar:'tigela',ficar:'assobio'},1,8,'House_AnimalYard','Estábulo','Stable');
  branches('trust_npc_hess_2',{curta:'reserva',longa:'ponto'},0,8,'House_Inn','Salão da estalagem','Inn hall');
  branches('sq_tovin_2',{assinar:'margem',selar:'lacre'},1,19,'House_Tovin','Mesa de Tovin','Tovin’s desk');

  const city=globalThis.RepercussoesCidade||require('./repercussoes-cidade.js');
  city.register(texts,(id,row,answer)=>{
    add(id,0,row.hour,row.place,...row.where,row.route);
    Object.assign(scenes.at(-1),{story:row,answer});
  });

  const square=globalThis.PracaBrasa||require('./praca-brasa.js');
  for(const row of square.scenes){
    texts[row.id]={lines:row.lines,after:row.after};
    const shade=row.route==='sombra';
    add(row.id,shade?0:1,row.hour,'town',shade?'Banco dos girassóis':'Bicas da praça',shade?'Sunflower bench':'Square fountain',row.route);
    scenes.at(-1).square=row;
  }
  const districts=globalThis.BairrosBrasa||require('./bairros-brasa.js');
  for(const row of districts.scenes){
    texts[row.id]={lines:row.lines,after:row.after};
    add(row.id,row.water?1:0,row.hour,row.place,...row.where);
    scenes.at(-1).district=row;
  }
  const agreements=globalThis.AcordosAgua||require('./acordos-agua.js');
  for(const row of agreements.scenes){
    texts[row.id]={lines:row.lines,after:row.after};
    add(row.id,row.stage==='prata'?1:2,row.hour,row.place,...row.title,row.route);
    scenes.at(-1).agreement=row;
  }
  const memories=globalThis.MemoriaMoradores||require('./memoria-moradores.js');
  for(const row of memories.scenes){
    const {arc,id,lines,after}=row;
    texts[id]={lines,after};
    add(id,1,arc.hour,arc.place,...arc.title,arc.place==='town'?arc.a:undefined);
    const q=scenes.at(-1);
    q.memory=row;
    // Um vínculo descoberto na cena não deve anunciar uma chegada no catálogo inicial.
    if(!q.pairs.length)q.pairs.push([arc.a,arc.b]);
  }
  const life=globalThis.VidaMoradores||require('./vida-moradores.js');
  for(const row of life.scenes){
    texts[row.id]={lines:row.lines,after:row.after};
    add(row.id,2,row.hour,row.place,...row.title);
    const q=scenes.at(-1);q.life=row;
    if(!q.pairs.length)q.pairs.push(q.present.slice());
  }
  function phase(v){
    const done=id=>v.quests?.[id]?.done;
    if(done('mq_act3_04_warden_of_silence')||done('mq_act3_05_fragment_of_life'))return 2;
    if(!done('mq_act1_05_fragmento_da_agua')&&!done('mq_act2_05_fragment_of_memory'))return 0;
    return v.chainLog?.sq_thalindra_3?.done?2:1;
  }
  const mourning=q=>q.id==='pedra'||q.id==='ingressos';
  const loss=v=>v.quests?.mq_act3_05_fragment_of_life?.done&&v.flags?.liora_morta===true;
  const absent=(v,id)=>id==='npc_corvus'?!!v?.continuity?.book:id==='npc_pip'?!!v?.flags?.pip_morto:(id==='npc_liora'&&!!v&&!!loss(v))||life.absent(v,id);
  function eligible(s,q){
    const v=s.village;
    if(q.present.some(id=>absent(v,id)))return false;
    if(q.life)return life.eligible(s,q.life);
    if(q.memory)return memories.eligible(s,q.memory);
    if(q.agreement)return agreements.eligible(s,q.agreement);
    if(q.district)return phase(v)<2&&!v.quests?.mq_act2_05_fragment_of_memory?.done&&districts.eligible(s,q.district);
    if(q.square)return phase(v)<2&&!v.quests?.mq_act2_05_fragment_of_memory?.done&&square.eligible(s,q.square);
    if(q.id==='correia'&&(v.chainLog?.trust_npc_hess_2?.done||v.chainLog?.sq_mirela_2?.done))return false;
    if(q.story)return v.quests?.[q.story.gate]?.done&&city.outcome(s,q.story)===q.answer;
    if(q.request){
      const entry=v.chainLog?.[q.request];
      return phase(v)>=q.phase&&entry?.done&&entry.choice===q.choice;
    }
    return q.phase===phase(v)&&(!mourning(q)||loss(v));
  }
  function valid(log,day,v){
    return !!log&&typeof log==='object'&&!Array.isArray(log)&&
      Object.entries(log).every(([key,d])=>scenes.some(q=>q.id===key)&&Number.isSafeInteger(d)&&d>0&&d<=day)&&
      new Set(Object.values(log)).size===Object.keys(log).length&&(!v||agreements.consistent(v));
  }
  // A ordem não consome o sorteio do combate nem muda ao reabrir a partida.
  function schedule(s,routines){
    const v=s.village,log=v.encounters||{};
    if(data.festivals[(s.day-1)%112+1]||Object.values(log).includes(s.day))return null;
    let n=Math.imul((v.treeSeed||0)^s.day,0x9e3779b1);
    n=(n^(n>>>16))>>>0;
    const quiet=s.day>1&&n<0x70000000;
    const candidates=scenes.filter(q=>{
      if((!q.memory&&!q.life&&quiet!==!!(q.square||q.district||q.agreement))||(s.day===1&&q.hour<=8))return false;
      if(log[q.id]||!eligible(s,q)||(!q.story&&!q.pairs.length&&q.present.length>1))return false;
      if(q.route&&['Chuva','Tempestade'].includes(v.weather))return false;
      const at={...s,hour:q.hour};
      return q.present.every(id=>{
        const p=routines.basePlan(at,id);
        if(p.place==='farm'||p.route==='festival'||v.party?.includes(id))return false;
        if((q.district||q.agreement||q.memory||q.life)&&(v.activeCounter===id||v.visitor===id||p.route!==id))return false;
        if(q.square&&(p.place!=='town'||v.activeCounter===id||v.visitor===id||p.stage||
          p.route!==id&&!square.paths[p.route]))return false;
        if(p.activity==='sleep')return q.id==='copia'&&id==='npc_thalindra';
        return p.place===q.place||(!p.stage&&!(data.people[id].shop&&routines.open(at,id)));
      });
    });
    // Nos intervalos da agenda, os encontros da praça já previstos mantêm sua data.
    const outdoor=candidates.filter(q=>q.square);
    const disputes=candidates.filter(q=>q.agreement);
    // Em dia regular só usar lacunas. Dar retorno aos conselhos antes de abrir outra história.
    const regular=quiet?[]:candidates.filter(q=>!q.memory&&!q.life);
    const advised=candidates.filter(q=>q.memory?.path&&q.memory.path!=='alone');
    const pool=[regular,outdoor,disputes,advised].find(rows=>rows.length)||candidates;
    return pool.length?pool[n%pool.length]:null;
  }
  function advance(s,from,to,routines){
    if(to<=from||Math.floor(to)===Math.floor(from))return;
    const q=schedule(s,routines);
    if(q&&from<q.hour&&to>=q.hour)(s.village.encounters??={})[q.id]=s.day;
  }
  function active(s){
    const log=s.village?.encounters;
    // A fase escolhe a cena na abertura. Concluir uma missão não interrompe uma fala em curso.
    return log&&scenes.find(q=>log[q.id]===s.day&&s.hour>=q.hour&&s.hour<q.hour+1&&(!mourning(q)||loss(s.village))&&
      !q.present.some(id=>absent(s.village,id)));
  }
  function lines(s,q){
    if(q.life)return life.lines(s.village,q.life);
    if(q.memory)return memories.lines(s.village,q.memory);
    return q.district?districts.dialogue(s.village,q.district):texts[q.id].lines;
  }
  function bond(s,a,b){
    return scenes.filter(q=>s.village.encounters?.[q.id]&&q.pairs.some(pair=>pair.includes(a)&&pair.includes(b)&&a!==b)).length;
  }
  function traces(s,place,npc){
    const log=s.village.encounters||{},result=city.traces(s,place,npc);
    for(const q of scenes){
      const day=log[q.id];
      if(!day||q.place!==place||npc&&!q.present.includes(npc)||day===s.day&&s.hour<q.hour+1)continue;
      if((mourning(q)||q.story)&&!eligible(s,q))continue;
      const text=texts[q.id];
      result.push({day,where:q.where,note:text.week&&s.day-day>=7?text.week:text.after});
    }
    return result.sort((a,b)=>b.day-a.day);
  }
  const api={city,square,districts,memories,life,phase,schedule,advance,active,lines,bond,traces,valid,scenes,loss,absent};
  globalThis.EncontrosMoradores=api;
  if(typeof module!=='undefined')module.exports=api;
})();
