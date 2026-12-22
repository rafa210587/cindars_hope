// Inspiração traz respostas de início, pós-Água e fase tardia, em pares PT/EN.
(() => {
  'use strict';
  const conversations = {
    npc_tibbet: {
      color: [
        "Qual fita vai no vaso?", "Which ribbon goes on the vase?",
        "A rosa antiga. É a minha preferida, mesmo depois que o sol desbota.", "Old rose. My favourite, even after the sun fades it."
      ],
      goal: [
        "Pra quem é esse ramo?", "Who’s that bunch for?",
        "Pra uma cova que ninguém visita. Quero levar flores a todas elas.", "For a grave nobody visits. I want to bring flowers to every last one."
      ],
      inspiration: [
        "O que procura no canteiro?", "What are you looking for in the flower bed?",
        "A primeira rosa que aguenta o frio. Se ela conseguiu, eu também saio da cama.", "The first rose to brave the cold. If she can do it, I can get out of bed.",
        "Desde a febre, ver a primeira rosa vencer o frio me dá ânimo pra pegar a pá.", "Since the fever, that first rose to survive the cold gets me reaching for my spade.",
        "Ainda venho buscar coragem na primeira rosa que passa pelo frio. Velha amiga minha.", "I still take heart from the first rose to survive the cold. An old friend of mine."
      ],
      principle: [
        "Cabe mais um no banco?", "Room for one more on the bench?",
        "Chega pra cá. Fico o tempo que precisar. O que você me contar fica entre nós.", "Come sit. I’ll stay as long as you need. Whatever you tell me stays between us."
      ],
    },
    npc_gurd: {
      color: [
        "Vai pintar o cabo?", "Going to paint the handle?",
        "Cobrir essa cor de carvalho? Nem pensar. É a que eu mais gosto.", "Cover up that oak colour? No chance. It’s my favourite."
      ],
      goal: [
        "Por que medir antes de bater?", "Why measure before you swing?",
        "Quero abrir os caminhos sem rachar uma viga sequer. Um dedo pro lado e lá se vai uma.", "I want the paths clear without splitting a single beam. An inch off and there goes one."
      ],
      inspiration: [
        "Por que olha pra ponte?", "Why look at the bridge?",
        "Lembrei do Hund. Morrendo de medo, pôs o pé na ponte. Queria ter essa coragem.", "Thinking of Hund. Scared stiff and he stepped onto the bridge. I wish I had that nerve.",
        "Tive de atravessar sozinho outro dia. Lembrei do Hund naquela ponte. Com medo e tudo, botou o pé primeiro.", "I had to cross alone the other day. Thought of Hund on that bridge. Scared as he was, he put his foot forward first.",
        "Ainda penso no primeiro passo do Hund na ponte. Tremia todo e foi. Tento fazer igual.", "I still think of Hund’s first step onto the bridge. Shaking all over and he went ahead. I try to do the same."
      ],
      principle: [
        "Quem você levaria pra uma briga?", "Who would you take into a fight?",
        "Quem aguenta o tranco e cumpre o que prometeu. Por gente assim eu tiro o chapéu.", "Someone who stands their ground and keeps their word. Hats off to them."
      ],
    },
    npc_ozzra: {
      color: [
        "Que cor você circulou?", "Which colour did you circle?",
        "Azul de fumaça. Minha favorita. Sim, isso pode ter influenciado a contagem.", "Smoke blue. My favourite. Yes, that may have affected the tally."
      ],
      goal: [
        "Outra vez a mesma mistura?", "The same mixture again?",
        "Mesmas doses, outra hora, outra reação. Quero descobrir por quê.", "Same doses, different hour, different reaction. I want to know why."
      ],
      inspiration: [
        "Por que estudar as marés?", "Why study the tides?",
        "Já viu a tábua de Sael? Acerta a maré no minuto. Quero essa precisão nas minhas notas.", "Seen Sael’s tide table? Right to the minute. I want that precision in my notes.",
        "Desde a febre, marco até os minutos. Culpa da tábua de marés de Sael. Aquela precisão me encanta.", "Since the fever I even log the minutes. Blame Sael’s tide table. I love that precision.",
        "Ainda confiro meu relógio pela tábua de marés de Sael. Um dia chego àquela precisão.", "I still check my clock against Sael’s tide table. One day I’ll be that precise."
      ],
      principle: [
        "Posso fechar a porta?", "Can I shut the door?",
        "Vai testar sua ideia em segredo? Gosto de quem tem essa ousadia. Tranca também.", "Trying out your idea in secret? I like that kind of nerve. Lock it too."
      ],
    },
    npc_hess: {
      color: [
        "Qual amostra eu guardo?", "Which swatch should I keep?",
        "A da cor de couro curtido. Gosto mais dela. Guarda longe do sol.", "The colour of tanned leather. My favourite. Keep it out of the sun."
      ],
      goal: [
        "Pra que esticar a correia?", "Why stretch the strap?",
        "Quero que acompanhe o fôlego de quem canta. Enche o peito. Sentiu prender?", "I want it to move with a singer’s breath. Breathe in deep. Feel it catch?"
      ],
      inspiration: [
        "De onde veio essa dobra?", "Where did you get that fold?",
        "Da folga que a Mirela deixa na costura. Vi uma vez e fui tentar no couro.", "From the give Mirela leaves in a seam. Saw it once and tried it in leather.",
        "Quando o peito aperta, um dedo de folga vale ouro. Aprendi vendo a Mirela costurar. Passei a deixar essa sobra aqui.", "When your chest gets tight, a finger’s width is worth gold. Learnt that watching Mirela sew. I leave that much room here now.",
        "Ainda aprendo com a folga que a Mirela deixa na costura. Dois pontos já fazem diferença.", "I still learn from the give Mirela leaves in a seam. Two stitches make a difference."
      ],
      principle: [
        "Precisa disso pronto agora?", "Need this done now?",
        "Termina no seu tempo. Eu dou uma volta.", "Take the time you need to finish. I’ll go for a walk."
      ],
    },
    npc_hund: {
      color: [
        "Qual fivela fica melhor?", "Which buckle looks better?",
        "A de aço azulado. Minha cor preferida. Combina até com a ferrugem do portão.", "Blue steel. My favourite colour. Even goes with the rust on the gate."
      ],
      goal: [
        "Ainda contando as rodas?", "Still counting wheels?",
        "Quero trazer a última carroça pra casa antes de fechar o portão. Ainda falta uma.", "I want the last wagon home before I shut the gate. One more to go."
      ],
      inspiration: [
        "Por que sorri na subida?", "Why smile on the way up?",
        "Já estou ouvindo a risada do Gurd lá no alto. Só de imaginar ganho fôlego.", "I can almost hear Gurd laughing at the top. Just thinking of it gives me a second wind.",
        "Na primeira ronda de volta eu quase parei no meio. Aí lembrei da risada do Gurd lá no alto. Subi o resto rindo sozinho.", "Nearly stopped halfway through my first patrol back. Then I remembered Gurd laughing at the top. Laughed my way up the rest.",
        "Ainda marco o passo pela risada do Gurd no alto da ladeira. Tenta. Dá um ritmo bom.", "I still march to the sound of Gurd’s laugh at the top of the hill. Try it. Good rhythm."
      ],
      principle: [
        "Quer conversa na ronda?", "Want to talk on patrol?",
        "Só anda comigo. Tem que ter coragem pra ficar do lado de alguém sem dizer nada. Admiro isso.", "Just walk with me. It takes courage to stay by someone’s side in silence. I admire that."
      ],
    },
    npc_gruta: {
      color: [
        "Qual pano vai na mesa?", "Which cloth goes on the table?",
        "Vermelho de pimenta, meu favorito. E se cair molho, ninguém vê.", "Chilli red, my favourite. Spill a little sauce and who’s to know?"
      ],
      goal: [
        "Pra quem é essa cadeira?", "Who’s that chair for?",
        "Pra quem chegar sem companhia na hora da janta. Quero sempre ter um lugar pra puxar.", "For whoever turns up alone at supper. I want to have a seat ready every time."
      ],
      inspiration: [
        "Por que ri mexendo o caldo?", "Why laugh as you stir?",
        "Lembrei das histórias que Orlan conta quando a casa enche. Até mexo o caldo mais depressa.", "Thinking of the stories Orlan tells when the inn fills up. Even makes me stir faster.",
        "Sabe o que eu queria ouvir quando as mesas estavam vazias? Uma daquelas histórias que o Orlan só conta com a casa cheia.", "Know what I wanted to hear when the tables were empty? One of those stories Orlan only tells to a full house.",
        "Ainda tento contar as histórias do Orlan quando a casa enche. Sempre queimo a cebola de tanto rir.", "I still try to tell the stories Orlan spins to a full house. I always laugh so hard I burn the onions."
      ],
      principle: [
        "E quem ainda deve a janta?", "What if someone still owes for supper?",
        "Ganha outra chance. Põe mais um prato ali que a conta pode esperar.", "They get another chance. Set another plate over there. The bill can wait."
      ],
    },
    npc_alaric: {
      color: [
        "Qual tecido pra farda?", "Which cloth for the uniform?",
        "Azul de ronda. É a minha cor preferida, até na folga.", "Watch blue. My favourite colour, even off duty."
      ],
      goal: [
        "Outra revisão da escala?", "Checking the roster again?",
        "Quero cada sentinela rendida na hora certa. Cinco minutos pesam no fim do turno.", "I want every sentry relieved on time. Five minutes weigh heavily at the end of a shift."
      ],
      inspiration: [
        "O que escuta de olhos fechados?", "What are you listening for with your eyes shut?",
        "Passos. Hund os distingue no escuro. Quero treinar meu ouvido até chegar lá.", "Footsteps. Hund can tell them apart in the dark. I want to train my ear to do that.",
        "Nas rondas sem lanterna, peço ao Hund que me explique como identifica cada passo no escuro. O danado acerta até de costas.", "On patrol without lanterns I ask Hund how he tells footsteps apart in the dark. The scoundrel gets it right even with his back turned.",
        "Ainda faço este exercício por causa de Hund. Ele distingue passos no escuro. Eu às vezes acerto.", "I still practise because of Hund. He can tell footsteps apart in the dark. Sometimes I get it right."
      ],
      principle: [
        "Quem assina depois de intervir?", "Who signs after stepping in?",
        "Quem interveio. Respeito quem age e depois se apresenta para responder pelo que fez.", "Whoever stepped in. I respect those who act and then come forward to answer for it."
      ],
    },
    npc_orlan: {
      color: [
        "Qual vidro pra lamparina?", "Which glass for the lamp?",
        "Âmbar. Sempre foi minha cor preferida. Até cara de sono fica bonita nessa luz.", "Amber. Always been my favourite colour. Even a sleepy face looks lovely in that light."
      ],
      goal: [
        "Mais um conto na despedida?", "One more tale before we go?",
        "Claro! Quero que cada viajante saia daqui com uma boa história na bagagem.", "Of course! I want every traveller leaving here to have a good story tucked in their luggage."
      ],
      inspiration: [
        "Quem te ensinou a juntar mesas?", "Who taught you to put tables together?",
        "Já viu a Gruta juntar desconhecidos à mesa? Faz com tanta facilidade que resolvi tentar.", "Ever seen Gruta seat strangers together? She makes it look so easy I had to try.",
        "Desde a febre, tento imitar a Gruta. Ela junta estranhos à mesa com um aceno só.", "Since the fever I’ve tried to copy Gruta. One wave of her hand and strangers share a table.",
        "Ainda estudo a Gruta. Ela junta desconhecidos à mesa num instante. Eu preciso de três piadas.", "I still study Gruta. She gets strangers sharing a table in an instant. Takes me three jokes."
      ],
      principle: [
        "Preciso explicar por que vim?", "Do I have to explain why I came?",
        "Pra ganhar um teto? De jeito nenhum. Aqui está a chave. Sua história é sua.", "For a roof over your head? Certainly not. Here’s the key. Your story is yours."
      ],
    },
    npc_tovin: {
      color: [
        "Qual lacre eu derreto?", "Which wax should I melt?",
        "O de vinho. É a minha cor favorita. Isso é uma preferência pessoal, pode escolher outro.", "Wine red. My favourite colour. That’s a personal preference. You may choose another."
      ],
      goal: [
        "Por que ler tudo duas vezes?", "Why read it all twice?",
        "Quero que as duas vias de cada licença digam a mesma coisa. Até a última vírgula.", "I want both copies of every permit to say the same thing. Down to the last comma."
      ],
      inspiration: [
        "Está ensaiando essa leitura?", "Rehearsing that reading?",
        "Estou tentando ler como Mara lê um contrato. Na voz dela até as ressalvas ficam claras.", "I’m trying to read the way Mara reads a contract. Even the exceptions sound clear in her voice.",
        "Na febre, eu lembrava da clareza com que Mara lê um contrato. Lia os meus em voz alta pra treinar.", "During the fever I remembered how clearly Mara reads a contract. I read mine aloud for practice.",
        "Ainda tento alcançar a clareza de Mara ao ler um contrato. Já chego à terceira cláusula sem perder o fôlego.", "I still aim for Mara’s clarity when she reads a contract. I can breathe through clause three now."
      ],
      principle: [
        "Por que cobriu esse nome?", "Why cover that name?",
        "Pra proteger quem depõe. Faço questão de registrar cada palavra com exatidão e manter a testemunha a salvo.", "To protect the witness. I insist on getting every word right and keeping the witness safe."
      ],
    },
    npc_maelor: {
      color: [
        "Qual tinta pro casco?", "Which paint for the hull?",
        "Verde de maré. É a cor que mais gosto de ver quando volto ao cais.", "Tide green. My favourite colour to see when I come back to the quay."
      ],
      goal: [
        "Pra quem ensaia essas palavras?", "Who are you rehearsing those words for?",
        "Yael me fez uma pergunta faz tempo. Quero acertar nas palavras quando responder.", "Yael asked me a question a long time ago. I want to get the words right when I answer."
      ],
      inspiration: [
        "O que você conta com os dedos?", "What are you counting on your fingers?",
        "O tempo entre duas ondas. É nesse intervalo que me vêm as melhores ideias.", "The time between two waves. That’s when my best ideas come to me.",
        "Voltei a contar o intervalo entre duas ondas. Por um instante, dá pra ouvir o que a gente mesmo pensa.", "I’ve started counting the space between waves again. For a moment you can hear your own thoughts.",
        "Ainda busco as palavras naquele silêncio entre duas ondas. Às vezes cabe uma frase inteira.", "I still find words in the hush between two waves. Sometimes a whole sentence fits."
      ],
      principle: [
        "Vai esperar o fim da história?", "Will you wait for the end of the story?",
        "Claro. Quem viveu a história escolhe a hora de contar. Eu sei esperar.", "Of course. Whoever lived it gets to choose when to tell it. I know how to wait."
      ],
    },
  };
  globalThis.DescobertasVeu = conversations;
  if (typeof module !== 'undefined') module.exports = conversations;
})();
