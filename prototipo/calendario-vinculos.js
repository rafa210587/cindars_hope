// O dia absoluto vem da campanha. Só a última participação em cada momento vai para o save.
(()=>{
  'use strict';
  const feelings=globalThis.DimensoesSociais||(typeof require==='function'?require('./dimensoes-sociais.js'):null);
  const D=globalThis.AldeiaDados||require('./aldeia-dados.js');
  const lunar=globalThis.CicloLunar||require('./ciclo-lunar.js');
  const meetings=globalThis.EncontrosMoradores||require('./encontros-moradores.js');
  const routines=globalThis.RotinasCidade||require('./rotinas-cidade.js');
  const ties=globalThis.RelacoesMoradores||require('./relacoes-moradores.js');
  const profiles={...(globalThis.PerfisSemeioBrasa||require('./perfis-semeio-brasa.js')),
    ...(globalThis.PerfisVeuGelo||require('./perfis-veu-gelo.js'))};
  const moments=globalThis.MomentosVaalara||require('./momentos-vaalara.js');
  const social=globalThis.DatasSociais||require('./datas-sociais.js');
  const roster=Object.keys(D.birthdays).sort((a,b)=>D.birthdays[a]-D.birthdays[b]);
  const events=roster.map(npc=>{
    const p=profiles[npc],name=D.people[npc].name;
    return {npc,id:'aniversario_'+npc,kind:'birthday',when:D.birthdays[npc],
      title:['Aniversário de '+name,name+'’s birthday'],lines:p.birthday,visit:p.visit,result:p.result};
  }).concat(moments,social);
  const byId=new Map(events.map(e=>[e.id,e]));
  const seasons=[['Semeio','Sowing'],['Brasa','Ember'],['Véu','Veil'],['Gelo','Frost']];
  const moonNames={alihana:['Alihana','Alihana'],senya:['Senya','Senya'],nyx:['Nyx','Nyx'],convergencia:['Convergência','Convergence']};
  function date(day){
    const n=(day-1)%112+1,season=Math.floor((n-1)/28);
    return {n,season,day:(n-1)%28+1,year:Math.floor((day-1)/112)+1,
      peak:lunar.event(day),moon:lunar.phase(day).moon,festival:D.festivals[n],social:day===1?undefined:social.find(e=>e.when===n),birthday:roster.find(id=>D.birthdays[id]===n)};
  }
  function applies(e,d){
    switch(e.kind){
      case 'social':return d.social===e;
      case 'birthday':return d.n===e.when;
      case 'festival':return d.festival?.id===e.when;
      case 'season':return d.season===e.when;
      case 'moon':return d.peak===e.when;
      case 'rain':case 'late':return true;
      default:return false;
    }
  }
  function windowFor(e){
    if(e.kind==='social')return e.hours;
    if(e.kind==='moon')return routines.night(e.npc)?[20,24]:[18,22];
    if(e.kind==='late')return [0,2];
    if(e.kind==='festival'){
      if(e.when==='festival_veus')return [20,24];
      if(['festival_luas','festival_vigilia'].includes(e.when))return [18,24];
      return [8,e.when==='festival_ano_novo'?22:20];
    }
    if(routines.night(e.npc))return [20,24];
    return [6,22];
  }
  function available(s,e){
    const [start,end]=windowFor(e);
    if(!(s.hour>=start&&s.hour<end)&&!(start===20&&e.kind==='birthday'&&s.hour<2))return false;
    const p=routines.plan(s,e.npc);
    return !!p?.place&&p.activity!=='sleep';
  }
  function taken(s,e){
    const last=s.village.moments?.[e.id];
    const period=['birthday','season','festival','social'].includes(e.kind)?112:28;
    return !!last&&Math.floor((last-1)/period)===Math.floor((s.day-1)/period);
  }
  function today(s,npc){
    const d=date(s.day);
    return events.filter(e=>!meetings.absent(s.village,e.npc)&&(!npc||npc===e.npc)&&applies(e,d)&&
      (e.kind!=='rain'||['Chuva','Tempestade'].includes(s.village.weather)));
  }
  const local=pair=>pair[globalThis.Idioma?.atual()==='en'?1:0];
  // O gesto anterior só entra na conversa de quem participou. A decisão da
  // Fonte já vale para a primeira visita, mesmo que aconteça no primeiro ano.
  const returns={
    momento_trigo:{
      recall:['Lembra dos dois saquinhos? Guardei os dois.','Remember those two little bags? I kept them both.'],
      protect:['Quando a chave chegar aqui, quero a semente no chão.','By the time the key gets here, I want seed in the ground.'],
      seal:['Trigo na beirada vira ceia dos bichos. Separa o do meio.','The grain along the edge feeds the beasts. Sort the middle row.'],
      use:['Dois canteiros por manhã. Quantos grãos cabem em cada um?','Two beds a morning. How many grains will fit in each?']
    },
    momento_desvio:{
      recall:['Trouxe as moedas de novo. Uma já tem o aro liso.','I brought the coins again. One rim is worn smooth.'],
      protect:['Uma curva por casa e a chave faz a volta da praça.','One turn per house and the key makes it round the square.'],
      seal:['Risquei o Arco. Agora a roda precisa passar por aqui.','I crossed out the Arch. Now the wheel has to go this way.'],
      use:['Uma carroça de minério faz a curva mais aberta. Olha.','A wagon full of ore takes a wider turn. Watch.']
    },
    momento_coro:{
      recall:['Reconheci seu fôlego antes da primeira nota.','I knew your breath before the first note.'],
      protect:['Hoje eu canto até a chave mudar de mão. Vai comigo?','I’ll sing till the key changes hands. Join me?'],
      seal:['Sem eco, sobra espaço pra sua voz. Entra no segundo verso.','With no echo there’s room for your voice. Come in on verse two.'],
      use:['Essa eu canto aqui, ao vivo. Pra guardar, só de ouvido.','I’ll sing this one live. Keep it by ear alone.']
    },
    momento_fila:{
      recall:['Reservei a vaga do turno da noite que a gente achou.','I kept the slot we found for the night shift.'],
      protect:['Quem leva a chave pode sair da fila. Guarda o lugar.','The key carrier can step out of line. Hold their place.'],
      seal:['Quem fez a ronda da cerca entra por último. Confere?','Fence patrol goes last. Check the list?'],
      use:['Inscrição é aqui. Licença de escuta é em outro livro.','Sign up here. Listening permits go in another book.']
    },
    momento_palha:{
      recall:['A do braço curto ainda acena lá em casa.','The short-armed one still waves from my window.'],
      protect:['Faz um laço que caiba na chave da vez.','Tie a bow that’ll fit the shared key.'],
      seal:['Vamos pôr uma sentinela de palha na cerca?','Shall we put a straw sentry on the fence?'],
      use:['Uma trança de cada canteiro que o regulador molhou.','One braid from each bed the regulator watered.']
    },
    momento_mare:{
      recall:['Ainda achei sal na dobra daquela manga.','I found more salt in that cuff.'],
      mourning:['Trouxe o doce que Pip indicou. Fica comigo até a maré virar?','I brought the sweet Pip recommended. Stay till the tide turns?'],
      protect:['Dá pra ouvir a chave batendo no bolso de quem passa.','You can hear the key jingle in a passing pocket.'],
      seal:['O Arco calou. A maré ainda vira na mesma hora.','The Arch fell silent. The tide still turns on time.'],
      use:['O regulador pulsa duas vezes. A maré responde bem devagar.','The regulator beats twice. The tide answers slowly.']
    },
    momento_pavio:{
      recall:['Guardei seu lado do banco.','I saved your side of the bench.'],
      protect:['Quem entregar a chave pode vir descansar aqui.','There’s room to rest here after handing over the key.'],
      seal:['Daqui se vê a ronda passar. Vamos deixar uma luz pra volta.','We can see the patrol from here. Let’s leave a light for their return.'],
      use:['Aqui pode sentar sem assinar nada. Nem precisa falar.','Sit here without signing anything. No need to speak.']
    },
    momento_lacos:{
      recall:['Dessa vez o laço vai caber na caixa. Acho.','This time the bow will fit in the box. I think.'],
      protect:['Fita amarela pra quem tá com a chave. Quem é agora?','Yellow ribbon for the key holder. Whose turn is it?'],
      seal:['Esse vai pra ronda. Segura a fita antes que eu perca a vez!','This one’s for the patrol. Hold the ribbon before I miss my turn!'],
      use:['É uma fita, viu? Pode tirar. Igualzinho ao nome no livro!','It’s a ribbon, see? You can take it off. Just like your name in the book!']
    }
  };
  function line(s,e){
    const item=returns[e.id],base=e.lines[meetings.phase(s.village)];
    if(!item)return local(base);
    const last=s.village.moments?.[e.id];
    const recall=last&&last<s.day?local(item.recall)+' ':'';
    const mourning=item.mourning&&meetings.absent(s.village,'npc_pip')?item.mourning:null;
    return recall+local(item[s.adv?.ending]||mourning||base);
  }
  function birthday(s,id){
    const e=byId.get('aniversario_'+id);
    if(!e||!applies(e,date(s.day))||!available(s,e))return null;
    return taken(s,e)?local(e.result):line(s,e);
  }
  // Aldeia monta e revalida a ação junto da presença física e da distância da barraca.
  function offer(s,area,npc,opt){
    if(!npc)return;
    for(const e of today(s,npc)){
      if(area==='festival'&&e.kind!=='festival'||!available(s,e)||taken(s,e))continue;
      opt(area+':moment:'+e.id,local(e.visit),local(e.title)+' · '+line(s,e), '',()=>{
        const v=s.village;
        if(taken(s,e))return local(e.result);
        (v.moments??={})[e.id]=s.day;
        v.friend[npc]=(v.friend[npc]||0)+1;feelings?.act(v,npc,'visit');
        return local(e.result)+local([' · +1 amizade',' · +1 friendship']);
      });
    }
  }
  function valid(log,day){
    return !!log&&typeof log==='object'&&!Array.isArray(log)&&Object.entries(log).every(([id,n])=>{
      const e=byId.get(id);
      return e&&Number.isSafeInteger(n)&&n>0&&n<=day&&applies(e,date(n));
    });
  }
  // A ficha pública evita expor segredos e relações amorosas da documentação de autoria.
  function links(id,author=false){
    return ties.lacos.filter(([a,b,k])=>(a===id||b===id)&&(author||k!=='segredo'))
      .map(([a,b,k,n,note])=>author?[a,b,k,n,note]:[a,b,k==='amor'?'convivencia':k]);
  }
  const labels={
    item_crop_thandra_wheat:['trigo de Thandra','Thandra wheat'],item_crop_senya_pepper:['pimenta de Senya','Senya pepper'],
    item_material_iron_ore:['minério de ferro','iron ore'],item_material_copper_ore:['minério de cobre','copper ore'],
    item_material_silver_ore:['minério de prata','silver ore'],item_material_arcane_crystal:['cristal arcano','arcane crystal'],
    item_consumable_food_grape_juice:['suco de uva','grape juice'],item_consumable_food_festival_cake:['bolo de festa','festival cake'],
    item_consumable_food_carrot_stew:['ensopado de cenoura','carrot stew'],item_consumable_food_pumpkin_soup:['sopa de abóbora','pumpkin soup'],
    item_consumable_food_miners_ration:['ração de mineiro','miner’s ration'],item_consumable_food_crystal_jam:['geleia de cristal','crystal jam'],
    item_consumable_food_thandra_loaf:['Pão de Thandra','Thandra loaf'],item_crop_alihana_tear:['Lágrima de Alihana','Alihana’s tear'],
    item_material_wood:['Madeira','Wood'],item_crop_shadowroot:['Raiz-sombria','Shadowroot'],
    item_consumable_food_vale_wine:['Vinho do vale','Valley wine'],item_essence_toxic:['Essência tóxica','Toxic essence'],
    gift_food_hearty:['comida caseira','hearty food'],gift_food_fine:['pratos finos','fine food'],gift_drink:['bebidas','drinks'],
    gift_book_lore:['livros de história','lore books'],gift_junk_lowvalue:['quinquilharias','trinkets'],
    gift_volatile_explosive:['explosivos','explosives'],gift_undocumented_blackmarket:['mercadorias clandestinas','black market goods'],
    gift_flower_crop:['flores','flowers'],gift_herb_reagent:['ervas','herbs'],gift_ore_metal:['minérios','ores'],
    gift_gem_crystal:['gemas e cristais','gems and crystals'],gift_craft_tool:['ferramentas','tools'],
    gift_fish:['peixes','fish'],gift_animal_product:['produtos de animais','animal products']
  };
  function taste(tag){
    if(tag.startsWith('gift_religious_')){
      const key=tag.slice('gift_religious_'.length),name=key[0].toUpperCase()+key.slice(1);
      return ['símbolos de '+name,'symbols of '+name];
    }
    return labels[tag];
  }
  const api={profiles,roster,events,date,seasons,moonNames,windowFor,available,taken,today,birthday,offer,valid,links,taste};
  globalThis.CalendarioVinculos=api;
  if(typeof module!=='undefined')module.exports=api;
})();
