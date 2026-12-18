/* Composição de primeira visita. As coordenadas persistidas seguem a escala dos atores. */
(()=>{
  'use strict';
  const W=1536,H=1024;
  const habitats={
    stone:['rubble','tracks'],fungal:['growth','growth'],ice:['rubble','tracks'],
    fire:['rubble','rubble'],ruins:['rubble','tracks'],abyss:['tracks','rubble'],
    core:['growth','growth'],gate:['tracks','rubble'],archive:['rubble','tracks']
  };
  const dist=(p,q)=>Math.hypot((p.x-q.x)*W,(p.y-q.y)*H);
  function visible(mine,a,b){
    const x=a.x*W,y=a.y*H,dx=(b.x-a.x)*W,dy=(b.y-a.y)*H;
    const steps=Math.max(1,Math.ceil(Math.hypot(dx,dy)/(mine.cell*.25)));
    for(let i=0;i<=steps;i++){
      const t=i/steps;
      if(mine.rows[Math.floor((y+dy*t)/mine.cell)]?.[Math.floor((x+dx*t)/mine.cell)]!=='.')return false;
    }
    return true;
  }
  function plan(mine,noise){
    const rooms=mine.chambers.map(([x,y])=>({x:x/W,y:y/H}));
    const zones=[],refuges=[{x:.17,y:.8},{x:.84,y:.23},{x:.5,y:.6},{x:.12,y:.86}];
    // Os pesos da semente desempatarão os salões, mas as chegadas e o espaço
    // entre encontros já ocupados contam mais que um bom sorteio.
    const overlook={x:mine.overlook[0]/W,y:mine.overlook[1]/H};
    for(const [i,role] of ['cache','hazard','lair','lair','quiet'].entries()){
      let best,score=-Infinity;
      for(const [j,p] of rooms.entries()){
        if(zones.some(z=>z.x===p.x&&z.y===p.y))continue;
        if(mine.theme==='ice'&&((j===1&&i!==2)||(j===8&&i!==4)))continue;
        const sep=Math.min(...refuges.map(q=>dist(p,q)),...zones.map(q=>dist(p,q)));
        const track=Math.min(...mine.rail.map(([x,y])=>Math.hypot(x-p.x*W,y-p.y*H)));
        let value=Math.min(sep,320)+noise(j,410+i)*130;
        if(role==='cache')value+=Math.min(track,380)*.85;
        if(mine.theme==='ice'&&((j===1&&i===2)||(j===8&&i===4)))value+=2000;
        if((mine.theme==='abyss'||mine.theme==='fire')&&i===3&&!visible(mine,p,zones[2]))value+=700;
        if((mine.theme==='gate'||mine.theme==='archive')&&dist(p,overlook)<200)value-=640;
        if(value>score){best=p;score=value;}
      }
      zones.push({role,...best});
    }
    const patrolRooms=[zones[2],zones[3],zones[1]];
    for(const p of rooms){
      if(refuges.some(q=>dist(p,q)<185)||zones.some(q=>dist(p,q)<112))continue;
      if((mine.theme==='gate'||mine.theme==='archive')&&dist(p,overlook)<220)continue;
      patrolRooms.push(p);
    }
    return {zones,patrolRooms,trap:noise(85,440)>.22?{}:null,details:[]};
  }
  // Roster de Vaalara. As formações só entram se todos os membros forem
  // nativos da galeria e do nível sorteados. Não importam espécies ausentes.
  const formations=[
    {goblin_grashnaar_scavenger:[4,6],kobold_scout:[2,4]},
    {mossling:[3,5],blackroot_sprout:[3,5],cave_mite:[2,4]},
    {grimfang_packleader:[1,1],stone_rat:[3,5]},
    {orc_grunt:[3,4],orc_drummer:[1,1]},
    {goblin_urudakh_trapper:[2,4],thorn_archer:[3,5]},
    {goblin_shredder:[2,4],goblin_shaman:[1,1]},
    {orc_nyx_stalker:[2,4],nyx_moth:[4,8]},
    {duergar_frostdelver:[4,6],duergar_shieldbreaker:[1,2],frost_gnawer:[2,3]},
    {icebound_sentinel:[1,3],cold_cult_acolyte:[2,4],glassbone:[2,4]},
    {ember_tick:[8,12],ash_crawler:[3,5]},
    {orc_kaand_berserker:[2,3],orc_kaand_ashcaller:[1,2],ash_crawler:[3,5]},
    {gnome_gem_madcap:[2,4],gnomorin_rune_tinker:[3,5],rune_shard:[3,5]},
    {puzzle_golem:[1,1],mirror_adept:[1,2],clockwork_guard:[3,5]},
    {drow_shadowblade:[2,4],drow_arcane_adept:[1,2],drow_shadow_warden:[1,1]},
    {drow_shadowblade:[2,3],draconic_wyrmling:[1,2]},
    {corrupted_bone_knight:[2,3],corrupted_lich_shard:[1,1]},
    {ninrorin_void_knight:[2,3],ninrorin_void_acolyte:[1,2]},
    // Pedra. Sentinelas seguram o corredor para os batedores. Enxames
    // menores partilham o abrigo com uma criatura maior.
    {kobold_sentry:[1,2],kobold_scout:[2,3]},
    {bandit_scavenger:[2,3],goblin_grashnaar_scavenger:[2,3]},
    {roost_cave_bat:[1,2],cave_bat:[3,5]},
    {mossling:[2,3],blackroot_sprout:[2,3]},
    {stone_rat:[2,3],cave_mite:[3,5]},
    // Fungos. O xamã prende os alvos para as armadilhas e os retalhadores.
    {goblin_shredder:[2,3],goblin_urudakh_trapper:[1,2],goblin_shaman:[1,1]},
    {orc_grunt:[2,3],orc_nyx_stalker:[1,2],orc_drummer:[1,1]},
    {mycelial_warden:[1,1],mycobulwark:[1,2],fungal_spreader:[1,2]},
    {mycobulwark:[1,2],spore_imp:[2,3]},
    {rootsnare:[1,1],thorn_archer:[2,3]},
    {kobold_trapmaster:[1,1],goblin_urudakh_trapper:[2,3]},
    // Gelo. Um pregador com sua guarda morta ou uma frente de zelotes.
    {frostbound_revenant:[1,2],glassbone:[2,3],coldcult_preacher:[1,1]},
    {cultist_zealot:[2,3],cold_cult_acolyte:[1,2],coldcult_preacher:[1,1]},
    {veilkin_iceblade:[1,2],veilkin_skirmisher:[2,3]},
    {icebound_sentinel:[1,1],frost_wailer:[2,3]},
    {duergar_shieldbreaker:[1,1],duergar_frostdelver:[2,4]},
    // Forja. Escolta contra quem tenta alcançar o conjurador.
    {ember_hound:[2,3],veilkin_pyromancer:[1,1]},
    {veilkin_pyrecaller:[1,1],veilkin_pyromancer:[1,1],scorched_cultist:[2,3]},
    {lava_bulwark:[1,2],cinder_spitter:[2,3]},
    {orc_kaand_berserker:[2,3],orc_kaand_ashcaller:[1,1]},
    {furnace_warden:[1,1],scorched_cultist:[2,3]},
    // Ruínas. Defensores dos espelhos e artífices com autômatos.
    {clockwork_guard:[2,3],gnome_tinkerer:[1,1]},
    {mirror_golem:[1,1],mirror_adept:[1,2]},
    {sealed_knight:[1,2],oathless_shade:[2,3],gravedelver_runepriest:[1,1]},
    {puzzle_golem:[1,1],gnomorin_rune_tinker:[1,2],rune_shard:[2,3]},
    {ninrorin_echo_warrior:[2,3],ninrorin_phantom:[1,2]},
    // Abismo. Flanqueadores e artilharia sob proteção.
    {ninrorin_phasewalker:[2,3],ninrorin_echo_shade:[1,2]},
    {drow_shadow_warden:[1,1],drow_arcane_adept:[1,2]},
    {abyssal_void_reaver:[1,2],abyssal_riftstalker:[2,3]},
    {shadow_sentinel:[1,1],void_spitter:[2,3]},
    {mindbound_thrall:[2,3],blackstone_thrall:[2,3]},
    // Núcleo. Um fragmento de lich por escolta. O coro precisa de uma vanguarda.
    {corrupted_draconic_spawn:[2,3],corrupted_lich_shard:[1,1]},
    {corrupted_bone_knight:[1,2],void_husk:[2,3],corrupted_lich_shard:[1,1]},
    {ninrorin_void_sentinel:[1,1],ninrorin_void_knight:[1,2],ninrorin_void_acolyte:[1,1]},
    {draconic_elder_kin:[1,2],draconic_ashspitter:[1,2],corrupted_draconic_spawn:[2,3]},
    {void_husk:[2,3],dread_chorister:[1,2],dread_choir:[1,1]},
    {veilkin_voidknight:[1,2],veilkin_blademaster:[2,3]}
  ];
  function habit(type,catalog){
    const d=catalog[type];
    if(/deep_angler|stone_burrower|lake_lurker|hoardmaw|reality_render|void_wyrm|blackstone_wyvern|cave_stalker_cat|gloomspine_lurker/.test(type)||
       /stationary|ambush|burrow|protect_anchor/.test(d.move))return 'solo';
    if(/swarm/.test(d.move)||/moth|tick|_mite$|brood_larva|shoal/.test(type))return 'swarm';
    if(/rime_stalker|voidassassin|_scrounger|abyssal_hound|crystal_hound/.test(type))return 'pair';
    if(/drummer|goblin_shaman|grimfang_packleader|corrupted_lich_shard|coldcult_preacher|gravedelver_runepriest/.test(type))return 'support';
    return 'pack';
  }
  function broods(count,species,catalog,random){
    const roll=(min,max)=>min+Math.floor(random()*(max-min+1));
    const pick=list=>list[roll(0,list.length-1)];
    const groups=[],native=new Set(species);
    const loners=species.filter(t=>habit(t,catalog)==='solo');
    const social=species.filter(t=>!['solo','support'].includes(habit(t,catalog)));
    const mixes=formations.filter(row=>Object.keys(row).every(k=>native.has('enemy_'+k)));
    const reserve=Math.round(count*(.13+.04*random()));
    let left=count;
    const add=members=>{groups.push({members,size:members.length});left-=members.length;};
    // Uma formação de cada vez, com espaço para patrulhas menores e solitários.
    const mixedBudget=Math.round(count*.38);
    while(mixes.length&&count-left<mixedBudget){
      const [row]=mixes.splice(roll(0,mixes.length-1),1);
      const members=Object.entries(row).flatMap(([k,range])=>Array(roll(...range)).fill('enemy_'+k));
      if(left>=reserve+members.length&&count-left+members.length<=mixedBudget+3)add(members);
    }
    let choices=[];
    while(left-reserve>=2&&social.length){
      if(!choices.length)choices=social.slice();
      const [type]=choices.splice(roll(0,choices.length-1),1);
      const h=habit(type,catalog),free=left-reserve;
      const range=h==='pair'?[2,2]:h==='swarm'?
        (type==='enemy_verdant_mite'?[4,8]:type==='enemy_ember_tick'?[8,12]:[5,9]):[3,5];
      if(range[0]>free){
        const small=social.find(t=>habit(t,catalog)==='pack');
        if(small&&free>=3)add(Array(Math.min(5,free)).fill(small));
        else break;
      }else add(Array(roll(range[0],Math.min(range[1],free))).fill(type));
    }
    while(left>0)add([pick(loners.length?loners:social.length?social:species)]);
    return groups;
  }
  function dress(mine,f,noise){
    const plan=mine.encounter,theme=mine.theme||'stone';
    const [wallSign,lairSign]=habitats[theme];
    const origins=[
      ...f.nodes.slice(0,4).map(p=>({p,kind:'rubble'})),
      ...plan.zones.filter(z=>z.role==='lair').map(p=>({p,kind:lairSign}))
    ];
    origins.push({p:plan.trap||plan.zones[1],kind:wallSign});
    if(theme==='fungal'||theme==='core')origins.push({p:plan.zones[0],kind:'growth'});
    for(const [i,{p,kind}] of origins.entries()){
      const bearing=noise(i,733)*Math.PI*2;
      for(let j=0;j<8;j++){
        const angle=bearing+(noise(i*8+j,734)-.5)*1.8;
        const reach=16+j*5,x=p.x+Math.cos(angle)*reach/W,y=p.y+Math.sin(angle)*reach/H;
        const col=Math.floor(x*W/mine.cell),row=Math.floor(y*H/mine.cell);
        if(mine.rows[row]?.[col]!=='.'||(plan.trap&&dist({x,y},plan.trap)<15))continue;
        plan.details.push({x,y,kind,size:1-j/8,variant:noise(i*8+j,735)});
      }
    }
  }
  const chances={
    camp:12,anvil:9.6,pack:12,vein:12,garden:14.4,wall:16,crystal:9.6,remains:9.6,
    cart:8,spring:12,cursed:6.4,nest:9.6,eggs:8,statue:6.4,unstable:9.6,tomb:4.8,spores:12,oil:8
  };
  const gods=['Merithus','Kanthor','Kaand','Finan','Thoren','Thandra','Telisandra','Alihana','Senya','Nyx','Selen'];
  const affinities={
    stone:['Thoren','Finan'],fungal:['Thandra','Alihana'],ice:['Selen','Kanthor'],
    fire:['Kaand','Telisandra'],ruins:['Finan','Senya'],abyss:['Nyx','Alihana'],core:['Merithus','Selen']
  };
  function discoveries(layout,theme='stone'){
    // Fluxo exclusivo para não deslocar os sorteios históricos do piso.
    let seed=layout^0x73697465;
    function random(){
      seed=(seed+0x6d2b79f5)|0;
      let n=Math.imul(seed^(seed>>>15),seed|1);
      n^=n+Math.imul(n^(n>>>7),n|61);
      return ((n^(n>>>14))>>>0)/4294967296;
    }
    const items=[];
    if(random()<.12)items.push({type:'lake',god:'Anya'});
    const roll=random(),count=roll<.40?0:roll<.82?1:2;
    const pool=[...gods,...(affinities[theme]||[])];
    for(let i=0;i<count;i++){
      const god=pool[Math.floor(random()*pool.length)];
      items.push({type:'altar',god});
      for(let j=pool.length-1;j>=0;j--)if(pool[j]===god)pool.splice(j,1);
    }
    // Sorteios independentes. Em caso de excesso, os últimos da tabela têm
    // a mesma chance de entrar nas quatro vagas que os primeiros.
    const extras=Object.entries(chances).filter(([,percent])=>random()*100<percent);
    while(extras.length>4)extras.splice(Math.floor(random()*extras.length),1);
    return items.concat(extras.map(([type])=>({type})));
  }
  const api={plan,broods,visible,dress,habit,formations,discoveries};
  globalThis.EncontrosCaverna=api;
  if(typeof module!=='undefined')module.exports=api;
})();
