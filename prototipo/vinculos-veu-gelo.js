// Confiança em ordem de fase dos encontros. Pares em português e inglês.
(() => {
  'use strict';
  const profiles = {
    npc_thalindra: {
      values: {guardar_segredo: 1, verdade_publica: -1, discricao: 1},
      principle: ['Quem empresta a voz escolhe quem pode ouvir.', 'Speakers choose who gets to listen.'],
      trust: [
        ['Posso te ler um verso meu? Deixa eu fechar a porta.', 'Can I read you a verse of mine? Let me shut the door.'],
        ['Desde a febre eu sonho com vozes. Posso te contar o sonho inteiro?', 'I’ve dreamt of voices since the fever. Can I tell you the whole dream?'],
        ['Quero guardar uma lembrança só na cabeça. Me ajuda a decorar esse verso?', 'I want to keep one memory in my head alone. Will you help me learn this verse?']
      ],
      respect: ['Você dá tempo pra pessoa terminar. Até quando a pausa é longa.', 'You give people time to finish. Even through the long pauses.'],
      hurt: ['Ainda dói falar disso. Vou fechar o caderno.', 'It still hurts to talk about it. I’m closing my notebook.'],
      repair: ['Que bom que você reconhece. O resto eu te conto quando puder.', 'I’m glad you see it. I’ll tell you the rest when I can.'],
      attraction: ['Quer chegar mais perto? Esse verso é só pra você.', 'Come a little closer? This verse is just for you.']
    },
    npc_mella: {
      values: {misericordia: 1, discricao: 1},
      principle: ['Reparte o pão sem perguntar quem pode pagar.', 'Shares bread without asking who can pay.'],
      trust: [
        ['Pega a outra ponta da massa. Vou te ensinar a trança da minha casa.', 'Take the other end of the dough. I’ll teach you our family braid.'],
        ['Na febre eu assei pão duas vezes. De medo. Pronto, falei.', 'During the fever I baked the bread twice. Out of fear. There, I said it.'],
        ['Sabe o que eu quero amanhã? Dormir até sentir cheiro de pão feito por outra pessoa.', 'Know what I want tomorrow? To sleep till I smell someone else’s bread.']
      ],
      respect: ['Você sabe deixar um pão na porta sem acordar a rua inteira.', 'You know how to leave a loaf at the door without waking the whole street.'],
      hurt: ['Tem pão pra você. Conversa hoje me custa um pouco.', 'There’s bread for you. Talking’s a bit hard for me today.'],
      repair: ['Faz bem ouvir isso. Fica um pouco enquanto eu amasso?', 'That helps. Stay a while as I knead?']
    },
    npc_nimble: {
      values: {discricao: 1, misericordia: 1},
      principle: ['Prefere consertar uma casa sem constranger quem mora nela.', 'Likes to mend a home without embarrassing its owner.'],
      trust: [
        ['Pisa aqui. Se ranger, a gente diz que foi minha bota.', 'Step here. If it squeaks, we’ll blame my boot.'],
        ['Na febre eu ouvia cada passo do andar de cima. Ainda conto, às vezes.', 'During the fever I heard every step upstairs. I still count them sometimes.'],
        ['Já fiz muito chão pros outros dançarem. Me ensina um passo novo?', 'I’ve laid plenty of floors for other folks to dance on. Teach me a new step?']
      ],
      respect: ['Gosto do teu jeito de ajudar sem juntar plateia.', 'I like how you lend a hand without drawing a crowd.'],
      hurt: ['Hoje eu queria trabalhar sozinho. Ainda tô sentido.', 'I’d like to work alone today. I’m still hurting.'],
      repair: ['Já consigo olhar pra você. A piada vai ter que esperar.', 'I can look you in the eye again. The jokes will have to wait.']
    },
    npc_corvus: {
      values: {expor_segredo: 1, verdade_publica: -2, discricao: 1},
      principle: ['Prefere ouvir a verdade em particular.', 'Prefers to hear the truth in private.'],
      trust: [
        ['Senta aqui. Tenho uma dúvida e hoje queria ser eu a perguntar.', 'Sit here. I have a doubt, and today I’d like to be the one asking.'],
        ['Na febre, às vezes só me saía o nome da pessoa. Espero que tenha bastado.', 'During the fever, sometimes all I could say was a name. I hope it was enough.'],
        ['Se eu perder o fio da oração, fica comigo até eu achar as palavras?', 'If I lose my place in the prayer, will you stay till I find the words?']
      ],
      respect: ['Você sabe fazer uma pergunta difícil em voz baixa.', 'You know how to ask a hard question quietly.'],
      hurt: ['Vim aqui ensaiando uma bênção. Ainda estou magoado demais.', 'I rehearsed a blessing on my way here. I’m still too hurt.'],
      repair: ['Agradeço a franqueza. Preciso de tempo pra responder com a mesma sinceridade.', 'Thank you for speaking plainly. I need time to answer as honestly.']
    },
    npc_mara: {
      values: {verdade_publica: 2, discricao: -1},
      principle: ['Quer que todos possam conferir o que foi registrado.', 'Wants everyone to be able to check the public record.'],
      trust: [
        ['Leia comigo. Às vezes minha cabeça completa o que falta no papel.', 'Read with me. Sometimes my mind fills in what’s missing on the page.'],
        ['Na febre, tive medo de errar um nome. Ainda confiro cada letra três vezes.', 'During the fever I dreaded getting a name wrong. I still check each letter three times.'],
        ['Se um dia eu escrever minha história, quero que você leia o rascunho.', 'If I ever write my story, I want you to read the draft.']
      ],
      respect: ['Você sustenta o que diz mesmo com a sala cheia.', 'You stand by your words even in a crowded room.'],
      hurt: ['Vou falar com clareza. Isso ainda me dói.', 'Let me be clear. It still hurts.'],
      repair: ['Agora sabemos onde estamos. Ainda quero ver o que você vai fazer.', 'Now we know where we stand. I still want to see what you do next.']
    },
    npc_tibbet: {
      values: {guardar_segredo: 2, expor_segredo: -2, misericordia: 1},
      principle: ['Guarda o que lhe confiam e faz companhia a quem precisa.', 'Keeps confidences and sits with those in need.'],
      trust: [
        ['Senta no meu banquinho. Do lado torto dá pra ver a primeira rosa.', 'Try my little stool. You can see the first rose from the crooked side.'],
        ['Desde a febre eu gosto de ouvir passos na alameda. Reconheço os seus.', 'Since the fever I like hearing footsteps on the path. I know yours.'],
        ['Às vezes venho aqui só pelo sol. Hoje queria dividir o banco com você.', 'Sometimes I come here just for the sun. Today I’d like to share the bench with you.']
      ],
      respect: ['Um segredo pode descansar com você.', 'A secret can rest easy with you.'],
      hurt: ['Hoje vou cuidar das rosas lá do outro lado. Preciso de distância.', 'I’ll tend the roses on the far side today. I need some distance.'],
      repair: ['Ouvi, sim. Por enquanto, deixa eu escolher quando falar de novo.', 'I heard you. For now, let me choose when to talk again.']
    },
    npc_gurd: {
      values: {coragem: 1, guardar_segredo: 1, cobranca: 1},
      principle: ['Admira quem enfrenta uma briga e sabe guardar uma promessa.', 'Admires people who stand their ground and keep a promise.'],
      trust: [
        ['Chega perto. Vou te mostrar onde a pedra soa oca.', 'Come closer. I’ll show you where the stone sounds hollow.'],
        ['Durante a febre, eu ia até a ponte só pra gastar o medo nas pernas.', 'During the fever I’d walk to the bridge just to wear the fear out of my legs.'],
        ['Posso largar o martelo um pouco. Com você aqui, eu descanso.', 'I can put the hammer down awhile. With you here, I can rest.']
      ],
      respect: ['Você finca o pé quando precisa. Gosto disso.', 'You dig your heels in when it counts. I like that.'],
      hurt: ['Tô de punho fechado desde que te vi. Melhor dar uma volta.', 'My fists clenched the moment I saw you. I’d better take a walk.'],
      repair: ['Tá. Já consigo relaxar a mão. Vou caminhar um pouco e pensar nisso.', 'All right. I can unclench my fists now. I’ll go for a walk and think it over.']
    },
    npc_ozzra: {
      values: {discricao: 1, guardar_segredo: 1, coragem: 1},
      principle: ['Valoriza a ousadia de testar uma ideia em segredo.', 'Values the nerve to test an idea in private.'],
      trust: [
        ['Quer ver meu caderno de erros? É o mais interessante.', 'Want to see my notebook of mistakes? It’s the most interesting one.'],
        ['Desde a febre eu marco a hora até no chá. Pode rir. Eu rio.', 'Since the fever I even time my tea. Go on, laugh. I do.'],
        ['Tenho uma hipótese sem uma única prova. Posso pensar em voz alta com você?', 'I have a theory without a shred of evidence. Can I think aloud with you?']
      ],
      respect: ['Você encara uma pergunta mesmo com medo da resposta.', 'You face a question even when the answer scares you.'],
      hurt: ['Achei que já tinha passado. Te vi e doeu de novo.', 'I thought it had passed. Then I saw you and it hurt again.'],
      repair: ['Isso ajuda. Ainda é cedo pra dizer quanto.', 'That helps. Too soon to say how much.'],
      attraction: ['Perdi a conta das gotas quando você sorriu. Sorri de novo?', 'I lost count of the drops when you smiled. Smile again?']
    },
    npc_hess: {
      values: {discricao: 1, cobranca: -1},
      principle: ['Dá espaço a quem precisa de tempo para terminar.', 'Gives people room to finish in their own time.'],
      trust: [
        ['Passa o dedo aqui. Quero saber se você sente a emenda.', 'Run a finger along here. Tell me if you can feel the join.'],
        ['Na febre, até o avental me apertava. Ainda deixo um furo de folga.', 'During the fever even my apron felt tight. I still leave a hole to spare.'],
        ['Ando pensando em ensinar meu ofício. Deixa eu treinar a primeira aula com você?', 'I’ve been thinking of teaching my trade. Can I try my first lesson out on you?']
      ],
      respect: ['Você espera a mão parar antes de perguntar. Pouca gente faz isso.', 'You wait for my hands to stop before asking. Few people do.'],
      hurt: ['Fica desse lado da bancada, por favor. Ainda estou sentido.', 'Stay on that side of the bench, please. I’m still hurt.'],
      repair: ['Obrigado por dizer. Me dá até o fim do serviço pra pensar?', 'Thanks for saying that. Give me till I finish work to think?']
    },
    npc_hund: {
      values: {coragem: 1, guardar_segredo: 1, discricao: 1},
      principle: ['Valoriza a coragem de acompanhar alguém em silêncio.', 'Values the courage to walk beside someone in silence.'],
      trust: [
        ['Vem comigo até o portão? Juro que hoje eu deixo você marcar o passo.', 'Walk to the gate with me? I swear I’ll let you set the pace today.'],
        ['Na febre eu contava as carroças duas vezes. Com você aqui basta uma.', 'During the fever I counted the wagons twice. With you here, once is enough.'],
        ['Às vezes ainda dá medo na ponte. Se eu parar, espera um pouco comigo?', 'The bridge still scares me sometimes. If I stop, will you wait with me?']
      ],
      respect: ['Se a estrada apertar, quero você na minha ronda.', 'If the road gets rough, I want you on my patrol.'],
      hurt: ['Até pensei numa piada. Mas ainda tô chateado com você.', 'I even thought of a joke. But I’m still upset with you.'],
      repair: ['Valeu por falar. Vamos andando devagar que eu ainda tô digerindo isso.', 'Thanks for saying it. Let’s walk slowly. I’m still taking it in.']
    },
    npc_gruta: {
      values: {misericordia: 2, cobranca: -1, guardar_segredo: 1},
      principle: ['Prefere dar outra chance a quem está em dívida.', 'Prefers to give people in debt another chance.'],
      trust: [
        ['Prova o caldo e me diz a verdade. O salão inteiro tem medo de mim.', 'Taste the broth and tell me the truth. The whole room’s afraid of me.'],
        ['Na febre eu dormia de avental. Só você sabe dessa.', 'During the fever I slept in my apron. That stays between us.'],
        ['Hoje quero sentar do lado de cá do balcão. Me faz companhia?', 'Today I want to sit on this side of the bar. Keep me company?']
      ],
      respect: ['Você enxerga a fome antes da dívida. Isso eu respeito.', 'You see the hunger before the debt. I respect that.'],
      hurt: ['Vou servir a janta. O abraço fica pra outro dia.', 'I’ll serve supper. The hug can wait for another day.'],
      repair: ['Puxa uma cadeira. Ainda tô magoada, mas agora quero te ouvir.', 'Pull up a chair. I’m still hurt, but now I want to hear you out.']
    },
    npc_alaric: {
      values: {coragem: 2, verdade_publica: 1, cobranca: -1},
      principle: ['Respeita quem intervém e responde por seus atos.', 'Respects those who step in and answer for their actions.'],
      trust: [
        ['Dê uma olhada na escala. Às vezes esqueço de incluir minha própria folga.', 'Look over the roster. Sometimes I forget my own day off.'],
        ['Na febre, temi que faltasse gente pra próxima ronda. Contei até os aposentados.', 'During the fever I feared we’d be short on patrol. I even counted the retirees.'],
        ['Queria saber quem sou quando tiro a farda. Aceita caminhar comigo na folga?', 'I wonder who I am out of uniform. Join me for a walk on my day off?']
      ],
      respect: ['Você entraria entre dois punhos erguidos. É o que peço da guarda.', 'You’d step between two raised fists. That’s what I ask of the guard.'],
      hurt: ['Podemos tratar de serviço. Ainda preciso de distância no resto.', 'We can discuss duty. I still need space on personal matters.'],
      repair: ['Reconhecer o que houve conta a seu favor. Agora vou observar seus atos.', 'Owning up counts in your favour. Now I’ll watch what you do.'],
      attraction: ['O turno acabou. Posso segurar sua mão até a praça?', 'My shift’s over. May I hold your hand on the way to the square?']
    },
    npc_orlan: {
      values: {discricao: 1, misericordia: 1, guardar_segredo: 1},
      principle: ['Oferece abrigo sem exigir a história de ninguém.', 'Offers shelter without demanding anyone’s story.'],
      trust: [
        ['Senta perto da janela. É onde eu invento as viagens que nunca fiz.', 'Sit by the window. It’s where I make up the trips I never took.'],
        ['Desde a febre eu escuto a chaleira até no sono. Mais uma noite e cobro diária dela.', 'Since the fever I hear the kettle in my sleep. One more night and I’ll charge it for the room.'],
        ['Um dia quero ser hóspede. Que lugar você escolheria pra minha primeira noite?', 'One day I’d like to be a guest. Where would you send me for my first night?']
      ],
      respect: ['Você sabe quando deixar uma história pela metade.', 'You know when to leave a story half told.'],
      hurt: ['Hoje o sorriso é de hospedeiro. Por dentro ainda dói.', 'Today that’s my innkeeper’s smile. It still hurts inside.'],
      repair: ['Agradeço. Já consigo deixar a porta entreaberta.', 'Thank you. I can leave the door ajar now.']
    },
    npc_tovin: {
      values: {verdade_publica: 1, discricao: 1},
      principle: ['Defende registros corretos e protege quem depõe.', 'Stands for accurate records and protects witnesses.'],
      trust: [
        ['Pode conferir esse selo? Quando fico nervoso, vejo duas bordas.', 'Check this seal for me? When I’m nervous I see two rims.'],
        ['Na febre, levei o carimbo pra cama. Pode rir, mas a fronha ficou oficial.', 'During the fever I took the stamp to bed. Laugh if you like, but the pillowcase is official.'],
        ['Tenho vontade de escrever uma carta sem fazer cópia. Você leria?', 'I’d like to write a letter without keeping a copy. Would you read it?']
      ],
      respect: ['Você sabe corrigir uma ata sem expor uma testemunha.', 'You know how to correct the minutes without exposing a witness.'],
      hurt: ['Já rascunhei três respostas pra você. As três saíram amargas.', 'I’ve drafted three answers for you. All three came out bitter.'],
      repair: ['Ouvir isso muda minha resposta. Vou precisar de outro rascunho.', 'Hearing that changes my answer. I’ll need another draft.']
    },
    npc_maelor: {
      values: {discricao: 2, guardar_segredo: 1, coragem: 1},
      principle: ['Deixa cada pessoa escolher a hora de contar sua história.', 'Lets people choose when to tell their story.'],
      trust: [
        ['Fecha os olhos comigo. Daqui da praça eu quase ouço o mar.', 'Close your eyes with me. I can almost hear the sea from the square.'],
        ['Na febre eu sonhava com terra firme. Estranho pra um marinheiro, hein?', 'During the fever I dreamt of dry land. Odd for a sailor, eh?'],
        ['Passei tanto tempo pensando em partir que esqueci como se pede pra ficar.', 'I spent so long thinking of leaving that I forgot how to ask to stay.']
      ],
      respect: ['Você sabe esperar uma resposta. Já vi capitão com menos paciência.', 'You know how to wait for an answer. I’ve known less patient captains.'],
      hurt: ['Hoje prefiro ouvir o vento. Ainda tem mágoa aqui.', 'I’d rather listen to the wind today. There’s still hurt here.'],
      repair: ['Fez bem dizer isso. Me dá uma maré pra pensar?', 'I’m glad you said that. Give me a tide to think it over?'],
      attraction: ['Quer dividir meu casaco? Confesso que até torci pelo vento.', 'Share my coat? I’ll admit I was hoping for a breeze.']
    }
  };
  globalThis.VinculosVeuGelo = profiles;
  if (typeof module !== 'undefined') module.exports = profiles;
})();
