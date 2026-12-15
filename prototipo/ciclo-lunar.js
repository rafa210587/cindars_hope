// O dia absoluto é a única referência do calendário, inclusive na virada do ano.
(()=>{
  'use strict';
  const local=day=>(day-1)%28+1;
  const events={7:'alihana',14:'senya',21:'nyx',28:'convergencia'};
  const event=day=>events[local(day)]||'';
  const seasons=['Semeio','Brasa','Véu','Gelo'];
  const rates=[120,100,115,90];
  function phase(day){
    const until=(7-day%7)%7;
    return {moon:event(day+until),strength:until===0?3:until<=2?2:1};
  }
  // Inteiros em centésimos. O dia regado define a estação e a manhã define o pico.
  function advance(day,inside=false){
    const {moon,strength}=phase(day);
    const base=inside?100:rates[Math.floor((day-2+112)/28)%4];
    const bonus=moon==='alihana'?[0,10,25,100][strength]:moon==='convergencia'?strength*5:0;
    return base+bonus;
  }
  const names={alihana:'Alihana',senya:'Senya',nyx:'Nyx',convergencia:'Convergência'};
  const legend={
    alihana:'Alihana ilumina o vale. Plantas regadas avançam um dia extra ao amanhecer. Mais sementes no bosque e menos vigor gasto na lavoura.',
    senya:'Senya aquece a terra. Cultivos em crescimento podem ganhar uma mutação enriquecida (8%), rubra (2%) ou arcana (0,2%).',
    nyx:'Nyx escurece os caminhos. Confira as proteções no terreiro e a banca de Yael à noite.',
    convergencia:'As três luas se encontram. A feira paga mais pelas especialidades locais. Pode haver uma ronda no campo.'
  };
  const town={
    alihana:'As águas do lago estão prateadas. Procure o espelho de Alihana depois das seis.',
    senya:'Na última lua vermelha, encontrei uma abóbora rubra. Veja se alguma das suas plantas mudou de cor.',
    nyx:'Já acendi as lanternas. Antes de sair para a banca de Yael, confira as proteções da fazenda.',
    convergencia:'Última feira da estação! O pessoal da cidade está pagando mais pelas especialidades locais.'
  };
  const namesOfFruit=['','enriquecida','rubra','arcana'];
  const multiplier=[1,1.5,3,6];
  const suffix=['','_senya1','_senya2','_senya3'];
  const name=day=>names[event(day)]||'';
  const growth=day=>event(day)==='alihana'?2:1;
  const grade=r=>r<.002?3:r<.022?2:r<.102?1:0;
  function roll(day,i,seed){
    // A posição e a data já estão no save. Recarregar a véspera não muda a safra.
    let n=Math.imul(day,0x9e3779b1)^Math.imul(i+1,0x85ebca6b);
    for(const c of seed)n=Math.imul(n^c.charCodeAt(0),16777619);
    n=Math.imul(n^(n>>>16),0x7feb352d);
    n=Math.imul(n^(n>>>15),0x846ca68b);
    return ((n^(n>>>16))>>>0)/4294967296;
  }
  function grow(day,p,index,crop,inside=p.zone==='greenhouse'){
    if(p.age>=crop.days)return;
    const {moon,strength}=phase(day);
    if(moon==='senya'&&!p.mutation&&!p.giantId&&p.seed!=='item_seed_lunar_orchid'){
      const r=roll(day,index,p.seed);
      const tier=strength===3?grade(r):Number(r<strength*.01);
      if(tier)p.mutation=tier;
    }
    const units=(p.progress||0)+advance(day,inside);
    p.age=Math.min(crop.days,p.age+Math.floor(units/100));
    if(p.age===crop.days||!(units%100))delete p.progress;
    else p.progress=units%100;
  }
  function register(items,crops){
    for(const [seed,c] of Object.entries(crops)){
      if(seed==='item_seed_lunar_orchid')continue;
      const source=items[c.output];
      for(let i=1;i<=3;i++)items[c.output+suffix[i]]={...source,name:source.name+' · mutação '+namesOfFruit[i],value:Math.round(source.value*multiplier[i])};
    }
  }
  function forecast(day){
    const now=event(day),next=day+7-day%7;
    const {moon,strength}=phase(day);
    const influence={alihana:'mais crescimento. Dias 5 a 7 favorecem árvores e pasto.',
      senya:strength+'% de mutação enriquecida antes do pico. Dias 12 a 14 favorecem animais bem cuidados.',
      nyx:'prepare a vigília antes da noite do dia 21.',
      convergencia:'o crescimento ganha '+strength*5+' pontos percentuais.'};
    return [now?legend[now]:'Próximo pico · '+name(next)+' no dia '+local(next),
      names[moon]+' · influência '+strength+'/3 · '+(now?'pico':influence[moon]),
      'Ritmo ao ar livre · '+seasons.map((s,i)=>s+' '+rates[i]+'%').join(' · ')+'. Estufa 100%.',
      'Próxima rega até o amanhecer · campo '+advance(day+1)+'% · estufa '+advance(day+1,true)+'%.',
      '7 Alihana · 14 Senya · 21 Nyx · 28 Convergência. Luar das 18h às 6h.'];
  }
  const pursuit=day=>({alihana:.94,senya:1.06,nyx:1.12,convergencia:1.04}[event(day)]||1);
  function hud(s){
    const moon=name(s.day);
    if(!moon){
      const p=phase(s.day);
      return s.scene==='farm'?names[p.moon]+' · '+p.strength+'/3':'';
    }
    if(s.scene==='cave'){
      const pct=Math.round((pursuit(s.day)-1)*100);
      return moon+' · perseguição '+(pct>0?'+':'')+pct+'%';
    }
    return moon+(s.hour>=18||s.hour<6?' · luar ativo':' · luar às 18h');
  }
  const api={event,name,phase,advance,forecast,growth,grow,roll,grade,register,suffix,namesOfFruit,pursuit,hud,town:day=>town[event(day)]};
  globalThis.CicloLunar=api;
  if(typeof module!=='undefined')module.exports=api;
})();
