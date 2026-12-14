// Silhuetas do catálogo B. O grupo "biped" do jogo inclui também mímicos,
// raízes, peixes e espectros. A postura vem do desenho, não do nome do grupo.
(()=>{
  'use strict';
  const rigs={};
  // Postura, corpo a corpo, especial, divisão dos pés e altura do quadril.
  function set(stance,entries){
    for(const [id,spec] of Object.entries(entries)){
      const [basic,special,split,hip]=spec.split(' ');
      rigs['enemy_'+id]={stance,basic,special,split:(+split||50)/100,hip:(+hip||72)/100};
    }
  }
  set('runner',{
    abyssal_riftstalker:'claw leap 48 64',bandit_scavenger:'slash call 52 74',
    blackstone_thrall:'claw burst 48 71',cracked_bone:'slash rise 51 65',
    drow_shadowblade:'slash triple 57 70',glassbone:'claw burst 48 67',
    goblin_grashnaar_scavenger:'slash leap 50 76',goblin_scrounger:'slash throw 56 69',
    goblin_shredder:'slash double 54 70',goblin_urudakh_trapper:'throw plant 48 74',
    kobold_scout:'throw call 54 72',kobold_sentry:'throw call 53 71',kobold_trapmaster:'throw plant 51 76',
    mindbound_thrall:'slash double 50 68',orc_nyx_stalker:'slash blink 48 74',
    spore_imp:'throw burst 45 63',undead_shambler:'claw rise 53 69',
    veilkin_blademaster:'slash four 54 69',veilkin_iceblade:'thrust parry 54 71',
    veilkin_skirmisher:'slash blink 53 70',veilkin_voidassassin:'slash blink 49 70',
    void_husk:'claw burst 49 66'
  });
  set('guard',{
    abyssal_void_reaver:'double rush 52 76',clockwork_guard:'slash triple 49 71',
    corrupted_bone_knight:'cleave cleave 54 72',draconic_guardian:'thrust guard 49 75',
    drow_shadow_warden:'cleave bash 49 74',duergar_frostdelver:'cleave rise 49 77',
    duergar_shieldbreaker:'slam bash 51 75',forge_tyrant_vask:'slam quake 45 79',
    frostbound_revenant:'cleave rise 48 73',goblin_warchief:'slash call 53 75',
    gravedelver_artificer_lord:'slam plant 51 77',gravedelver_crossbowman:'bow bow 53 77',
    ninrorin_void_sentinel:'thrust bash 48 73',orc_berserker:'cleave triple 50 72',
    orc_drummer:'drum drum 48 79',orc_grunt:'cleave cleave 48 73',
    orc_kaand_berserker:'cleave triple 49 75',orc_warlord:'cleave rush 49 72',
    packlord_ruvash:'cleave drum 52 79',ruin_warden:'cleave grasp 54 74',
    sealed_knight:'slash burst 49 73',silence_warden:'cleave burst 48 78'
  });
  set('caster',{
    cultist_zealot:'cast guard',gnome_gem_madcap:'claw throw 48 78',
    gnome_tinkerer:'throw plant 53 79',gnomorin_rune_tinker:'throw plant 52 77',
    goblin_shaman:'cast heal',orc_kaand_ashcaller:'cast cast',scorched_cultist:'cast burst',
    thorn_archer:'bow volley',veilkin_pyrecaller:'cast cast',void_herald:'thrust cast'
  });
  set('stone',{
    construct_sentry:'slam beam 49 64',earth_elemental_greater:'slam quake',
    earth_elemental_minor:'slam quake',furnace_warden:'slam breath 50 77',
    gnome_wargolem:'slam rush 51 75',icebound_sentinel:'slam plant 50 71',
    lava_bulwark:'slam quake 53 76',mirror_golem:'slam guard 49 67',
    puzzle_golem:'slam guard 51 68',rimelock_colossus:'slam quake 49 74',
    rune_sentry_mk2:'beam beam 49 69',steam_golem_proto:'slam breath 51 74'
  });
  set('root',{
    abyssal_lurker:'bite grasp',blackroot_sprout:'whip grasp',corrupted_vine_horror:'whip grasp',
    fungal_patriarch:'whip plant',fungal_tyrant_sprout:'whip quake',mossling:'claw burst',
    mycelial_warden:'whip heal',mycobulwark:'whip heal',scrounger_king:'slash triple'
  });
  set('low',{
    cinder_spitter:'spit volley',deep_angler:'bite leap',frost_gnawer:'bite bite',
    glacier_maw:'bite rush',hollow_stagling:'bash rush',lake_lurker:'bite grasp',
    stone_rat:'bite bite',void_spitter:'spit volley',void_tick:'bite grasp'
  });
  set('spirit',{
    heralds_hand:'slam grasp',ninrorin_echo_warrior:'slash triple',nyx_shade_elemental:'claw grasp',
    oathless_shade:'claw grasp',shadow_sentinel:'claw beam'
  });
  set('chest',{chromatic_hoardling:'bite leap',hoardmaw:'bite grasp'});
  set('pair',{gravelborn_twins:'slam heal'});
  const overrides={
    guardianBrood:'call',wardenBash:'bash',riftPounce:'leap',riftClaw:'claw',
    reaverSlash:'double',reaverPhaseRend:'rush',lurkerGrasp:'grasp',blackstoneBurst:'burst',
    shadowDance:'triple',wargolemSteam:'rush',artificerOverload:'burst',
    mirrorRiposte:'parry',mirrorReturn:'thrust',heraldInversion:'burst',heraldRift:'cast',
    shadeGrasp:'grasp',oathDrain:'grasp',voidGlob:'spit',corrosiveVolley:'volley',voidLeech:'grasp'
  };
  const swings={double:2,triple:3,four:4,volley:3,drum:3};
  const round=Math.round;
  function biped(r){
    const {g,id,row,k,action,step,phase,dx,dy,charge,hit,hurt,w,h,part,draw}=r;
    const {stance,basic,special,hip,split}=rigs[id];
    const walking=row===1,attacking=row>=4,rock=stance==='stone',fast=stance==='runner';
    const ranged=r.kind===1||/_ranged$/.test(action);
    const projectile=ranged?(['bow','beam','cast'].includes(basic)?basic:'throw'):'';
    const move=attacking?(overrides[action]||projectile||(row===4?basic:special)):'';
    const low=stance==='low',floating=stance==='spirit',fixed=stance==='root',box=stance==='chest';
    const large=rock||stance==='guard',stamp=walking?Math.abs(step):0;
    const vulnerable=row===3?Math.sin(k*Math.PI/15):0;
    const wind=attacking?charge:0,release=attacking?hit:0;
    const beats=swings[move]||1;
    // A ação atinge no quadro 8. Golpes encadeados usam a janela de recuperação
    // apenas para a cadência visual; o relógio de dano pertence ao combate.
    const swing=release&&beats>1?Math.cos((k-8)*Math.PI*2*beats/8)*Math.sqrt(release):release;
    const p=swing-wind;
    let lean=0,lift=0,squash=0,reach=0,arm=0;
    if(row===0){
      squash=step*(rock?1:2);lean=fixed?step*2:0;
    }else if(walking){
      lean=(fast?3:1)*dx+step*1.4;
      squash=stamp*(fast?-4:large?-2:-3);
      arm=-step*(large?3:5);
      if(low||box){lift=-stamp*(box?7:4);squash=4-stamp*6}
      if(fixed){lean=step*4;squash=3*Math.cos(phase*2)}
    }else if(!attacking){
      squash=hurt*9+vulnerable*15;lean=-dx*hurt*6+vulnerable*4;arm=hurt*5+vulnerable*6;
    }else{
      switch(move){
        case 'slam':case 'quake':
          squash=release*14-wind*6;arm=release*10-wind*13;lean=dx*p*4;break;
        case 'cleave':case 'slash':case 'claw':case 'double':case 'triple':case 'four':
          arm=p*(move==='cleave'?14:11);reach=p*4;lean=dx*p*4;squash=p*4;break;
        case 'leap':case 'blink':case 'rush':
          lift=move==='leap'?-14*Math.sin(Math.PI*Math.min(k,8)/8):0;
          squash=wind*10+release*5;lean=p*dx*5;reach=p*6;break;
        case 'bash':case 'thrust':case 'grasp':case 'whip':case 'bite':
          reach=p*7;lean=p*dx*4;arm=(move==='whip'?10:4)*p;squash=(move==='bite'?8:4)*p;break;
        case 'guard':case 'parry':squash=wind*7;arm=-wind*6;reach=wind*4;break;
        case 'drum':arm=p*12;squash=p*5;break;
        case 'plant':squash=release*13;arm=p*10;lean=dx*p*4;break;
        case 'throw':arm=p*13;lean=dx*p*4;squash=p*3;break;
        case 'beam':case 'bow':case 'spit':case 'volley':case 'breath':
          lean=-dx*swing*4;arm=-wind*4;reach=wind*4-swing*3;squash=wind*5-swing*3;break;
        case 'rise':case 'burst':squash=wind*12-release*8;arm=-release*9;break;
        case 'call':case 'heal':case 'cast':
          arm=-wind*10-release*6;squash=-wind*6+release*3;reach=release*5;break;
      }
    }
    if(floating)lift-=6+step*4;
    g.save();
    if(move==='blink')g.globalAlpha*=1-.65*wind;
    g.translate(80+round(dx*reach*.56),134+round(lift+dy*reach*.65));
    g.transform(1,0,-lean/h,1-squash/h,0,0);g.translate(-80,-134);
    if(box){
      const gap=wind*7-release*6+step*1.3;
      part(0,.34,1,1);
      part(0,0,1,.42,0,0,-gap*.016,.08,.86);
    }else if(stance==='pair'){
      // As duas silhuetas têm apoios separados e alternam a liderança.
      const offset=walking?step*3:(move==='throw'?-1:1)*release*4;
      part(0,0,.54,1,0,Math.min(0,offset),-.025*offset,.5,1);
      part(.52,0,1,1,0,Math.min(0,-offset),.025*offset,.5,1);
    }else if(low||fixed||floating){
      const sway=fixed?step*3:low&&walking?step*2:0;
      if(sway||reach){
        part(0,.57,1,1);
        part(0,0,1,.64,0,0,(sway+dy*reach)*.014,.5,.93);
      }else draw();
    }else{
      // Apoio e passagem alternados. Cada pé gira no quadril, com o de
      // apoio compensando o deslocamento vertical do tronco.
      const stride=walking?step*(fast?6:rock?3:4.5):0;
      for(const side of [-1,1]){
        const rise=walking?Math.max(0,side*Math.cos(phase))*(fast?6:4):0;
        const foot=1+(walking?squash-rise:0)/((1-hip)*h);
        part(side<0?0:split,hip,side<0?split:1,1,0,0,-side*dx*stride/((1-hip)*h),.5,0,1,foot);
      }
      const top=hip+.035;
      if(Math.abs(arm)<.5&&Math.abs(reach)<.5)part(0,0,1,top);
      else{
        const pivot=.46/top;
        // Em silhuetas largas o punho já chega perto do fim do quadro.
        const limit=Math.min(.22,Math.max(.06,(74-w*.5-Math.abs(lean)-Math.abs(reach))/45));
        const angle=Math.min(limit,Math.max(-limit,arm/(w*.58)));
        part(0,0,.31,top,0,0,angle*.5,1,pivot);
        part(.69,0,1,top,round(dx*reach*.4),0,angle,.02,pivot);
        part(.24,0,.76,top);
      }
    }
    // Pontos anatômicos visíveis na vista frontal da arte B. Os projéteis,
    // áreas e sinais de risco continuam separados no renderizador de combate.
    if(dy>=0&&row!==2&&row!==3){
      const x=t=>round(80+(t-.5)*w),y=t=>round(134-(1-t)*h);
      if(id==='enemy_deep_angler'){
        r.star(x(.65),y(.25),round(3+step+wind*4),'#ffec8a');
      }else if(move==='drum'&&swing>.1){
        const chief=id==='enemy_packlord_ruvash';
        g.globalAlpha*=swing;
        r.arc(x(chief ? .24 : .44),y(chief ? .68 : .58),9+(1-swing)*12,0,Math.PI*2,'#ffcf80',2,.28);
      }else if(move==='beam'&&wind>0&&['enemy_construct_sentry','enemy_rune_sentry_mk2'].includes(id)){
        const rune=id==='enemy_rune_sentry_mk2';
        r.star(x(rune ? .74 : .67),y(rune ? .34 : .31),round(2+wind*6),rune?'#ffe0ff':'#c7ffff');
      }else if(id==='enemy_furnace_warden'||id==='enemy_steam_golem_proto'){
        const furnace=id==='enemy_furnace_warden';
        g.globalAlpha*=.55+step*.22+wind*.2;
        r.star(x(furnace ? .57 : .59),y(furnace ? .58 : .47),round(3+wind*4),'#ffd86b');
      }else if(id==='enemy_gnome_wargolem'&&row===0){
        // Os três canos pulsam em sequência durante o repouso.
        for(let i=0;i<3;i++){
          g.globalAlpha=.5+.42*Math.sin(phase+i*Math.PI*2/3);
          r.star(x(.77-i*.155),y(.245-i*.036),2,'#ffba73');
        }
      }
    }
    g.restore();
  }
  (globalThis.MovimentosB??={}).biped=biped;
})();
