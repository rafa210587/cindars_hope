// Coordenadas de chão da cidade (1536 × 1024). Os dois primeiros pontos
// reservam os lugares de conversa, fora do acesso frontal à Fonte.
(()=>{
  'use strict';
  const paths={
    sombra:[[694,423],[715,462],[697,464],[689,439]],
    bica:[[864,420],[844,462],[862,456],[868,434]]
  };
  const brasa=s=>(s.day-1)%112>=28&&(s.day-1)%112<56;
  const wet=s=>!!s.adv?.fragments?.includes('water');
  const pauses={
    npc_pip:[11,13,'sombra','deliver','Entrega os envelopes pela sombra dos canteiros.','Delivers envelopes in the shade along the flower beds.'],
    npc_liora:[13,15,'sombra','play','Ensaia na sombra da praça, onde a pedra ainda está fresca.','Rehearses in the shade where the paving is still cool.'],
    npc_tibbet:[15,16,'sombra','examine','Procura um caminho fresco para levar as velas.','Looks for a cool way to carry the candles.']
  };
  const waterStops={
    npc_dagna:[11,12,'bica','examine','Compara o brilho da pedra seca com o da pedra molhada.','Compares the sheen of a dry stone with a wet one.'],
    npc_gurd:[12,13,'bica','craft','Verifica se as juntas da bacia seguram a água.','Checks the basin joints for leaks.'],
    npc_liora:[16,17,'bica','listen','Tenta acompanhar o compasso das três bicas.','Listens for the rhythm of the three spouts.'],
    npc_hund:[17,18,'bica','guard','Escuta os passos por cima do barulho da água.','Listens for footsteps over the sound of the water.']
  };
  function visit(s,id,p){
    const v=s.village;
    if(p.place!=='town'||p.route!==id||p.stage||v.party?.includes(id)||v.activeCounter===id||
      v.visitor===id||v.weather==='Chuva'||v.weather==='Tempestade')return p;
    for(const row of [brasa(s)&&pauses[id],wet(s)&&waterStops[id]]){
      if(!row||s.hour<row[0]||s.hour>=row[1])continue;
      return {...p,route:row[2],activity:row[3],intent:row[globalThis.Idioma?.atual()==='en'?5:4],pause:p.pause+1.5};
    }
    return p;
  }
  const scenes=[
    {id:'aba_chapeu',hour:12,route:'sombra',lines:[
      ['npc_sylveth','Pip, a aba do chapéu vai na frente.','Pip, the brim goes in front.'],
      ['npc_pip','E quem faz sombra pras sementes nas minhas costas?','Then who shades the seeds on my back?'],
      ['npc_sylveth','Põe a bolsa aqui. Vou costurar uma aba pra ela também.','Put your bag here. I’ll sew a brim for it too.']
    ],after:['Uma tira de palha ficou presa no banco dos girassóis.','A strip of straw caught on the bench by the sunflowers.']},
    {id:'junta_fonte',hour:17,route:'bica',lines:[
      ['npc_hund','Tá pingando do lado de fora, Gurd.','It’s dripping on the outside, Gurd.'],
      ['npc_gurd','Tira a mão da bica, meu irmão.','Take your hand out of the spout, brother.'],
      ['npc_hund','Parou.','It stopped.'],
      ['npc_gurd','Primeiro conserto que eu faço de braços cruzados.','First repair I’ve done with my arms folded.']
    ],after:['Duas impressões de mãos molhadas secam na pedra da Fonte.','Two wet handprints dry on the Fountain stone.']},
    {id:'troco_ficha',choice:'devolver',hour:13,route:'bica',lines:[
      ['npc_pip','Segura minha ficha enquanto eu encho o cantil?','Hold my card while I fill my flask?'],
      ['npc_hund','Assim, de cabeça pra baixo?','Like this, upside down?'],
      ['npc_pip','Virada pra baixo. Aprendi com uma pessoa da fazenda.','Face down. Someone from the farm taught me.']
    ],after:['Hund guardou uma moeda sobre o papel para o vento não levar.','Hund set a coin on the paper to keep it from blowing away.']},
    {id:'bolso_ficha',choice:'ler',hour:13,route:'bica',lines:[
      ['npc_hund','Me dá a ficha que eu seguro.','Give me the card. I’ll hold it.'],
      ['npc_pip','Segura o cantil. Da última vez que a ficha saiu da minha mão, leram o verso.','Hold the flask. Last time I let go of the card, someone read the back.'],
      ['npc_hund','Então abre a tampa pra mim. Vou precisar das duas mãos.','Then take the cap off for me. I’ll need both hands.']
    ],after:['Pip prende a ficha no bolso de dentro antes de chegar à bica.','Pip pins the card inside his pocket before reaching the spout.']}
  ];
  function eligible(s,row){
    const v=s.village;
    if(row.route==='sombra')return brasa(s);
    if(!wet(s))return false;
    const log=v.chainLog?.sq_pip_1;
    return !row.choice||log?.done&&log.choice===row.choice;
  }
  const approaches={11:['npc_pip','npc_sylveth'],12:['npc_pip','npc_hund'],16:['npc_hund','npc_gurd']};
  function approach(s,id,p,routines,meetings){
    if(!approaches[Math.floor(s.hour)]?.includes(id)||p.place!=='town'||p.stage||
      p.route!==id&&!paths[p.route]||!brasa(s)&&!wet(s))return p;
    const q=meetings.schedule(s,routines);
    if(!q?.square||q.hour!==Math.floor(s.hour)+1||!q.present.includes(id))return p;
    const en=globalThis.Idioma?.atual()==='en';
    return {...p,route:q.route,intent:en?'On the way to the square.':'A caminho da praça.'};
  }
  function together(meeting,actors){
    return meeting.present.every((id,i)=>{
      const a=actors.find(actor=>actor.key===id),[x,y]=paths[meeting.route][i];
      return a&&Math.hypot(a.x-x,a.y-y)<=22;
    });
  }
  // Curvas da calçada entre canteiros. A simulação de corpos ainda controla cada passo.
  const west=[[633,448],[661,441],[690,441]];
  const south=[[654,612],[647,604],[654,590],[690,576],[754,562],[768,540],[796,505]];
  const front=[[704,441],[740,476],[782,484],[825,476]];
  const walks={
    npc_pip:{sombra:[[633,697],[654,612],[647,604],[633,498],...west],bica:[[633,697],...south]},
    npc_sylveth:{sombra:[[476,455],[484,469],[512,491],[604,476],...west]},
    npc_hund:{bica:[[612,469],...west,...front]},
    npc_gurd:{bica:[[647,633],...south]},
    npc_dagna:{bica:[[1116,548],[1010,548],[996,548],[796,562],[789,555],[789,512]]},
    npc_tibbet:{sombra:[[882,725],[853,697],[832,683],[825,640],[789,548],[761,505]]},
    npc_liora:{sombra:[[640,434],[654,441],[690,441]],bica:[[640,434],[654,441],...front]}
  };
  function guide(actors,previous){
    if(!previous?.length)return actors;
    for(const a of actors){
      if(!walks[a.key])continue;
      const prev=previous.find(x=>x.key===a.key);
      if(!prev)continue;
      let way=prev.walkToSquare,index=prev.walkIndex||0;
      if(prev.squareRoute!==a.squareRoute){
        const route=walks[a.key][a.squareRoute||prev.squareRoute];
        if(!route)continue;
        way=prev.squareRoute&&a.squareRoute?front:a.squareRoute?route:route.slice().reverse();
        index=0;
        // A troca de horário pode acontecer a meio caminho.
        const distance=([x,y])=>Math.hypot(prev.x-x,prev.y-y);
        for(let j=1;j<way.length;j++)if(distance(way[j])<distance(way[index]))index=j;
      }
      if(!way)continue;
      while(index<way.length&&Math.hypot(prev.x-way[index][0],prev.y-way[index][1])<10)index++;
      if(index<way.length){
        a.walkToSquare=way;a.walkIndex=index;
        [a.x,a.y]=way[index];
      }
    }
    return actors;
  }
  const api={paths,visit,scenes,eligible,approach,together,guide};
  globalThis.PracaBrasa=api;
  if(typeof module!=='undefined')module.exports=api;
})();
