// Próxima conversa entre amigos, em qualquer fase da história. Pares [pt-BR, en].
(()=>{
  'use strict';
  const falas={
    npc_pip:[
      'Esqueceu meu aniversário? Se quiser mandar parabéns agora, eu mesmo entrego. É pertinho!',
      'Forgot my birthday? If you want to send me birthday wishes now, I’ll deliver them myself. It’s close by!'],
    npc_velorin:[
      'No meu aniversário, guardei um lugar no banco pra você. Ainda quero te contar como essa rua ganhou nome.',
      'I saved you a seat on the bench on my birthday. I still want to tell you how this street got its name.'],
    npc_sylveth:[
      'Você esqueceu meu aniversário. E eu que passei o dia imaginando que flor você ia escolher pra mim.',
      'You forgot my birthday. And there I was all day wondering which flower you’d pick for me.'],
    npc_eiran:[
      'A cabra lembrou do meu aniversário antes de você. Mas entre nós, eu avisei ela três vezes.',
      'The goat remembered my birthday before you did. Between us, though, I reminded her three times.'],
    npc_mirela:[
      'A barra nova ficou linda no giro. Só faltou você pra me dar a mão no meu aniversário.',
      'The new hem looked lovely when I twirled. All I missed on my birthday was your hand in mine.'],
    npc_liora:[
      'Sabe de quem eu senti falta no coro de parabéns? De você. Eu conheço tua voz no meio de cem.',
      'Know whose voice I missed when they sang me happy birthday? Yours. I could pick it out of a hundred.'],
    npc_savra:[
      'No meu aniversário até consegui tomar o chá quente. Senti falta da conversa que faz ele esfriar.',
      'I actually got to drink my tea hot on my birthday. I missed letting it go cold while we talked.'],
    npc_brumdar:[
      'Apaguei a forja cedo no meu aniversário. Achei que você vinha. Fica um pouco?',
      'Shut the forge down early on my birthday. Thought you’d come by. Stay a while?'],
    npc_sael:[
      'No meu aniversário, levei duas varas pro cais. A tua ficou encostada no pilar até a maré virar.',
      'I took two rods down to the pier on my birthday. Yours leaned against the piling till the tide turned.'],
    npc_renko:[
      'Esqueceu meu aniversário, hein? Pois hoje, só pra você, ainda aceito elogio atrasado.',
      'Forgot my birthday, eh? Well, today, just for you, I’m still taking belated compliments.'],
    npc_zrix:[
      'Vou marcar meu aniversário no teu mapa. Pelo visto, no calendário é fácil de perder.',
      'I’ll mark my birthday on your map. Apparently it’s easy to miss on a calendar.'],
    npc_yael:[
      'À meia-noite, fiz um pedido. No fim do meu aniversário, só queria ouvir você dizer parabéns.',
      'At midnight I made a wish. By the end of my birthday, all I wanted was to hear you say happy birthday.'],
    npc_dagna:[
      'No meu aniversário achei uma pedra que canta igualzinho ao Gurd. Que falta me fez tua risada!',
      'On my birthday I found a stone that sings just like Gurd. How I missed hearing you laugh!'],
    npc_thalindra:[
      'Tentei imaginar como você cantaria meus parabéns. Cheguei ao segundo verso e já senti tua falta.',
      'I tried to imagine how you’d sing me happy birthday. By the second verse I was already missing you.'],
    npc_mella:[
      'Sabe quem comeu as duas pontas do pão no meu aniversário? Eu. A tua guardei até de noite.',
      'Guess who ate both heels of the loaf on my birthday? Me. I saved yours till nightfall.'],
    npc_nimble:[
      'No meu aniversário, cada vez que o assoalho rangia eu pensava que era você. Duas vezes era eu mesmo.',
      'Every time the floor creaked on my birthday I thought it was you. Twice it was me.'],
    npc_corvus:[
      'Senti sua falta no meu aniversário. Às vezes também preciso que alguém me deseje o bem.',
      'I missed you on my birthday. Sometimes I need someone to wish me well, too.'],
    npc_mara:[
      'Esqueceu meu aniversário. Pensei em te escrever uma carta, mas bastava uma linha. Senti tua falta.',
      'You forgot my birthday. I thought of writing you a letter, but one line would do. I missed you.'],
    npc_tibbet:[
      'Dei meu nome a uma rosa no meu aniversário. Queria que você tivesse visto. Era maior que o vaso!',
      'I named a rose after myself on my birthday. Wish you’d seen it. It was bigger than the pot!'],
    npc_gurd:[
      'Toquei meus próprios parabéns no martelo. Sem você pra bater palma, acelerei tanto que fiz dois anos de uma vez!',
      'I played my own birthday song on the hammer. Without you clapping along, I went so fast I aged two years at once!'],
    npc_ozzra:[
      'No meu aniversário perdi a conta das bolhas. Fiquei de olho na porta pra ver se você vinha.',
      'I lost count of the bubbles on my birthday. I kept watching the door to see if you’d come.'],
    npc_hess:[
      'Passei meu aniversário às voltas com um nó. Pra falar a verdade, queria tua companhia mais que tua ajuda.',
      'I spent my birthday wrestling with a knot. Truth is, I wanted your company more than I wanted your help.'],
    npc_hund:[
      'Uma charada pra você. O que passa uma vez por ano e dessa vez passou batido? Meu aniversário!',
      'Here’s a riddle for you. What comes around once a year and slipped right past you this time? My birthday!'],
    npc_gruta:[
      'Passei meu aniversário de ouvido na porta, esperando uma história tua. Agora que chegou, puxa uma cadeira.',
      'I spent my birthday listening at the door, waiting for one of your stories. Now you’re here, pull up a chair.'],
    npc_alaric:[
      'Meu aniversário passou sem a sua continência. Ainda aceito uma. Mão esquerda, se fizer o favor.',
      'My birthday passed without a salute from you. I’ll still take one. Left hand, if you please.'],
    npc_orlan:[
      'No meu aniversário inventei três histórias pra explicar teu atraso. Na melhor delas você vinha de tartaruga.',
      'On my birthday I made up three stories to explain why you were late. In the best one you were riding a tortoise.'],
    npc_tovin:[
      'Esqueceu meu aniversário? Posso carimbar seus parabéns com a data certa. Fica entre nós.',
      'Forgot my birthday? I can stamp your birthday wishes with the right date. Just between us.'],
    npc_maelor:[
      'O ano virou sem teus parabéns. Fiquei no cais até o vento mudar, só pra te dar mais um tempinho.',
      'The year turned without a birthday wish from you. I stayed on the pier till the wind shifted, just to give you a little longer.']
  };
  globalThis.AniversariosEsquecidos=falas;
  if(typeof module!=='undefined') module.exports=falas;
})();
