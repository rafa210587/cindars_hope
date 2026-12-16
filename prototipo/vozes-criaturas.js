/* Vozes procedurais. A prioridade e os intervalos de disparo pertencem ao mixer. */
(()=>{
  'use strict';
  // Fundamental, oscilador, centro do sopro, parciais e pulsação característica.
  const timbres={
    fera:[124,'triangle',940,[1.53,2.03],1],
    rato:[690,'sine',2450,[1.15,2.6],2],
    asa:[860,'sine',3200,[1.26,1.8],3],
    inseto:[420,'triangle',2910,[2.8,4.1],4],
    limo:[133,'sine',540,[1.41,2.1],3],
    esporo:[178,'sine',830,[1.51,2.79],3],
    pedra:[77,'triangle',320,[1.62,2.77],2],
    metal:[191,'sine',1980,[2.71,4.08],2],
    gelo:[472,'sine',3100,[1.52,2.43],3],
    fogo:[102,'triangle',1580,[1.12,2.36],2],
    sombra:[109,'sine',550,[1.06,1.49],1],
    espectro:[281,'sine',1090,[1.012,1.505],1],
    dragao:[84,'triangle',780,[1.04,2.07],1],
    orc:[105,'triangle',690,[2.11,3.08],1],
    goblin:[274,'triangle',1660,[1.94,3.21],2],
    humano:[154,'triangle',1180,[2.02,3.05],1]
  };
  // O contorno de cada guardião reaparece nas três reações em registros diferentes.
  const guardioes={
    enemy_meteor_ooze_king:['limo',94,[0,12,3,10]],
    enemy_cave_mite_queen:['inseto',323,[0,3,0,7,8]],
    enemy_fungal_patriarch:['esporo',113,[0,7,3]],
    enemy_rimelock_colossus:['gelo',181,[0,12,19]],
    enemy_cindershard_wyrm:['fogo',79,[0,1,7,13]],
    enemy_gravedelver_artificer_lord:['metal',133,[0,7,0,5]],
    enemy_abyssal_gatekeeper:['sombra',72,[0,-1,6]],
    enemy_void_herald:['espectro',171,[0,6,11,6]],
    enemy_draconic_guardian:['dragao',98,[0,7,12]],
    enemy_draconic_elder:['dragao',68,[0,3,7,3]],
    boss_vel_karaum:['metal',87,[0,5,1,8,12]],
    boss_archivist_of_silence:['gelo',349,[0,-7]],
    boss_cindrathel:['espectro',220,[0,3,7,8]],
    boss_ithryndor:['dragao',73.42,[0,4,7,9,7]]
  };
  const familias=[
    [/moth|bat$|ashwing/,'asa'],[/rat$|gnawer/,'rato'],
    [/mite|tick|scorpion|centipede|beetle|crawler|grub|larva|burrow_matron|maggot/,'inseto'],
    [/spore|moss|rotcap|root|vine|myc|fung|mushroom/,'esporo'],
    [/draconic|wyrm|wyvern/,'dragao'],[/gnome_wargolem|starfall_remnant/,"metal"],[/orc_|ruvash/,'orc'],
    [/goblin|kobold|gnom|scrounger/,'goblin'],
    [/cult|preacher|drow|duergar|veilkin|bandit|gravedelver|archer|tyrant_vask|ninrorin_void/,'humano'],
    [/golem|clockwork|runic|construct|rune|warden|sentinel|knight|bone|observer/,'metal'],
    [/crystal|glass|frost|glacier|rime|mirror/,'gelo'],
    [/earth|stone|gravelborn|burrow/,'pedra'],[/lava|cinder|ember|ash_/,'fogo'],
    [/slug|angler|lake|shoal/,'limo'],
    [/shade|echo|haunt|phantom|undead|dread|wisp|whisper|lich|revenant|phasewalker/,'espectro'],
    [/void|shadow|abyss|lurker|thrall|reality|herald|husk|nyx/,'sombra']
  ];
  const falas=[
    [/artificer_lord/,'A forja não perdoa!','Meu legado...'],
    [/orc_drummer/,'Ao som dos tambores!','Silêncio...'],
    [/orc_warlord|ruvash/,'Cerquem a presa!','Meu bando...'],
    [/orc_/,'Pelo clã!','Meus irmãos...'],
    [/trapper|trapmaster/,'Caiu na armadilha!','O laço...'],
    [/goblin|scrounger/,'Peguem tudo!','Meu ouro...'],
    [/duergar|gravedelver/,'Pela montanha!','De volta à pedra...'],
    [/drow|veilkin/,'A sombra te alcança!','O véu se rompe...'],
    [/gnome|gnomorin/,'Veja como funciona!','Faltou uma peça...'],
    [/cult|preacher|acolyte/,'Ouça o chamado!','Ele me chama...'],
    [/bandit/,'Passe a bolsa!','Fique com ela...'],
    [/kobold/,'Por aqui!','Eu avisei...'],
    [/tyrant_vask/,'O ferro vai dobrar!','A chama se apaga...']
  ];
  const cache=new Map(),sopros=new WeakMap();
  function perfil(e){
    const id=e?.type||'desconhecido',g=guardioes[id];
    const chefe=!!(e?.boss||g||globalThis.AventuraDados?.enemies?.[id]?.boss);
    const chave=id+':'+Number(chefe);
    if(cache.has(chave))return cache.get(chave);
    // Assinatura de espécie estável, sem avançar o gerador da campanha.
    let hash=2166136261;
    for(const c of id)hash=Math.imul(hash^c.charCodeAt(0),16777619)>>>0;
    const familia=g?.[0]||familias.find(([r])=>r.test(id))?.[1]||'fera';
    const hz=g?.[1]||timbres[familia][0]*(.78+(hash%4093)/9300);
    const notas=g?.[2]||[0,2+(hash>>>12)%8,1+(hash>>>16)%11];
    const voz=id!=='enemy_gnome_wargolem'&&falas.find(([r])=>r.test(id));
    const p=Object.freeze({id,chefe,familia,hz,notas,ritmo:.87+(hash>>>20)%29/100,voz:voz?.[1]||'',fim:voz?.[2]||''});
    cache.set(chave,p);
    return p;
  }
  function frase(p,tipo){return tipo==='especial'?p.voz:tipo==='morte'?p.fim:'';}
  function ruido(ctx){
    if(sopros.has(ctx))return sopros.get(ctx);
    const buffer=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*2),ctx.sampleRate);
    const data=buffer.getChannelData(0);
    let r=7331;
    for(let i=0;i<data.length;i++){r=r*16807%2147483647;data[i]=r/1073741824-1;}
    sopros.set(ctx,buffer);
    return buffer;
  }
  function tocar(ctx,destino,p,tipo){
    const morte=tipo==='morte',dor=tipo==='dano';
    if(!morte&&!dor&&tipo!=='especial')return;
    const [,onda,filtro,parciais,pulsos]=timbres[p.familia];
    const t=ctx.currentTime+.006;
    const dur=(dor?.26:morte?p.chefe?1.42:.59:p.chefe?.97:.47)*p.ritmo;
    const base=p.hz*(dor?1.23:morte?.94:1);
    const mix=ctx.createGain();
    mix.gain.value=p.chefe?.94:.74;
    mix.connect(destino);
    let fontes=0;
    function envelope(fonte,saida,inicio,len,vol,ataque){
      const a=t+inicio,g=ctx.createGain();
      g.gain.setValueAtTime(0,a);
      g.gain.linearRampToValueAtTime(vol,a+Math.min(ataque,len*.32));
      if(!dor)g.gain.linearRampToValueAtTime(vol*.58,a+len*.38);
      g.gain.exponentialRampToValueAtTime(.0001,a+len);
      saida.connect(g);g.connect(mix);fontes++;
      fonte.onended=()=>{
        fonte.disconnect();if(saida!==fonte)saida.disconnect();g.disconnect();
        if(--fontes===0)mix.disconnect();
      };
      fonte.start(a);fonte.stop(a+len+.005);
    }
    function tom(start,len,hz,alvo,vol,wave=onda,ataque=.017){
      const o=ctx.createOscillator();o.type=wave;
      o.frequency.setValueAtTime(hz,t+start);
      o.frequency.exponentialRampToValueAtTime(Math.max(37,alvo),t+start+len*.72);
      envelope(o,o,start,len,vol,ataque);
    }
    const sopro=ctx.createBufferSource(),b=ctx.createBiquadFilter();
    sopro.buffer=ruido(ctx);b.type='bandpass';b.Q.value=1.6;
    b.frequency.setValueAtTime(filtro,t);
    b.frequency.exponentialRampToValueAtTime(filtro*(morte?.31:1.65),t+dur*.83);
    sopro.connect(b);
    envelope(sopro,b,0,dur,.21,dor?.004:.035);
    const fim=base*(morte?.34:dor?.68:1.53);
    const cristal=['gelo','metal'].includes(p.familia);
    const ataque=(cristal||dor) ? .004 : p.familia==='espectro'?.11:.029;
    tom(0,dur,base,fim,.155,onda,ataque);
    parciais.forEach((k,j)=>tom(.008*j,dur*(cristal?.96:.68),base*k,fim*k,.071/(1+j),'sine',ataque));
    const n=dor?2:p.chefe?p.notas.length:pulsos;
    for(let i=0;i<n;i++){
      const grau=p.notas[i%p.notas.length];
      const hz=base*2**((morte?-grau:grau)/12);
      const offset=dur*(i+.3)*.69/n;
      const alvo=p.familia==='limo'?hz*2.7:cristal?hz*1.005:hz*(morte?.57:1.25);
      tom(offset,dur*(cristal?.42:.83/n),hz,alvo,.113,onda,.007);
    }
    if(p.chefe&&morte)tom(dur*.39,dur*.73,Math.max(73,base*.58),42,.144,'sine',.04);
    return mix;
  }
  globalThis.VozesCriaturas={perfil,tocar,frase};
})();
