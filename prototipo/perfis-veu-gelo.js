// Falas de aniversário em ordem de fase dos encontros.
(() => {
  'use strict';
  const profiles = {
    npc_thalindra: {
      description: ["A arquivista reconhece a praça pelo eco numa gravação.","The archivist knows the square by its echo on a recording."],
      goal: ["Guardar as vozes da cidade com a permissão de quem fala.","Preserve the town’s voices with each speaker’s permission."],
      inspiration: ["O silêncio que Liora deixa antes do refrão.","The pause Liora leaves before the chorus."],
      color: ["Violeta de tinta","Ink violet"],
      hex: "#75629e",
      birthday: [
        ["Canta os parabéns bem devagar. Quero ouvir tua versão.","Sing me a slow birthday song. I want to hear your version."],
        ["Desde a febre, todo mundo me traz relatos. Hoje eu queria um refrão.","Everyone’s brought me accounts since the fever. Today I’d like a chorus."],
        ["Já ouvi o bastante sobre o passado. Que verso vamos inventar pro ano que vem?","I’ve heard enough about the past. What verse shall we make up for next year?"]
      ],
      visit: ["Improvisar um verso","Make up a verse"],
      result: ["Thalindra repete o verso com uma rima bem pior. Foi de propósito.","Thalindra sings it back with a much worse rhyme. On purpose."],
    },
    npc_mella: {
      description: ["A padeira sabe pelo estalo da crosta quando pode cortar o pão.","The baker knows when to slice a loaf by the crackle of its crust."],
      goal: ["Pôr pão na mesa de cada casa antes do trabalho.","Get bread to every table before work begins."],
      inspiration: ["O giro regular da velha mó.","The steady turn of the old millstone."],
      color: ["Mel tostado","Toasted honey"],
      hex: "#d99442",
      birthday: [
        ["No meu aniversário a ponta do pão é minha. Tem duas, viu?","I get the heel on my birthday. There are two, you know."],
        ["Hoje marquei a fornada na farinha. Faz um desenho em volta pra mim?","I marked the batch in flour today. Draw something around it for me?"],
        ["Agora entendo aquela manhã. Hoje quero lembrar de uma coisa boa. Desenha comigo?","I understand that morning now. Let’s make a good memory today. Draw with me?"]
      ],
      visit: ["Desenhar na farinha","Draw in the flour"],
      result: ["Você traça um sol. Mella encosta o polegar em cada raio e faz uma flor.","You trace a sun. Mella presses a thumb to each ray and turns it into a flower."],
    },
    npc_nimble: {
      description: ["O carpinteiro dá dois passos de dança para testar um assoalho.","The carpenter tests a floor with two dance steps."],
      goal: ["Assentar um piso que aguente todos os hóspedes de Orlan dançando.","Lay a floor that can take all of Orlan’s guests dancing."],
      inspiration: ["Os encaixes de uma porta que fecha sem esforço.","The joints of a door that swings shut with ease."],
      color: ["Cedro","Cedar"],
      hex: "#b68056",
      birthday: [
        ["Mais um ano e os joelhos ainda rangem menos que as tábuas.","Another year and my knees still creak less than the boards."],
        ["Desde a febre, andam na ponta dos pés. Pode bater o calcanhar por mim?","Everyone’s been tiptoeing since the fever. Give me a good heel tap?"],
        ["Já medimos tudo que saiu do lugar. Hoje quero tirar a medida do teu passo.","We’ve measured everything that shifted. Today I want to measure your stride."]
      ],
      visit: ["Marcar o passo com Nimble","Tap out a step with Nimble"],
      result: ["Nimble erra o terceiro passo e põe a culpa no nível.","Nimble misses the third step and blames the spirit level."],
    },
    npc_corvus: {
      description: ["O padre afasta os castiçais para caber mais gente à mesa.","The priest moves the candlesticks to fit more people at the table."],
      goal: ["Encontrar palavras que ajudem quem vem ao templo de mãos vazias.","Find words for those who come to the temple empty-handed."],
      inspiration: ["A paciência de Tibbet com uma chama ao vento.","Tibbet’s patience with a flame in the wind."],
      color: ["Cera clara","Pale wax"],
      hex: "#e8c589",
      birthday: [
        ["Hoje me dê um minuto antes de pedir a bênção. É o meu presente.","Give me a minute before you ask for a blessing today. That’s my gift."],
        ["Desde a febre tenho rezado sem parar. Posso fazer uma pausa contigo?","I’ve prayed without pause since the fever. May I take a moment with you?"],
        ["Sei que há perguntas. Hoje, por um minuto, gostaria de ouvir os pássaros.","I know there are questions. Today, for one minute, I’d like to hear the birds."]
      ],
      visit: ["Escutar em silêncio","Listen in silence"],
      result: ["No fim do minuto Corvus imita um pardal com surpreendente precisão.","At the end of the minute Corvus gives a surprisingly good sparrow call."],
    },
    npc_mara: {
      description: ["Mara lê cada contrato em voz alta até os dois lados entenderem.","Mara reads each contract aloud until both sides understand."],
      goal: ["Fazer cada família sair do cartório sabendo o que assinou.","Make sure every family leaves the registry knowing what they signed."],
      inspiration: ["O jeito de Tovin de achar uma brecha na letra miúda.","Tovin’s eye for a loophole in the fine print."],
      color: ["Folha de feijão","Bean leaf green"],
      hex: "#628554",
      birthday: [
        ["Quero um voto de aniversário que caiba numa linha. Sem anexos.","I want a birthday wish in one line. No attachments."],
        ["Desde a febre só leio requerimentos. Me deseja uma bobagem qualquer?","All I’ve read since the fever is petitions. Wish me something silly?"],
        ["Depois de tanta coisa vindo à tona, quero um desejo só meu. Bem curto.","After all that’s come to light, I want a wish all my own. A short one."]
      ],
      visit: ["Desejar domingos mais longos","Wish her longer Sundays"],
      result: ["Mara aprova o pedido e reserva a primeira hora extra para dormir.","Mara approves the request and sets aside the first extra hour for sleep."],
    },
    npc_tibbet: {
      description: ["Cuida das sepulturas e discute o tamanho dos vasos com Sylveth.","He tends the graves and debates pot sizes with Sylveth."],
      goal: ["Levar flores até às covas que ninguém visita.","Bring flowers even to graves no one visits."],
      inspiration: ["A primeira rosa que resiste ao frio.","The first rose to weather the cold."],
      color: ["Rosa antiga","Old rose"],
      hex: "#d88393",
      birthday: [
        ["Posso dar meu nome a uma rosa hoje? Só até amanhã.","Can I name a rose after myself today? Just till tomorrow."],
        ["Desde a febre ando contando botões. Hoje abriu um, bem no meu dia.","I’ve counted buds since the fever. One opened today, on my very own day."],
        ["Com tanta história saindo do chão, é bom ver uma rosa sair também.","With all those stories coming up from the ground, it’s good to see a rose too."]
      ],
      visit: ["Inventar um nome de rosa","Invent a name for a rose"],
      result: ["Tibbet ensaia anunciar a Rosa Vela-Torta para o júri do concurso.","Tibbet rehearses introducing the Crooked Candle rose to the contest judges."],
    },
    npc_gurd: {
      description: ["Gurd escolhe onde bater antes de erguer o martelo.","Gurd picks his spot before lifting the hammer."],
      goal: ["Desobstruir os caminhos sem partir uma só viga.","Clear the paths without splitting a single beam."],
      inspiration: ["A coragem de Hund ao pisar na ponte mesmo com medo.","Hund’s courage in stepping onto the bridge despite his fear."],
      color: ["Carvalho","Oak"],
      hex: "#a96d49",
      birthday: [
        ["Hund aposta que não sei tocar música. E hoje quem escolhe a música sou eu.","Hund bets I can’t play a tune. Birthday rules say I pick the tune."],
        ["Desde a febre, qualquer pancada assusta. Hoje vou tocar baixinho.","Since the fever every knock makes people jump. I’ll play softly today."],
        ["Já ouvimos bastante pedra falando. Hoje o martelo canta pra mim.","We’ve heard enough talking stone. Today the hammer sings for me."]
      ],
      visit: ["Acompanhar com palmas","Clap along"],
      result: ["Gurd tira uma marcha inteira do cabo do martelo com um dedo.","Gurd taps out a whole march on the hammer handle with one finger."],
    },
    npc_ozzra: {
      description: ["Ozzra anota até a cor da fumaça de cada experiência.","Ozzra records even the colour of the smoke from each experiment."],
      goal: ["Descobrir por que a mesma mistura muda com a hora.","Learn why the same mixture changes with the time of day."],
      inspiration: ["A precisão da tábua de marés de Sael.","The precision of Sael’s tide table."],
      color: ["Azul de fumaça","Smoke blue"],
      hex: "#459ab1",
      birthday: [
        ["Um palpite de aniversário. Quantas bolhas até ficar azul?","A birthday guess. How many bubbles till it turns blue?"],
        ["Desde a febre todo frasco é urgente. Este aqui é só por diversão.","Every vial’s been urgent since the fever. This one’s just for fun."],
        ["Já sei o que procurar. Hoje vou me dar o luxo de errar um palpite.","I know what to look for now. Today I can afford a wrong guess."]
      ],
      visit: ["Apostar em sete bolhas","Guess seven bubbles"],
      result: ["Na sétima bolha, a mistura fica verde. Ozzra anota o seu palpite ao lado do dela.","At the seventh bubble the mixture turns green. Ozzra writes your guess beside hers."],
    },
    npc_hess: {
      description: ["O curtidor dobra cada correia no ponto onde o ombro vai ceder.","The tanner bends each strap where the shoulder will give."],
      goal: ["Fazer uma correia que acompanhe a respiração de quem canta.","Make a strap that moves with a singer’s breath."],
      inspiration: ["A folga que Mirela deixa numa costura.","The ease Mirela leaves in a seam."],
      color: ["Couro curtido","Tanned leather"],
      hex: "#92593f",
      birthday: [
        ["Hoje tenho idade pra admitir. Preciso de ajuda com este nó.","Today I’m old enough to admit it. I need help with this knot."],
        ["Depois da febre todo mundo aperta demais as correias. Até eu.","Since the fever everyone pulls their straps too tight. Even me."],
        ["Agora que sabemos mais, dá pra soltar um pouco este nó. Um pouco.","Now we know more, we can loosen this knot a little. A little."]
      ],
      visit: ["Segurar a ponta da correia","Hold the end of the strap"],
      result: ["Hess solta o nó devagar. A marca da dobra some sob o polegar.","Hess eases the knot loose. The crease fades under his thumb."],
    },
    npc_hund: {
      description: ["O guarda sabe de cor o passo de cada caravana.","The guard knows the pace of every caravan by heart."],
      goal: ["Trazer a última carroça de volta antes de fechar o portão.","Get the last wagon home before the gate closes."],
      inspiration: ["A risada de Gurd no fim de uma subida.","Gurd’s laugh at the top of a climb."],
      color: ["Aço azulado","Blue steel"],
      hex: "#8296a1",
      birthday: [
        ["Meu presente? Uma charada que o Gurd não consiga resolver.","My present? A riddle Gurd can’t solve."],
        ["Com a febre, só me perguntam quem passou. Hoje quero uma pergunta difícil.","Since the fever all I hear is who came through. Give me a hard question today."],
        ["Depois de tanta resposta amarga, me arranja uma engraçada?","After so many bitter answers, got a funny one for me?"]
      ],
      visit: ["Perguntar o que corre sem sair da bota","Ask what runs without leaving a boot"],
      result: ["“Suor.” Hund enxuga a testa. “Vou guardar essa pro Gurd.”","“Sweat.” Hund wipes his brow. “Saving that one for Gurd.”"],
    },
    npc_gruta: {
      description: ["A dona da taverna ouve melhor quando está mexendo a panela.","The tavern keeper listens best while stirring a pot."],
      goal: ["Arranjar lugar para quem chega sozinho na hora da janta.","Find a seat for anyone arriving alone at supper."],
      inspiration: ["As histórias que Orlan conta quando a casa enche.","Orlan’s stories when the inn fills up."],
      color: ["Vermelho de pimenta","Chilli red"],
      hex: "#b94e39",
      birthday: [
        ["Hoje é minha vez de sentar. Me conta uma história que abra o apetite.","My turn to sit today. Tell me a story to make me hungry."],
        ["Desde a febre só me pedem caldo. Hoje quero ouvir falar de assado.","Everyone’s asked for broth since the fever. Let me hear about a roast today."],
        ["Já engoli muita história difícil. No meu dia quero uma com molho.","I’ve swallowed enough hard stories. On my day I want one with gravy."]
      ],
      visit: ["Contar o caso do assado fugitivo","Tell the tale of the runaway roast"],
      result: ["Gruta interrompe a fuga na segunda esquina. “Sem batata ele não vai longe.”","Gruta stops the escape at the second corner. “Won’t get far without potatoes.”"],
    },
    npc_alaric: {
      description: ["Ser Alaric confere a escala da guarda até nos dias de folga.","Ser Alaric checks the guard roster even on days off."],
      goal: ["Garantir que cada sentinela tenha quem a renda na hora certa.","See that every sentry gets relieved on time."],
      inspiration: ["O ouvido de Hund para passos no escuro.","Hund’s ear for footsteps in the dark."],
      color: ["Azul de ronda","Watch blue"],
      hex: "#48577b",
      birthday: [
        ["Uma continência de aniversário, por favor. Quanto mais torta, melhor.","A birthday salute, please. The more crooked the better."],
        ["Desde a febre, todos ficam em posição de sentido quando chego. Hoje, à vontade.","Since the fever everyone stands to attention when I arrive. At ease today."],
        ["Depois do que descobrimos, até eu preciso treinar como baixar a guarda.","After what we’ve learnt, even I need practice letting my guard down."]
      ],
      visit: ["Fazer continência com a mão errada","Salute with the wrong hand"],
      result: ["Alaric retribui com as duas mãos e por pouco mantém a cara séria.","Alaric salutes with both hands and barely keeps a straight face."],
    },
    npc_orlan: {
      description: ["O hospedeiro coleciona versões diferentes da mesma viagem.","The innkeeper collects different versions of the same journey."],
      goal: ["Dar a cada viajante uma boa história para levar na partida.","Give every traveller a good story to take away."],
      inspiration: ["A facilidade com que Gruta junta estranhos à mesa.","The ease with which Gruta brings strangers together at a table."],
      color: ["Âmbar","Amber"],
      hex: "#c58c39",
      birthday: [
        ["No meu aniversário aceito um hóspede inventado. Como se chama?","On my birthday I take one imaginary guest. What’s the name?"],
        ["Desde a febre andam tão sérios no balcão. Inventa um hóspede pra mim.","Such long faces at the desk since the fever. Make up a guest for me."],
        ["Agora que acertamos algumas versões, posso ouvir uma mentira caprichada?","Now we’ve got a few stories straight, can I hear a first-rate lie?"]
      ],
      visit: ["Apresentar a Baronesa das Meias Perdidas","Introduce the Baroness of Lost Socks"],
      result: ["Orlan pergunta se a baronesa vem aos pares. Pela primeira vez, ri antes de você.","Orlan asks if the baroness comes in pairs. For once he laughs before you do."],
    },
    npc_tovin: {
      description: ["Tovin reconhece de longe um selo mal batido.","Tovin can spot a faulty seal across the room."],
      goal: ["Fazer as duas vias de cada licença dizerem a mesma coisa.","Make both copies of every permit say the same thing."],
      inspiration: ["A clareza com que Mara lê um contrato.","The clarity of Mara’s voice as she reads a contract."],
      color: ["Lacre de vinho","Wine red"],
      hex: "#913e53",
      birthday: [
        ["Hoje recebo pedidos absurdos. Faço anos, tenho esse direito.","Today I take absurd requests. Birthday privilege."],
        ["Desde a febre, só chega papel urgente. Aceito um pedido que possa esperar cem anos.","It’s all urgent papers since the fever. Give me a request that can wait a century."],
        ["Depois de tanta letra miúda, meu presente é uma frase curta. Capricha.","After all that fine print, my gift is one short sentence. Make it count."]
      ],
      visit: ["Pedir licença para cochilar","Request a permit to nap"],
      result: ["Tovin carimba o ar. “Válida até o primeiro ronco.”","Tovin stamps the air. “Valid until the first snore.”"],
    },
    npc_maelor: {
      description: ["O marinheiro escuta o vento até no meio da praça.","The sailor listens for the wind even in the middle of the square."],
      goal: ["Encontrar as palavras certas para responder a uma velha pergunta de Yael.","Find the right words to answer an old question of Yael’s."],
      inspiration: ["O intervalo entre duas ondas.","The space between two waves."],
      color: ["Verde de maré","Tide green"],
      hex: "#538781",
      birthday: [
        ["Faço anos quando o ano acaba. Me empresta um desejo pro próximo?","My birthday comes as the year ends. Lend me a wish for the next one?"],
        ["Desde a febre, conto as manhãs. Hoje queria contar uma coisa boa que ainda vem.","I’ve counted mornings since the fever. Today I’d like to count one good thing still to come."],
        ["Agora que você sabe mais, ainda quer fazer um pedido comigo?","Now that you know more, will you still make a wish with me?"]
      ],
      visit: ["Desejar bons ventos para a cidade","Wish the town fair winds"],
      result: ["Maelor vira o rosto para a brisa. “Já começou.”","Maelor turns his face to the breeze. “It’s already begun.”"],
    },
  };
  globalThis.PerfisVeuGelo = profiles;
  if (typeof module !== 'undefined') module.exports = profiles;
})();
