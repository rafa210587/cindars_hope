// Primeiro ano. As duas falas funcionam separadas, mesmo para quem perdeu a despedida.
(()=>{
  'use strict';
  const seasons={
    npc_pip:[
      ['Tô mudando a rota pra Brasa. Se eu correr por aqui, só pego sol em uma orelha.','I’m changing my route for Ember. This way only one ear gets sun.'],
      ['Descobri o defeito da rota pela sombra. De tarde ela muda de lado!','Found a flaw in the shady route. It switches sides in the afternoon!']],
    npc_sylveth:[
      ['Se ainda tem cenoura no chão, dá uma olhada nela antes da virada. Brasa é tempo de trigo.','Check any carrots still in the ground before the turn. Ember is wheat season.'],
      ['Plantei trigo bem cedinho. Agora vou sentar aqui e esperar a sombra me alcançar.','I planted wheat early. Now I’ll sit here and wait for the shade to catch up.']],
    npc_dagna:[
      ['Passei a mão no cabo da pá. Mais dois dias desse sol e eu frito um ovo nele.','Felt the shovel handle. Two more days of sun and I could fry an egg on it.'],
      ['Enrolei o cabo da pá em pano molhado. Pode rir. Minha mão tá inteira.','Wrapped the shovel handle in wet cloth. Laugh all you want. I still have my palm.']],
    npc_gruta:[
      ['Último caldo grosso de Semeio. Raspa bem a tigela que vou testar uma coisa amanhã.','Last thick broth of the season. Scrape the bowl clean. I’m trying something tomorrow.'],
      ['É sopa fria, sim. Se mais um vier me avisar que o fogo apagou, vai lavar a panela.','Yes, it’s cold soup. Next person to tell me the fire went out gets to wash the pot.']],
    npc_renko:[
      ['Comprei um toldo. Caro? Imagina. Vou pôr a banca dois passos mais pra frente e vender na sombra.','I bought an awning. Expensive? Hardly. Two steps forward and I can sell in the shade.'],
      ['O toldo ficou ótimo. A sombra caiu na fila inteira. Quer adivinhar quem ficou no sol?','Great awning. Shaded the whole queue. Guess who’s still in the sun?']],
    npc_liora:[
      ['Vou cantar mais cedo em Brasa. Quero pegar a hora em que o povo abre as janelas.','I’ll sing earlier in Ember. I want to catch people opening their windows.'],
      ['Abri a boca pra cantar e ouvi seis venezianas rangendo no mesmo tom. Que entrada!','I opened my mouth to sing and six shutters creaked in tune. What an entrance!']],
    npc_maelor:[
      ['Nesta época eu levanto antes do sol. Gosto de ganhar dele de vez em quando.','This time of year I get up before the sun. Nice to beat it once in a while.'],
      ['O sol chegou primeiro. Ainda assim, fiz questão de dar bom dia.','The sun got here first. I made a point of wishing it good morning anyway.']],
    npc_corvus:[
      ['Antes de Brasa eu viro os bancos do templo. A sombra da tarde muda de fileira.','Before Ember I turn the benches. The afternoon shade moves over a row.'],
      ['A porta do templo fica aberta no calor. Pode entrar só pra descansar os pés.','The temple door stays open in the heat. You can come in just to rest your feet.']],
    npc_thalindra:[
      ['Estou tirando os livros da janela. Um verão ali e a lombada perde o título.','I’m moving books away from the window. One summer there and the titles fade.'],
      ['Os títulos estão salvos. Agora preciso descobrir onde pus a escada.','The titles are safe. Now I need to find where I put the ladder.']],
    npc_vaalara_wanderer_01:[
      ['Vou trocar a manta por um segundo cantil. Quem anda sabe o peso da sede.','I’ll trade my blanket for another flask. Walk far enough and you learn the weight of thirst.'],
      ['Um cantil pra ida, outro pra volta. Se aceitar um gole, fico mais um pouco.','One flask each way. Take a sip and I’ll stay a little longer.']],
    npc_brumdar:[
      ['Vou adiantar a forja. Em Brasa, ao meio-dia, até o ferro quer sair daqui.','I’ll start the forge early. By noon in Ember even the iron wants out.'],
      ['Terminei a primeira leva antes do sol alto. Pode falar baixo. A bigorna tá dormindo.','Finished the first batch before the sun got high. Speak softly. The anvil’s asleep.']],
    npc_eiran:[
      ['Tem uma sombra fininha junto da cerca. As cabras já começaram a disputar.','There’s a sliver of shade by the fence. The goats are already arguing over it.'],
      ['Estiquei um pano pras cabras. Agora disputam qual delas vai comer a corda.','I put up a sheet for the goats. Now they’re fighting over who gets to eat the rope.']],
    npc_hess:[
      ['Cheira essa tira. Se o couro pede óleo antes de Brasa, eu escuto.','Smell this strap. When leather asks for oil before Ember, I listen.'],
      ['Dobra a correia devagar. Tá ouvindo? Nem um estalo. Assim é que eu gosto.','Bend the strap slowly. Hear that? Not a single crack. Just right.']],
    npc_mella:[
      ['Vou testar uma fornada antes do amanhecer. Se sentir cheiro de pão, ainda pode virar pro outro lado.','I’ll try baking before dawn. If you smell bread, you can still roll over.'],
      ['A primeira fornada saiu no escuro. Vendi três pães pra gente de camisola.','First batch came out in the dark. Sold three loaves to people in nightshirts.']],
    npc_sael:[
      ['Mais uns dias e os peixes vão procurar a sombra da ponte. Vou chegar antes.','A few more days and the fish will head for the shade under the bridge. I’ll get there first.'],
      ['Tem peixe embaixo da ponte. Tem pescador também. Quietinho.','Fish under the bridge. A fisherman too. Quiet now.']],
    npc_ozzra:[
      ['Marquei o nível da água nos frascos. Quero ver quanto Brasa leva sem pedir.','Marked the water level in my flasks. Let’s see how much Ember takes without asking.'],
      ['Sumiram dois dedos de água. Do frasco tampado também. Preciso rever minhas rolhas.','Two fingers of water gone. Even from the sealed flask. I must check my corks.']],
    npc_mirela:[
      ['Vou deixar uma dobra por dentro. Quando vier o calor, você solta a manga aqui.','I’ll leave a fold inside. When the heat comes, undo the sleeve here.'],
      ['Metade da cidade me pediu manga curta. A outra metade quer bolso no tecido que sobrou.','Half the town wanted short sleeves. The rest want pockets from the scraps.']],
    npc_nimble:[
      ['Se eu ligar uma hélice à maçaneta, cada freguês que entrar faz um ventinho.','If I fit a propeller to the doorknob, each customer brings a breeze.'],
      ['A hélice funciona! Alguém viu pra onde foram os recibos?','The propeller works! Did anyone see where the receipts went?']],
    npc_savra:[
      ['Estou colhendo as folhas mais tenras antes do calor. Cheira a ponta dos meus dedos.','I’m gathering the tender leaves before the heat. Smell my fingertips.'],
      ['As folhas secaram numa tarde. Uma pitada basta. Guarda o resto longe da janela.','The leaves dried in an afternoon. A pinch is plenty. Keep the rest away from the window.']],
    npc_zrix:[
      ['Vou refazer as marcas do caminho. Em Brasa, a melhor trilha passa debaixo das árvores.','I’ll redo the trail marks. In Ember the best path runs under the trees.'],
      ['Segue as marcas pela sombra. Demora dez minutos a mais e economiza meio cantil.','Follow the marks through the shade. Ten minutes longer, half a flask saved.']],
    npc_alaric:[
      ['Quero testar a ronda sem a capa. Se eu começar a andar torto, avisa.','I want to try patrolling without my cloak. Tell me if I start listing.'],
      ['Sem a capa eu ando bem. Só continuo estendendo o braço pra tirar ela do caminho.','I walk fine without the cloak. I still reach back to sweep it aside.']],
    npc_gurd:[
      ['Antes da virada vou dar folga às tábuas da ponte. Madeira também estica.','Before the turn I’ll give the bridge planks some room. Wood stretches too.'],
      ['A ponte parou de gemer no calor. Agora sou eu que faço barulho quando me abaixo.','The bridge stopped groaning in the heat. Now it’s me when I bend down.']],
    npc_hund:[
      ['O metal do portão estala quando esquenta. Estou contando o intervalo.','The gate metal clicks as it warms. I’m timing the gaps.'],
      ['Três estalos e o sol bate na guarita. Posso fazer a troca de guarda de olhos fechados.','Three clicks and sunlight hits the guard post. I could change shifts with my eyes shut.']],
    npc_mara:[
      ['Todo ano separo uma folha pras pessoas que ainda vão escrever Semeio por engano.','Every year I set aside a sheet for those who’ll still write the old season by mistake.'],
      ['Primeiro erro de data de Brasa. Meu. Passe a borracha, por favor.','First wrong date of Ember. Mine. Pass the eraser, please.']],
    npc_orlan:[
      ['Vou levar duas mesas pra fora. No fim de Semeio todo mundo quer jantar olhando o céu.','I’ll take two tables outside. At season’s end everyone wants supper under the sky.'],
      ['As mesas lá fora ficaram cheias. Alguém trouxe até a cadeira de casa.','Both outdoor tables filled up. Someone even brought a chair from home.']],
    npc_tibbet:[
      ['Vou guardar as velas na prateleira de baixo. Lá em cima elas se curvam antes da oração.','I’ll keep the candles on the lower shelf. Up high they bow before prayers.'],
      ['Só uma vela entortou. Virei ela pra parede. Agora parece que tá pensando.','Only one candle bent. I turned it to the wall. Now it looks thoughtful.']],
    npc_tovin:[
      ['Estou copiando o calendário de Brasa. Por favor, não apoie a mão no dia três.','I’m copying the Ember calendar. Please keep your hand off day three.'],
      ['O borrão caiu bem no dia três. Vou transformar em lua.','The blot landed right on day three. I’ll make it a moon.']],
    npc_velorin:[
      ['Propus encurtar as reuniões no calor. O debate já dura duas tardes.','I proposed shorter meetings in the heat. We’ve debated it for two afternoons.'],
      ['Aprovei a primeira sessão ao ar livre. Acabou assim que o banco esquentou.','I approved our first outdoor session. It ended when the bench got hot.']],
    npc_yael:[
      ['Guardei um pedaço de lona pra Brasa. Tem gente que paga bem por um palmo de sombra.','Saved a bit of canvas for Ember. Some people pay well for a handspan of shade.'],
      ['Debaixo da lona cabem duas pessoas e um segredo. Se trouxer mais alguém, fala baixo.','Under this canvas there’s room for two and a secret. Bring anyone else and speak softly.']]
  };
  const echoes={
    npc_sylveth:['npc_pip','Plantei girassóis na rota nova do Pip. Até crescerem, dei um chapéu pra ele.','I planted sunflowers on Pip’s new route. Until they grow, I gave him a hat.'],
    npc_gruta:['npc_liora','A Liora acordou a rua cantando. Servi sopa fria no desjejum e ainda pediram bis.','Liora woke the street singing. I served cold soup for breakfast and they asked for an encore.'],
    npc_orlan:['npc_gruta','Pus as mesas na rua. A Gruta mandou a sopa fria e um recado pra eu não esquentar. Sublinhado.','I set the tables outside. Gruta sent cold soup with a note saying not to heat it. Underlined.'],
    npc_liora:['npc_hess','Passei a correia nova do Hess pelo ombro. Perdi o rangido que marcava a entrada da segunda voz.','I slipped on Hess’s new strap. Lost the squeak that cued the harmony.'],
    npc_hund:['npc_gurd','A ponte ficou quieta depois do conserto do meu irmão. Agora escuto o Gurd vindo pelo assobio.','My brother fixed the bridge. Now I hear Gurd coming by his whistle.'],
    npc_tovin:['npc_mara','Mara separou uma folha pra quem errasse a data. Preciso pedir outra. Em meu nome.','Mara set a sheet aside for wrong dates. I need another. For myself.'],
    npc_mirela:['npc_brumdar','O Brumdar acendeu a forja tão cedo que me trouxe três aventais pra remendar antes do café.','Brumdar lit the forge so early he brought me three aprons to mend before breakfast.'],
    npc_tibbet:['npc_corvus','O padre virou os bancos pra sombra. Deixou o meu banquinho no meio deles. É a primeira vez.','Father turned the benches into the shade. He put my little stool among them. That’s a first.']
  };
  const choices={
    npc_pip:{
      devolver:['Na rota de Brasa tem uma caixa baixa. Quando entrego uma ficha, viro pra baixo. Igual você fez.','There’s a low mailbox on my Ember route. I deliver cards face down, like you did.'],
      ler:['Com esse vento de Brasa eu prendo a ficha por dentro. Se cair, deixa que eu leio o endereço.','In this Ember wind I pin the card inside. If it falls, let me read the address.']},
    npc_sylveth:{
      envelopes:['Separei os envelopes de trigo pela sua letra. O mais tortinho ficou pra minha horta.','I sorted the wheat packets by your handwriting. Kept the crooked one for my garden.'],
      ouvir:['Lembra do feijão pintado? Guardei os grãos na parte mais fresca da casa. Bem do lado da cama.','Remember the speckled bean? I kept the seeds in the coolest spot in the house. Right by my bed.']},
    npc_renko:{
      pote:['Com o toldo novo dá pra ver o fundo da banca. Sim, já tirei o pote de lá.','You can see the back of the stall under my new awning. Yes, I moved the jar.'],
      calar:['Meu toldo faz sombra pra fila toda. Pra quem sabe guardar silêncio, tem até cadeira.','My awning shades the whole queue. Those who can keep quiet even get a chair.']},
    npc_liora:{
      inventar:['Cantei nosso verso na primeira manhã de Brasa. Alguém na janela inventou outro pior. Perdemos!','I sang our verse on the first morning of Ember. Someone at the window made up a worse one. We lost!'],
      anotar:['Prendi os três compassos na janela pra cantar de manhã. O vento virou a página na hora certa.','I pinned those three bars to the window for my morning song. The wind turned the page right on cue.']}
  };
  const waterId='mq_act1_05_fragmento_da_agua',silverId='mq_act2_01_records_of_silver';
  function choice(v,id){
    const q=v.chainLog?.['sq_'+id.slice(4)+'_1'];
    return q?.done?q.choice:null;
  }
  function seasonal(s,id,social,links){
    const v=s.village,lines=seasons[id];
    if(!lines||s.day<22||s.day>35||social.absent(v,id))return;
    if(s.day<=28)return lines[0];
    const answer=choices[id]?.[choice(v,id)];
    if(answer&&(!social.strained(v,id)||id==='npc_pip'&&choice(v,id)==='ler'))return answer;
    if(v.flags.tibbet_traido&&id==='npc_tibbet')return ['As velas estão guardadas. Pode ir aproveitar a sombra.','The candles are put away. Go enjoy the shade.'];
    const echo=echoes[id];
    if(echo&&!social.strained(v,id)){
      const [peer,...line]=echo;
      if(v.smallTalk?.[peer]?.seen?.sowing&&v.friend[peer]>0&&!social.absent(v,peer)&&links.sente(id,peer).length)return line;
    }
    return lines[1];
  }
  function milestone(s,id){
    const v=s.village,q=v.quests[waterId],silver=v.quests[silverId];
    if(!q||silver?.done||v.quests.mq_act2_05_fragment_of_memory?.done)return;
    const wet=s.adv?.fragments?.includes('water');
    if(id==='npc_corvus'&&wet){
      const c=choice(v,id);
      if(c==='esperar')return ['Ouvi a Fonte antes do sino. Pus um copo de água ao lado daquele prato que deixamos. Obrigado por guardar o lugar.','I heard the Fountain before the bell. I set a glass of water by that plate we left. Thank you for keeping the place.'];
      if(c==='acender')return ['A Fonte voltou a correr. Da janela onde você acendeu a vela, vi a chama inteira na água. Venha ver.','The Fountain flows again. From the window where you lit the candle I saw the whole flame in the water. Come see.'];
      return ['Ouça. Deixei o sino quieto pra cidade ouvir a Fonte. Você trouxe a Água de volta. Quer ficar aqui um pouco?','Listen. I left the bell silent so the town could hear the Fountain. You brought the Water back. Will you stay a while?'];
    }
    if(id==='npc_thalindra'&&wet&&q.done&&silver&&!silver.done){
      if(s.bag.item_material_silver_ore)return ['Trouxe a prata? Deixe a amostra sobre o pano. Quero comparar o brilho com as letras do registro.','You brought silver? Lay the sample on the cloth. I want to compare its sheen with the writing in the register.'];
      return ['Desde que a Fonte voltou, há um brilho de prata no registro. Preciso de uma amostra. Procure nas galerias de gelo, depois do andar 25.','Since the Fountain returned the register has a silver sheen. I need a sample. Look in the ice galleries beyond floor 25.'];
    }
  }
  function advice(s,id){
    const v=s.village,q=v.quests[waterId];
    if(q?.done||s.adv?.fragments?.includes('water'))return;
    if(id==='npc_maelor'&&v.quests.mq_act1_03_eco_da_agua&&!v.quests.mq_act1_03_eco_da_agua.done&&s.day>=22)
      return ['Na sua fazenda, encoste o ouvido no chão. Depois faça o mesmo no quinto andar. Foi assim que reconheci o som.','Put your ear to the ground on your farm. Then do the same on the fifth floor. That’s how I knew the sound.'];
    if(!q)return;
    if(s.adv?.carried?.includes('water')){
      if(id==='npc_corvus')return ['Trouxe o fragmento? Leve-o à Fonte e integre a Água. Vou ficar aqui, escutando.','You have the fragment? Take it to the Fountain and integrate the Water. I’ll be here listening.'];
      return;
    }
    if(id==='npc_dagna'&&s.adv?.deepestXpFloor===19&&s.day<=28)
      return ['A passagem pro vinte ainda tá fechada. Volta em Brasa. Dá tempo de revisar a picareta e guardar três minérios de ferro.','The way to twenty is still shut. Come back in Ember. Time to check the pick and save three iron ore.'];
    if(id==='npc_brumdar'&&s.adv?.deepestXpFloor>=19&&s.day>=29)
      return ['Vai pro vinte? Me mostra o fio dessa arma antes. Prefiro ver você duas vezes na oficina que uma na maca.','Going to twenty? Let me see that edge first. I’d rather see you twice in the shop than once on a stretcher.'];
  }
  function allowContext(s,id,need){
    if(need!=='flag_main_post_act1')return true;
    const v=s.village;
    if(id==='npc_thalindra'||id==='npc_yael')return false;
    if(id==='npc_sael'&&!v.flags.peixe_alianca)return false;
    const day=v.quests[waterId]?.finishedDay;
    // A praça reage primeiro ao que viu. Rumores da fase entram depois da primeira semana.
    return !day||s.day-day>=7||id==='npc_pip'||id==='npc_corvus';
  }
  const api={seasons,echoes,seasonal,milestone,advice,allowContext};
  globalThis.ViradaBrasa=api;
  if(typeof module!=='undefined')module.exports=api;
})();
