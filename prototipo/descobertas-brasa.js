(() => {
  'use strict';
  // Pares PT/EN. Em inspiration, as respostas seguem chegada, pós-Água e fase tardia.
  const falas = {
    npc_renko: {
      color: [
        'Por que esfrega tanto essa moeda?', 'Why rub that coin so much?',
        'Pra ver essa cor de cobre polido. Por essa cor eu até perco a venda.', 'To see that polished copper color. I’d pass up a sale for that shade.'
      ],
      goal: [
        'E aquela peça lá no fundo?', 'What about that one at the back?',
        'Ah, essa é a graça! Quero achar freguês até pra última peça da prateleira.', 'Ah, that’s the fun of it! I want a buyer for the very last thing on the shelf.'
      ],
      inspiration: [
        'De olho na padaria?', 'Keeping an eye on the bakery?',
        'Mella nem abriu a porta e já tem fila. Como é que eu faço isso com uma vassoura?', 'People line up before Mella even opens. How do I do that with a broom?',
        'Quando voltaram a sair de casa, onde fizeram fila? Na porta da Mella. E ela nem tinha aberto! Vou ter que aprender com essa mulher.', 'When people came back out, where did they queue? At Mella’s door. She wasn’t even open! I need lessons from that woman.',
        'Sabe o que invejo na fila da Mella antes de abrir? O povo já chega sorrindo.', 'Know what I envy about that line before Mella opens? They’re already smiling.'
      ],
      principle: [
        'Por que a data tá a lápis?', 'Why is the date in pencil?',
        'Preço justo pros dois, isso é tinta. Prazo eu estico pra quem precisa.', 'A fair price for both of us goes in ink. If someone needs more time, the date can move.'
      ]
    },
    npc_zrix: {
      color: [
        'Que tom é esse no mapa?', 'What shade is that on the map?',
        'Ocre de estrada. Minha cor preferida, mesmo quando tenho que tirar das meias.', 'Road ochre. My favorite color, even when I have to wash it out of my socks.'
      ],
      goal: [
        'Por que desenhar a volta?', 'Why draw the way back?',
        'Daqui a curva parece outra. Quero que todo viajante saiba voltar pra casa.', 'That bend looks different from here. I want every traveler to know the way home.'
      ],
      inspiration: [
        'O que procura nas botas?', 'What do you look for on boots?',
        'Na do Peregrino vi poeira de outra cor. Deu vontade de ir até onde o chão muda.', 'I saw a different shade of dust on the Wanderer’s boot. Made me want to find where the ground changes.',
        'Na febre, viajei sem sair do lugar. Bastou lembrar daquela poeira de outra cor na bota do Peregrino.', 'During the fever I traveled without moving. I just pictured that different shade of dust on the Wanderer’s boot.',
        'Ainda sonho com a poeira de outra cor na bota do Peregrino. Um grão e já quero abrir o mapa.', 'I still dream of that different shade of dust on the Wanderer’s boot. One speck and I’m reaching for a map.'
      ],
      principle: [
        'Faltou um trecho aqui?', 'Is a stretch missing here?',
        'Deixei em branco. Prefiro um mapa incompleto a mandar alguém pra uma trilha perigosa.', 'I left it blank. I’d rather leave a gap than send someone down a dangerous trail.'
      ]
    },
    npc_yael: {
      color: [
        'Por que esperar o céu escurecer?', 'Why wait for the sky to darken?',
        'Gosto daquele violeta da noite. Dura tão pouco que às vezes perco enquanto conto o troco.', 'I love that night violet. Sometimes it’s gone by the time I’ve counted out the change.'
      ],
      goal: [
        'Conferindo os nomes de novo?', 'Checking the names again?',
        'Duas pessoas, um nome. Quero que cada encomenda chegue às mãos certas.', 'Two people, one name. I want every parcel in the right hands.'
      ],
      inspiration: [
        'Por que demorou a responder?', 'Why the long pause?',
        'Aprendi com Maelor. Diante de uma pergunta difícil, ele tem toda a paciência do mundo.', 'I learned from Maelor. Give him a hard question and he has all the patience in the world.',
        'Ultimamente andam me fazendo perguntas difíceis. Faço como Maelor. Espero. Às vezes vem outra, mais honesta.', 'I’ve had difficult questions lately. I do what Maelor does. I wait. Sometimes a more honest one follows.',
        'Pensei em Maelor. Ele ouve uma pergunta difícil com tanta paciência que a gente consegue fazer a segunda.', 'I thought of Maelor. He hears a hard question so patiently you find the courage to ask the next one.'
      ],
      principle: [
        'Pra que serve a cortina?', 'What’s the curtain for?',
        'Pra quem precisa de ajuda. Você tem direito de receber a sua sem a rua toda saber.', 'For anyone who needs help. You’re entitled to yours without the whole street knowing.'
      ]
    },
    npc_dagna: {
      color: [
        'Guardou essa lasca por quê?', 'Why keep that chip?',
        'Cinza de ardósia. É a cor que eu mais gosto. Gurd pode ficar com as que brilham.', 'Slate gray. My favorite color. Gurd can keep the shiny ones.'
      ],
      goal: [
        'Ouvindo a madeira também?', 'You listen to wood too?',
        'Quero ouvir quando a escora começa a cansar. Depois que a madeira cede, até Gurd ouve.', 'I want to hear a brace getting tired. Once the wood gives way, even Gurd can hear it.'
      ],
      inspiration: [
        'Por que tirar a luva?', 'Why take your glove off?',
        'Pra sentir o veio vibrar na ponta dos dedos. Dá vontade de cavar até de noite.', 'To feel the vein of ore hum under my fingertips. Makes me want to dig till dark.',
        'Voltei lá embaixo e tirei a luva. O veio vibrava na ponta dos dedos. Até esqueci que tava com medo.', 'I went back down and took my glove off. Felt the vein humming through my fingertips. Forgot I was scared.',
        'Ainda é o que me faz voltar. A ponta dos dedos pega a vibração do veio antes do ouvido.', 'It’s still what brings me back. My fingertips catch the hum of a vein before my ears do.'
      ],
      principle: [
        'Quem pode mandar parar a escavação?', 'Who can call a halt to the digging?',
        'Qualquer um. E tiro o chapéu pra quem tem peito de parar a turma pra cuidar de um só.', 'Anyone. Hats off to whoever has the guts to stop the whole crew to look after one person.'
      ]
    },
    npc_thalindra: {
      color: [
        'Manchou teu dedo?', 'Did that stain your finger?',
        'Sim. Adoro esse violeta de tinta. Já procurei uma fita dessa cor pela cidade inteira.', 'Yes. I love that ink violet. I’ve searched the whole town for a ribbon that shade.'
      ],
      goal: [
        'Vai gravar a praça?', 'Will you record the square?',
        'Quero guardar as vozes da cidade. Antes, preciso pedir licença a cada pessoa que vai falar.', 'I want to preserve the voices of our town. First I need permission from each person who’ll speak.'
      ],
      inspiration: [
        'Por que repetir esse trecho?', 'Why play that part again?',
        'Escuta o silêncio que a Liora deixa antes do refrão. É ali que me dá vontade de cantar.', 'Listen to the silence Liora leaves before the chorus. That’s where I feel like singing.',
        'Depois de tantos relatos da febre, o silêncio da Liora antes do refrão me dá fôlego pra escrever.', 'After so many accounts of the fever, Liora’s pause before the chorus gives me breath to write again.',
        'Ainda encontro versos no silêncio que a Liora deixa antes do refrão. Hoje coube um inteiro.', 'I still find verses in the silence Liora leaves before the chorus. Today a whole verse fit.'
      ],
      principle: [
        'Posso ouvir essa gravação?', 'May I hear that recording?',
        'Vou conferir a lista. Quem empresta a voz ao arquivo decide quem pode ouvir.', 'Let me check the list. Whoever lends a voice to the archive decides who can listen.'
      ]
    },
    npc_mella: {
      color: [
        'Qual fatia você separou?', 'Which slice did you set aside?',
        'A de crosta cor de mel tostado. Gosto tanto dessa cor que queria um avental igual.', 'The one with the toasted honey crust. I love that color so much I want an apron to match.'
      ],
      goal: [
        'Pra que acender o forno tão cedo?', 'Why light the oven so early?',
        'Quero pão na mesa de cada casa antes de alguém sair pro trabalho. Até na minha!', 'I want bread on every table before anyone leaves for work. Even mine!'
      ],
      inspiration: [
        'Que ritmo é esse na massa?', 'What’s that rhythm as you knead?',
        'É o da velha mó. Ela gira tão certinho que minhas mãos vão junto.', 'It’s the old millstone. It turns so steadily my hands follow along.',
        'Na febre, quando a mão tremia, eu pensava na velha mó girando sempre no mesmo compasso.', 'During the fever, when my hands shook, I’d picture the old millstone turning at its steady pace.',
        'É a velha mó girando, sempre igual. Se fechar os olhos, ainda consigo amassar no tempo dela.', 'That’s the steady turn of the old millstone. Eyes closed, I can still knead in time with it.'
      ],
      principle: [
        'Pra quem são esses pedaços?', 'Who are those pieces for?',
        'Pra quem tiver fome. Na hora de repartir pão, eu nem pergunto quem pode pagar.', 'Anyone who’s hungry. When I share bread I don’t even ask who can pay.'
      ]
    },
    npc_nimble: {
      color: [
        'Por que deixar essa tábua sem tinta?', 'Why leave that board unpainted?',
        'Já veio na minha cor preferida. Cedro! Se achar tinta igual, me avisa.', 'Came in my favorite color. Cedar! Let me know if you find paint to match.'
      ],
      goal: [
        'Testa o piso dançando?', 'You test floors by dancing?',
        'Dois pés é só o começo. Quero assentar um piso que aguente todos os hóspedes do Orlan dançando!', 'Two feet are just the start. I want to lay a floor that’ll take all of Orlan’s guests dancing!'
      ],
      inspiration: [
        'Fechou a porta com um dedo?', 'Did you close that door with one finger?',
        'Viu só? Uma porta que fecha sem esforço me dá vontade de estudar cada encaixe.', 'See that? A door that swings shut that easily makes me want to study every joint.',
        'Ando pensando em quem precisa dormir de dia. Olha essa porta. Um dedo no encaixe certo e ela fecha sem acordar ninguém.', 'I keep thinking about people who need to sleep in daylight. Look at this door. Get the joints right and it shuts with one finger, without waking anyone.',
        'Meu teste preferido. Ainda aprendo com os encaixes de uma porta que fecha com um dedinho.', 'My favorite test. I still learn from the joints of a door you can close with one little finger.'
      ],
      principle: [
        'Por que embrulhar as ferramentas?', 'Why wrap up your tools?',
        'Pra rua não ouvir o chocalho. Gosto de fazer o conserto sem deixar o dono da casa sem jeito.', 'So the street won’t hear them rattle. I like to mend a home without embarrassing the owner.'
      ]
    },
    npc_corvus: {
      color: [
        'Qual vela vai no centro?', 'Which candle goes in the middle?',
        'A de cera clara. É a cor que mais me agrada, mesmo antes de acender a vela.', 'The pale wax one. That’s the color I love best, even before the candle is lit.'
      ],
      goal: [
        'Ensaiando a bênção, padre?', 'Practicing the blessing, Father?',
        'Procuro palavras que ajudem quem chega ao templo de mãos vazias a se sentir em casa.', 'I’m looking for words to help those who come to the temple empty-handed feel at home.'
      ],
      inspiration: [
        'Por que proteger a chama assim?', 'Why shield the flame like that?',
        'Tento imitar Tibbet. Quanta paciência com uma chama ao vento!', 'I try to follow Tibbet’s example. Such patience with a flame in the wind!',
        'Recomecei uma oração quatro vezes. Tibbet passou esse tempo todo protegendo uma chama do vento. Pedi a Kanthor um pouco daquela paciência.', 'I started a prayer four times. All that time Tibbet was shielding a flame from the wind. I asked Kanthor for some of that patience.',
        'Ainda aprendo com a paciência de Tibbet diante de uma chama ao vento. Fico aqui até ela se firmar.', 'I still learn from Tibbet’s patience with a flame in the wind. I stay until it steadies.'
      ],
      principle: [
        'Por que afastar as cadeiras?', 'Why move the chairs away?',
        'Para que possamos conversar a sós. É assim que prefiro ouvir a verdade.', 'So we can speak alone. That’s how I prefer to hear the truth.'
      ]
    },
    npc_mara: {
      color: [
        'Como escolheu a cor da capa?', 'How did you pick the cover color?',
        'Levei uma folha de feijão de amostra. É meu verde preferido. A primeira tentativa saiu alface.', 'I brought a bean leaf as a sample. My favorite green. The first attempt came out lettuce.'
      ],
      goal: [
        'Outra leitura depois da assinatura?', 'Another reading after signing?',
        'Sim. Quero que cada família saia do cartório sabendo exatamente o que assinou.', 'Yes. I want every family to leave the registry knowing exactly what they signed.'
      ],
      inspiration: [
        'O que procura nessa última linha?', 'What are you looking for in that last line?',
        'Uma brecha. Queria ter o olho do Tovin pra achar uma dessas na letra miúda.', 'A loophole. I wish I had Tovin’s eye for spotting one in the fine print.',
        'Na febre vieram tantos pedidos que passei a me perguntar onde Tovin acharia uma brecha na letra miúda.', 'So many petitions came in during the fever that I started asking where Tovin would spot a loophole in the fine print.',
        'Leio como Tovin. Ele acha brecha na letra miúda até quando eu já guardei os óculos.', 'I try to read like Tovin. He spots loopholes in the fine print even after I’ve put my glasses away.'
      ],
      principle: [
        'Por que deixar o livro aberto?', 'Why leave the book open?',
        'Pra qualquer pessoa poder conferir o que ficou registrado. Pode começar pelo meu nome.', 'So anyone can check what went on record. You can start with my name.'
      ]
    }
  };
  globalThis.DescobertasBrasa = falas;
  if (typeof module !== 'undefined') module.exports = falas;
})();
