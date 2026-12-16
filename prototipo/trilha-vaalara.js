/* A trilha observa a campanha, sem gerar andares nem gravar estado de áudio no save. */
(()=>{
  'use strict';
  const biomas=['biome_stone_cavern','biome_forest','biome_ice','biome_fire','biome_ruins',
    'biome_abyss','biome_core','biome_final','arquivo'];
  const temas=new Set(['enemy_meteor_ooze_king','enemy_cave_mite_queen','enemy_fungal_patriarch',
    'enemy_rimelock_colossus','enemy_cindershard_wyrm','enemy_gravedelver_artificer_lord',
    'enemy_abyssal_gatekeeper','enemy_void_herald','enemy_draconic_guardian','enemy_draconic_elder',
    'boss_vel_karaum','boss_archivist_of_silence','boss_cindrathel','boss_ithryndor']);
  function regencia(){
    let chefe,arena,ate=0,vitoria=false;
    function limpar(){chefe=arena=null;ate=0;vitoria=false;}
    function encontro(s,ativos){
      const a=s.adv;
      if(arena!==a){limpar();arena=a;}
      const e=ativos.find(x=>x.hp>0&&!x.sealed&&!x.illusion&&temas.has(x.type));
      if(e){chefe=e;ate=a.clock+3;}
    }
    function faixa(s){
      if(!s){limpar();return 'farm0';}
      const a=s.adv;
      if(s.scene==='cave'&&a){
        if(a.dead){limpar();return null;}
        const f=a.festivalMatch?.arena||a.visited?.[a.run+'-'+a.floor];
        if(vitoria&&a===arena&&a.floor===101)return 'vitoria';
        if(chefe&&(a!==arena||a.clock>ate||chefe.hp<=0||chefe.sealed||!f?.enemies.includes(chefe)))chefe=null;
        if(chefe){
          const hp=chefe.hp/chefe.maxHp;
          return chefe.type+'-'+(hp>.7?0:hp>.3?1:2);
        }
        return biomas[BiomasCaverna.bandFor(a.floor)];
      }
      limpar();
      if(s.scene==='farm'&&s.hour>=18&&s.village?.nyx?.watch){
        const ameaca=NoitesNyx.threat(s);
        if(ameaca)return 'night-'+(ameaca.progress>=.67?2:ameaca.progress>=.33?1:0);
      }
      return (s.scene==='town'||s.scene==='interior'?'town':'farm')+(Math.floor((s.day-1)/28)%4);
    }
    return {faixa,encontro,limpar,venceu(){vitoria=true;},fim(){vitoria=false;}};
  }
  function limite(){
    const golpes=new WeakMap(),mortos=new WeakSet(),especies=new Map(),reacoes=new WeakMap();
    let geral=0,prioridade=0;
    return (tipo,e,perfil,critico,agora)=>{
      if(mortos.has(e))return false;
      if(tipo==='morte')mortos.add(e);
      if(perfil.chefe){
        if(tipo==='dano'){
          const n=(golpes.get(e)||0)+1;
          golpes.set(e,n%5);
          if((!critico&&n%5!==0)||agora<prioridade)return false;
        }
        const fim=reacoes.get(e)||{};
        if(tipo!=='morte'&&agora<(fim[tipo]||0))return false;
        fim[tipo]=agora+(tipo==='dano'?.9:1.15);
        reacoes.set(e,fim);
        prioridade=agora+(tipo==='morte'?1.8:tipo==='especial'?1.05:.34);
        geral=prioridade;
        return true;
      }
      if(tipo==='dano'||agora<geral||agora<(especies.get(perfil.id)||0))return false;
      especies.set(perfil.id,agora+(tipo==='especial'?2.5:1.8));
      geral=agora+.68;
      return true;
    };
  }
  globalThis.TrilhaVaalara={regencia,limite};
})();
