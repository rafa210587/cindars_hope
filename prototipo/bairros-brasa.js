// Os hábitos sazonais voltam a cada ano. As cenas da transição acontecem uma vez.
(()=>{
  'use strict';
  const summer=s=>(s.day-1)%112>=28&&(s.day-1)%112<56;
  const wet=s=>!!s.adv?.fragments?.includes('water');
  const tr=pair=>pair[globalThis.Idioma?.atual()==='en'?1:0];
  function choice(v,id){
    const entry=v.chainLog?.[id];
    return entry?.done?entry.choice:null;
  }
  const scenes=[
    {id:'pao_sombra',place:'House_Bakery',hour:7,where:['Primeira fornada','First batch'],lines:[
      ['npc_renko','Se eu levar os pães agora, pega menos sol. Cabe um desconto?','Less sun on the loaves if I take them now. Any discount?'],
      ['npc_mella','Cabe. Carrega o cesto da próxima fornada também.','Sure. Carry the next basket too.'],
      ['npc_renko','Eu devia ter vindo depois do almoço.','I should have come after lunch.']
    ],after:['Duas alças de palha, uma com a fita da banca de Renko.','Two straw handles, one tied with a ribbon from Renko’s stall.']},
    {id:'sopa_fria',place:'House_Inn',hour:19,where:['Ceia de Brasa','Ember supper'],lines:[
      ['npc_liora','Gruta, a sopa esfriou.','Gruta, the soup’s gone cold.'],
      ['npc_gruta','Ótimo. Passei a tarde inteira esperando.','Good. I’ve waited all afternoon.'],
      ['npc_liora','Então põe mais uma concha. E promete não contar que eu soprei.','Another ladle, then. Promise you won’t tell anyone I blew on it.']
    ],after:['Uma folha de hortelã ficou presa na concha da sopa fria.','A mint leaf clings to the cold soup ladle.']},
    {id:'cera_verao',place:'House_Temple',hour:18,where:['Prateleira das velas','Candle shelf'],lines:[
      ['npc_tibbet','Se eu tirar as velas de cima, onde ficam os livros?','If I take the candles down, where do the books go?'],
      ['npc_corvus','Na minha cadeira.','On my chair.'],
      ['npc_tibbet','E o senhor?','And you?'],
      ['npc_corvus','Na sombra, ao seu lado. Se couber.','In the shade beside you. If there’s room.']
    ],after:['Os livros de oração estão empilhados no assento do padre.','Prayer books are stacked on the priest’s chair.']},
    {id:'massa_fonte',water:true,place:'House_Bakery',hour:7,where:['Massa da manhã','Morning dough'],lines:[
      ['npc_mella','Este aqui eu fiz com água da Fonte. Prova os dois.','This one’s made with Fountain water. Try both.'],
      ['npc_renko','Vou precisar de mais uma fatia de cada. Pra ter certeza.','I need another slice of each. Just to be sure.'],
      ['npc_mella','Dessa vez eu cobro. Pra ter certeza.','I’ll charge for those. Just to be sure.']
    ],after:['Um pão inteiro desapareceu em fatias de prova.','An entire loaf went in tasting slices.']},
    {id:'ritmo_bicas',water:true,place:'House_Inn',hour:19,where:['Cantiga das bicas','Spout song'],lines:[
      ['npc_liora','As bicas da praça fazem assim. Tum, ti, tum…','The spouts in the square go like this. Dum, dee, dum…'],
      ['npc_gruta','Tum, ti, tum.','Dum, dee, dum.'],
      ['npc_liora','Você disse que não cantava.','You said you didn’t sing.'],
      ['npc_gruta','Tô picando cebola.','I’m chopping onions.']
    ],after:['Três batidas de colher anunciam a próxima canção.','Three taps of a spoon announce the next song.']},
    {id:'copo_janela',water:true,place:'House_Temple',hour:18,where:['Água para quem chega','Water for arrivals'],lines:[
      ['npc_tibbet','Deixei um copo de água da Fonte na entrada. Já beberam.','I left a cup of Fountain water by the door. Someone drank it.'],
      ['npc_corvus','E o que você fez?','What did you do?'],
      ['npc_tibbet','Trouxe a jarra inteira.','Brought the whole jug.']
    ],after:['A jarra do templo ganhou um segundo copo.','A second cup now stands beside the temple jug.']}
  ];
  // Só retomar o que o jogador já decidiu. A fala ambiente e o painel usam a mesma versão.
  function dialogue(v,row){
    const lines=row.lines;
    if(row.id==='ritmo_bicas'){
      const song=choice(v,'sq_gruta_1');
      if(song==='peixe')return [...lines.slice(0,3),
        ['npc_gruta','Se esse peixe casar de novo, eu paro.','If that fish gets married again, I quit.']];
      if(song==='verdade')return [...lines.slice(0,3),
        ['npc_gruta','Só o refrão daquela história. E só quando a cozinha tá vazia.','Just the chorus of that story. And only when the kitchen’s empty.']];
    }
    if(row.id==='copo_janela'){
      const candle=choice(v,'sq_corvus_1');
      if(candle==='esperar')return [...lines,
        ['npc_corvus','Então deixa um copo junto ao prato também.','Then leave a cup beside the plate too.']];
      if(candle==='acender')return [...lines,
        ['npc_corvus','Na entrada, Tibbet. Da última vez você quase apagou a vela da janela.','By the door, Tibbet. Last time you nearly put out the candle in the window.']];
    }
    if(row.id==='pao_sombra'&&choice(v,'sq_renko_1')==='pote')return [...lines.slice(0,2),
      ['npc_renko','Dois cestos? E onde é que eu escondo o pote?','Two baskets? Where am I supposed to hide the jar?']];
    return lines;
  }
  function eligible(s,row){
    if(row.water)return wet(s);
    return summer(s);
  }
  // Conserva a posição de quem atende, os turnos noturnos e as visitas já marcadas.
  const shifts={
    npc_mella:['House_Bakery','Cobre os pães com linho para não ressecarem.','Covers the loaves with linen to keep them soft.','Separa duas massas para comparar a água da Fonte com a do poço.','Sets two doughs aside to compare Fountain and well water.'],
    npc_renko:['House_Residential_2','Separa o troco à sombra do balcão.','Counts change in the shade of the counter.','Deixa uma moringa para quem espera na fila.','Sets out a jug for the queue.'],
    npc_sylveth:['town','Vira as mudas para o lado fresco da banca.','Turns the seedlings toward the cool side of the stall.','Enche um pires de água para as abelhas.','Fills a saucer of water for the bees.'],
    npc_gruta:['House_Inn','Pica hortelã para a sopa fria.','Chops mint for cold soup.','Enche as jarras antes de servir a ceia.','Fills the pitchers before supper.'],
    npc_orlan:['House_Inn','Reserva as mesas mais frescas para quem chega da estrada.','Saves the coolest tables for travelers.','Troca a água dos quartos antes da chegada dos hóspedes.','Changes the water in the rooms before guests arrive.'],
    npc_liora:['House_Inn','Ensaia perto de uma janela aberta.','Rehearses near an open window.','Marca no tampo da mesa o ritmo das bicas da praça.','Taps the rhythm of the square’s spouts on the table.'],
    npc_corvus:['House_Temple','Deixa os bancos da sombra para quem vem descansar.','Keeps the shaded pews for those who need a rest.','Serve água da Fonte a quem chega ao templo.','Offers Fountain water to arrivals.'],
    npc_tibbet:['House_Temple','Leva as velas para a prateleira mais fresca.','Moves candles to the coolest shelf.','Recolhe os copos da entrada para lavar.','Collects cups by the door to wash them.']
  };
  const visitors={
    npc_gruta:['Procura hortelã para a sopa fria.','Looks for mint for cold soup.','Prova a água antes de decidir o tempero do caldo.','Tastes the water before seasoning the broth.'],
    npc_tibbet:['Escolhe um canto fresco para as roseiras.','Looks for a cool spot for roses.','Enche o regador das roseiras.','Fills the watering can for the roses.'],
    npc_sylveth:['Confere se o trigo aguentou o calor.','Checks how the wheat took the heat.','Procura um lugar para o pires das abelhas.','Looks for a spot for the bees’ saucer.'],
    npc_corvus:['Descansa à sombra antes de voltar ao templo.','Rests in the shade before returning to the temple.','Escuta a água de Anya em silêncio.','Listens in silence to Anya’s water.'],
    npc_mella:['Trouxe pão antes do sol alto.','Brought bread before the heat.','Compara a água da fazenda com a da praça.','Compares the farm water with the square’s.']
  };
  function shift(s,id,p){
    const v=s.village;
    if(p.activity==='sleep'||p.meeting||p.route!==id||v.activeCounter===id||v.party?.includes(id))return p;
    const farm=p.place==='farm'&&id===v.visitor;
    const row=farm?visitors[id]:shifts[id];
    if(!row||!farm&&p.place!==row[0])return p;
    const water=wet(s)&&(!summer(s)||farm||s.hour>=15);
    if(!water&&!summer(s))return p;
    let i=(farm?0:1)+(water?2:0);
    let intent=tr([row[i],row[i+1]]);
    if(id==='npc_tibbet'&&water&&v.flags?.roseira_dupla)
      intent=tr(['Divide a água entre as duas roseiras.','Shares the water between the two rosebushes.']);
    if(!farm&&id==='npc_corvus'&&water&&choice(v,'sq_corvus_1')==='esperar')
      intent=tr(['Enche o copo junto ao prato reservado.','Fills the cup beside the reserved plate.']);
    if(id==='npc_renko'&&!water&&choice(v,'sq_renko_1')==='calar')
      intent=tr(['Mantém uma cadeira na sombra para quem guardou silêncio.','Keeps a chair in the shade for someone who kept quiet.']);
    const activity=farm?(water?'examine':'tend'):id==='npc_tibbet'?'tend':id==='npc_liora'&&water?'play':p.activity;
    return {...p,intent,activity};
  }
  const api={summer,wet,choice,scenes,eligible,shift,dialogue};
  globalThis.BairrosBrasa=api;
  if(typeof module!=='undefined')module.exports=api;
})();
