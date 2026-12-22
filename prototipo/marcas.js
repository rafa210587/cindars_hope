/* GodMarkCatalog, GodMarkService e GodMarkCaveResolver; efeitos consultados pelos domínios. */
(() => {
  'use strict';
  const rows=[
    ['finan_coin','Moeda Enterrada','Finan','cave','GoldFindPercent',.05,'Ouro encontrado',1,100],
    ['thoren_anvil','Bigorna Fria','Thoren','cave','DurabilityLossReductionPercent',.05,'Redução do desgaste',41,55],
    ['kaand_stone','Pedra do Desafio','Kaand','cave','DamageDealtAndTakenPercent',.03,'Dano causado e recebido',41,85],
    ['nyx_pool','Poço Sem Lua','Nyx','cave','SecretItemChancePercent',.05,'Chance de item secreto',71,85],
    ['tandra_root','Raiz Trançada','Tandra','cave','BeastDropPercent',.05,'Chance de obter uma parte de fera',11,25],
    ['thandra_niche','Nicho da Colheita','Thandra','farm','TomorrowSilverPercent',.02,'Prata das remessas de amanhã'],
    ['kanthor_oath','Pedra de Juramento','Kanthor','town','BlockStabilityPercent',.02,'Estabilidade da guarda'],
    ['merithus_seal','Selo de Merithus','Merithus','town','ShippingValuePercent',.02,'Valor das remessas de hoje'],
    ['alihana_mirror','Espelho de Alihana','Alihana','farm','RareSeedChancePercent',.05,'Chance de semente rara e sonho-pista'],
    ['senya_mast','Mastro de Senya','Senya','town','MagicXpPercent',.05,'Experiência de magia'],
    ['anya_waters','As Três Águas','Anya','sacred','None',0,'Memória dos guardiões']
  ];
  const catalog=Object.fromEntries(rows.map(([id,name,god,location,effect,value,label,min=0,max=0])=>{
    id='mark_'+id;return [id,{id,name,god,location,effect,value,label,min,max}];
  }));
  const festivalDays=new Set([7,21,42,56,63,77,98,112]);
  function init(s){
    const m=s.marks??={prayers:{},discovered:{},samples:{},memories:[]};
    const soul=m.samples?.soul;
    if(soul?.closed&&['protect','seal','use'].includes(soul.result))soul.result='contained';
    return m;
  }
  function hash(str){
    let n=2166136261;
    for(let i=0;i<str.length;i++)n=Math.imul(n^str.charCodeAt(i),16777619);
    return n===-2147483648?0:n>>>0;
  }
  function caveMark(seed,floor){
    if(floor<1||hash('god_mark|presence|'+seed+'|'+floor)%6!==0)return null;
    const marks=Object.values(catalog).filter(d=>d.location==='cave'&&d.min<=floor&&floor<=d.max).sort((a,b)=>a.id<b.id?-1:1);
    return marks.length?marks[hash('god_mark|pick|'+seed+'|'+floor)%marks.length]:null;
  }
  const localCave=s=>caveMark((s.adv?.world??0)+'|'+(s.adv?.run??1),s.adv?.floor??1);
  function available(s,area){
    if((area==='mine'||area==='marks')&&s.scene==='cave')return [localCave(s)].filter(Boolean);
    if((area==='shrine'||area==='marks')&&['farm','town'].includes(s.scene)){
      return Object.values(catalog).filter(d=>d.location===s.scene||d.location==='sacred'&&['farm','town'].includes(s.scene));
    }
    const station={water:'mark_alihana_mirror',plots:'mark_thandra_niche',shipping:'mark_merithus_seal',market:'mark_merithus_seal',quests:'mark_senya_mast'};
    const mark=catalog[station[area]];
    return mark&&mark.location===s.scene?[mark]:[];
  }
  function future(d){return d.effect==='TomorrowSilverPercent'?1:0;}
  function modifier(s,effect,relic){
    const d=Object.values(catalog).find(m=>m.effect===effect&&m.value>0);
    if(!d||s.marks?.prayers[d.id]?.activeDay!==s.day&&s.marks?.prayers[d.id]?.previousActiveDay!==s.day)return 0;
    return relic?.god===d.god&&relic.effect===effect?Math.max(d.value,relic.value||0):d.value;
  }
  function cropIds(s){return Object.keys(s.bag||{}).filter(id=>id.startsWith('item_crop_')&&s.bag[id]>0).sort();}
  function blocked(s,d,crop){
    if(d.effect==='None')return '';
    if(s.marks?.prayers[d.id]?.day===s.day)return 'Você já orou nesta marca hoje.';
    const seasonDay=1+(s.day-1)%28,yearDay=1+(s.day-1)%112,night=s.hour>=18||s.hour<6;
    if(d.god==='Nyx'&&!night)return 'Volte à noite.';
    if(d.god==='Alihana'&&(!night||seasonDay!==7))return 'Volte na noite do dia 7 da estação.';
    if(d.god==='Senya'&&seasonDay!==14&&!festivalDays.has(yearDay))return 'Disponível no dia 14 da estação ou em um festival.';
    if(d.god==='Thandra'&&!cropIds(s).includes(crop))return 'Requer uma unidade de uma colheita.';
    return '';
  }
  function prayerRows(s,area){
    const out=[];
    for(const d of available(s,area)){
      const crops=d.god==='Thandra'?cropIds(s):[];
      for(const crop of crops.length?crops:[null]){
        const label=crop?'Oferecer '+(globalThis.Aldeia?.label(crop)||crop.replace('item_crop_',''))+' a Thandra':
          (d.god==='Anya'?'Recordar · ':'Orar · ')+d.name;
        out.push({id:'mark:pray:'+d.id+(crop?':'+crop:''),label,
          detail:d.god+(d.value?' · '+d.label+' +'+Math.round(100*d.value)+'%':' · '+d.label),disabled:blocked(s,d,crop)});
      }
    }
    return out;
  }
  const exposures=[
    {id:'forget',act:1,level:1,label:'Lapsos de memória',threat:'MinorForgetfulness',method:'minor'},
    {id:'turbid',act:2,level:15,label:'Água turva',threat:'WaterTurbid',method:'minor'},
    {id:'living',act:3,level:30,label:'Água Viva corrompida',threat:'LivingWaterCorruption',method:'advanced'},
    {id:'soul',act:3,level:75,label:'Drenagem da alma',threat:'SoulDrain',method:'ritual'},
    {id:'final',act:4,level:100,label:'Convergência final',threat:'FinalConvergence',method:'ending'}
  ];
  function threatActions(s,area){
    const m=init(s),a=s.adv||{},out=[];
    const row=(id,label,detail,disabled='')=>out.push({id:'mark:'+id,label,detail,disabled});
    if(area==='mine'&&s.scene==='cave'){
      const d=exposures.filter(e=>(a.chapter||1)>=e.act&&(a.floor||1)>=e.level&&!m.samples[e.id]).at(-1);
      if(d)row('observe:'+d.id,'Examinar · '+d.label,'Registrar o vestígio para investigação na Fonte.');
    }
    if(area==='shrine'&&['farm','town'].includes(s.scene)){
      for(const d of exposures){
        const sample=m.samples[d.id];if(!sample||sample.closed)continue;
        const has=id=>a.fragments?.includes(id);
        if(d.method==='minor')row('purify:'+d.id,'Purificação menor · '+d.label,'Usar a Água na Fonte',has('water')?'':'Integre o Fragmento da Água.');
        else if(d.method==='advanced')row('purify:'+d.id,'Purificação avançada · '+d.label,'Conter a água corrompida',has('life')?'':'Integre o Fragmento da Vida.');
        else if(d.method==='ritual')row('contain:'+d.id,'Realizar ritual de contenção','Conter a exposição; a drenagem deixa uma cicatriz.',has('life')&&has('memory')?'':'Requer os fragmentos da Vida e da Memória.');
        else row('contain:'+d.id,'Registrar o desfecho da convergência','A decisão final determina o destino desta ameaça.',a.ending?'':'Escolha o destino da Fonte.');
      }
      if((a.chapter||1)>=2&&m.samples.forget&&!m.memories.includes('interpreted')){
        row('memory:interpreted','Interpretar o Arco da Memória','Vaelrion relaciona os indícios de Cindar e Elyndor.');
      }
      if((a.chapter||1)>=3&&m.samples.living&&!m.memories.includes('blackstone')){
        row('memory:blackstone','Investigar a Pedra Negra','Compare as remessas de pedra com os turnos da Fonte.');
      }
    }
    return out;
  }
  function actions(s,area){
    return [...prayerRows(s,area),...threatActions(s,area)];
  }
  function act(s,id){
    if(typeof id!=='string'||!id.startsWith('mark:'))return null;
    const [,verb,key,crop]=id.split(':'),m=init(s);
    if(verb==='pray'){
      const d=catalog[key],area=s.scene==='cave'?'mine':'shrine';
      if(!d||!available(s,area).includes(d))return 'Esta marca fica em outro local.';
      const reason=blocked(s,d,crop);if(reason)return reason;
      if(d.god==='Thandra'&&--s.bag[crop]===0)delete s.bag[crop];
      m.discovered[key]=true;
      if(d.god==='Anya')return 'As Três Águas guardam a memória de Anya. Você permanece um instante em silêncio.';
      const previous=m.prayers[key];
      m.prayers[key]={day:s.day,activeDay:s.day+future(d),previousActiveDay:previous?.activeDay??0};
      if(d.god==='Alihana'&&!m.memories.includes('dream')){
        m.memories.push('dream');m.dreamPending=true;
      }
      return d.name+' · '+d.label+' +'+Math.round(d.value*100)+'%.';
    }
    const matches=threatActions(s,s.scene==='cave'?'mine':'shrine').find(r=>r.id===id);
    if(!matches)return 'Nenhum vestígio disponível nesta etapa.';
    if(matches.disabled)return matches.disabled;
    if(verb==='observe'){
      m.samples[key]={day:s.day,floor:s.adv.floor,closed:false};return 'Vestígio registrado. Consulte a Fonte de Anya.';
    }
    if(verb==='memory'){m.memories.push(key);return matches.detail;}
    m.samples[key].closed=true;m.samples[key].result=key==='final'?s.adv.ending:verb==='purify'?'purified':'contained';
    return verb==='purify'?'A exposição foi purificada.':'O registro de contenção foi guardado.';
  }
  function info(s,area){
    if(!['shrine','calendar','character','mine'].includes(area))return [];
    const m=init(s),out=[];
    if(area==='shrine'||area==='character'){
      for(const d of Object.values(catalog)){
        if(modifier(s,d.effect)>0)out.push(d.name+' · '+d.label+' +'+Math.round(100*d.value)+'% hoje.');
        else if(m.prayers[d.id]?.activeDay===s.day+1)out.push(d.name+' · a oferenda fará efeito amanhã.');
      }
      if(!m.dreamPending&&m.memories.includes('dream'))out.push('Sonho de Alihana · ao acordar, você se lembra de sementes entre as raízes do bosque.');
    }
    if(area==='shrine')for(const d of exposures)if(m.samples[d.id]){
      out.push(d.label+' · andar '+m.samples[d.id].floor+' · '+({purified:'purificada',contained:'contida',protect:'protegida',seal:'selada',use:'usada'}[m.samples[d.id].result]||'em investigação'));
    }
    if(area==='calendar'){
      const d=1+(s.day-1)%28;
      if(d===7)out.push('Alihana · o espelho desperta à noite no lago.');
      if(d===14||festivalDays.has(1+(s.day-1)%112))out.push('Senya · o mastro aceita orações na cidade.');
    }
    return out;
  }
  const scenarios={
    'mark-offer':['Oferenda da colheita','shrine'],'mark-moon':['Noite de Alihana','shrine'],
    'mark-town':['Festival e oração de Senya','shrine'],'mark-depth':['Poço Sem Lua de Nyx','mine'],
    'mark-threat':['Água Viva corrompida','shrine']
  };
  function preset(s,id){
    if(!scenarios[id])return false;
    const m=init(s);m.prayers={};s.scene='farm';s.x=.167;s.y=.43;
    if(id==='mark-offer'){s.bag.item_crop_wheat=(s.bag.item_crop_wheat||0)+2;}
    if(id==='mark-moon'){s.day=7;s.hour=21;}
    if(id==='mark-town'){s.scene='town';s.day=14;s.hour=11;s.x=.356;s.y=.301;}
    if(id==='mark-depth'){
      globalThis.Aventura?.init(s);s.scene='cave';s.hour=22;
      // Seleciona uma seed que já produz Nyx segundo o resolver, sem forçar a Marca do andar.
      for(let seed=1;seed<1000;seed++){
        const floor=Array.from({length:15},(_,i)=>i+71).find(f=>caveMark(seed+'|1',f)?.god==='Nyx');
        if(floor){s.adv.world=seed;s.adv.run=1;s.adv.floor=floor;s.adv.visited={};break;}
      }
      s.x=.5;s.y=.6;
    }
    if(id==='mark-threat'){
      globalThis.Aventura?.init(s);s.adv.chapter=4;s.adv.fragments=['water','memory','life'];
      m.samples.living={day:s.day,floor:75,closed:false};
    }
    return true;
  }
  const api={init,actions,act,info,catalog,caveMark,currentCaveMark:localCave,modifier,
    presets:Object.entries(scenarios).map(([id,[name]])=>[id,name]),preset,presetArea:id=>scenarios[id]?.[1]};
  globalThis.Marcas=api;if(typeof module!=='undefined')module.exports=api;
})();
