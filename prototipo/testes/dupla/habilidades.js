// Prévias na bancada. Nenhum slot, nível ou equipamento da partida é alterado.
globalThis.casosHabilidades=(s,b,elenco=null)=>{
  const cases=[],actors=elenco||{gurd:b};
  const catalog=Object.values(Grimorio.catalog);
  const level=Math.max(...Grimorio.data.upgradeLevels);
  cases.passivas={};
  const weapons={heavy:'weapon_hammer_steel',dual:'weapon_dagger_steel',ranged:'weapon_bow_steel'};
  function add(actor,id,skill,d,rank){
    const member=actors[actor],action=PoderesVisuais.pose(skill);
    const technique=d?.k<2?d:null;
    const grip=d?Grimorio.grip(d):skill.startsWith('skill_ranged_')?'ranged':'';
    const weapon=member?Grimorio.kits.get(member.key).weapon:weapons[grip]||
      (action.startsWith('arcana/')?'weapon_staff_oak':'weapon_sword_iron');
    if(!member&&d&&Grimorio.gripBlock({right:weapon},d,()=>true))throw Error('Empunhadura '+id);
    const ally=member&&{...member,gear:{...member.gear,id:weapon}};
    function options(dir){
      if(!ally)return HeroiEquipado.look(s.adv,{id:weapon,dir});
      // Prévia do gesto individual com a arma do kit, independente da IA.
      const opt=GrupoCampanha.equipped(null,ally,dir,'idle',null);
      opt.inHand=false;
      return opt;
    }
    function sample(dir,age){
      const opt=options(dir);
      const input={dir,age,time:age,idleTime:0,walking:false,distance:0,remaining:1,
        action,skill,technique,rank,weapon};
      if(!technique)input.pose=PersonagemAnimado.pose(input);
      const frame=HeroiEquipado.motion(opt,input);
      return {opt,frame};
    }
    // Usa o término do próprio sampler, inclusive a recuperação de cada arma.
    const fps=20;
    let frames=0;
    for(;frames<fps*5;frames++){
      const {opt}=sample('right',frames/fps);
      if(!opt.form&&!opt.gesture&&opt.action==='idle')break;
    }
    if(!frames||frames===fps*5)throw Error('Duração de gesto inválida '+actor+' '+id);
    cases.push({id,actor,frames,rank,weapon,pose:(dir,i)=>sample(dir,i/fps)});
  }
  if(!elenco){
    cases.passivas.hero=catalog.filter(d=>!d.fx).map(d=>d.id);
    for(const d of catalog)if(d.fx)add('hero',d.id,d.action,d,d.maxRank);
    for(const source of [AventuraDados.skills,AventuraDados.spells]){
      for(const id of Object.keys(source))if(!Grimorio.actions[id])add('hero',id,id);
    }
  }
  for(const [actor,member] of Object.entries(actors)){
    const kit=Grimorio.kits.get(member.key);
    cases.passivas[actor]=kit.ids.filter(id=>!Grimorio.catalog[id].fx);
    kit.ids.forEach((id,index)=>{
      const d=Grimorio.catalog[id];
      if(d.fx)add(actor,id,d.action,d,Grimorio.kitRank(level,index));
    });
  }
  return cases;
};
