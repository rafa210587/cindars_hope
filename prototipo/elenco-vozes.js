/* Uma voz gravada de cada vez. As listas seguem a numeração em audio/elenco/Creditos.txt. */
(()=>{
  'use strict';
  // Cada grupo tem falas, avisos breves, dor e queda, nessa ordem.
  const grupos=[
    [/duergar|gravedelver|forge_tyrant_vask/,['anao-1','anao-2','anao-3'],['anao-4','anao-5','anao-6'],['anao-7','anao-8','anao-9'],['anao-10','anao-11','anao-12']],
    [/orc_warlord|orc_drummer|orc_champion|packlord_ruvash/,['orc-2','orc-1','orc-3'],['berserker-1','berserker-2'],['berserker-3'],['berserker-4']],
    [/orc_/,[],['berserker-2','berserker-1'],['berserker-3'],['berserker-3']],
    [/goblin_warchief|goblin_shaman|scrounger_king/,['goblin-1','goblin-2'],['bando-1','bando-2'],[],['bando-4'],['goblin-3']],
    [/goblin|kobold|scrounger/,[],['bando-1','bando-2','bando-3'],[],['bando-4']],
    [/bandit_scavenger/,[],['humano-1','humano-2'],['humano-3'],['humano-4']],
    [/drow_arcane_adept|veilkin_pyro|veilkin_skirmisher/,['arqueira-1','arqueira-2'],['humano-1'],[],['arqueira-3']],
    [/drow|veilkin|boss_cindrathel/,['drow-1','drow-2','drow-3'],[],['arqueira-3'],['arqueira-3']],
    [/cult|preacher|acolyte|dread_chor/,['cultista-1'],['cultista-2','cultista-3'],['cultista-3'],['cultista-4']],
    [/undead|cracked_bone|revenant|corrupted_lich|void_husk|mindbound_thrall/,[],['oco-1','oco-2'],['oco-3'],['oco-4']],
    [/shade|specter|phantom|night_haunt|wailer|void_herald|whisper_of|phasewalker/,[],['espectro-1','espectro-2'],['espectro-2'],['espectro-3']],
    [/draconic_elder$|draconic_guardian|boss_ithryndor/,['dragao-1','dragao-2','dragao-3'],['fera-1','fera-2'],['fera-3'],['fera-2']],
    [/draconic|wyrm|wyvern|hound|grimfang|glacier_maw|hoardmaw/,[],['fera-1','fera-2'],['fera-3'],['fera-2','fera-3']]
  ];
  const cache=new Map();
  function grupo(id){
    if(!cache.has(id)){
      let banco=grupos.find(g=>g[0].test(id));
      if(!banco&&Object.hasOwn(AventuraDados.enemies,id)){
        const perfil=VozesCriaturas.perfil({type:id});
        if(!perfil.voz)banco=[id,[],[id+'-especial'],perfil.chefe?[id+'-dor']:[],[id+'-morte']];
      }
      cache.set(id,banco||null);
    }
    return cache.get(id);
  }
  function selecao(){
    const contadores=new Map();
    return (perfil,tipo,podeFalar)=>{
      const g=grupo(perfil.id);
      if(!g){
        if(!podeFalar||!VozesCriaturas.frase(perfil,tipo))return null;
        return {src:'audio/falas/'+perfil.id+'-'+tipo+'.mp3',frase:true};
      }
      const texto=tipo==='especial'?g[1]:tipo==='morte'?g[5]:null;
      const frase=!!(podeFalar&&texto?.length);
      const lista=frase?texto:g[tipo==='especial'?2:tipo==='dano'?3:4];
      if(!lista.length)return null;
      const indice=contadores.get(lista)??0;
      contadores.set(lista,(indice+1)%lista.length);
      return {src:'audio/elenco/'+lista[indice]+'.mp3',frase};
    };
  }
  globalThis.ElencoVaalara={selecao,grupo};
})();
