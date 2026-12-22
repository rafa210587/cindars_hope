// A pista fica na abertura para que as duas respostas sejam livres.
// Ordem das fases: água, memória, preparação para a crise, ato final e epílogo.
(()=>{
  'use strict';
  const falas={
    npc_pip:[
      {
        line:['Você piscou! Olha, a caneca da fazenda tem três riscos iguais aos da galeria.','You blinked! Look, the farm cup has three marks just like the ones in the tunnel.'],
        choices:[
          [['Você contou?','Did you count them?'],['Quatro vezes. Tava esperando você abrir o olho.','Four times. I was waiting for you to open your eyes.']],
          [['Me ajuda a sentar?','Help me sit up?'],['Pega na alça da mochila. A outra! Essa tá por um fio.','Grab a strap on my satchel. The other one! That one’s hanging by a thread.']]
        ]
      },
      {
        line:['Ainda bem que você mexeu a mão. O tubo sabe repetir a voz da gente.','I’m glad you moved your hand. The pipe can copy our voices.'],
        choices:[
          [['E se eu imitar você?','What if I do your voice?'],['Aí vai ter que fazer metade das entregas.','Then you’ll have to take half my deliveries.']],
          [['Fica aqui um pouco?','Will you stay a bit?'],['Posso separar as cartas aqui. Segura as do moinho?','I can sort my letters here. Hold the ones for the mill?']]
        ]
      },
      {
        line:['Cuidado com o papel! Tô comparando as horas dos carimbos com as marés do Sael.','Mind the paper! I’m checking the times on the postmarks against Sael’s tides.'],
        choices:[
          [['Molhei alguma coisa?','Did I get anything wet?'],['Só meu pé. Esse seca.','Just my foot. That’ll dry.']],
          [['Quer ajuda?','Want a hand?'],['Lê as horas pra mim? Eu perco a linha quando olho de um lado pro outro.','Read me the times? I lose my place looking back and forth.']]
        ]
      },
      {
        line:['Eu ia dizer seu nome por você. Mas na chamada a gente espera a própria pessoa responder.','I almost answered for you. But at roll call you wait for people to answer for themselves.'],
        choices:[
          [['Presente.','Here.'],['Chegou uma encomenda pra você. É um abraço. Aceita?','Got a delivery for you. It’s a hug. Will you take it?']],
          [['Demorei muito?','Was I gone long?'],['Deu pra desatar todos os nós da mochila. Agora ela não fecha.','Long enough to undo every knot on my satchel. Now it won’t close.']]
        ]
      }
    ],
    npc_savra:[
      {
        line:['O pulso voltou. Olhe a caneca da fazenda. Vê os três riscos iguais aos da galeria?','Your pulse is back. Look at the farm cup. See the three marks that match the ones in the tunnel?'],
        choices:[
          [['Vejo seis.','I see six.'],['Então ficamos aqui até sobrarem três. Apoie a cabeça.','Then we’ll stay here until we’re down to three. Rest your head.']],
          [['Três. Posso levantar?','Three. Can I get up?'],['Primeiro sente. Se eu sumir de vista, deite de novo.','Sit up first. If you lose sight of me, lie back down.']]
        ]
      },
      {
        line:['Posso sentir seu pulso? Já ouvi o tubo repetir uma voz com a tosse e tudo.','May I check your pulse? I’ve heard the pipe repeat a voice, cough and all.'],
        choices:[
          [['Aqui. Tá rápido?','Here. Is it fast?'],['Está. O meu também. Vamos dar um minuto aos dois.','It is. So is mine. Let’s give them both a minute.']],
          [['Prefiro que não.','I’d rather you didn’t.'],['Tudo bem. Me diga como está o fôlego.','All right. Tell me how your breathing feels.']]
        ]
      },
      {
        line:['Seu rosto já tem cor. Eu estava conferindo as horas dos carimbos com a tábua de marés de Sael.','You’ve got some color back. I was checking the postmark times against Sael’s tide table.'],
        choices:[
          [['Na beira da Fonte?','Here by the Fountain?'],['Preciso ocupar as mãos quando espero alguém voltar.','I need to keep my hands busy while I wait for someone to come back.']],
          [['Por que as horas?','Why the times?'],['Quero saber quando a água muda de direção no ramal.','I want to know when the water changes direction in the branch pipe.']]
        ]
      },
      {
        line:['Que alívio ouvir você. Na chamada, cada um precisa responder por si.','It’s good to hear you. At roll call, everyone has to answer for themselves.'],
        choices:[
          [['Minha voz mal sai.','I can barely speak.'],['Um sussurro basta. Eu chego mais perto.','A whisper will do. I’ll come closer.']],
          [['E quem espera?','What about the person waiting?'],['Aprende a ficar quieta. É a parte que me custa.','She learns to keep quiet. That’s the hard part for me.']]
        ]
      }
    ],
    npc_hund:[
      {
        line:['Segura meu braço. Os três riscos da caneca da fazenda batem com os da galeria.','Take my arm. The three marks on the farm cup match the ones in the tunnel.'],
        choices:[
          [['Como você sabe?','How do you know?'],['Medi com um barbante. Ainda tá aqui no bolso.','Measured them with string. Still got it in my pocket.']],
          [['Minhas pernas estão bambas.','My legs are shaking.'],['Então a ponte vai até você. Tem troco pro pedágio?','Then the bridge comes to you. Got change for the toll?']]
        ]
      },
      {
        line:['Dá um aperto aqui. O tubo consegue repetir uma voz. Quero sentir sua mão.','Give me a squeeze. The pipe can repeat a voice. I want to feel your hand.'],
        choices:[
          [['Assim?','Like this?'],['Isso. Agora devolve meus dedos.','That’s it. Now give me my fingers back.']],
          [['Também fiquei com medo.','I was scared too.'],['Deu pra perceber o meu, é? Ainda bem que vim sem o elmo. Faz um barulho.','You could tell, huh? Good thing I left my helmet off. It rattles.']]
        ]
      },
      {
        line:['Devagar. Pra saber quando girar a roda, a gente confere as horas dos carimbos com as marés do Sael.','Easy. To time the wheel, we check the postmark times against Sael’s tides.'],
        choices:[
          [['E a força pra girar?','And the muscle to turn it?'],['Pra isso eu sirvo. Até com uma mão segurando você.','That’s what I’m for. Even with one hand holding you up.']],
          [['Não consigo pensar agora.','I can’t think right now.'],['Então deixa a conta comigo. Você só precisa firmar os pés.','Leave the figures to me. Just get your feet under you.']]
        ]
      },
      {
        line:['Na chamada, cada um responde por si. Quase quebrei a regra pra ouvir seu nome outra vez.','At roll call everyone answers for themselves. Almost broke the rule just to hear your name again.'],
        choices:[
          [['Presente, capitão.','Present, Captain.'],['Opa. Ganhei promoção? Vou pedir isso por escrito.','Oh? Got a promotion, did I? I’ll want that in writing.']],
          [['Me dá a mão.','Give me your hand.'],['Aqui. Pra atravessar de volta o pedágio é por minha conta.','Here. The toll’s on me for the trip back.']]
        ]
      }
    ],
    npc_maelor:[
      {
        line:['Ar primeiro, perguntas depois. Os três riscos na caneca da fazenda são os mesmos da galeria.','Air first, questions later. The three marks on the farm cup match the ones in the tunnel.'],
        choices:[
          [['Pra que servem?','What are they for?'],['Pra ler a maré. A água sobe, o risco some.','Reading the tide. Water rises, mark disappears.']],
          [['Já posso perguntar?','Can I ask now?'],['Já gastou uma. Sorte sua que em terra eu não cobro.','That’s one already. Lucky for you I don’t charge on shore.']]
        ]
      },
      {
        line:['Ouvi sua voz. Esperei pelo espirro. Um tubo também sabe repetir o que a gente diz.','I heard your voice. Waited for the sneeze. A pipe can repeat what we say.'],
        choices:[
          [['E se repetir o espirro?','What if it repeats the sneeze?'],['Aí eu mudo a pergunta. Quero ver o tubo acompanhar.','Then I change the question. Let’s see the pipe keep up.']],
          [['Espirrei em você?','Did I sneeze on you?'],['Em cheio. Melhor banho que já tomei.','Square in the face. Best shower I ever had.']]
        ]
      },
      {
        line:['Deixa a pedra parar de balançar. Olha onde as horas dos carimbos caem na tábua de marés do Sael.','Let the stone stop rocking. See where the postmark times fall on Sael’s tide table.'],
        choices:[
          [['O que eu procuro?','What am I looking for?'],['A virada da maré. É quando a corrente dá uma folga.','The turn of the tide. That’s when the current gives you a breather.']],
          [['A pedra balança mesmo?','Does the stone really rock?'],['Pra quem acabou de chegar, sim. Fixa o olho na margem.','Does when you’ve just come ashore. Keep your eye on the bank.']]
        ]
      },
      {
        line:['Deixei uma pausa na chamada. A bordo, cada um responde por si.','I left a pause in the roll call. Aboard ship, each of us answers for ourselves.'],
        choices:[
          [['A bordo.','Aboard.'],['Ouvi bem. Pode tirar a água das botas.','Loud and clear. Empty your boots.']],
          [['E se eu precisar de tempo?','What if I need time?'],['Já esperei muito por uma resposta. Sei esperar mais um pouco.','I’ve waited a long time for an answer before. I can wait a little longer.']]
        ]
      }
    ]
  };
  globalThis.FalasFonte=falas;
  if(typeof module!=='undefined' && module.exports) module.exports=falas;
})();
