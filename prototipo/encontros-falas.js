/* Primeira rodada de A última mentira de Liora. Falas em português e inglês. */
(function(){
'use strict';
const falas = {
  badalo:{
    lines:[
      ['npc_corvus','Trouxe a escada. Por que você tá deitado aí?','I brought the ladder. Why are you lying down there?'],
      ['npc_brumdar','Puxa só um palmo. Devagar.','Pull it a handspan. Slowly.'],
      ['npc_corvus','Daqui eu não ouço nada.','I can’t hear a thing from here.'],
      ['npc_brumdar','Deita aqui. Encosta a orelha na laje.','Lie down here. Ear to the stone.'],
      ['npc_corvus','…Vou fechar a porta primeiro.','…I’ll shut the door first.']
    ],
    after:['Duas marcas de ombro na poeira da laje. A escada continua encostada.','Two shoulder prints in the dust on the slab. The ladder is still propped against the wall.']
  },
  arreio:{
    lines:[
      ['npc_eiran','Da porteira até o cocho, quantos passos?','From the gate to the trough, how many steps?'],
      ['npc_hess','Me chamou às sete pra contar passo de cabra?','You got me up at seven to count goat steps?'],
      ['npc_eiran','Oito sem o arreio. Onze com ele.','Eight without the harness. Eleven with it.'],
      ['npc_hess','Me dá a faca. E mais uma cenoura pra ela.','Hand me the knife. And another carrot for her.']
    ],
    after:['Hess riscou oito traços na tira de couro que sobrou.','Hess scratched eight strokes into the leather offcut.'],
    week:['Do portão ao cocho, oito pegadas. A última cai dentro do cocho.','Eight hoofprints from the gate to the trough. The last one lands inside it.']
  },
  dobra:{
    lines:[
      ['npc_tovin','Nos seus recibos sempre falta um pedacinho de sol.','Your receipts are always missing a little piece of the sun.'],
      ['npc_renko','Abre o papel.','Unfold the paper.'],
      ['npc_tovin','Ah. O raio ficou na dobra.','Ah. One ray ended up in the fold.'],
      ['npc_renko','Agora me devolve os três que você recusou ontem.','Now give me back the three you turned down yesterday.']
    ],
    after:['Três recibos abertos sob o peso de um tinteiro.','Three receipts lie open under an inkwell.']
  },
  travesseiro:{
    lines:[
      ['npc_orlan','Quanto eu afasto a cama?','How far should I move the bed?'],
      ['npc_eiran','Até caber você aí atrás.','Until you fit behind it.'],
      ['npc_orlan','E se o hóspede for maior que eu?','What if the guest is bigger than me?'],
      ['npc_eiran','Orlan, o hóspede dorme na cama.','Orlan, the guest sleeps in the bed.'],
      ['npc_orlan','Eu sei. Faz duas noites que não durmo. Pega desse lado.','I know. I haven’t slept in two nights. Grab that end.']
    ],
    after:['Uma tira de palha marca a distância entre a cabeceira e a parede.','A straw marks the gap between the headboard and the wall.']
  },
  janela:{
    lines:[
      ['npc_mirela','Se eu fechar a costura aqui, cubro o nome dela.','If I close the seam here, I’ll cover her name.'],
      ['npc_brumdar','Foi o que eu fiz da primeira vez.','That’s what I did the first time.'],
      ['npc_mirela','Então segura as duas pontas. Vou abrir uma janela.','Then hold both ends. I’ll cut a window.'],
      ['npc_brumdar','Um pouco maior. Quero que dê pra ler lá da porta.','A little bigger. I want it legible from the door.']
    ],
    after:['Pelo recorte do couro lê-se o nome da aprendiz no cabo novo.','The apprentice’s name shows through the leather on the new handle.']
  },
  bainha:{
    lines:[
      ['npc_brumdar','Dá pra soltar essa costura depois?','Can this seam come undone later?'],
      ['npc_mirela','Dá. Deixo uma ponta pra puxar.','Yes. I’ll leave a loose end to pull.'],
      ['npc_brumdar','Você não vai perguntar por quê?','Aren’t you going to ask why?'],
      ['npc_mirela','Já pedi pra você fazer uma chave. Você perguntou de que porta era?','I once asked you to make a key. Did you ask which door it opened?']
    ],
    after:['Uma ponta de linha fica solta no cabo antigo.','A loose thread hangs from the old handle.']
  },
  tigela:{
    lines:[
      ['npc_savra','Você ainda põe água pra ele?','Still putting water out for him?'],
      ['npc_eiran','Só percebo quando já enchi.','I only notice once it’s full.'],
      ['npc_savra','Onde ele bebia antes de se machucar?','Where did he drink before he got hurt?'],
      ['npc_eiran','Tem uma poça no décimo andar. Ele gostava de deitar dentro.','There’s a pool on the tenth floor. He liked to lie in it.'],
      ['npc_savra','Ah. Então a tigela sempre foi pequena.','Ah. So the bowl was always too small.']
    ],
    after:['Eiran virou a tigela de boca pra baixo. Savra deixou uma caneca de chá ao lado.','Eiran turned the bowl upside down. Savra left a mug of tea beside it.']
  },
  assobio:{
    lines:[
      ['npc_savra','Preciso do nome dele pra anotar a visita.','I need his name for the visit log.'],
      ['npc_eiran','Você quer que eu repita mais devagar?','Want me to say it slower?'],
      ['npc_savra','Quero que você me diga onde é que eu respiro.','I want you to tell me where to take a breath.'],
      ['npc_eiran','Depois do segundo assobio. Olha, já levantou a orelha.','After the second whistle. Look, his ear’s already up.']
    ],
    after:['No caderno de Savra, uma vírgula bem grande entre dois sinais de assobio.','In Savra’s notebook, a very large comma sits between two whistle marks.']
  },
  reserva:{
    lines:[
      ['npc_liora','Tem alguém batendo colher na minha música.','Someone’s playing spoons to my song.'],
      ['npc_hess','…São as duas fivelas no meu bolso.','…It’s the two buckles in my pocket.'],
      ['npc_liora','Trouxe pra quando eu mudar de ideia?','Brought them in case I change my mind?'],
      ['npc_hess','Trouxe.','I did.'],
      ['npc_liora','Então bate no dois. E no quatro.','Then play on two. And four.']
    ],
    after:['Hess ensaia o compasso com duas fivelas de reserva.','Hess practises the beat with two spare buckles.']
  },
  ponto:{
    lines:[
      ['npc_hess','Vim ver se valeu a pena alongar a correia.','I came to see if lengthening the strap helped.'],
      ['npc_liora','Vai ficar pra segunda música?','Staying for the second song?'],
      ['npc_hess','Se precisar.','If I have to.'],
      ['npc_liora','Na terceira eu costumava pedir um banco. Repara quando eu pedir.','I used to ask for a stool by the third. Listen for me to ask.']
    ],
    after:['Na quarta música, o banco ainda estava vazio. Hess ficou até o fim.','Four songs in, the stool was still empty. Hess stayed to the end.']
  },
  margem:{
    lines:[
      ['npc_yael','Já vi gente assinar com uma cruz. Nunca vi ninguém assinar na mesa.','I’ve seen people sign with a cross. Never seen anyone sign the table.'],
      ['npc_tovin','O papel acabou no meio do sobrenome.','I ran out of paper halfway through my surname.'],
      ['npc_yael','Sobrou espaço pros outros?','Any room left for the others?'],
      ['npc_tovin','Naquela folha só vai o meu.','Mine’s the only name going on that sheet.']
    ],
    after:['Yael deixou uma folha mais larga na mesa de Tovin.','Yael left a wider sheet on Tovin’s desk.']
  },
  lacre:{
    lines:[
      ['npc_yael','Como eu vou saber se abriram? Cera igual a essa eu vendo aos montes.','How will I know if it’s been opened? I sell that wax by the pound.'],
      ['npc_tovin','Tira um fio da tua manga.','Pull a thread from your sleeve.'],
      ['npc_yael','E amarro o envelope por cima do lacre?','And tie the envelope over the seal?'],
      ['npc_tovin','Isso. Dou um pingo de cera no nó. A outra metade fica contigo.','Yes. I’ll wax the knot. You keep the other half.'],
      ['npc_yael','Vira de costas. Eu escolho a cor.','Turn around. I pick the colour.']
    ],
    after:['Um fio atravessa a borda do lacre. O depoimento continua fechado.','A thread crosses the edge of the seal. The testimony remains sealed.']
  },
  sementes: {
    lines: [
      ["npc_sylveth","Pip, por que tem uma semente de cada tipo neste envelope?","Pip, why is there one seed of each kind in this packet?"],
      ["npc_pip","A menina só tem uma moeda. Quer descobrir do que gosta.","The little girl only has one coin. She wants to find out what she likes."]
    ],
    after: ["Há mais um envelope de sementes mistas na banca.","There’s another packet of mixed seeds on the stall."],
    week: ["Uma fileira de pacotinhos de sementes mistas ocupa a banca.","A row of little mixed seed packets lines the stall."]
  },
  correia: {
    lines: [
      ["npc_mirela","Você fez a correia da Liora curta de novo.","You made Liora’s strap too short again."],
      ["npc_hess","Ela pediu assim.","She asked me to."],
      ["npc_mirela","Ela toca sentada quando vem aqui. Experimenta cantar em pé com isso no pescoço.","She plays sitting down when she comes here. Try singing standing up with that around your neck."]
    ],
    after: ["A correia de Liora tem duas fivelas novas.","Liora’s strap has two new buckles."]
  },
  martelos: {
    lines: [
      ["npc_dagna","Você anda marcando os meus martelos?","Have you been marking my hammers?"],
      ["npc_brumdar","Tô contando quantos você perde.","I’m counting how many you lose."],
      ["npc_dagna","Então marca os do turno da noite também. Quero ver uma coisa.","Then mark the night shift’s hammers too. I want to check something."]
    ],
    after: ["Os cabos rachados trazem a marca da mesma galeria.","The cracked handles all bear the mark of the same mine gallery."]
  },
  xicaras: {
    lines: [
      ["npc_corvus","Você podia entrar pela frente uma vez na vida.","You could come in through the front for once in your life."],
      ["npc_maelor","E perder a cara que você faz quando me vê na sacristia?","And miss the look on your face when you see me in the sacristy?"]
    ],
    after: ["Há duas xícaras na mesa da sacristia.","Two cups sit on the sacristy table."]
  },
  farinha: {
    lines: [
      ["npc_mella","Já paguei essa farinha, Renko.","I’ve already paid for that flour, Renko."],
      ["npc_renko","Pagou. Vim devolver o segundo pagamento.","You have. I came to give you back the second payment."]
    ],
    after: ["Ao lado do caixa, a conta da farinha tem três marcas de conferência.","Beside the till, the flour bill has three check marks."]
  },
  parede: {
    lines: [
      ["npc_eiran","Hund, encosta a orelha aqui. Até a cabra ouviu.","Hund, put your ear right here. Even the goat heard it."],
      ["npc_hund","Gurd, me empresta o martelo.","Gurd, lend me your hammer."],
      ["npc_gurd","Pra quê?","What for?"],
      ["npc_hund","Pra você não derrubar a parede enquanto eu tô com a cabeça nela.","So you don’t knock the wall down while I’ve got my head against it."]
    ],
    after: ["O martelo de Gurd está no chão, junto à parede intacta.","Gurd’s hammer lies on the floor by the intact wall."]
  },
  camas: {
    lines: [
      ["npc_orlan","Pedi pra afastar as camas da parede. Cadê a do quarto seis?","I asked you to move the beds away from the wall. Where’s the one from room six?"],
      ["npc_nimble","No cinco. Mede o seis de novo e me explica como é que você cobra por um quarto inteiro.","In five. Measure six again and tell me how you can charge for a whole room."]
    ],
    after: ["O quarto cinco tem duas camas. O seis está vazio.","Room five has two beds. Room six is empty."]
  },
  mares: {
    lines: [
      ["npc_sael","Ozzra, essa garrafa é de ontem. A de hoje tá no bolso.","Ozzra, that’s yesterday’s bottle. Today’s is in my pocket."],
      ["npc_ozzra","As duas deram limpas.","Both came back clean."],
      ["npc_sael","Então para de olhar pra água e olha pra hora.","Then stop looking at the water and look at the time."]
    ],
    after: ["A tábua de marés de Sael está entre as garrafas de Ozzra.","Sael’s tide table sits among Ozzra’s bottles."]
  },
  turno: {
    lines: [
      ["npc_savra","Dá a ordem, Alaric.","Give the order, Alaric."],
      ["npc_alaric","Eu não posso obrigar meus homens a dormir.","I can’t force my men to sleep."],
      ["npc_savra","Pode dispensar o turno. Aí eu vejo o que faço com os teimosos. Você primeiro.","You can send the shift home. Then I’ll see what I can do about the stubborn ones. You first."]
    ],
    after: ["A ordem de dispensa do turno leva a assinatura de Alaric.","The order sending the shift home bears Alaric’s signature."]
  },
  ponte: {
    lines: [
      ["npc_vaalara_wanderer_01","Tem uma ponte nesse seu mapa onde eu atravessei a pé enxuto.","Your map shows a bridge where I walked across without getting my feet wet."],
      ["npc_zrix","Quanto você quer pela correção?","How much do you want for the correction?"],
      ["npc_vaalara_wanderer_01","Uma cama longe da ponte.","A bed far from the bridge."]
    ],
    after: ["No mapa de Zrix, o antigo leito do rio passa sob a hospedaria.","On Zrix’s map, the old riverbed runs under the inn."]
  },
  copia: {
    lines: [
      ["npc_thalindra","Quanto você pagou por esta cópia?","How much did you pay for this copy?"],
      ["npc_yael","Uma senhora me deu de graça. Pediu que eu achasse alguém capaz de apagar a voz do marido. Ele ainda está vivo, Thalindra. Dorme do lado dela.","A woman gave it to me for free. She asked me to find someone who could erase her husband’s voice. He’s still alive, Thalindra. He sleeps beside her."]
    ],
    after: ["A cópia está dobrada sobre o balcão de Yael.","The copy lies folded on Yael’s counter."]
  },
  nomes: {
    lines: [
      ["npc_mara","Se eu tirar os nomes, vão dizer que inventei os doentes.","If I take the names out, they’ll say I made up the patients."],
      ["npc_tovin","Põe o meu.","Put mine down."],
      ["npc_mara","Você teve febre?","You had the fever?"],
      ["npc_tovin","Na semana em que você dormiu no arquivo.","The week you slept in the archives."]
    ],
    after: ["Os papéis do processo estão de lado na mesa da cozinha.","The case papers have been pushed to one side of the kitchen table."]
  },
  pedra: {
    lines: [
      ["npc_velorin","A Câmara paga a pedra. Queremos gravar o que ela fez pela cidade.","The Council will pay for the stone. We want to engrave what she did for the city."],
      ["npc_tibbet","Vai ter de caber embaixo. A de cima ela já escolheu.","It’ll have to fit underneath. She already chose the top line."]
    ],
    after: ["Na pedra, em letras grandes, está escrito “Liora Canta-Rio, comediante”.","In large letters, the stone reads “Liora Canta-Rio, comedian”."]
  },
  ingressos: {
    lines: [
      ["npc_liora","Se um dia eu ficar famosa, você vai dizer que me descobriu?","If I ever get famous, will you say you discovered me?"],
      ["npc_gruta","Vou dizer que você me devia seis jantares.","I’ll say you owed me six dinners."]
    ],
    after: ["No livro de fiados, seis riscos na página de Liora. Na seguinte, sete ingressos para a primeira fila, na letra dela.","Six tally marks on Liora’s page in the ledger. On the next page, seven front-row tickets in her handwriting."]
  },
};
globalThis.FalasEncontros = falas;
if (typeof module !== 'undefined' && module.exports) module.exports = falas;
})();
