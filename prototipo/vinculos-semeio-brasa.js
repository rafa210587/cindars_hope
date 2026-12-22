(() => {
  'use strict';
  // Confiança em ordem de fase: chegada, depois da Água, fase tardia.
  const profiles = {
    npc_pip: {
      values: {coragem:1, verdade_publica:1, misericordia:1, guardar_segredo:-1},
      principle: ['Quer ouvir a verdade e poder perguntar por quê.', 'Wants the truth and a chance to ask why.'],
      trust: [
        ['Quer ver meu atalho? Tem uma parte que só dá pra passar de lado.', 'Want to see my shortcut? There’s a bit where you have to go sideways.'],
        ['Na época da febre eu tinha medo de bater nas portas. Até nas que eu conhecia.', 'During the fever I was scared to knock. Even on doors I knew.'],
        ['Se um dia chegar carta pra mim, quero abrir com você. Você lê as palavras compridas.', 'If I ever get a letter, let’s open it together. You can read the long words.']
      ],
      respect: ['Quando eu crescer, quero fazer pergunta difícil sem gaguejar, que nem você.', 'When I grow up I want to ask hard questions without stuttering, like you.'],
      hurt: ['Eu ia te contar uma coisa. Aí lembrei e perdi a vontade.', 'I was going to tell you something. Then I remembered and didn’t feel like it.'],
      repair: ['Ainda tô chateado. Mas pode vir andando comigo. Devagar, hoje.', 'I’m still upset. But you can walk with me. Slow today.']
    },
    npc_velorin: {
      values: {discricao:1, verdade_publica:-1, misericordia:1},
      principle: ['Prefere ouvir cada pessoa em particular antes da reunião.', 'Prefers to hear each person in private before a meeting.'],
      trust: [
        ['Sente aqui. A esta hora costumo ensaiar o que vou dizer na Câmara.', 'Sit here. This is when I usually rehearse my speech to the Council.'],
        ['Durante a febre, contei as janelas acesas toda noite. Ainda me pego contando.', 'During the fever I counted lit windows every night. I still catch myself doing it.'],
        ['Se eu começar a contar a mesma história, me interrompa. A sua eu ainda quero ouvir.', 'Stop me if I start telling the same story again. I still want to hear yours.']
      ],
      respect: ['Você ouve até quem leva um bom tempo pra chegar ao assunto. Sei por experiência.', 'You give people time to get to the point. I speak from experience.'],
      hurt: ['Ainda me dói. Prefiro que isso fique entre nós dois.', 'It still hurts. I’d prefer to keep this between us.'],
      repair: ['Agradeço por tocar no assunto. Vamos deixar a decisão sobre o que vem depois pra outro dia.', 'Thank you for bringing it up. Let’s decide what comes next another day.']
    },
    npc_sylveth: {
      values: {coragem:1, misericordia:1, discricao:1},
      principle: ['Admira quem põe a mão na terra para ajudar um vizinho.', 'Admires people who get their hands dirty helping a neighbor.'],
      trust: [
        ['Quer separar as sementes comigo? Quando erro, faço um envelope misto.', 'Want to sort seeds with me? When I lose track, I make a mixed packet.'],
        ['Depois da febre, quis plantar flores em todas as janelas. Sozinha eu não dou conta.', 'After the fever I wanted flowers in every window. I can’t manage it alone.'],
        ['Guardei as últimas sementes desse lote. Se alguém consegue fazer brotar, é você.', 'I saved the last seeds from this batch. If anyone can get them to sprout, it’s you.']
      ],
      respect: ['Você tem coragem de desenterrar uma muda pra ver o que deu errado. Gosto disso.', 'You’re brave enough to dig up a seedling to see what went wrong. I like that.'],
      hurt: ['Hoje eu queria mexer nos canteiros sozinha. Ainda tô sentida.', 'I’d like to tend the beds alone today. I’m still hurt.'],
      repair: ['Que bom que você veio falar comigo. Ainda preciso de uns dias.', 'I’m glad you came to talk. I still need a few days.'],
      attraction: ['Escolhi uma flor pra pôr no seu cabelo. Chega mais perto?', 'I picked a flower for your hair. Come a little closer?']
    },
    npc_eiran: {
      values: {misericordia:1, discricao:1, coragem:1},
      principle: ['Valoriza a paciência com um bicho assustado.', 'Values patience with a frightened animal.'],
      trust: [
        ['Pode ficar deste lado da baia. A cabra já conhece seu passo. Eu também.', 'You can stand on this side of the stall. The goat knows your step by now. So do I.'],
        ['Naquelas noites de febre, eu vinha pro estábulo só pra ouvir os bichos mastigando.', 'On those fever nights I’d come to the stable just to hear the animals chewing.'],
        ['Às vezes sou eu que preciso de companhia depois de um curativo. Hoje é um desses dias.', 'Sometimes I’m the one who needs company after dressing a wound. Today’s one of those days.']
      ],
      respect: ['Você sabe esperar o bicho vir até você. Queria ver mais gente fazer isso.', 'You know how to wait for an animal to come to you. I wish more people did.'],
      hurt: ['Ainda fico tenso perto de você. Os bichos percebem.', 'I still tense up around you. The animals can tell.'],
      repair: ['Obrigado por entender. Vamos com calma, que eu ainda tô meio arisco.', 'Thanks for understanding. Let’s take it slow. I’m still a little skittish.'],
      attraction: ['Sabe quando eu demoro pra soltar sua mão? É de propósito.', 'You know how I’m slow to let go of your hand? I do that on purpose.']
    },
    npc_mirela: {
      values: {misericordia:1, discricao:1},
      principle: ['Gosta de gentileza que passa despercebida.', 'Likes small kindnesses that go unnoticed.'],
      trust: [
        ['Dá uma olhada nessa barra. De tanto olhar, já vejo tudo torto.', 'Have a look at this hem. I’ve stared so long everything looks crooked.'],
        ['Na febre eu costurava até de madrugada. Tinha medo do silêncio quando a agulha parava.', 'During the fever I sewed till dawn. I dreaded the quiet when the needle stopped.'],
        ['Um dia vou fazer um vestido só pra mim. Você me ajuda a escolher a fita?', 'One day I’ll make a dress just for me. Will you help me choose the ribbon?']
      ],
      respect: ['Você percebe quando alguém precisa de ajuda sem fazer a rua inteira perceber também.', 'You notice when someone needs help without letting the whole street know.'],
      hurt: ['Ai, hoje não. Ainda me aperta o peito quando lembro.', 'Oh, not today. My chest still tightens when I remember.'],
      repair: ['Faz bem ouvir isso. Agora me dá um tempo pra pôr as ideias em ordem.', 'It helps to hear that. Now give me a little time to sort out my thoughts.']
    },
    npc_liora: {
      values: {coragem:1, expor_segredo:-1, misericordia:1},
      principle: ['Admira quem ousa improvisar e sabe guardar uma confidência.', 'Admires a bold improviser who can keep a confidence.'],
      trust: [
        ['Posso testar um verso em você? Se der vontade de rir, ria. É pra isso mesmo.', 'Can I try a verse out on you? If you feel like laughing, go ahead. That’s the idea.'],
        ['Depois da febre, ainda escuto tosse nas pausas da música. Mesmo com a sala vazia.', 'Since the fever I still hear coughing between verses. Even in an empty room.'],
        ['Hoje eu queria cantar baixo, só pra uma pessoa. Tem um minuto?', 'Today I’d like to sing softly, just for one person. Got a minute?']
      ],
      respect: ['Eu te daria o primeiro verso. É o que exige mais coragem.', 'I’d give you the first verse. That’s the one that takes the most nerve.'],
      hurt: ['Consigo cantar pra sala inteira. Olhar pra você ainda custa.', 'I can sing to a whole room. Looking at you is still hard.'],
      repair: ['Obrigada por dizer isso. Minha vez de falar vai demorar um pouquinho.', 'Thank you for saying that. It’ll be a little while before I’m ready to speak.'],
      attraction: ['Quando você sorri no meio da canção, lá se vai a letra.', 'When you smile halfway through a song, there go the lyrics.']
    },
    npc_savra: {
      values: {verdade_publica:1, misericordia:1, coragem:1},
      principle: ['Valoriza quem relata o que viu e cuida de quem precisa.', 'Values people who speak up about what they saw and care for those in need.'],
      trust: [
        ['Senta um pouco comigo? Quando estou sozinha, sempre acho mais uma erva pra separar.', 'Sit with me a while? When I’m alone I always find another herb to sort.'],
        ['Passei a febre inteira perguntando quem tinha dormido. Eu mesma quase não dormi.', 'All through the fever I kept asking who’d slept. I hardly slept myself.'],
        ['Se eu disser que aguento mais uma noite em claro, me lembra desta conversa.', 'If I say I can manage another sleepless night, remind me of this conversation.']
      ],
      respect: ['Você faz a pergunta que todo mundo evita. Às vezes é a que salva uma vida.', 'You ask the question everyone avoids. Sometimes that’s the one that saves a life.'],
      hurt: ['Se precisar de cuidados, pode vir. O que houve entre nós ainda dói.', 'If you need care, come see me. What happened between us still hurts.'],
      repair: ['Agradeço a franqueza. Preciso ver o que muda daqui pra frente.', 'I appreciate your honesty. I need to see what changes from here.'],
      attraction: ['Meu pulso acelera quando você chega. Já conferi duas vezes.', 'My pulse races when you walk in. I’ve checked twice.']
    },
    npc_brumdar: {
      values: {coragem:1, discricao:1},
      principle: ['Respeita quem encara o trabalho e sabe a hora de calar.', 'Respects people who face the work and know when to keep quiet.'],
      trust: [
        ['Segura a tenaz pra mim. Mão firme, a sua.', 'Hold the tongs for me. You’ve got a steady hand.'],
        ['Na febre, deixei a forja esfriar. Não queria abafar o sino.', 'During the fever I let the forge go cold. Wanted to hear the bell.'],
        ['Esse é o meu martelo. Pode usar.', 'That’s my own hammer. You can use it.']
      ],
      respect: ['Trabalharia de costas pra você. É elogio.', 'I’d work with my back to you. That’s praise.'],
      hurt: ['Ainda tá atravessado aqui. Deixa pra depois.', 'Still sticks in my throat. Later.'],
      repair: ['Ouvi. Agora quero ver.', 'I heard you. Now show me.']
    },
    npc_sael: {
      values: {discricao:1, coragem:1},
      principle: ['Admira quem sabe esperar e agir na hora certa.', 'Admires those who can wait and act when the time is right.'],
      trust: [
        ['Vê aquela marca no pilar? É ali que eu decido se fico ou recolho a rede.', 'See that mark on the piling? That’s where I decide whether to stay or haul in.'],
        ['Na época da febre, o cais ficou quieto demais. Até senti falta de gente espantando peixe.', 'The docks got too quiet during the fever. I even missed people scaring off the fish.'],
        ['Com uma prosa dessas, fico mais uma hora no cais. Mesmo de rede vazia.', 'With company like yours, I’ll stay another hour on the dock. Even with an empty net.']
      ],
      respect: ['Você aguenta um silêncio comprido sem perguntar o que eu tô pensando. É raro.', 'You can sit through a long silence without asking what’s on my mind. That’s rare.'],
      hurt: ['Hoje vou pescar sozinho. Ainda tô remoendo aquilo.', 'I’ll fish alone today. I’m still turning it over in my head.'],
      repair: ['Valeu por vir falar. Vou precisar dormir umas noites em cima disso.', 'Thanks for coming to talk. I’ll need a few nights to think it over.']
    },
    npc_renko: {
      values: {cobranca:1, misericordia:1, discricao:1},
      principle: ['Preza um acordo justo, com prazo pra quem precisa.', 'Values a fair deal with time to pay for those who need it.'],
      trust: [
        ['Entre nós, eu teria aceitado metade. Mas o freguês parecia tão feliz com o desconto!', 'Between us, I’d have taken half. But the customer looked so happy with the discount!'],
        ['Na febre, virei o livro de contas de costas pra mim. Foi o jeito de jantar em paz.', 'During the fever I turned my ledger to face the wall. Only way I could eat in peace.'],
        ['Quer saber quando o sorriso é de verdade? Quando já fechei a loja e você ainda tá aqui.', 'Want to know when the smile is real? When the shop’s closed and you’re still here.']
      ],
      respect: ['Você sabe cobrar sem fazer ninguém baixar a cabeça. Isso é uma arte.', 'You know how to collect a debt without making anyone hang their head. That’s an art.'],
      hurt: ['Pra negócio, tenho sorriso de sobra. Pra nós dois, hoje tá em falta.', 'I’ve plenty of smiles for business. Between us, they’re in short supply today.'],
      repair: ['Isso já vale alguma coisa. Acertar o resto vai levar tempo.', 'That counts for something. Settling the rest will take time.']
    },
    npc_zrix: {
      values: {guardar_segredo:1, misericordia:1, verdade_publica:-1, discricao:1},
      principle: ['Põe a segurança de quem viaja acima de um mapa completo.', 'Puts travelers’ safety ahead of a complete map.'],
      trust: [
        ['Olha o verso do mapa. É onde anoto quantas vezes me perdi.', 'Turn the map over. That’s where I tally how often I got lost.'],
        ['Durante a febre, desenhei de memória o caminho de casa. Esqueci uma curva inteira.', 'During the fever I drew the way home from memory. Missed a whole bend.'],
        ['Se um dia eu perder o rumo, vou querer ouvir sua versão do caminho de volta.', 'If I ever lose my bearings, I’ll want to hear your version of the way home.']
      ],
      respect: ['Você sabe quando deixar um espaço em branco. Demorei anos pra aprender.', 'You know when to leave a blank space. Took me years to learn that.'],
      hurt: ['Tenho dado a volta mais longa pra evitar você. Ainda dói.', 'I’ve been taking the long way around to avoid you. It still hurts.'],
      repair: ['Que bom que falamos disso. Ainda vou andar um trecho sozinho.', 'I’m glad we talked about it. I’ll still walk alone for a while.'],
      attraction: ['Conheço três atalhos pra casa. Com você, esqueço os três.', 'I know three shortcuts home. With you I forget all three.']
    },
    npc_yael: {
      values: {guardar_segredo:1, verdade_publica:-1, discricao:1, misericordia:1},
      principle: ['Defende o direito de receber ajuda em particular.', 'Defends the right to receive help in private.'],
      trust: [
        ['Pode passar pela cortina. Se o prato estiver vazio, encha de novo. Só isso.', 'You can go behind the curtain. If the plate’s empty, fill it again. That’s all.'],
        ['Na febre eu pedia à noite só umas horas de sossego. Igualzinho à minha mãe.', 'During the fever I asked the night for a few hours of peace. Just like my mother.'],
        ['Minha cidade tinha um cais no meio do pasto. Um dia te conto a história sem enfeitar.', 'My town had a dock in the middle of a pasture. One day I’ll tell you the story without embellishments.']
      ],
      respect: ['Você sabe sair de uma sala sem levar a conversa junto. Isso vale muito.', 'You can leave a room without taking the conversation with you. That’s worth a lot.'],
      hurt: ['Hoje a cortina fica fechada. Ainda me custa falar com você.', 'The curtain stays closed today. Talking to you is still hard.'],
      repair: ['Obrigada por reconhecer isso. Eu decido quando quero voltar ao assunto.', 'Thank you for acknowledging it. I’ll decide when I want to talk about it again.'],
      attraction: ['Gosto de ver você chegar. Mais ainda quando vem de mãos vazias, só pra me ver.', 'I love seeing you arrive. Especially empty-handed, just to see me.']
    },
    npc_dagna: {
      values: {coragem:1, misericordia:1, verdade_publica:1},
      principle: ['Admira quem tem coragem de parar a turma pra cuidar de alguém.', 'Admires anyone brave enough to stop the crew to care for someone.'],
      trust: [
        ['Encosta a mão aqui. Se sentir a pedra vibrar antes de mim, não conta pro Gurd.', 'Put your hand here. If you feel the stone hum before I do, don’t tell Gurd.'],
        ['Na febre, qualquer tosse me dava mais medo que estalo de escora. Pode rir.', 'During the fever a cough scared me more than a cracking brace. Go on, laugh.'],
        ['Se um dia eu disser que dá pra cavar mais um palmo e você ouvir madeira ranger, me puxa pelo cinto.', 'If I say we can dig a little deeper and you hear timber creak, haul me back by my belt.']
      ],
      respect: ['Descia com você na frente. E olha que eu gosto de ir primeiro.', 'I’d let you lead the way down. And I like going first.'],
      hurt: ['Ainda tô de cara com você. Melhor a gente dar um espaço.', 'I’m still sore at you. Let’s give each other some room.'],
      repair: ['Bom ouvir isso. Agora deixa a poeira baixar um pouco.', 'Good to hear it. Now let the dust settle a bit.'],
      attraction: ['Tô ouvindo duas batidas. Uma é da picareta. A outra é só quando você chega perto.', 'I hear two beats. One’s my pick. The other only starts when you come close.']
    }
  };
  globalThis.VinculosSemeioBrasa = profiles;
  if (typeof module !== 'undefined') module.exports = profiles;
})();
