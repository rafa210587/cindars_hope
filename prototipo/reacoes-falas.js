// O primeiro nome fala. O segundo é quem recebeu um presente de que gostou.
(()=>{
  'use strict';
  const gifts=[
    ['pip','gruta','A Gruta mandou agradecer. Mandou eu dizer que não precisava. E perguntar onde você achou.','Gruta says thanks. She says you shouldn’t have. Also, where did you find it?'],
    ['velorin','corvus','Corvus me pediu uma palavra bonita pra agradecer. Sugeri “obrigado”.','Corvus asked for an elegant way to thank you. I suggested “thanks”.'],
    ['sylveth','pip','Pip largou a mochila na minha banca pra me mostrar o presente. Ainda tá lá. A mochila.','Pip left his satchel at my stall to show me your gift. It’s still there. The satchel.'],
    ['eiran','hund','Hund assobiou a ronda inteira. Até a cabra sabe o que você deu pra ele.','Hund whistled all through his rounds. Even the goat knows what you gave him.'],
    ['mirela','hess','Hess guardou o embrulho que você fez. Vai tirar o molde pelas dobras.','Hess kept your wrapping. He’s taking a pattern from the folds.'],
    ['liora','gruta','A Gruta gostou tanto que me pediu uma rima pro seu nome. Me diz como é que se pronuncia mesmo?','Gruta liked it so much she wants a rhyme for your name. Remind me how you say it?'],
    ['savra','eiran','Eiran veio me contar do presente. Primeira vez que ele bate aqui sem trazer alguém mordido.','Eiran told me about your gift. First time he’s come by without someone who’s been bitten.'],
    ['brumdar','dagna','A Dagna entrou aqui pra mostrar seu presente e saiu sem pedir ferramenta. Anotei a data.','Dagna came to show me your gift and left without asking for a tool. I marked the date.'],
    ['sael','maelor','Maelor quis te mandar um agradecimento pelo cais. Falei que a pé chegava antes.','Maelor wanted to send his thanks by boat. I said I’d be quicker on foot.'],
    ['renko','mella','Mella me contou o que ganhou. Perguntei quanto custou. Ela me pôs pra fora com a vassoura.','Mella told me what you gave her. I asked the price. She chased me out with a broom.'],
    ['zrix','alaric','Presente pro Alaric? Bom. Quem sabe agora ele revista só uma vez cada caixote.','A gift for Alaric? Good. Maybe now he’ll search each crate only once.'],
    ['yael','tovin','Tovin queria passar recibo do presente. Convenci ele a escrever um bilhete.','Tovin wanted to issue a receipt for your gift. I talked him into writing a note.'],
    ['dagna','brumdar','Brumdar disse que gostou. Duas vezes. Você tem ideia de quantas palavras isso dá pra ele?','Brumdar said he liked it. Twice. Do you know how many words that is for him?'],
    ['thalindra','mara','Mara usou a fita do seu presente pra marcar uma página. Já encontrei a página três vezes.','Mara marked a page with the ribbon from your gift. I’ve found that page three times now.'],
    ['mella','renko','O Renko me mostrou o presente e nem falou em preço. Tá se sentindo bem, será?','Renko showed me your gift without mentioning a price. Think he’s feeling all right?'],
    ['nimble','orlan','Orlan pediu uma prateleira pro que você trouxe. Já medi. Duas vezes, que ele tava olhando.','Orlan wants a shelf for what you brought. I measured twice. He was watching.'],
    ['corvus','brumdar','Brumdar veio agradecer por uma gentileza sua. Acho que ensaiou comigo pra dizer a você.','Brumdar came to give thanks for your kindness. I think he was practising on me.'],
    ['mara','tovin','Tovin me acordou pra contar do presente. Se ele disser que só sorriu, é mentira.','Tovin woke me to tell me about your gift. If he says he only smiled, he’s lying.'],
    ['tibbet','velorin','Velorin me pediu pra agradecer em nome dele. Era uma frase bem maior quando saiu de lá.','Velorin asked me to thank you for him. It was a much longer sentence when it left his mouth.'],
    ['gurd','hund','Meu irmão virou o bolso do avesso pra me mostrar que guardou até o barbante do presente.','My brother turned his pocket inside out to show me he’d even saved the string from your gift.'],
    ['ozzra','sael','Sael me fez pesar seu presente. Depois quis saber quanto pesava a surpresa.','Sael had me weigh your gift. Then wanted to know how much the surprise weighed.'],
    ['hess','liora','A Liora veio me mostrar o que ganhou. Pediu uma alça antes de eu ver o tamanho.','Liora came to show me your gift. Asked for a strap before I’d even seen the size.'],
    ['hund','gurd','Gurd disse que foi pouca coisa. Depois atravessou a cidade pra me mostrar.','Gurd said it was nothing much. Then he crossed town to show me.'],
    ['gruta','liora','Liora rimou seu presente com “assado”. Não faço ideia de como. Não vou mudar o jantar.','Liora rhymed your gift with “roast”. No idea how. Dinner’s still the same.'],
    ['alaric','pip','Pip parou na guarita pra mostrar o presente. Lancei como parada de serviço.','Pip stopped at the guard post to show me your gift. I logged it as an official stop.'],
    ['orlan','gruta','Gruta me pediu um canto seguro pro seu presente. Agora eu tenho uma chave a mais.','Gruta asked for a safe spot for your gift. Now I have another key.'],
    ['tovin','yael','Yael me perguntou se presente gera dívida. Dei minha palavra que não. Ela pediu por escrito.','Yael asked if a gift creates a debt. I gave her my word it didn’t. She wanted that in writing.'],
    ['maelor','yael','Yael me falou do seu presente. Pediu que eu não fizesse alarde. Chega mais perto pra eu agradecer.','Yael told me about your gift. Asked me not to make a fuss. Come closer so I can thank you.']
  ];
  const lines={
    fila:['pip','Quando você tava lá embaixo, dava pra ver o fundo? É que eu queria saber se tinha fila.','When you were down there, could you see the bottom? I just wanted to know if there was a queue.'],
    aviso:['corvus','Se a água te trouxer de novo, quem você quer que eu avise? Posso deixar a linha em branco.','If the water brings you back again, who should I tell? I can leave the line blank.'],
    pulso:['maelor','Na volta, alguém te segurou pelo pulso? Mostra onde. Devagar.','On the way back, did anyone take your wrist? Show me where. Slowly.'],
    mercadoria:['renko','O preço caiu e você vendeu mesmo assim. Quando a banca esvaziar, passa aqui antes de colher.','The price dropped and you sold anyway. Once the stall clears, come see me before you harvest.'],
    pechincha:['gruta','Renko veio cantar na minha cozinha. Da próxima vez que ele oferecer tão pouco, manda ele cantar pra você também.','Renko came singing into my kitchen. Next time he offers so little, make him sing for you too.'],
    trigo:['mella','O trigo que você levou pro templo deu pão até pras casas do fim da rua. Guardei os dois de casca mais mole.','Your wheat at the temple made enough bread for the last houses on the street. I saved the two softest loaves.'],
    sopa:['savra','Com o pão que veio do templo consegui dar o remédio antes do meio-dia. Obrigada por levar aquele trigo.','With the bread from the temple I got the medicine down before noon. Thanks for bringing that wheat.'],
    mesa:['orlan','Pus mais dois lugares pro pão do templo. Acabei juntando as mesas.','I set two extra places for the bread from the temple. Ended up pushing the tables together.'],
    pedra:['yael','Quanto tempo levou até abrir a mão? A primeira vez eu quase soltei a pedra antes da hora.','How long before their hand opened? My first time I almost let go of the stone too soon.'],
    vigia:['tibbet','Quem você trouxe da caverna dormiu até o sino. Eu fiquei ali. Pra ter a quem perguntar onde estava.','The one you brought back slept till the bell. I stayed so there’d be someone to ask where they were.'],
    margem:['savra','Na margem, uma pessoa reconheceu sua voz. Pediu que eu te dissesse “eu lembro”.','Someone on the bank recognised your voice. Asked me to tell you, “I remember.”'],
    mortos:['yael','Três pedras partidas. Se ainda tiver uma mão fechada na próxima, espera um pouco.','Three shattered stones. If a hand is still holding the next one, wait a little.'],
    velas:['tibbet','Separei três velas. Se souber o nome de algum deles, eu queria ouvir.','I set aside three candles. If you know any of their names, I’d like to hear them.'],
    porta:['gruta','Ficou do lado do Pip. Fez bem. Amanhã vou bater na porta de novo.','You stood by Pip. Good. I’ll knock again tomorrow.'],
    cadeira:['pip','Você ficou enquanto a Gruta falava. Eu tava com medo de ter que escolher quem ia embora.','You stayed while Gruta talked. I was scared I’d have to choose who left.'],
    recibos:['tovin','Vou conferir os recibos que você deu à Mara com as datas dos ensaios. Me empresta a luz?','I’ll check the receipts you gave Mara against the rehearsal dates. Can I borrow the light?'],
    visita:['mella','Obrigada por bater na minha porta antes de sair contando. Ainda não quero falar com a Yael.','Thanks for knocking on my door before telling everyone. I’m still not ready to talk to Yael.'],
    livro:['liora','Thalindra me contou. Vou querer ver cada linha onde emprestaram a minha voz. Você vem comigo?','Thalindra told me. I want to see every entry where they lent out my voice. Will you come with me?'],
    copia:['mara','Guardei a cópia que você trouxe do templo. Agora, se sumir uma linha, temos como provar.','I kept the copy you brought from the temple. Now if a line disappears, we can prove it.'],
    busca:['alaric','Li a correção da Mara. Vou começar pelas botas. Quem viu seu tio sair de casa?','I read Mara’s correction. I’ll start with the boots. Who saw your uncle leave home?'],
    confianca:['tibbet','As velas estão no altar. Eu queria ter escolhido a hora de contar ao padre.','The candles are on the altar. I wanted to choose when to tell the priest.'],
    ouvido:['corvus','Você fez bem em me contar. Deixa que eu falo com Tibbet.','You were right to tell me. I’ll speak to Tibbet.']
  };
  const api={gifts,lines};
  globalThis.FalasReacoes=api;
  if(typeof module!=='undefined')module.exports=api;
})();
