// As mesmas silhuetas do grimório, com rampas de cor para leitura sobre o combate.
(function(){
  'use strict';
  const lado=32, matrizes=new Map();
  const cores={
    aco:    ['#414275','#6389c2','#91d6f1','#deffff'],
    brasa:  ['#aa2746','#f35229','#ff9e29','#ffe473'],
    sol:    ['#9a4a36','#df8535','#ffd253','#fff6ae'],
    gelo:   ['#2659a6','#369ada','#52e4ff','#d5ffff'],
    vida:   ['#167162','#20b880','#7ef18d','#e8ffab'],
    veneno: ['#58662c','#84bb2c','#c0f445','#f6ffa7'],
    sangue: ['#902759','#de3a58','#ff7472','#ffdca6'],
    lua:    ['#543592','#8d61db','#d2a0ff','#fff0ff'],
    mar:    ['#1d567e','#20a1b7','#59e8d2','#d6ffef']
  };
  const tons={
    aco:'C01 C03 C05 C06 C10 C13 C23 O08 O10 O18 J3',
    brasa:'C08 C20 M01 M05 M16 M24 S15 O03 O06 O20 O21 O24 N4',
    sol:'C11 C15 C16 C18 C24 D01 D03 D05 D08 D13 D15 D21 M10 M18 S03 S06 S10 S21 O01 O13 O15 O16 O23 P1 A1 A5',
    gelo:'C21 M03 M08 M23 S11 L2 A3',
    vida:'M15 S01 S05 S08 S18 S20 S24 J1 J4 A4',
    veneno:'M11 S13 N3',
    sangue:'D06 S16 N5',
    mar:'S23 O05 E1 J2 A2'
  };
  const paletas=new Map();
  for(const [tom,ids] of Object.entries(tons))
    for(const id of ids.split(' '))paletas.set(id,cores[tom]);

  function tela(){
    const el=document.createElement('canvas');
    el.width=el.height=lado;
    return el;
  }

  function gravar(d){
    const el=tela(),ctx=el.getContext('2d');
    ctx.translate(2.25,2.25);
    ctx.scale(1.25,1.25);
    IconeGrimorio(el,d.k,d.i);
    ctx.resetTransform();
    const pixels=ctx.getImageData(0,0,lado,lado).data;
    const tinta=paletas.get(d.id)||cores.lua;
    ctx.clearRect(0,0,lado,lado);
    for(let y=0;y<lado;y++)for(let x=0;x<lado;x++){
      const p=(y*lado+x)*4;
      if(pixels[p+3]<112)continue;
      const luz=(pixels[p]*3+pixels[p+1]*5+pixels[p+2]*2)/10;
      // Contorno contínuo, sombra embaixo e reflexos claros nos traços internos.
      const valor=luz+(x+y<25?14:x+y>38?-12:0);
      ctx.fillStyle=luz<49?'#190f29':luz>233?'#fffde2':
        tinta[valor<100?0:valor<154?1:valor<207?2:3];
      ctx.fillRect(x,y,1,1);
    }
    return el;
  }

  const magias={
    arcane_projectile:'M21',spell_minor_heal:'M15',spell_heal:'A5',spell_haste:'M16',
    spell_counterspell:'A1',spell_arcane_barrier:'M06',spell_mirror_image:'A3',
    spell_drain_life:'N1',anya_echo:'E1',senya_rupture:'M18',spell_fireball:'M05',
    spell_flame_cone:'M01',spell_ice_nova:'M08',spell_ice_spike:'M03'
  };
  function criar(id){
    id=magias[id]||id;
    const el=tela();
    el.style.imageRendering='pixelated';
    el.setAttribute('aria-hidden','true');
    if(!id)return el;
    const d=Grimorio.actions[id]||Grimorio.catalog[id]||
      Object.values(Grimorio.actions).find(a=>AventuraDados.nodes[a.storage]?.action===id);
    if(!d)return el;
    if(!matrizes.has(d.id))matrizes.set(d.id,gravar(d));
    el.getContext('2d').drawImage(matrizes.get(d.id),0,0);
    return el;
  }

  globalThis.IconesRoda={criar};
})();
