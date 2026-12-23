// Convites de amizade em ordem de fase dos encontros.
(() => {
  'use strict';
  const convites = {
    npc_thalindra: {
      returns:[
        {"result":["Você ouve asas. Thalindra revela um livrinho aberto pelo meio. “Quase.”","You hear wings. Thalindra reveals a little book open in the middle. “Close.”"],"later":["Guardei o passarinho na estante de cima.","I shelved the little bird up high."]},
        {"result":["“Passos na escada?” Thalindra mostra dois dedais e uma régua de madeira.","“Steps on the stairs?” Thalindra shows you two thimbles and a wooden ruler."],"later":["Os dedais fazem mais barulho na descida.","The thimbles are louder going down."]},
        {"result":["Um estalo seco. Você acerta a pena quebrada. Thalindra examina a ponta, surpresa. “Era pra ser uma flecha.”","A snap. You guess a broken quill. Thalindra examines the tip in surprise. “It was meant to be an arrow.”"],"later":["Ainda escreve. Só ficou bem curta.","It still writes. It’s just very short."]},
        {"result":["Você escuta o mar. Thalindra destampa um pote de areia e vira de novo, bem devagar.","You hear the sea. Thalindra opens a jar of sand and tips it again, very slowly."],"later":["O mar inteiro numa prateleira. Economizei espaço.","The whole sea on a shelf. Quite a space saver."]}
      ],
      tie: 'npc_mara',
      title: ['De ouvido', 'By ear'],
      lines: [
        ['Mara jura que reconhece minha letra. Topa fechar os olhos e adivinhar os sons que eu faço?', 'Mara swears she knows my handwriting. Think you can guess my sounds with your eyes closed?'],
        ['Cansei de transcrever relatos da febre. Vem brincar de adivinhar sons comigo?', 'I’ve had my fill of transcribing fever accounts. Come play a sound guessing game with me?'],
        ['Tenho um som que nunca consegui descrever no arquivo. Quer tentar de ouvido?', 'There’s one sound I’ve never managed to describe for the archives. Want to hear it and guess?']
      ],
      visit: ['Fechar os olhos e adivinhar', 'Close your eyes and guess'],
      result: ['Parece chuva miúda. Thalindra abre a mão e mostra as unhas roçando a manga.', 'It sounds like fine rain. Thalindra opens her hand to show you her nails brushing her sleeve.'],
      later: ['“Chuva de manga”. Posso usar esse nome no arquivo?', '“Sleeve rain.” May I use that in the archives?']
    },
    npc_mella: {
      returns:[
        {"result":["“Quanto vale?” Você oferece a primeira fatia. Mella pede a casquinha das duas pontas.","“What’s it worth?” You offer the first slice. Mella asks for both heels."],"later":["Negócio fechado. O miolo é todo seu.","Done. You can have the soft middle."]},
        {"result":["Você paga com um abraço do tamanho da fornada. Mella estica seus braços. “Hoje fiz pão comprido.”","You pay with a hug as big as the batch. Mella stretches your arms. “Long loaves today.”"],"later":["Amanhã faço pãezinhos. Descansa esses braços.","Little rolls tomorrow. Rest those arms."]}
      ],
      tie: 'npc_renko',
      title: ['Preço de padaria', 'Bakery prices'],
      lines: [
        ['Renko quer pagar o pão por peso. Vem me ajudar a pôr preço no cheiro!', 'Renko wants to pay by weight. Help me put a price on the smell of bread!'],
        ['Na febre senti tanta falta do cheiro de pão… Quanto vale pra você? Vem fazer as contas.', 'I missed the smell of bread so much during the fever… What’s it worth to you? Come do the sums with me.'],
        ['Tô fazendo uma tabela de preços pra coisas que a gente lembra. Vem avaliar o cheiro do pão?', 'I’m pricing things we remember. Come tell me what the smell of bread is worth?']
      ],
      visit: ['Avaliar o cheiro do pão', 'Price the smell of bread'],
      result: ['Você oferece dois bocejos e uma espreguiçada. Mella exige mais cinco minutos na cama.', 'You offer two yawns and a stretch. Mella demands another five minutes in bed.'],
      later: ['Tentei cobrar aqueles cinco minutos de mim mesma. Dormi mais vinte.', 'I tried collecting those five minutes from myself. Slept another twenty.']
    },
    npc_nimble: {
      returns:[
        {"result":["Você encosta as camas. Nimble passa de lado entre a parede e uma cômoda que ainda nem existe.","You push the beds together. Nimble squeezes past a dresser that doesn’t even exist yet."],"later":["Bati a canela pensando no quarto seis.","I barked my shin thinking about room six."]},
        {"result":["“Uma cama perto da janela, outra na porta.” Nimble salta por cima da segunda pra entrar.","“One bed by the window, one by the door.” Nimble vaults the second to get in."],"later":["E se a porta abrisse pra fora?","What if the door opened outwards?"]}
      ],
      tie: 'npc_orlan',
      title: ['Quarto seis', 'Room six'],
      lines: [
        ['Já medi o quarto seis do Orlan de todo jeito. Quer mobiliar de cabeça comigo?', 'I’ve measured Orlan’s room six every which way. Want to furnish it in our heads?'],
        ['Passei a febre pensando em como caberiam duas camas no quarto seis. Quer tentar?', 'Spent the fever wondering how to fit two beds in room six. Want a go?'],
        ['Se eu pudesse refazer o quarto seis, começava pelas camas. Me ajuda a imaginar?', 'If I could redo room six, I’d start with the beds. Help me picture it?']
      ],
      visit: ['Planejar duas camas', 'Plan for two beds'],
      result: ['Você põe uma cama em cima da outra. Nimble mede no ar a altura do próprio nariz.', 'You stack one bed on top of the other. Nimble measures the clearance for his nose in midair.'],
      later: ['Fico com a cama de cima. Meu nariz agradece.', 'I’ll take the top bunk. My nose thanks you.']
    },
    npc_corvus: {
      returns:[
        {"result":["“Entre, por favor.” Você finge limpar as botas. Corvus olha pro chão. “Ah. Um capacho.”","“Come in, please.” You mime wiping your boots. Corvus looks down. “Ah. A mat.”"],"later":["A visita começa um passo antes da porta.","A visit starts one step before the door."]},
        {"result":["Você bate de leve. Corvus puxa uma cadeira pra perto da sua. Espera que você fale primeiro.","You knock softly. Corvus pulls a chair close to yours. He waits for you to speak first."],"later":["Quase perguntei pelo tempo. Foi por pouco.","I nearly asked about the weather. Almost."]}
      ],
      tie: 'npc_tibbet',
      title: ['Boas-vindas', 'A welcome'],
      lines: [
        ['Tibbet ganhou de mim um banco torto. Quer me ensinar um jeito melhor de receber alguém?', 'I gave Tibbet a crooked stool. Would you teach me a better way to welcome someone?'],
        ['Depois da febre, desaprendi a receber uma visita sem perguntar pela saúde. Posso ensaiar com você?', 'Since the fever I can’t greet a visitor without asking after their health. May I practise with you?'],
        ['Às vezes preparo um sermão inteiro pra quem só veio me ver. Podemos ensaiar uma saudação breve?', 'Sometimes I prepare a whole sermon for someone who just came to see me. Shall we practise a short greeting?']
      ],
      visit: ['Ensaiar uma visita', 'Rehearse a visit'],
      result: ['Você bate numa porta imaginária. Corvus larga o discurso pela metade e abre os braços.', 'You knock on an imaginary door. Corvus breaks off mid-speech and opens his arms.'],
      later: ['Que bom que veio. Viu? Já consigo dizer tudo de uma vez.', 'Glad you came. See? I can say it all in one breath now.']
    },
    npc_mara: {
      returns:[
        {"result":["“Volto logo.” Você aponta pro relógio. Mara risca a segunda palavra e escreve “às seis”.","“Back soon.” You point at the clock. Mara crosses out the second word and writes “at six.”"],"later":["Duas palavras davam menos trabalho. Três dão menos dúvida.","Two words were easier. Three are clearer."]},
        {"result":["Vocês reduzem uma página a “Eu vou”. Mara dobra a folha e a guarda no punho.","You trim a page to “I’ll go.” Mara folds the sheet and keeps it in her fist."],"later":["Dessa vez coube na palma da mão.","This time it fit in my palm."]}
      ],
      tie: 'npc_tovin',
      title: ['Em poucas palavras', 'In a few words'],
      lines: [
        ['Tovin e eu temos uma disputa. Quem faz o acordo mais curto? Quer ser minha dupla?', 'Tovin and I have a contest. Who can write the shortest agreement? Be my partner?'],
        ['Depois de tantos avisos sobre a água, quero escrever algo de uma linha só. Faz um acordo comigo?', 'After all those water notices, I want to write a single line. Make a pact with me?'],
        ['Quero uma promessa que dê pra guardar de cor por anos. Me ajuda a cortar palavras?', 'I want a promise we can remember for years. Help me trim a few words?']
      ],
      visit: ['Encurtar a promessa', 'Shorten the promise'],
      result: ['De toda a minuta de Mara sobram quatro palavras. “A gente se escuta.”', 'Four words survive Mara’s draft. “We’ll hear each other.”'],
      later: ['Tenho cumprido nossa promessa. A parte difícil é esperar a outra pessoa terminar.', 'I’ve kept our promise. The hard part is waiting for the other person to finish.']
    },
    npc_tibbet: {
      returns:[
        {"result":["Você dá o prêmio ao vaso. Tibbet vira a flor de costas pra poupar os sentimentos dela.","You award the prize to the pot. Tibbet turns the flower away to spare its feelings."],"later":["Expliquei que a raiz também conta.","I explained that roots count too."]},
        {"result":["Tibbet se curva pra receber a faixa. Você a põe na flor. Ele bate palmas com dois dedos.","Tibbet bows for the ribbon. You put it on the flower. He applauds with two fingers."],"later":["Palma forte demais derruba as pétalas.","Loud applause knocks petals off."]}
      ],
      tie: 'npc_sylveth',
      title: ['O júri das flores', 'The flower jury'],
      lines: [
        ['Sylveth já escolheu o vaso. Vem me ajudar a ensaiar meu discurso pro concurso de flores?', 'Sylveth’s picked a pot already. Help me rehearse my speech for the flower show?'],
        ['Faz tempo que só falo baixo. Quer ouvir meu discurso de campeão das flores?', 'I’ve been speaking softly for so long. Want to hear my flower champion’s speech?'],
        ['Andei cuidando das flores dos outros. Posso treinar com você o que vou dizer se as minhas ganharem?', 'I’ve been tending other people’s flowers. Will you listen while I practise my victory speech?']
      ],
      visit: ['Fazer o papel do júri', 'Play the judge'],
      result: ['Você anuncia o vencedor. Tibbet agradece a cada minhoca pelo nome.', 'You announce the winner. Tibbet thanks every worm by name.'],
      later: ['Esqueci a Amélia no discurso. Justo a que mais trabalha!', 'I left Amelia out of my speech. Hardest worker of the lot!']
    },
    npc_gurd: {
      returns:[
        {"result":["Gurd prende a respiração. Você faz a careta dele. O polegar cede na primeira gargalhada.","Gurd holds his breath. You copy his grimace. His thumb folds at the first guffaw."],"later":["Quero revanche de olhos fechados.","Rematch. Eyes closed."]}
      ],
      tie: 'npc_hund',
      title: ['Braço de ferro', 'Arm wrestling'],
      lines: [
        ['Hund diz que eu ganho no braço porque faço careta. Topa testar com os polegares?', 'Hund says I win at arm wrestling because I pull faces. Want to test that in a thumb war?'],
        ['Cansei de levantar entulho. Que tal um braço de ferro só com os polegares?', 'I’m tired of lifting rubble. How about a little thumb wrestling?'],
        ['Agora que posso dar uma folga pro martelo, quero um desafio à altura. Duelo de polegares?', 'Now I can give the hammer a rest, I need a worthy challenge. Thumb war?']
      ],
      visit: ['Desafiar o polegar de Gurd', 'Challenge Gurd to a thumb war'],
      result: ['Gurd cruza os olhos. Você prende o polegar dele bem quando os dois caem na risada.', 'Gurd crosses his eyes. You pin his thumb just as you both burst out laughing.'],
      later: ['Descobri o defeito da careta. Eu também acho graça.', 'Found the flaw in that face. Makes me laugh too.']
    },
    npc_ozzra: {
      returns:[
        {"result":["Ozzra bate o pé no ritmo do seu pulso. Você acelera de propósito. “Agora é dança?”","Ozzra taps a foot to your pulse. You speed up on purpose. “Are we dancing now?”"],"later":["Fiquei com seu compasso na cabeça.","Your rhythm stuck in my head."]}
      ],
      tie: 'npc_sael',
      title: ['Relógio de pulso', 'A pulse clock'],
      lines: [
        ['Sael me deu uma tábua de marés. Agora preciso de outro relógio pra comparar com o meu. Empresta teu pulso?', 'Sael gave me a tide table. Now I need another clock to compare with mine. Lend me your pulse?'],
        ['Já mediram teu pulso por causa da febre? Quero medir por curiosidade. Conta comigo?', 'Had your pulse taken for the fever? I’d like to try it out of curiosity. Count with me?'],
        ['Já sei medir uma reação até o último segundo. Vamos ver se nossos pulsos concordam?', 'I can time a reaction down to the second. Shall we see if our pulses agree?']
      ],
      visit: ['Contar dez batidas', 'Count ten beats'],
      result: ['Cada um conta o próprio pulso. Ozzra chega a dez primeiro e admite que adora ganhar.', 'You each count your own pulse. Ozzra reaches ten first and admits to loving a win.'],
      later: ['Anotei um detalhe. Só de pensar na disputa meu pulso acelera.', 'I made a note. Just thinking about the race makes my pulse quicken.']
    },
    npc_hess: {
      returns:[
        {"result":["Hess dá uma volta curtinha e deita a cabeça no braço. “Cachorro.” Ele abre um olho. “Qual deles?”","Hess circles once and rests his head on his arm. “Dog.” He opens one eye. “Which one?”"],"later":["Faltou dar mais uma volta antes de deitar.","Should’ve gone around once more before lying down."]}
      ],
      tie: 'npc_eiran',
      title: ['Passo de bicho', 'Animal tracks'],
      lines: [
        ['Eiran me ensinou a tirar medida pelo passo. Quer adivinhar de que bicho é o meu?', 'Eiran taught me to take measurements from a stride. Can you guess which animal I’m imitating?'],
        ['Andei tanto atrás de carroça que peguei o passo dos bichos. Vem adivinhar qual?', 'I’ve walked behind so many carts I’ve picked up the animals’ gait. Come guess which one?'],
        ['As pernas ainda lembram de todo bicho que medi. Quer ver se reconhece um pelo passo?', 'My legs remember every beast I’ve measured. Want to try naming one by its gait?']
      ],
      visit: ['Observar o passo de Hess', 'Watch Hess walk'],
      result: ['Hess dá dois saltinhos e empaca. Você arrisca “cabra”. Ele dá uma cabeçada no ar.', 'Hess hops twice and digs his heels in. You guess “goat.” He headbutts the air.'],
      later: ['Você acertou a cabra. Agora preciso descobrir como é que ela desce ladeira daquele jeito.', 'You got the goat right. Now I need to figure out how she does that downhill.']
    },
    npc_hund: {
      returns:[
        {"result":["Você aponta pra esquerda. Hund abre a mão e deixa a moeda cair. “Até que enfim! Já tava marcando.”","You point left. Hund opens his hand and drops the coin. “Finally! It was leaving a mark.”"],"later":["Dá até pra ler o ano na minha palma.","You can even read the year on my palm."]}
      ],
      tie: 'npc_gurd',
      title: ['Tem troco?', 'Got change?'],
      lines: [
        ['Gurd sempre sabe em que mão escondi o troco. Quer tentar?', 'Gurd always knows which hand holds the change. Want a try?'],
        ['Na ronda só ouço falar da água. Vamos mudar de assunto? Adivinha onde escondo o troco.', 'All I hear on patrol is talk of water. Let’s change the subject. Guess where I hide my change?'],
        ['Faz tempo que ninguém me pede troco. Quer descobrir se ainda sei esconder uma moeda?', 'Been a while since anybody asked for change. Want to see if I can still hide a coin?']
      ],
      visit: ['Apontar a mão esquerda', 'Pick the left hand'],
      result: ['Hund abre as duas mãos vazias. Ao se curvar pra agradecer, deixa cair a moeda do colarinho.', 'Hund opens two empty hands. As he bows, the coin falls out of his collar.'],
      later: ['Aprendi a agradecer de cabeça erguida. A moeda fica no lugar.', 'I’ve learnt to take applause with my chin up. Keeps the coin in place.']
    },
    npc_gruta: {
      returns:[
        {"result":["“Uma sopa que nunca acaba.” Gruta pega sua colher imaginária. “Começa descascando a primeira batata.”","“A soup that never ends.” Gruta takes your imaginary spoon. “Start by peeling the first potato.”"],"later":["A segunda batata é por minha conta.","The second potato’s on me."]},
        {"result":["Você propõe uma torta redonda. Gruta faz um buraco no meio. “Assim todo mundo ganha beirada.”","You suggest a round pie. Gruta cuts a hole in the middle. “Now everybody gets crust.”"],"later":["Guardei o meio pra nós dois.","Saved the middle for us."]}
      ],
      tie: 'npc_orlan',
      title: ['Mais um à mesa', 'One more for supper'],
      lines: [
        ['Orlan sempre aparece com mais um pra jantar. Me ajuda a inventar um prato que renda?', 'Orlan always brings one extra for supper. Help me dream up a dish that stretches?'],
        ['Desde a febre quero juntar todo mundo pra comer. Vamos inventar uma receita que dê pra cidade inteira?', 'Since the fever I’ve wanted everyone to eat together. Shall we dream up a recipe to feed the whole town?'],
        ['Já sei quem eu chamaria pra uma mesa sem fim. Vem imaginar comigo o que servir?', 'I know who I’d invite to an endless table. Come help me imagine what we’d serve?']
      ],
      visit: ['Inventar um prato pra dividir', 'Dream up a dish to share'],
      result: ['Você sugere um macarrão de um fio só. Gruta distribui garfos imaginários até perder a conta.', 'You suggest one long noodle. Gruta hands out imaginary forks until she loses count.'],
      later: ['E se dois começarem a enrolar pelas pontas? Quero ver quem chega no meio primeiro.', 'What if two people start twirling from opposite ends? I want to see who gets to the middle first.']
    },
    npc_alaric: {
      returns:[
        {"result":["“Se estiver livre…” Você espera. Alaric solta o ar. “Essa parte era pra ser fácil.”","“If you’re free…” You wait. Alaric exhales. “That was supposed to be the easy part.”"],"later":["Treinei o resto no caminho de volta.","Practiced the rest on the way back."]},
        {"result":["Alaric consegue dizer “Quer dar uma volta?” sem bater os calcanhares. Você bate os seus.","Alaric manages “Fancy a walk?” without clicking his heels. You click yours."],"later":["Eu vi o que fez com as botas.","I saw what you did with your boots."]}
      ],
      tie: 'npc_hund',
      title: ['À vontade', 'At ease'],
      lines: [
        ['Hund diz que até meu bom-dia parece ordem. Pode me dar uma aula de conversa?', 'Hund says even my good morning sounds like an order. Could you give me a lesson in small talk?'],
        ['Dei ordens demais durante a febre. Pode me ajudar a fazer um convite?', 'I gave too many orders during the fever. Would you help me practise inviting someone along?'],
        ['Quero chamar alguém pra passear sem parecer que estou convocando a guarda. Ensaiamos?', 'I’d like to ask someone for a stroll without sounding like I’m mustering the guard. Shall we rehearse?']
      ],
      visit: ['Ensaiar um convite', 'Rehearse an invitation'],
      result: ['Alaric tenta três vezes. Na quarta, você diz que sim antes que ele acrescente “em formação”.', 'Alaric tries three times. On the fourth you say yes before he can add “in formation.”'],
      later: ['Gostei de ouvir aquele sim. Você podia ter dito não.', 'It was good to hear that yes. You could have said no.']
    },
    npc_orlan: {
      returns:[
        {"result":["“Mapa, pão e uma cadeira.” Orlan senta na mala. “Pronto. Cabe mais uma coisa.”","“Map, bread and a chair.” Orlan sits on the suitcase. “There. Room for one more.”"],"later":["A cadeira era boa. Ainda sinto falta dela.","It was a good chair. I still miss it."]},
        {"result":["Você escolhe três livros. Orlan abre o menor e esconde uma passagem entre as páginas.","You pick three books. Orlan opens the smallest and slips a ticket between the pages."],"later":["A passagem também serve de marcador.","The ticket doubles as a bookmark."]}
      ],
      tie: 'npc_gruta',
      title: ['Bagagem leve', 'Travelling light'],
      lines: [
        ['Gruta diz que levo a casa inteira quando viajo. Me ajuda a escolher só três coisas?', 'Gruta says I pack the whole house when I travel. Help me pick just three things?'],
        ['Na febre sonhei que saía de férias com uma mala minúscula. Quer fazer as malas de mentirinha?', 'During the fever I dreamt I went on holiday with a tiny case. Want to play at packing?'],
        ['Já ouvi tanta história de viagem que quero imaginar a minha. Escolhe comigo três coisas pra levar?', 'I’ve heard enough travel tales to dream up a trip of my own. Pick three things to take with me?']
      ],
      visit: ['Arrumar a mala imaginária', 'Pack the imaginary case'],
      result: ['Você escolhe meias, mapa e travesseiro. Orlan enfia o resto da casa na fronha.', 'You pick socks, a map and a pillow. Orlan stuffs the rest of the house into the pillowcase.'],
      later: ['Esqueci uma coisa na nossa mala. Quem ia carregar?', 'We forgot one thing when we packed. Who was going to carry it?']
    },
    npc_tovin: {
      returns:[
        {"result":["Você termina a assinatura com uma estrela. Tovin conta as pontas. “Agora tenta fazer igual.”","You finish with a star. Tovin counts the points. “Now try it again.”"],"later":["Na terceira tentativa saiu uma galinha.","On the third try I got a chicken."]}
      ],
      tie: 'npc_mara',
      title: ['Assinatura de gala', 'A fancy signature'],
      lines: [
        ['Mara reconhece minha assinatura pelo borrão. Quer me ajudar a inventar uma rubrica elegante?', 'Mara knows my signature by the smudge. Help me invent an elegant flourish?'],
        ['Assinei tantos avisos da água que cansei do meu nome. Vamos desenhar uma rubrica nova?', 'I signed so many water notices I grew tired of my name. Shall we design a new flourish?'],
        ['Já pus meu nome em papel sério demais. Quer inventar comigo uma assinatura só pra cartas entre amigos?', 'My name’s been on far too many solemn documents. Want to invent a signature just for letters between friends?']
      ],
      visit: ['Traçar a rubrica no ar', 'Trace a flourish in the air'],
      result: ['Você dá três voltas no T. Tovin acompanha com o dedo e termina desenhando um caracol.', 'You loop the T three times. Tovin follows with a finger and finishes with a snail.'],
      later: ['O caracol agora tem bigode. Espero que ainda reconheça minha assinatura.', 'The snail has a moustache now. I hope you still recognise my signature.']
    },
    npc_maelor: {
      returns:[
        {"result":["Você leva dois dedos à testa. Maelor faz o mesmo. “Agora os dois estamos de vigia.”","You touch two fingers to your brow. Maelor follows. “Now we’re both on watch.”"],"later":["Pode baixar a mão. Assumo o turno.","Lower your hand. I’ve got the watch."]},
        {"result":["Maelor desenha uma onda no ar. Você faz um barco por cima. Ele acalma a onda.","Maelor draws a wave in the air. You put a boat on it. He stills the wave."],"later":["Em mar assim até eu durmo.","Even I can sleep on a sea like that."]},
        {"result":["Você cobre o coração com a mão. Maelor responde com a palma aberta. “Sem pressa. Entendi.”","You cover your heart. Maelor answers with an open palm. “Take your time. I understand.”"],"later":["Esse sinal dá pra ver até com neblina.","I could see that signal through fog."]},
        {"result":["Maelor vira a mão como quem folheia um livro. “Essa é pra quando a história é comprida e eu quero ouvir o resto.”","Maelor turns his hand like a page. “That one’s for a long story when I want to hear the rest.”"],"later":["Ainda tô na mesma página. Pode continuar.","Still on the same page. Go on."]}
      ],
      tie: 'npc_yael',
      title: ['Sinal de terra', 'A signal from shore'],
      lines: [
        ['Yael gosta de fazer perguntas compridas. Quer aprender a responder com um aceno de bordo?', 'Yael likes asking long questions. Want to learn to answer with a wave from the deck?'],
        ['Durante a febre fez falta um jeito de dizer de longe que a gente vai bem. Vamos combinar um sinal?', 'During the fever I wished we could say we were well from a distance. Shall we agree on a signal?'],
        ['Tem resposta que demora a chegar. Quer combinar um sinal pra dizer que ainda estou ouvindo?', 'Some answers take time. Shall we pick a signal to say I’m still listening?']
      ],
      visit: ['Combinar um sinal', 'Agree on a signal'],
      result: ['Maelor toca a orelha e estende a mão. Você repete o gesto até os dois acertarem juntos.', 'Maelor touches his ear and holds out a hand. You mirror the gesture until you’re moving in time.'],
      later: ['Às vezes levanto a mão sem perceber. É bom ter quem entenda em terra.', 'Sometimes I raise my hand without thinking. It’s good to have someone ashore who understands.']
    }
  };
  globalThis.ConvitesVeuGelo = convites;
  if (typeof module !== 'undefined') module.exports = convites;
})();
