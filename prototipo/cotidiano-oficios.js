(()=>{
  'use strict';
  const rows={
    npc_brumdar:{
      base:[
        ["Faca boa também fica cega. Até a minha.","Even a good knife goes dull. Mine too."],
        ["Tem fuligem na barba? De que lado?","Soot in my beard? Which side?"],
        ["Me pediram um prego bonito. Fiz seis.","Someone asked for a pretty nail. Made six."],
        ["Gosto do som da bigorna fria. Escuta até o fim.","I like the ring of a cold anvil. Listen till it fades."],
        ["Qual mão você usa pra cavar? Muda o desgaste.","Which hand do you dig with? Changes the wear."],
        ["Perdi uma tenaz. Grande. Isso que me irrita.","Lost a pair of tongs. Big ones. That’s what gets me."],
        ["Meu banco manca. Sempre tem outro conserto na frente.","My stool wobbles. Something else always needs fixing first."],
        ["Prefiro sopa grossa. A colher tem que ficar em pé.","I like thick soup. Spoon ought to stand up in it."]
      ],
      rain:["Chuva na chaminé. Parece fritura.","Rain down the chimney. Sounds like frying."],
      late:["Chega de martelo. Quero ouvir os grilos.","Enough hammering. I want to hear the crickets."],
      close:["Pode ficar. Sua conversa não me faz errar o golpe.","Stay. I can talk to you without missing a stroke."],
      water:["Fui ouvir a Fonte. Dá pra ouvir até de costas pra praça.","Went to hear the Fountain. Even with my back to the square I could hear it."],
      memory:["A Memória voltou à Fonte e eu lembrei da primeira coisa que forjei. Uma colher torta.","Memory came back to the Fountain and I remembered my first piece. A crooked spoon."],
      life:["Depois da Vida, deu vontade de fazer um balanço. Comecei pelas correntes.","After Life returned I felt like making a swing. Started with the chains."],
      peer:['npc_dagna',"Dagna gasta um martelo antes de gastar um par de botas. Ainda viro esse jogo.","Dagna wears out a hammer before a pair of boots. I’ll change that yet."],
      choices:{
        'sq_brumdar_1:cabo':["Aquele cabo rachado ainda cabe melhor na mão que o novo.","That cracked handle still fits my hand better than the new one."],
        'sq_brumdar_1:forja':["Pegou o jeito do fole. Eu demorei mais.","You got the hang of the bellows. Took me longer."]
      }
    },
    npc_eiran:{
      base:[
        ["Quer fazer amizade com uma cabra? Finge que tem coisa melhor pra fazer.","Want to befriend a goat? Pretend you’ve got better things to do."],
        ["Uma galinha botou um ovo na minha bota. Como é que eu agradeço?","A hen laid an egg in my boot. How do I thank her?"],
        ["Consigo contar as vacas de olhos fechados. Uma delas arrasta o pé.","I can count the cows with my eyes shut. One drags her foot."],
        ["Já dormiu no feno? É uma delícia até começar a coçar.","Ever slept in hay? Lovely till the itching starts."],
        ["As galinhas correm quando eu canto. Deve ser o refrão.","The hens run when I sing. Must be the chorus."],
        ["Às vezes abro a porteira só pra ver quem vai na frente.","Sometimes I open the gate just to see who takes the lead."],
        ["O queijo ficou tão macio que tentei passar no pão com o dedo.","The cheese came out so soft I tried spreading it with my finger."],
        ["Queria levar a guarda pra seguir pegadas de pato. Ia render umas boas risadas.","I’d love to take the guard out tracking ducks. We’d get a good laugh."]
      ],
      rain:["Na chuva todo mundo quer o mesmo canto seco. Até eu.","When it rains we all want the same dry corner. Me included."],
      late:["Falta contar as galinhas. Se der uma a mais, já sei de onde veio.","Still need to count the hens. If there’s an extra one, I know whose it is."],
      close:["Quando um bicho adoece, eu fico lá falando sozinho. Nessas horas queria você por perto.","When an animal falls ill I sit there talking to myself. I wish you were around then."],
      water:["Desde que a Água voltou, vou à Fonte ver os passarinhos tomarem banho.","Since Water returned I’ve been going to the Fountain to watch the birds bathe."],
      memory:["Com tanta conversa de Memória, tentei lembrar o nome da primeira cabra. Só lembro do berro.","All this talk of Memory got me trying to recall my first goat’s name. All I remember is the bleat."],
      life:["Quando soube da Vida, fui contar no estábulo. As vacas ouviram até o fim.","When I heard about Life I told the whole stable. The cows listened to every word."],
      peer:['npc_hund',"As orelhas da cabra viram um pouquinho antes de eu ouvir o Hund chegar.","The goat’s ears turn just before I hear Hund coming."],
      choices:{
        'sq_eiran_1:esconder':["Guardei a placa de cabra brava. Um dia ainda vou precisar dela pra uma cabra mesmo.","I kept the angry goat sign. One day I’ll need it for an actual goat."],
        'sq_eiran_1:alaric':["Você viu o suspiro do Alaric? Quase ri e acordei o filhote.","Did you hear Alaric sigh? I nearly laughed and woke the pup."]
      }
    },
    npc_hess:{
      base:[
        ["Dá pra saber em que ombro você leva o peso só de olhar a correia.","I can tell which shoulder takes the weight just by looking at the strap."],
        ["Gosto de descascar maçã de uma vez. Uma tira comprida, fininha.","I like peeling an apple in one go. One long, thin strip."],
        ["Tem couro que pede um dia a mais. Eu concedo.","Some hides ask for an extra day. I oblige."],
        ["O cheiro do curtume me acompanha até na hora da sopa.","The smell of the tannery follows me right into my soup."],
        ["Uma fivela pesada fica bonita na mesa. No pescoço é outra história.","A heavy buckle looks handsome on a table. On your neck it’s a different story."],
        ["Já ouvi gente cantar sem perder o fôlego numa subida. Como será que fazem?","I’ve heard people sing all the way uphill without losing their breath. How do they do it?"],
        ["Retalho pequeno ainda dá uma alça de gaveta.","Even a small scrap makes a drawer pull."],
        ["A marca que fica no cinto depois de anos é quase uma assinatura.","The mark you leave on a belt after years of wear is almost a signature."]
      ],
      rain:["Com essa chuva, até meu avental pesa o dobro.","Even my apron weighs twice as much in this rain."],
      late:["No fim do dia solto o cinto um furo. É um alívio danado.","At day’s end I let my belt out a notch. Such a relief."],
      close:["Pouca gente tem paciência pra me ouvir terminar uma história. Você tem.","Few people have the patience to hear me finish a story. You do."],
      water:["Quando a Água voltou à Fonte, lavei as mãos antes de ir lá. Coisa minha.","When Water returned to the Fountain I washed my hands before going there. A quirk of mine."],
      memory:["Falam da Memória na praça. Eu fico pensando nas marcas que uma sela guarda.","They talk about Memory in the square. I keep thinking of the marks a saddle keeps."],
      life:["Desde que a Vida voltou, demoro um pouco mais antes do primeiro corte.","Since Life returned I take a little longer before the first cut."],
      peer:['npc_mirela',"Mirela deixa folga onde eu teria apertado. Pedi pra ela me mostrar de novo.","Mirela leaves room where I’d have pulled tight. I asked her to show me again."],
      choices:{
        'trust_npc_hess_1:esperar':["Você esperou comigo naquele dia. Era importante pra mim terminar de agradecer.","You waited with me that day. It mattered to me to finish giving thanks."],
        'trust_npc_hess_1:rir':["Ainda me dói aquela brincadeira. Eu falava sério com a pele.","That joke still stings. I meant every word I said to that hide."]
      }
    },
    npc_mella:{
      base:[
        ["Você fica com a ponta do pão ou deixa pra alguém? Aqui tem disputa!","Do you take the heel of the loaf or save it for someone? We fight over it here!"],
        ["Botei farinha no nariz de propósito uma vez. Ninguém viu diferença.","Once I put flour on my nose on purpose. Nobody noticed a difference."],
        ["Tem pão que estala baixinho quando esfria. Chega a dar pena de cortar.","Some loaves crackle softly as they cool. Almost a shame to slice them."],
        ["Quando sobra massa eu faço passarinhos. Sempre saem gorduchos.","I make little birds out of spare dough. They always come out plump."],
        ["Se eu cantar mais depressa, será que a massa cresce mais depressa também?","Think the dough will rise faster if I sing faster?"],
        ["Pão velho na sopa, meu bem! Raspa até o fundo da panela.","Stale bread in soup, love! You’ll scrape the pot clean."],
        ["Adoro ver a primeira mordida. Depois disso já posso voltar pro forno.","I love watching that first bite. Then I can get back to the oven."],
        ["Tem gente que pede um pão pequenininho e volta três vezes. Conheço a fome pelo passo.","Some folks ask for a tiny loaf and come back three times. I know hunger by its footsteps."]
      ],
      rain:["Pão quentinho debaixo do casaco nessa chuva vale por dois abraços.","A warm loaf under your coat in this rain is worth two hugs."],
      late:["Já posso tirar os sapatos? Meus pés também cresceram junto com a massa.","Can I take my shoes off yet? My feet have risen along with the dough."],
      close:["Com você eu posso dizer que cansei. Até de cantar, às vezes.","I can tell you when I’m tired. Even of singing, sometimes."],
      water:["Agora que a Água voltou, tem quem coma o pão na beira da Fonte. Eu levo um pano pras migalhas.","Now Water’s back, people eat their bread by the Fountain. I bring a cloth for the crumbs."],
      memory:["A Memória me pegou pela barriga. Deu uma saudade do pão que eu comia na estrada!","Memory caught me by the belly. How I miss the bread I ate on the road!"],
      life:["Pra festejar a Vida, fiz uma trança tão comprida que precisei de duas pás de forno!","To celebrate Life I baked a braid so long it took two oven peels!"],
      peer:['npc_renko',"Renko aperta o pão pra ver se é fresco. Conheço até a marca do dedão dele.","Renko squeezes bread to check it’s fresh. I’d know that thumbprint anywhere."],
      choices:{
        'trust_npc_mella_1:nivelar':["A gente nivelou a mó tão bem que o silêncio me deu um susto. Deixa o calço lá, viu?","We leveled that millstone so well the silence startled me. Leave the wedge in, will you?"],
        'trust_npc_mella_1:marido':["Quando você perguntou dele, quase inventei um segundo verso. Ele ia achar graça.","When you asked about him I nearly made up a second verse. He’d have laughed."]
      }
    },
    npc_sael:{
      base:[
        ["Repara na espuma presa à madeira. Dá pra saber até onde o rio subiu.","See the foam caught on the wood? It tells you how high the river rose."],
        ["Já perdi uma tarde seguindo uma folha com os olhos. Perdi coisa nenhuma, pensando bem.","I once lost an afternoon watching a leaf drift. Come to think of it, I lost nothing."],
        ["Quando a rede vem leve, volto pra casa com menos dor nas costas.","When the net comes up light I go home with less of a backache."],
        ["Gosto de peixe com limão. Bastante, até arder o canto da boca.","I like lemon on fish. Enough to sting the corners of my mouth."],
        ["Uma garça e eu pescamos no mesmo canto. Ela tem dias melhores.","A heron and I fish the same spot. She has better days."],
        ["Qual o maior peixe que já escapou de você? Pode aumentar um pouco.","What’s the biggest fish you ever lost? You can stretch it a little."],
        ["Remendo rede de olhos fechados. Depois abro um olho pra conferir.","I mend nets with my eyes closed. Then I open one to check."],
        ["A tábua solta do cais avisa quando vem companhia.","The loose plank on the pier tells me when company’s coming."]
      ],
      rain:["A chuva enche o rio de círculos. Fica difícil achar o do peixe.","Rain fills the river with rings. Hard to pick out the one a fish made."],
      late:["É nessa luz que eu mais gosto do cais. Some a margem de lá.","This is my favorite light on the pier. The far bank fades away."],
      close:["Gosto quando você fica depois que acaba o assunto.","I like it when you stay after we run out of things to say."],
      water:["Fui comparar o som da Fonte com o do rio. A Fonte tem mais pressa.","I went to compare the Fountain’s sound with the river’s. The Fountain’s in more of a hurry."],
      memory:["Desde que a Memória voltou, ando tentando lembrar a voz de quem me ensinou esse nó.","Since Memory returned I’ve been trying to recall the voice of the one who taught me this knot."],
      life:["Pra celebrar a Vida, deixei a rede em casa e fui ver os peixinhos no raso.","To celebrate Life I left my net at home and watched the fry in the shallows."],
      peer:['npc_pip',"Pip quer saber a hora de puxar a rede. Primeiro vou ensinar a esperar.","Pip wants to know when to haul in the net. First I’ll teach him to wait."],
      choices:{
        'trust_npc_sael_1:respeitar':["Aquela espera junto à pedra foi mais fácil com você.","Waiting by the stone was easier with you."],
        'trust_npc_sael_1:perguntar':["Você perguntou de onde veio o costume. Um dia talvez eu consiga dizer o nome.","You asked where that custom came from. Someday I might manage to say the name."]
      }
    },
    npc_ozzra:{
      base:[
        ["Anotei “azul” em seis frascos. Seis azuis completamente diferentes!","I wrote “blue” on six bottles. Six completely different blues!"],
        ["Você diria que uma bolha grande vale duas pequenas? É pra uma aposta.","Would you say one big bubble is worth two small ones? It’s for a bet."],
        ["A fumaça fez um anel perfeito. Pena que eu era o único olhando.","The smoke made a perfect ring. Pity I was the only one watching."],
        ["Colei a tampa no pote. Agora sei que a cola funciona.","I glued the lid to the jar. Now I know the glue works."],
        ["O cheiro de canela me dá fome e estraga minha concentração. Adoro.","The smell of cinnamon makes me hungry and ruins my concentration. I love it."],
        ["Mesmo cogumelo, mesma dose, outra hora. A mistura fica rosa!","Same mushroom, same dose, different hour. The mixture turns pink!"],
        ["Inventei uma tinta que desaparece. A receita sumiu junto.","I invented disappearing ink. The recipe went with it."],
        ["Quantos bolsos cabem num avental? Minhas colheres precisam de uma casa.","How many pockets can you fit on an apron? My spoons need a home."]
      ],
      rain:["Pus três copos na chuva. Um deles já tinha alguma coisa dentro. Que cor linda!","I set three cups out in the rain. One had something in it already. What a color!"],
      late:["Escureceu o bastante pra conferir quais frascos ainda brilham. Torça pelo verde!","Dark enough to check which bottles still glow. Root for the green one!"],
      close:["Posso te contar uma? Às vezes eu sei por que deu errado e fico com vergonha de anotar.","Can I tell you something? Sometimes I know what went wrong and I’m too embarrassed to write it down."],
      water:["Desde a volta da Água, tento desenhar o arco que a Fonte faz. Molhei quatro cadernos.","Since Water returned I’ve tried to draw the arc of the Fountain. Soaked four notebooks."],
      memory:["A Memória voltou e eu lembrei onde pus o funil. Coincidência? Preciso perder outro.","Memory returned and I remembered where I put the funnel. Coincidence? I need to lose another one."],
      life:["Pra comemorar a Vida, plantei feijão num frasco. Este eu prometo deixar em paz.","To celebrate Life I planted a bean in a flask. I promise to leave this one alone."],
      peer:['npc_sael',"Se minhas anotações fossem tão precisas quanto a tábua de marés do Sael, eu dormia melhor.","If my notes were as precise as Sael’s tide table I’d sleep better."],
      choices:{
        'sq_ozzra_1:perguntar':["Que letra caprichada eu fiz naquela etiqueta do cristal, hein? Até demais.","Such neat handwriting on that crystal label, eh? A little too neat."],
        'sq_ozzra_1:calar':["A tinta que te dei brilha até debaixo da unha. Descoberta involuntária.","The ink I gave you even glows under a fingernail. Accidental discovery."]
      }
    },
    npc_mirela:{
      base:[
        ["Levanta os braços. Agora me diz se essa roupa deixa você dançar.","Arms up. Now tell me if those clothes let you dance."],
        ["Num bolso de festa tem que caber pelo menos uma fatia de bolo.","A party pocket has to hold at least one slice of cake."],
        ["Tem gente que muda de ideia sobre a cor depois do último ponto. Eu também.","Some people change their minds about the color after the last stitch. So do I."],
        ["Adoro uma fofoca comprida. Dá tempo de fazer a barra inteira.","I love a long bit of gossip. Gives me time to finish a whole hem."],
        ["Perdi uma agulha e achei três. Vou procurar meu dinheiro agora.","Lost a needle and found three. I’ll go look for my money now."],
        ["Você corre de roupa de festa? Quero testar um corte novo.","Do you run in your finery? I want to try out a new cut."],
        ["Botão bonito vai na gola. Se sobrar outro, vai no punho.","A pretty button goes on the collar. If there’s another, it goes on the cuff."],
        ["Gosto de forro vermelho. Só aparece quando a pessoa gira.","I like a red lining. Only shows when you twirl."]
      ],
      rain:["A chuva me conta quem arrasta a barra na rua. A lama entrega todo mundo.","Rain tells me who drags a hem in the street. Mud gives everyone away."],
      late:["Acabou a luz boa pra linha preta. Hora de soltar o cabelo.","The good light for black thread is gone. Time to let my hair down."],
      close:["Eu ouço tanta história dos outros. Um dia desses você fica pra ouvir a minha?","I hear so many other people’s stories. Will you stay for mine one day?"],
      water:["Depois que a Água voltou, todo mundo quer azul. E eu aqui com um rolo inteiro de vinho.","Ever since Water returned everyone wants blue. And here I am with a whole bolt of burgundy."],
      memory:["A Memória me fez pensar nas roupas que desmanchei. Devia ter guardado um quadradinho de cada.","Memory got me thinking of all the clothes I took apart. I wish I’d saved a square of each."],
      life:["Resolvi bordar a Vida. Comecei com duas folhinhas e já tomei a saia toda.","I decided to embroider Life. Started with two little leaves and I’ve covered the whole skirt."],
      peer:['npc_liora',"Quando Liora toma fôlego, a fita sobe um dedo. É essa folga que eu deixo.","When Liora draws breath her ribbon rises a finger’s width. That’s how much room I leave."],
      choices:{
        'sq_mirela_1:bordar':["Reconheço seu ponto torto até pelo avesso. Ficou com a sua cara.","I’d know your crooked stitch even from the back. It’s so you."],
        'sq_mirela_1:perguntar':["Agora você sabe de quem é a manga. Guarda os vinte nomes por dentro também, viu?","Now you know whose sleeve it is. Keep those twenty names tucked away too, won’t you?"]
      }
    },
    npc_nimble:{
      base:[
        ["Dois passos pra cá, um pulo e pronto. É assim que eu testo um piso.","Two steps this way, one hop and done. That’s how I test a floor."],
        ["Uma porta que fecha com um dedo só! Essa é a minha ideia de luxo.","A door that shuts with one finger! That’s my idea of luxury."],
        ["Tem serragem até no meu pão. Pelo cheiro é pinho.","There’s sawdust even in my bread. Smells like pine."],
        ["Se uma cadeira balança, você culpa a cadeira ou o chão? Cuidado com a resposta.","If a chair rocks, do you blame the chair or the floor? Careful how you answer."],
        ["Fiz uma caixa pras ferramentas e agora preciso de uma alça pra levantar a caixa.","I made a toolbox and now I need a handle to lift the box."],
        ["Quase vendi minha melhor tábua. Ainda bem que pedi caro.","Almost sold my best board. Good thing I asked too much."],
        ["A ideia era fazer uma escada dobrável. Dobrar ela dobra.","The idea was a folding ladder. It certainly folds."],
        ["Tem dia que eu só quero sentar e fazer cavalinho de madeira.","Some days all I want is to sit and carve little wooden horses."]
      ],
      rain:["Chuva boa pra descobrir goteira. Péssima pra quem fez o telhado.","Great rain for finding leaks. Terrible for whoever built the roof."],
      late:["Vou largar a serra antes que alguém apareça com um serviço de cinco minutinhos.","I’ll put the saw away before somebody turns up with a five-minute job."],
      close:["Dançar pra testar o piso foi desculpa no começo. Eu queria mesmo era aprender.","Dancing to test the floor was an excuse at first. I really wanted to learn."],
      water:["Desde a volta da Água, fico imaginando uma roda na Fonte. Pequena! Quase invisível!","Since Water came back I keep picturing a wheel on the Fountain. Tiny! Almost invisible!"],
      memory:["Com a Memória de volta, lembrei da minha primeira mesa. Cinco pernas e ainda mancava.","With Memory back I remembered my first table. Five legs and it still wobbled."],
      life:["Pensei em fazer um berço pra celebrar a Vida. Um que embale sozinho!","Thought I’d build a cradle to celebrate Life. One that rocks itself!"],
      peer:['npc_orlan',"Orlan conta os hóspedes. Eu conto quantos vão pular ao mesmo tempo.","Orlan counts the guests. I count how many will jump at once."],
      choices:{
        'sq_nimble_1:ver':["Aquele nó na tábua... você também ficou contando as batidas?","That knot in the board… did you count the beats too?"],
        'sq_nimble_1:serrar':["Você puxou a serra no ritmo certo. Tem gente que briga comigo o corte inteiro.","You pulled the saw in time. Some people fight me through the whole cut."]
      }
    },
    npc_savra:{
      base:[
        ["Se for colher folhas, deixa as pequenas. Elas ainda têm trabalho pela frente.","If you pick leaves, leave the little ones. They’ve still got work to do."],
        ["Gosto de chá amargo. O mel eu como de colher.","I like bitter tea. I eat the honey by the spoonful."],
        ["Já viu uma folha se abrir de pertinho? Dá tempo de se arrepender de muita coisa.","Ever watched a leaf unfurl up close? Plenty of time to regret things."],
        ["Às vezes a melhor ajuda é lavar a louça de quem passou a noite cuidando de alguém.","Sometimes the best help is washing dishes for someone who spent the night nursing a friend."],
        ["Tem uma lesma com muito bom gosto na minha horta. Só come as ervas caras.","There’s a slug with excellent taste in my garden. Only eats the expensive herbs."],
        ["Queria um vizinho atento em cada rua. Já me poupava metade das corridas.","I’d like one watchful neighbor on each street. It would save me half the running."],
        ["O primeiro par de folhas depois da poda sempre me dá um alívio.","The first pair of leaves after pruning always sets my mind at ease."],
        ["Se eu parar no meio da conversa, espera um pouco. Às vezes estou ouvindo uma tosse.","If I stop mid-sentence, give me a moment. Sometimes I’m listening to a cough."]
      ],
      rain:["Chuva assim solta o cheiro da terra. Por isso eu abro a janela.","Rain like this brings out the smell of soil. That’s why I open the window."],
      late:["Agora que escurece, começo a contar as janelas com luz. Sei quem costuma dormir cedo.","As it gets dark I start counting lit windows. I know who usually turns in early."],
      close:["Hoje queria que alguém perguntasse como eu dormi. Mal, pra adiantar.","Today I wanted someone to ask how I slept. Badly, to save you the trouble."],
      water:["Desde a volta da Água, passo na Fonte pra descansar os pés. Na borda, bem entendido.","Since Water came back I stop at the Fountain to rest my feet. On the rim, mind you."],
      memory:["A Memória trouxe de volta o cheiro da primeira erva que sequei. Queimei, pra ser exata.","Memory brought back the smell of the first herb I dried. Burned, to be precise."],
      life:["Fui celebrar a Vida do meu jeito. Deixei um canteiro inteiro pras abelhas.","I celebrated Life my way. Left a whole bed of flowers for the bees."],
      peer:['npc_eiran',"Eiran percebe uma mudança no passo de uma cabra antes de eu ver a ferida.","Eiran spots a change in a goat’s stride before I see the wound."],
      choices:{
        'sq_savra_1:horarios':["Quando você perguntou pelos horários, deu um alívio. Alguém mais estava prestando atenção.","When you asked about the times I felt relieved. Someone else was paying attention."],
        'sq_savra_1:ervas':["Agradeço pelas ervas e por ter deixado meus papéis em paz.","I appreciate the herbs and you leaving my papers alone."]
      }
    },
    npc_zrix:{
      base:[
        ["Sempre desenho a volta primeiro. Na ida todo mundo tem energia de sobra.","I always draw the way back first. Everyone has energy to spare on the way out."],
        ["Qual foi a última curva que você fez? Pouca gente sabe responder.","Which way did you last turn? Few people can answer."],
        ["Minha bota direita gasta mais que a esquerda. Acho que ando conferindo demais a beira da estrada.","My right boot wears faster than my left. I think I check the roadside too often."],
        ["Carrego um pedaço de carvão até quando saio pra comprar pão. Vai que mudaram a rua.","I carry charcoal even when I go out for bread. They might have moved the street."],
        ["Quem vem da serra traz uma poeira diferente na bainha. Dá pra ver de longe.","People down from the mountains have a different dust on their hems. You can spot it from afar."],
        ["Prefiro dividir o almoço a carregar o peso até a próxima subida.","I’d rather share lunch than carry the weight up the next hill."],
        ["Mapa bom tem espaço na margem pra quem discordar.","A good map has room in the margin for dissent."],
        ["Já segui minhas próprias pegadas por engano. Uma vez basta.","I once followed my own tracks by mistake. Once was enough."]
      ],
      rain:["Essa chuva apaga marca de bota e revela cada vala da estrada.","This rain erases boot prints and shows up every ditch along the road."],
      late:["Quando a luz cai, conto quem voltou. Sempre faço a conta duas vezes.","When the light fades I count who’s back. I always count twice."],
      close:["Se eu demorar na estrada, sei que você vai reparar. Faz diferença.","If I’m overdue on the road I know you’ll notice. That matters."],
      water:["Desde que a Água voltou, uso a Fonte como ponto de partida. Todo mundo sabe achar.","Since Water returned I’ve used the Fountain as a starting point. Everyone can find it."],
      memory:["A Memória me deu uma ideia. Desenhar a cidade de olhos fechados e depois conferir a pé.","Memory gave me an idea. Draw the town with my eyes closed, then check it on foot."],
      life:["Quando a Vida voltou, dei a volta na cidade só por gosto. Dormi de botas e tudo.","When Life returned I walked around town for the sheer joy of it. Fell asleep boots and all."],
      peer:['npc_alaric',"Alaric chegou primeiro. Pelo caminho curto. Quando a gente apostou, eu disse estrada.","Alaric got there first. Took the shortcut. When we made the bet, I said road."],
      choices:{
        'sq_zrix_1:perguntar':["Lembro da sua pergunta sobre o trecho apagado toda vez que dobro aquele mapa.","I remember your question about the missing stretch every time I fold that map."],
        'sq_zrix_1:calar':["Mostrei aquele atalho porque você soube a hora de parar de olhar o mapa.","I showed you that shortcut because you knew when to stop looking at the map."]
      }
    },
  };
  globalThis.CotidianoOficios=rows;
  if(typeof module!=='undefined')module.exports=rows;
})();
