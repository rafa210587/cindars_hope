// Pares PT/EN de pergunta e resposta. Inspiração inclui respostas pós-Água e tardia.
(()=>{
  'use strict';
  const falas={
    npc_pip:{
      color:['Que manchinha é essa?','What’s that little stain?',
        'Lacre! Adoro esse vermelho. Até queria uma mochila dessa cor.','Sealing wax! I love that red. I want a satchel that color.'],
      goal:['Por que espiar cada beco?','Why peek down every alley?',
        'Tô aprendendo os atalhos. Quero saber um pra cada porta. Até a dos fundos!','I’m learning shortcuts. I want one for every door. Even the back doors!'],
      inspiration:['O que te faz sair em disparada?','What gets you running so fast?',
        'O troco no bolso do Hund! Faz trim e eu já tô na esquina.','The change jingling in Hund’s pocket! One clink and I’m at the corner.',
        'Na febre eu andava devagarinho. Aí ouvia o troco no bolso do Hund e lá ia eu!','During the fever I’d tiptoe along. Then I’d hear the change in Hund’s pocket and off I’d go!',
        'Ainda é o barulhinho do troco no bolso do Hund. Aposto que minhas pernas ouvem primeiro.','Still the jingle of change in Hund’s pocket. Bet my legs hear it first.'],
      principle:['Por que ficou pra ouvir?','Why stick around to listen?',
        'Quero que me contem a verdade. E que me deixem perguntar por quê. Duas vezes, se precisar.','I want them to tell me the truth. And let me ask why. Twice if I have to.']
    },
    npc_velorin:{
      color:['Que madeira usaria nesse banco?','What wood would you use for that bench?',
        'Carvalho antigo. Gosto tanto daquele castanho que deixaria a lata de tinta fechada.','Old oak. I’m so fond of that brown I’d leave the paint tin shut.'],
      goal:['Pra que tantos nomes na lista?','Why so many names on the list?',
        'Quero que cada vizinho tenha sua vez de falar na Câmara. Até quem senta lá atrás.','I want every neighbor to have a turn to speak in council. Even those in the back row.'],
      inspiration:['Onde aprendeu a abrir espaço assim?','Where did you learn to make room like that?',
        'No primeiro banco comprido do acampamento. Sempre cabia mais um se a gente se apertasse.','On our first long bench at camp. We could always squeeze in one more.',
        'Voltamos a sentar perto. No primeiro banco comprido do acampamento, dar espaço pra mais um era a primeira coisa que se aprendia.','We sit close again. On that first long bench at camp, making room for one more was the first thing you learnt.',
        'No primeiro banco comprido do acampamento, eu era o pequeno que pediam pra encaixar na ponta. Aprendi ali.','On our first long bench at camp, I was the little one they squeezed in at the end. That’s where I learned.'],
      principle:['Por que chegar cedo à reunião?','Why come to the meeting early?',
        'Prefiro ouvir cada pessoa em particular antes de começar. Há quem fale mais à vontade assim.','I prefer to hear each person in private before we begin. Some speak more freely that way.']
    },
    npc_sylveth:{
      color:['Qual folha você bordaria?','Which leaf would you embroider?',
        'Uma que acabou de abrir! O verde de broto é o meu preferido.','One that’s just opened! Sprout green is my favorite.'],
      goal:['Tantas sementes vão pra onde?','Where are all those seeds going?',
        'Pros quintais. Quero ver um canteiro florido em cada um. Imagina o cheiro!','Into the yards. I want a bed of flowers blooming in every one. Imagine the scent!'],
      inspiration:['Dá pra plantar nesse cantinho?','Can anything grow in that little corner?',
        'Claro! Penso nas rosas brancas de Tibbet. Se você visse o tamanhinho do vaso!','Of course! I think of Tibbet’s white roses. If you could see how tiny that pot is!',
        'Achei que ia perder essa muda. Aí vi as rosas brancas do Tibbet espremidas naquele vasinho. Fui buscar terra.','I thought I’d lose this seedling. Then I saw Tibbet’s white roses squeezed into that little pot. I went for more soil.',
        'Sabe o que ainda me convence a tentar? As rosas brancas de Tibbet. O vaso cabe nas minhas mãos!','Know what still makes me give it a go? Tibbet’s white roses. The pot fits in my hands!'],
      principle:['O que tem de bonito nessas unhas?','What’s so pretty about those nails?',
        'Terra do canteiro do vizinho. Admiro quem arregaça as mangas pra ajudar assim.','Dirt from a neighbor’s flower bed. I admire anyone who rolls up their sleeves to help like that.']
    },
    npc_eiran:{
      color:['Que tom combina com a crina?','What color would suit that mane?',
        'Mel de campo. Gosto daquele dourado. A cabra ia tentar comer a fita.','Wildflower honey. I love that gold. The goat would try to eat the ribbon.'],
      goal:['Pra quem você desenha essas pegadas?','Who are you drawing those tracks for?',
        'Pra guarda. Quero ensinar o pessoal a ler os rastros antes de sair pra caçar.','The guard. I want to teach them to read tracks before they set out to hunt.'],
      inspiration:['Como você ouve passos de tão longe?','How do you hear footsteps so far off?',
        'Aprendi com a cabra. Quando o Hund vem vindo, as duas orelhas dela viram juntas.','I learned from the goat. When Hund’s on his way, both her ears turn at once.',
        'Quando a febre deixou tudo quieto, eu observava a cabra. As orelhas viravam pro Hund antes que eu ouvisse um passo.','In the hush of the fever I watched the goat. Her ears turned toward Hund before I heard a single step.',
        'Ainda tento ganhar da cabra. Quando o Hund se aproxima, aquelas orelhas levam vantagem.','I still try to beat the goat. When Hund comes near, those ears have the edge.'],
      principle:['Por que esperar fora da baia?','Why wait outside the stall?',
        'O bicho se assustou. Gosto de quem tem paciência pra deixar ele decidir quando chegar perto.','Got a fright, poor thing. I like folks who’ll wait patiently and let an animal come over in its own time.']
    },
    npc_mirela:{
      color:['Qual retalho você guardaria?','Which scrap would you keep?',
        'O rosa de fita. Sou tão caída por esse tom que guardo até as aparas.','The ribbon pink. I’m so fond of that shade I even save the trimmings.'],
      goal:['Por que medir o tamanho do passo?','Why measure the length of a stride?',
        'Quero cortar uma roupa de festa que dê pra correr. Já pensou perder o último doce por causa da saia?','I want to cut party clothes you can run in. Imagine missing the last sweet on account of a skirt!'],
      inspiration:['Como você calcula a folga da gola?','How do you judge the room a collar needs?',
        'Vejo na cabeça as fitas da Liora se mexendo quando ela toma fôlego pra cantar.','I picture Liora’s ribbons stirring as she takes a breath to sing.',
        'Senti falta de ver as fitas da Liora subirem com o primeiro fôlego. É ali que eu vejo quanto soltar a costura.','I missed seeing Liora’s ribbons rise on her first breath. That tells me how much to let the seam out.',
        'Até hoje, antes de cortar, imagino as fitas da Liora. Elas dançam só de ela tomar fôlego.','Even now, before I cut, I picture Liora’s ribbons. All she has to do is breathe in and they dance.'],
      principle:['Por que remendar pelo avesso?','Why mend it from the inside?',
        'Assim ninguém repara que dei uma mãozinha. É o tipo de gentileza que mais me agrada.','That way nobody notices I lent a hand. That’s my favorite kind of kindness.']
    },
    npc_liora:{
      color:['Qual lenço você levaria pro palco?','Which scarf would you take onstage?',
        'O azul de rio. Adoro esse tom, ainda mais quando o lenço ondula.','The river blue one. I love that shade, especially when the scarf ripples.'],
      goal:['Por que parar no meio do refrão?','Why stop halfway through the chorus?',
        'Quero ouvir a sala inteira continuar a cantoria sozinha. Daqui de cima deve ser lindo.','I want to hear the whole room carry the tune on their own. Imagine that sound from up here.'],
      inspiration:['O que te dá fôlego pra mais uma?','What gives you the breath for one more?',
        'Gruta pedindo a mesma canção pela terceira vez. Na segunda eu ainda faço charme.','Gruta asking for the same song a third time. The second time I still play coy.',
        'No primeiro dia que consegui cantar de novo, ensaiei três vezes a mesma. Já ouviu a Gruta pedir bis? Ela pede dois.','The first day I could sing again, I rehearsed one song three times. Ever heard Gruta ask for an encore? She asks for two.',
        'Até hoje é o terceiro pedido de Gruta. A mesma canção, e eu canto como se fosse a estreia.','Still that third request from Gruta. Same song, and I sing it like it’s opening night.'],
      principle:['Quem você chamaria pra um dueto?','Who would you pick for a duet?',
        'Quem ousa inventar um verso na hora e sabe guardar o que contei em segredo no intervalo.','Someone bold enough to make up a verse on the spot and discreet enough to keep a secret I told them at the break.']
    },
    npc_savra:{
      color:['Que cor ficaria bem na xícara?','What color would suit the cup?',
        'Verde de sálvia. Gosto daquele verde suave até quando o chá é de outra erva.','Sage green. I like that gentle green even when I’m brewing a different herb.'],
      goal:['Por que ensinar de rua em rua?','Why teach street by street?',
        'Quero que em cada rua haja pelo menos um vizinho que saiba quando chamar ajuda.','I want at least one neighbor on every street to know when to call for help.'],
      inspiration:['O que procura nesse galhinho?','What are you looking for on that stem?',
        'O primeiro par de folhas depois da poda. Quando as duas aparecem, respiro melhor.','The first pair of leaves after pruning. I breathe easier when those two appear.',
        'Na época da febre, ver o primeiro par de folhas depois da poda me dava ânimo pra mais uma visita.','During the fever, seeing that first pair of leaves after pruning gave me the strength for one more visit.',
        'O primeiro par de folhas depois da poda. Ainda paro um instante pra ver as duas se abrindo.','The first pair of leaves after pruning. I still take a moment to watch the two unfold.'],
      principle:['Quem você quer por perto numa urgência?','Who do you want nearby in an emergency?',
        'Alguém que conte o que viu e fique pra cuidar de quem precisa. Dou muito valor a isso.','Someone who speaks up about what they saw and stays to care for whoever needs it. That means a lot to me.']
    },
    npc_brumdar:{
      color:['Pintaria o cabo de que cor?','What color would you paint the handle?',
        'Laranja de forja. Gosto de ver essa cor até no frio.','Forge orange. I like seeing it even in the cold.'],
      goal:['Pra que testar tanto esse aço?','Why put that steel through so much?',
        'Quero fazer um martelo que aguente todas as galerias da Dagna. Um só.','I want to forge a hammer that’ll last through all of Dagna’s galleries. Just one.'],
      inspiration:['Por que bater antes de acender o fogo?','Why strike before you light the fire?',
        'Bigorna fria dá uma nota limpa. É assim que gosto de começar.','Cold anvil rings clear. That’s how I like to start.',
        'Deixei o fogo apagar. No outro dia, um toque na bigorna fria. Nota limpa. Voltei ao trabalho.','Let the fire die. Next day, one tap on the cold anvil. Clear note. Back to work.',
        'Ainda quero ouvir a nota limpa da bigorna fria. Agora deixo soar até o fim.','Still want to hear that clear ring of a cold anvil. These days I let it fade all the way.'],
      principle:['Quem você aceita na forja?','Who’s welcome at your forge?',
        'Quem encara o serviço e sabe a hora de calar. Tem meu respeito.','Anyone who faces the work and knows when to keep quiet. They’ve got my respect.']
    },
    npc_sael:{
      color:['Qual linha vai na rede?','Which twine goes in the net?',
        'A verde de maré. Adoro esse tom. A linha até some na água.','The tide green one. I love that shade. The twine disappears into the water.'],
      goal:['Pra quem são essas marcas de hora?','Who are those time marks for?',
        'Pro Pip. Quero ensinar o menino a prever a hora de recolher as redes.','Pip. I want to teach the boy to tell when it’ll be time to haul in the nets.'],
      inspiration:['Que desenho é esse no pilar?','What’s that pattern on the piling?',
        'É o que a espuma deixa na madeira. Gosto de seguir as voltas com o dedo.','It’s the pattern foam leaves on wood. I like tracing the curls with my finger.',
        'A água voltou a lamber as tábuas. Olha o desenho da espuma. Se soubesse segurar um carvão, copiava.','The water’s licking the boards again. Look at the pattern the foam leaves. If I knew how to hold charcoal, I’d copy it.',
        'A espuma desenha na madeira. Depois de tanta maré, ainda encontro uma curva nova.','Foam draws it on the wood. After all these tides I still find new curves.'],
      principle:['Quem você levaria pra pescar?','Who would you take fishing?',
        'Admiro quem espera a manhã inteira e, na hora de puxar, não perde um segundo.','I admire anyone who can wait all morning and never lose a second when it’s time to pull.']
    }
  };
  globalThis.DescobertasSemeio=falas;
  if(typeof module!=='undefined') module.exports=falas;
})();
