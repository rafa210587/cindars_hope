// Cada lembrança pertence à dupla. O jogador só pode retomá-la se estava presente.
(()=>{
  'use strict';
  const tr=pair=>pair[globalThis.Idioma?.atual()==='en'?1:0];
  const arcs=[],scenes=[];
  function pair(key,a,b,place,hour,title,question,prior,opening,privatePath,publicPath,alone){
    const arc={key:'lem_'+key,a:'npc_'+a,b:'npc_'+b,place,hour,title,question,prior,
      options:{close:privatePath,share:publicPath}};
    arcs.push(arc);
    function scene(path,words){
      const [first,second,third,after,tie]=words;
      scenes.push({arc,path,id:arc.key+(path?'_'+path:''),after,tie,
        lines:[[arc.a,...first],[arc.b,...second],[arc.a,...third]]});
    }
    scene(null,opening);
    scene('close',privatePath.slice(2));scene('share',publicPath.slice(2));scene('alone',alone);
  }
  pair('bolso','pip','gruta','House_Inn',8,['O bolso da frente','The front pocket'],
    ['A Gruta sabia que eu tinha medo de perder as cartas. Como é que ela sabia?','Gruta knew I was scared of losing the letters. How did she know?'],
    ['sq_pip_1','devolver','Você devolveu a ficha sem olhar. A Gruta fazia isso com as minhas cartas. Será que ela lembra?','You gave the card back without looking. Gruta used to do that with my letters. Think she remembers?'],
    [
      ['Depois que a Fonte mudou, lembrei de uma coisa. Eu dormia com a mochila?','Since the Fountain changed I’ve remembered something. Did I sleep with my bag on?'],
      ['Dormia. Pra tirar, eu soltava a fivela com uma colher.','You did. I used a spoon to undo the buckle.'],
      ['Era por isso que a sopa vinha com dois garfos!','So that’s why I got two forks with my soup!'],
      ['Uma colher com a ponta torta.','A spoon with a bent tip.']
    ],[
      ['Pergunta só pra ela.','Ask her in private.'],['Quando a cozinha esvaziar. Fica de guarda?','When the kitchen empties. Keep watch?'],
      ['Hoje eu deixo a mochila no seu gancho.','I’ll leave my bag on your hook today.'],
      ['No de baixo. O de cima ainda é alto demais.','The low one. The other one’s still too high.'],
      ['Eu alcanço. É que nesse dá pra ver daqui.','I can reach. I just like seeing it from here.'],
      ['A mochila descansa ao lado do avental.','The bag hangs beside the apron.'],['Confiança','Trust']
    ],[
      ['Mostra o truque aos outros mensageiros.','Show the trick to the other messengers.'],['Vou precisar de uma colher emprestada.','I’ll need to borrow a spoon.'],
      ['Três mensageiros aprenderam. Nenhuma carta amassada.','Three messengers learned it. No crumpled letters.'],
      ['E quantas colheres voltaram?','And how many spoons came back?'],
      ['Eu tava esperando você perguntar pelas cartas.','I was hoping you’d ask about the letters.'],
      ['Três garfos no lugar das colheres.','Three forks in place of spoons.'],['Orgulho e cobrança','Pride and a debt']
    ],[
      ['Encontrei a colher. Quer de volta?','Found the spoon. Want it back?'],
      ['Guarda. Agora você mesmo solta a fivela.','Keep it. You can undo the buckle yourself now.'],
      ['Então preciso de outro bolso.','Then I need another pocket.'],
      ['Uma colher no bolso da frente.','A spoon in the front pocket.'],['Independência','Independence']
    ]);
  pair('fole','brumdar','dagna','House_Blacksmith',8,['Duas batidas','Two taps'],
    ['Ela diz que inventou o aviso. Eu lembro da mão dela tremendo. O resto, não.','She says she invented the signal. I remember her hand shaking. Nothing else.'],
    ['sq_brumdar_1','forja','Lembra quando segurou o fole? Duas batidas pra parar. Até ontem eu jurava que fui eu que ensinei isso à Dagna.','Remember working the bellows? Two taps to stop. Until yesterday I’d have sworn I taught Dagna that.'],
    [
      ['O som voltou inteiro. Duas pancadas curtas, aí o fole parou.','The whole sound came back. Two short taps, then the bellows stopped.'],
      ['Eu bati. Você tava com as duas mãos ocupadas.','I tapped. Both your hands were busy.'],
      ['Passei anos ensinando isso como se fosse ideia minha.','I’ve spent years teaching it like it was my idea.'],
      ['Dois entalhes no suporte do fole.','Two notches in the bellows stand.']
    ],[
      ['Agradeça a ela a sós.','Thank her in private.'],['Antes do fogo pegar. Depois ninguém ouve.','Before the fire catches. Nobody hears after that.'],
      ['Dagna. Obrigado por ter parado o fole.','Dagna. Thanks for stopping the bellows.'],
      ['Demorou. Achei que ia precisar bater de novo.','Took you long enough. Thought I’d have to tap again.'],
      ['Ouvi da primeira vez.','I heard you the first time.'],
      ['Duas canecas sobre a bigorna fria.','Two mugs on the cold anvil.'],['Gratidão','Gratitude']
    ],[
      ['Ponha o nome dela na instrução.','Put her name on the instructions.'],['Pego o punção. Tinta não dura aqui.','I’ll get the punch. Ink won’t last here.'],
      ['Sinal de Dagna. Ficou reto?','Dagna’s signal. Is it straight?'],
      ['Não. Me dá o punção.','No. Hand me the punch.'],
      ['Isso também vai ser aula sua.','You can teach that lesson too.'],
      ['O nome de Dagna gravado duas vezes.','Dagna’s name stamped twice.'],['Crédito pelo ofício','Recognition']
    ],[
      ['Duas batidas. Parou rápido.','Two taps. That was quick.'],
      ['Amanhã você bate. Eu ensino.','Tomorrow you tap. I’ll teach.'],
      ['Feito.','Deal.'],
      ['O punção mudou de lado na bancada.','The punch has switched sides.'],['Parceria','Partnership']
    ]);
  pair('barra','mirela','hess','House_Tannery',8,['A barra torta','The crooked hem'],
    ['Guardei um ponto torto por anos. Hess quer desfazer. Digo por quê?','I’ve kept a crooked stitch for years. Hess wants to undo it. Should I tell him why?'],
    ['sq_mirela_1','bordar','Lembra do seu ponto torto? O primeiro do Hess também ficou assim. E agora ele quer tirar.','Remember your crooked stitch? Hess’s first one was like that too. Now he wants it out.'],
    [
      ['Eu tinha esquecido por que esta barra sobe de um lado.','I’d forgotten why this hem rises on one side.'],
      ['Errei a medida. Posso consertar.','I got the length wrong. I can fix it.'],
      ['Você segurou a agulha enquanto eu não conseguia dobrar o dedo.','You held the needle when I couldn’t bend my finger.'],
      ['Uma agulha ainda enfiada na barra.','A needle still threaded through the hem.']
    ],[
      ['Guarde esse ponto por dentro.','Keep the stitch inside.'],['Vou virar a bainha. Ele vai entender.','I’ll turn the hem. He’ll understand.'],
      ['Por fora, reto. Por dentro, do seu jeito.','Straight outside. Your way inside.'],
      ['Ainda dá pra sentir o nó.','I can still feel the knot.'],
      ['Essa era a ideia.','That was the idea.'],
      ['Uma dobra protege o nó antigo.','A fold shelters the old knot.'],['Cumplicidade','Understanding']
    ],[
      ['Use a peça pra ensinar os aprendizes.','Use it to teach the apprentices.'],['Se ele topar. A peça é minha, o ponto é dele.','If he agrees. My garment, his stitch.'],
      ['Posso mostrar a barra?','May I show them the hem?'],
      ['Pode. Mas a parte de desmanchar eu ensino.','Yes. But I’ll teach the unpicking.'],
      ['Então deixo metade pra você.','I’ll leave half for you, then.'],
      ['Uma bainha aberta até a metade.','A hem unpicked halfway.'],['Ensino em dupla','Teaching together']
    ],[
      ['A linha nova arrebentou.','The new thread snapped.'],
      ['A velha aguenta. Deixa quieto.','The old one holds. Leave it.'],
      ['Olha quem resolveu guardar o ponto.','Look who decided to keep the stitch.'],
      ['A linha nova voltou para o carretel.','The new thread is back on the spool.'],['Aceitação','Acceptance']
    ]);
  pair('canto','liora','gruta','House_Inn',19,['O intervalo da canção','The gap in the song'],
    ['Eu queria cantar aquele silêncio também. Você acha que a Gruta ia entender?','I’d like to sing that silence too. Think Gruta would understand?'],
    ['sq_liora_1','inventar','Nossos dois versos ruins cabem bem ali. Mas se eu cantar, ninguém ouve a Gruta.','Our two terrible verses fit right there. But if I sing, no one hears Gruta.'],
    [
      ['Lembrei da primeira vez que esqueci a letra aqui. Todo mundo calou.','I remembered the first time I forgot the words here. Everyone went quiet.'],
      ['A panela tava fervendo.','The pot was boiling.'],
      ['A panela não sabe bater o compasso com a colher.','A pot can’t keep time with a spoon.'],
      ['Marcas de colher na borda da panela.','Spoon marks on the rim of the pot.']
    ],[
      ['Cante só pra ela depois da ceia.','Sing just for her after supper.'],['Vou esperar a última cadeira subir na mesa.','I’ll wait until the last chair is up on the table.'],
      ['Falta uma cadeira.','One chair left.'],
      ['É a minha. Pode começar.','Mine. You can start.'],
      ['Hoje eu espero você dar a entrada.','Tonight I’ll wait for your cue.'],
      ['Uma cadeira de frente para o palco vazio.','One chair facing the empty stage.'],['Intimidade','Closeness']
    ],[
      ['Anuncie a Gruta como percussionista.','Introduce Gruta as your drummer.'],['Se ela jogar a colher, você pega.','If she throws the spoon, you catch it.'],
      ['Aplausos pra minha percussionista!','A hand for my drummer!'],
      ['Você me deve mais um jantar por essa.','You owe me another dinner for that.'],
      ['Anota. E não perde a entrada.','Put it on my tab. Don’t miss your cue.'],
      ['Um risco a mais no fiado de Liora.','Another mark on Liora’s tab.'],['Aplausos a contragosto','Reluctant applause']
    ],[
      ['Se eu parar de cantar agora…','If I stop singing now…'],
      ['Tum. Tum.','Tap. Tap.'],
      ['Sabia.','I knew it.'],
      ['Duas batidas no meio de um verso.','Two taps in the middle of a verse.'],['Sintonia','Harmony']
    ]);
  pair('margem','tovin','mara','House_Registry',8,['A margem do registro','The margin of the register'],
    ['Lembro da letra. Mara lembra da noite. O que vai pro registro?','I remember the writing. Mara remembers the night. What goes on record?'],
    ['sq_tovin_1','arquivar','Naquele lacre eu deixei uma pergunta a lápis. Agora tenho duas respostas. Como arquivo isso?','I left a question in pencil by that seal. Now I have two answers. How do I file them?'],
    [
      ['Relendo o livro, lembrei da nossa conta da lenha. Fui eu que apaguei a linha.','Rereading the ledger, I remembered our firewood bill. I erased that line.'],
      ['Você apagou a soma. Eu tirei o nome.','You erased the sum. I took out the name.'],
      ['Então nós dois lembramos da borracha errada.','Then we both remember the wrong eraser.'],
      ['Dois tipos de borracha na mesma gaveta.','Two kinds of eraser in the same drawer.']
    ],[
      ['Guarde as versões em envelopes separados.','Keep the accounts in separate envelopes.'],['Dois envelopes. Uma chave pra cada um.','Two envelopes. One key each.'],
      ['Não abri o seu.','I didn’t open yours.'],
      ['Eu sei. Sua chave ficou na minha cozinha.','I know. You left your key in my kitchen.'],
      ['Ah. Foi lá que eu dormi.','Ah. That’s where I slept.'],
      ['Dois envelopes fechados lado a lado.','Two sealed envelopes side by side.'],['Discrição','Discretion']
    ],[
      ['Registre a divergência sem citar nomes.','Record the discrepancy without names.'],['Vou deixar espaço pra duas assinaturas.','I’ll leave room for two signatures.'],
      ['Escrevi que discordamos.','I wrote that we disagree.'],
      ['Pela primeira vez eu assino sem corrigir.','For once I’ll sign without correcting you.'],
      ['Até a data?','Even the date?'],
      ['Duas assinaturas e uma data corrigida.','Two signatures and a corrected date.'],['Responsabilidade compartilhada','Shared responsibility']
    ],[
      ['Trouxe outra borracha.','I brought another eraser.'],
      ['Guarda. Vamos começar em outra folha.','Put it away. Let’s start on a fresh page.'],
      ['Deixo a antiga embaixo.','I’ll leave the old one underneath.'],
      ['A página antiga ficou sob a nova.','The old page lies under the new one.'],['Cautela','Caution']
    ]);
  pair('banco','corvus','velorin','House_Temple',8,['O banco junto à porta','The bench by the door'],
    ['Velorin ficou no fundo da sala por minha causa. Como se agradece um favor que a gente passou anos chamando de descortesia?','Velorin stayed at the back on my account. How do you thank a man for a kindness you spent years calling rude?'],
    ['sq_corvus_1','esperar','Você deixou a quinta vela deitada. Só agora me ocorreu que um lugar vazio também pode ser um favor. Devo falar com Velorin?','You left the fifth candle on its side. Only now has it dawned on me that an empty seat can be a kindness. Should I tell Velorin?'],
    [
      ['Lembrei da nossa primeira votação juntos. Quando levantei a mão, você foi sentar lá atrás.','I remembered our first vote together. When I raised my hand, you went to sit at the back.'],
      ['Você olhava pra mim antes de votar. Quis deixar sua mão mais leve.','You kept looking at me before voting. I wanted to make your hand a little lighter.'],
      ['E eu passei a reunião toda achando que tinha ofendido um amigo.','And I spent the whole meeting thinking I’d offended a friend.'],
      ['Dois bancos voltados para a mesma porta.','Two benches face the same door.']
    ],[
      ['Sente lá atrás com ele.','Sit at the back with him.'],['Acho que ainda caibo naquele banco.','I think I still fit on that bench.'],
      ['Posso?','May I?'],['Se prometer que não vai me pedir conselho.','If you promise not to ask my advice.'],
      ['Hoje só vim dividir o encosto.','Today I just came to share the backrest.'],
      ['Duas capas no mesmo encosto.','Two cloaks on one backrest.'],['Amizade retomada','Friendship renewed']
    ],[
      ['Sugira voto escrito na Câmara.','Suggest written ballots.'],['Vou levar papel suficiente pra quem mudar de ideia.','I’ll bring spare paper for anyone who changes their mind.'],
      ['Seu voto veio em branco.','Your ballot came back blank.'],['Vire o papel, padre.','Turn it over, Father.'],
      ['Ah. Até no papel você se senta do outro lado.','Ah. Even on paper you sit on the other side.'],
      ['Uma pilha de cédulas dobradas.','A stack of folded ballots.'],['Independência de voto','Independent votes']
    ],[
      ['Quer que eu guarde seu lugar?','Shall I save your seat?'],['Quero. Ainda prefiro o fundo.','Please. I still prefer the back.'],
      ['Dessa vez vou saber onde procurar.','This time I’ll know where to look.'],
      ['O último banco está livre.','The last bench is free.'],['Respeito à distância','Respect at a distance']
    ]);
  pair('ronda','alaric','velorin','House_Chamber',13,['A hora da ronda','The patrol hour'],
    ['O sino atrasou. No papel, quem chegou tarde foi a guarda. Peço a correção ou levo isso pra Câmara?','The bell ran late. On paper, the watch was late. Should I ask for a correction or take it to the council?'],
    ['sq_alaric_1','regularizar','Você me ajudou com a data daquela patente. Agora tem uma ronda inteira com a hora errada. Levo à Câmara?','You helped me with the date on that commission. Now a whole patrol has the wrong time. Take it to the council?'],
    [
      ['Eu lembrava do portão aberto. Agora lembro do senhor debaixo do sino, com a corda na mão.','I remembered the open gate. Now I remember you under the bell, rope in hand.'],
      ['O nó correu. Passei meia hora tentando alcançar a ponta.','The knot slipped. I spent half an hour trying to reach the end.'],
      ['Meia hora. A mesma que descontaram do meu turno.','Half an hour. Exactly what they docked from my shift.'],
      ['O horário da ronda está sublinhado.','The patrol time is underlined.']
    ],[
      ['Peça que ele corrija a folha.','Ask him to correct the sheet.'],['Vou levar a via da guarda. Sem plateia.','I’ll take the watch copy. No audience.'],
      ['Falta uma assinatura.','One signature missing.'],['Na sua via ou na minha?','On your copy or mine?'],
      ['Na minha. Vim agradecer antes de assinar.','Mine. I wanted to thank you before I signed.'],
      ['Duas vias com a mesma hora.','Two copies showing the same hour.'],['Reparação','Amends']
    ],[
      ['Peça revisão de todos os turnos.','Ask for a review of every shift.'],['Vão me ouvir até o último nome.','They’ll hear me out to the last name.'],
      ['Trouxe a lista dos turnos.','I brought the shift list.'],['E eu trouxe os óculos. Tenho direito a uma pausa?','And I brought my spectacles. Do I get a break?'],
      ['Meia hora. Sem desconto.','Half an hour. Full pay.'],
      ['Óculos sobre uma lista de turnos.','Spectacles resting on a shift list.'],['Cobrança mútua','Mutual accountability']
    ],[
      ['Amarrei uma extensão na corda.','I lengthened the rope.'],['E a folha de pagamento?','And the pay sheet?'],
      ['Ainda tá curta.','Still short.'],
      ['Uma emenda na corda do sino.','A splice in the bell rope.'],['Dívida em aberto','Unsettled debt']
    ]);
  pair('troco','yael','maelor','town',21,['O troco da noite','The night’s change'],
    ['Ele lembra até o peso da moeda. Se eu devolver, será que ele entende o que eu quis perguntar?','He remembers even the weight of the coin. If I give it back, will he know what I was asking?'],
    ['sq_yael_1','calar','Você soube deixar minha caderneta fechada. Agora me diz. Uma moeda guardada por tanto tempo ainda é troco?','You knew when to leave my notebook closed. Tell me, is a coin kept this long still change?'],
    [
      ['Lembrei de onde veio essa moeda furada. Você ficou na banca até amanhecer.','I remembered where this pierced coin came from. You stayed at my stall until dawn.'],
      ['Você perguntou o que eu pedia a Nyx. Eu precisava de tempo.','You asked what I asked of Nyx. I needed time.'],
      ['E eu fiquei contando o mesmo troco pra você não ir embora.','And I kept counting the same change so you wouldn’t leave.'],
      ['Uma moeda furada presa num fio.','A pierced coin on a thread.']
    ],[
      ['Deixe a moeda entre vocês.','Keep the coin between you.'],['Tenho um cordão que dá duas voltas.','I have a cord long enough to wrap twice.'],
      ['Guarda até a próxima ronda.','Keep it until the next round.'],['E quando eu voltar?','And when I return?'],
      ['Aí você me devolve. Não tenha pressa.','Then you give it back. Take your time.'],
      ['Um cordão vazio sobre o balcão.','An empty cord on the counter.'],['Confidência','Confidence']
    ],[
      ['Use a moeda pra chamar quem precisa de companhia.','Make it a sign for anyone who wants company.'],['Um lugar na banca. Sem perguntas.','A seat by the stall. No questions.'],
      ['Três pessoas vieram sentar aqui ontem.','Three people came to sit here yesterday.'],['Precisou de mais moedas?','Did you need more coins?'],
      ['De mais bancos. Você ainda sabe serrar uma tábua?','More benches. Can you still saw a plank?'],
      ['A moeda balança acima de um banco.','The coin swings above a bench.'],['Acolhimento','Hospitality']
    ],[
      ['Ainda pensando na resposta?','Still thinking of an answer?'],['Já terminei.','I have one.'],
      ['Então espera. Vou fechar a banca.','Wait, then. I’ll close up shop.'],
      ['A última conta ficou para amanhã.','The last bill can wait until tomorrow.'],['Paciência','Patience']
    ]);
  pair('tinta','mara','thalindra','House_Archive',8,['A tinta do recibo','Ink on a receipt'],
    ['Eu carimbei o que vi. Thalindra lembra do papel antes de secar. Onde termina o meu trabalho?','I stamped what I saw. Thalindra remembers the paper before it dried. Where does my work end?'],
    ['sq_mara_1','botas','Você me fez anotar até um par de botas. Agora tenho um borrão e uma testemunha. Em que coluna ponho cada um?','You made me record even a pair of boots. Now I have a blot and a witness. Which column for each?'],
    [
      ['Aquela mancha no recibo. Eu jurava que era um oito.','That blot on the receipt. I’d sworn it was an eight.'],
      ['Quando li o livro, lembrei de ter fechado a página ainda úmida. Olhe a folha da frente.','Reading the ledger, I remembered closing the page while it was wet. Look opposite.'],
      ['Dois círculos. Um de cada lado da dobra.','Two circles. One on either side of the fold.'],
      ['Duas manchas à mesma altura.','Two blots at the same height.']
    ],[
      ['Preserve o original com uma ressalva.','Keep the original with a note.'],['Uma tira solta. Nada de escrever por cima.','A loose slip. No writing over it.'],
      ['Trouxe uma tira de papel.','I brought a slip of paper.'],['Tão pequena?','So small?'],
      ['Cabe o que eu sei.','It fits what I know.'],
      ['Uma tira de papel sem algarismos.','A slip of paper without numbers.'],['Rigor','Precision']
    ],[
      ['Peça uma segunda leitura em público.','Request a public second reading.'],['Vou cobrir os nomes antes de abrir o livro.','I’ll cover the names before opening the book.'],
      ['Quatro pessoas viram um oito.','Four people saw an eight.'],['E a quinta?','And the fifth?'],
      ['Pediu pra virar a folha. Dou o próximo livro a ela.','She asked to turn the page. She gets the next book.'],
      ['Uma folha cobre a coluna de nomes.','A sheet covers the names.'],['Revisão conjunta','Joint review']
    ],[
      ['Carimbei como ilegível.','I stamped it illegible.'],['Em cima da mancha?','Over the blot?'],
      ['Na capa. Aprendi com você.','On the cover. I learned from you.'],
      ['O carimbo ficou na capa.','The stamp is on the cover.'],['Prudência','Prudence']
    ]);
  pair('pausa','thalindra','nymiriano','House_Archive',18,['Uma linha em branco','A blank line'],
    ['Ele se lembra do som da água entre as palavras. Tenho como guardar isso sem inventar uma palavra minha?','He remembers the sound of water between words. Can I keep that without inventing a word of my own?'],
    ['sq_thalindra_1','calar','Você deixou aquele peixe quieto na margem. Nymirian também pediu um espaço em branco. Como vou guardar o som?','You left that fish alone in the margin. Nymirian asked for a blank space too. How shall I keep the sound?'],
    [
      ['Desde que a Memória voltou, eu tentava completar esta linha. Você reconhece a palavra que falta?','Since Memory returned I’ve been trying to complete this line. Do you know the missing word?'],
      ['Lembro da água batendo no degrau. Era ali que parávamos para ouvir.','I remember water striking the step. That’s where we stopped to listen.'],
      ['E eu passei esse tempo todo procurando um substantivo.','And all this time I was looking for a noun.'],
      ['Um intervalo no meio da transcrição.','A gap in the transcription.']
    ],[
      ['Deixe a linha só para ele.','Leave that line to him.'],['Vou guardar a pena. Ele sabe onde encontrá-la.','I’ll put away the pen. He knows where to find it.'],
      ['A pena continua no lugar.','The pen hasn’t moved.'],['Passei aqui ontem. Li a linha inteira.','I came by yesterday. I read the whole line.'],
      ['Vou deixá-la assim.','I’ll leave it as it is.'],
      ['Pena limpa ao lado da página.','A clean pen beside the page.'],['Escuta','Listening']
    ],[
      ['Marque uma pausa para quem ler em voz alta.','Mark a pause for readers aloud.'],['Dois traços. Vou pedir que ele ouça primeiro.','Two strokes. I’ll have him listen first.'],
      ['Li até os dois traços. Esperei o suficiente?','I read to the two strokes. Did I wait long enough?'],['Ouvi o degrau.','I heard the step.'],
      ['Então podemos abrir a sala.','Then we can open the room.'],
      ['Dois traços e uma cadeira para o leitor.','Two strokes and a chair for the reader.'],['Memória partilhada','Shared memory']
    ],[
      ['Deixei a janela aberta.','I left the window open.'],['Agora dá pra ouvir a Fonte daqui.','Now we can hear the Fountain from here.'],
      ['Acho que encontrei a nossa pontuação.','I think I’ve found our punctuation.'],
      ['Uma pedra mantém a janela aberta.','A stone holds the window open.'],['Entendimento','Understanding']
    ]);
  const bySpeaker=new Map(arcs.map(arc=>[arc.a,arc]));
  function gate(v,arc){
    if(arc.key==='lem_pausa')return !!v.quests?.mq_act3_05_fragment_of_life?.done;
    if(['lem_margem','lem_ronda','lem_tinta'].includes(arc.key))return !!v.quests?.mq_act3_01_blackstone_ledger?.done;
    return true;
  }
  function unlocked(s,arc){
    const v=s.village,q=v.quests;
    const parts=s.adv?.fragments;
    if(!parts?.includes('memory')||!gate(v,arc)||parts.includes('hope')||q.mq_act4_05_final_choice?.done)return false;
    if(arc.key==='lem_pausa')return parts.includes('life')&&!q.mq_act4_03_vel_karaum?.done;
    return !q.mq_act3_05_fragment_of_life?.done&&!q.mq_act4_01_litany_complete?.done&&
      !parts.includes('life')&&
      !(arc.a==='npc_pip'&&v.flags.pip_morto)&&!(arc.a==='npc_liora'&&v.flags.liora_morta);
  }
  const windowDays=4;
  function eligible(s,row){
    const {arc,path}=row,v=s.village;
    if(!unlocked(s,arc))return false;
    if(!path)return true;
    const day=v.encounters?.[arc.key],answer=v.memoryReplies?.[arc.key];
    return day&&s.day>=day+windowDays&&path===(answer?.path||'alone');
  }
  function available(s,arc){
    const v=s.village,day=v.witnessed?.[arc.key];
    return day&&day===v.encounters?.[arc.key]&&s.day>day&&s.day<day+windowDays&&
      !v.memoryReplies?.[arc.key]&&unlocked(s,arc);
  }
  function remembered(v,arc){
    const [id,choice]=arc.prior,entry=v.chainLog?.[id];
    return entry?.done&&entry.choice===choice;
  }
  // Só gestos observáveis na conversa pública. As confidências ficam com quem as contou.
  const callbacks={
    lem_banco:['Eu devia ter deixado um lugar livre ao meu lado. Hoje ainda dá tempo.','I should have left a seat beside me. There’s still time today.'],
    lem_ronda:['Vou precisar das duas vias. Já aprendi o que uma data errada custa.','I’ll need both copies. I’ve learned what a wrong date costs.'],
    lem_troco:['Hoje a caderneta fica fechada. A banca, se você quiser, fica aberta.','Tonight the notebook stays closed. The stall can stay open if you like.'],
    lem_tinta:['Vou anotar o que eu vejo. Dois círculos. Até uma bota deixa uma marca mais clara.','I’ll write what I see. Two circles. Even a boot leaves a clearer mark.'],
    lem_pausa:['Quase desenhei um peixe nesse espaço. Ainda bem que esperei.','I nearly drew a fish in that space. Good thing I waited.'],
    lem_bolso:['E eu achando que o bolso da frente é que tinha resolvido!','And I thought the front pocket had solved it!'],
    lem_fole:['O último que pegou no fole aprendeu comigo. Amanhã mando falar com você.','The last person at the bellows learned from me. Tomorrow I’ll send them to you.'],
    lem_barra:['Quando alguém erra o primeiro ponto, eu deixo. Aprendi com você.','When someone gets their first stitch wrong, I leave it. I learned that from you.'],
    lem_canto:['Eu inventei dois versos péssimos pra esse pedaço. Sua colher era melhor.','I made up two terrible lines for that part. Your spoon was better.'],
    lem_margem:['E eu quase arquivei assim. Ainda bem que deixei um lápis na gaveta.','And I nearly filed it like that. Good thing I left a pencil in the drawer.']
  };
  function lines(v,row){
    if(row.path)return row.lines;
    const {a,b,key}=row.arc;
    const lines=row.lines.slice();
    if(remembered(v,row.arc))lines[2]=[a,...callbacks[key]];
    const vote=v.chainLog?.trust_npc_velorin_1;
    if(key==='lem_banco'&&vote?.done&&vote.choice==='perguntar')
      lines[1]=[b,'Você olhava pra mim antes de votar. Assinar a mesma ata já bastava.','You looked at me before voting. Signing the same minutes was enough.'];
    const watch=v.chainLog?.sq_maelor_1;
    if(key==='lem_troco'&&watch?.done&&watch.choice==='falta')
      lines[1]=[b,'Você perguntou o que eu pedia a Nyx. Fiquei contando os reflexos até clarear.','You asked what I asked of Nyx. I counted reflections until dawn.'];
    return lines;
  }
  function witnessedTie(v,a,b){
    return scenes.find(row=>row.tie&&v?.witnessed?.[row.id]&&
      ((row.arc.a===a&&row.arc.b===b)||(row.arc.b===a&&row.arc.a===b)))?.tie;
  }
  function prompt(v,arc){
    return tr(remembered(v,arc)?arc.prior.slice(2):arc.question);
  }
  function reply(s,id){
    const arc=bySpeaker.get(id),v=s.village;
    if(!arc||v.node!==arc.key||!unlocked(s,arc))return;
    const entry=v.memoryReplies?.[arc.key];
    if(entry?.day===s.day)return tr(arc.options[entry.path][1]);
    if(available(s,arc))return prompt(v,arc);
  }
  function offer(s,area,id,opt,social){
    const arc=bySpeaker.get(id),v=s.village;
    if(!arc||!available(s,arc))return false;
    const prefix=area+':say:'+arc.key;
    if(v.node!==arc.key){
      opt(prefix,tr(arc.title),'','',()=>{v.node=arc.key;return prompt(v,arc);});
      return false;
    }
    for(const [path,[label,result]] of Object.entries(arc.options)){
      opt(prefix+'_'+path,tr(label),'','',()=>{
        (v.memoryReplies??={})[arc.key]={path,day:s.day};
        social.consequence(v,id,path==='close'?2:0,path==='share'?2:0,0);
        return tr(result);
      });
    }
    opt(prefix+'_later',tr(['Depois.','Later.']),'','',()=>{v.node=null;return '';});
    return true;
  }
  // O gesto é do segundo morador, no próprio posto. Mantém a rota e o atendimento.
  const work={
    lem_banco:[12,{
      close:['Reserva um segundo assento para Corvus.','Reserves a second seat for Corvus.'],
      share:['Corta cédulas para a próxima votação.','Cuts ballots for the next vote.'],
      alone:['Guarda a última fileira no desenho da sala.','Keeps the back row on the seating plan.']
    }],
    lem_ronda:[13,{
      close:['Confere a via da guarda com a de Alaric.','Checks the watch copy against Alaric’s.'],
      share:['Ajusta os óculos para reler os horários da ronda.','Adjusts his spectacles to reread the patrol hours.'],
      alone:['Mede um pedaço de corda para o sino.','Measures a length of bell rope.']
    }],
    lem_troco:[21,{
      close:['Passa um cordão por entre os dedos durante a ronda.','Runs a cord through his fingers on patrol.'],
      share:['Mede uma tábua para o banco de Yael.','Measures a plank for Yael’s bench.'],
      alone:['Diminui o passo quando avista a banca de Yael.','Slows down in sight of Yael’s stall.']
    }],
    lem_tinta:[12,{
      close:['Guarda uma ressalva de Mara entre duas folhas.','Slips Mara’s note between two sheets.'],
      share:['Cobre os nomes antes da leitura.','Covers the names before the reading.'],
      alone:['Examina a capa antes de abrir cada livro.','Checks the cover before opening each book.']
    }],
    lem_pausa:[18,{
      close:['Acompanha com o dedo uma linha em branco.','Traces a blank line with one finger.'],
      share:['Espera a pausa de quem lê em voz alta.','Waits for the reader to pause.'],
      alone:['Escuta a Fonte junto à janela do arquivo.','Listens to the Fountain at the archive window.']
    }],
    lem_bolso:[8,{
      close:['Deixa o gancho baixo livre para a mochila de Pip.','Keeps the low hook free for Pip’s bag.'],
      share:['Conta as colheres antes de deixar Pip entrar na cozinha.','Counts spoons before letting Pip into the kitchen.'],
      alone:['Separa um talher a mais quando põe a mesa de Pip.','Sets an extra utensil at Pip’s place.']
    }],
    lem_fole:[17,{
      close:['Põe uma segunda caneca perto de Brumdar, longe das faíscas.','Sets a second mug near Brumdar, clear of the sparks.'],
      share:['Alinha o punção com a marca de Brumdar e mostra onde bater.','Lines up the punch with Brumdar’s mark and shows where to strike.'],
      alone:['Espera as duas batidas de Brumdar antes de soltar o fole.','Waits for Brumdar’s two taps before releasing the bellows.']
    }],
    lem_barra:[12,{
      close:['Passa o dedo pelo nó que Mirela escondeu na bainha.','Runs a finger over the knot Mirela hid in the hem.'],
      share:['Separa retalhos para a aula com Mirela.','Sets aside scraps for the lesson with Mirela.'],
      alone:['Testa um fio antigo antes de cortar uma linha nova.','Tests an old thread before cutting a fresh one.']
    }],
    lem_canto:[19,{
      close:['Reserva uma cadeira perto do palco para depois da ceia.','Keeps a chair by the stage for after supper.'],
      share:['Experimenta o som de duas colheres no fundo da panela.','Tries out two spoons against the bottom of the pot.'],
      alone:['Ensaia com a colher as pausas da canção de Liora.','Practices the rests in Liora’s song with a spoon.']
    }],
    lem_margem:[12,{
      close:['Separa a chave de Tovin das chaves do arquivo.','Separates Tovin’s key from the archive keys.'],
      share:['Confere a data na cópia que guardou para Tovin.','Checks the date on the copy saved for Tovin.'],
      alone:['Prende a folha antiga à nova com o mesmo barbante.','Ties the old page to the new one with the same string.']
    }]
  };
  function shift(s,id,p){
    const v=s.village;
    if(!v.encounters||p.activity==='sleep'||p.route!==id||v.activeCounter===id||
      v.party?.includes(id)||v.visitor===id)return p;
    for(const arc of arcs){
      const place=arc.key==='lem_banco'?'House_Chamber':arc.place;
      if(arc.b!==id||p.place!==place||!unlocked(s,arc))continue;
      const [hour,variants]=work[arc.key];
      if(Math.floor(s.hour)!==hour)continue;
      const path=v.memoryReplies?.[arc.key]?.path||'alone';
      const date=v.encounters[arc.key+'_'+path];
      if(date&&s.day>date&&s.day<date+windowDays)return {...p,intent:tr(variants[path])};
    }
    return p;
  }
  function valid(v,day){
    const replies=v.memoryReplies||{},log=v.encounters||{};
    if(v.memoryReplies!=null&&(typeof v.memoryReplies!=='object'||Array.isArray(v.memoryReplies)))return false;
    for(const [id,r] of Object.entries(replies)){
      const arc=arcs.find(a=>a.key===id),seen=v.witnessed?.[id];
      if(!arc||!seen||seen!==log[id]||!r||Object.keys(r).length!==2||
        typeof r.path!=='string'||!Object.hasOwn(arc.options,r.path)||!Number.isSafeInteger(r.day)||
        r.day<=seen||r.day>=seen+windowDays||r.day>day)return false;
    }
    return scenes.every(({arc,path,id})=>!log[id]||gate(v,arc)&&(!path||
      log[arc.key]&&log[id]>=log[arc.key]+windowDays&&path===(replies[arc.key]?.path||'alone')));
  }
  function discoveredLinks(v,id){
    return arcs.filter(arc=>(arc.a===id||arc.b===id)&&(v?.witnessed?.[arc.key]||witnessedTie(v,arc.a,arc.b)))
      .map(arc=>[arc.a,arc.b,'oficio']);
  }
  const api={scenes,eligible,offer,reply,valid,lines,witnessedTie,shift,discoveredLinks};
  globalThis.MemoriaMoradores=api;
  if(typeof module!=='undefined')module.exports=api;
})();
