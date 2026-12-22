// A resposta dos vivos. A cena é projetada a partir do diário. Só a resposta grava progresso.
(()=>{
  'use strict';
  const after=globalThis.Epilogo||require('./epilogo');
  const mercy='mq_act3_02_thrall_mercy', trial='mq_act3_03_the_quiet_priest';
  const ledger='mq_act3_01_blackstone_ledger', watch='mq_act3_04_warden_of_silence';
  const first='mq_act1_00', visitor='mq_act2_02_the_veiled_visitor';
  const tr=(pt,en)=>globalThis.Idioma?.atual()==='en'?en:pt;
  const answers={
    margin:['knock','hand'],gate:['palm','wait'],receipt:['private','mara'],knot:['ask','listen'],
    bargain:['index','refuse'],book:['open','sealed'],escort:['guard','town'],
    deposition:['hear','mara'],rest:['pause','call']
  };
  const singles='deed echo verse bowl ledgerNote tide record verse95 translation lina beans door counter rite proof response rescue stretcher mother charge custody litany roll lock inscription pardon order release bells repeat voices hope'.split(' ');
  function valid(c,day){
    if(!c||typeof c!=='object'||Array.isArray(c))return false;
    return Object.entries(c).every(([id,x])=>{
      if(id==='day')return Number.isSafeInteger(x)&&x>0&&x<=day;
      if(id==='helpers')return Number.isSafeInteger(x)&&x>=0;
      if(id==='passage')return ['alive','fall'].includes(x);
      if(Object.hasOwn(answers,id))return answers[id].includes(x);
      return singles.includes(id)&&x==='next';
    })&&!!c.day===!!c.passage;
  }
  function passage(s,how){
    const v=s.village,c=v?.continuity;
    if(!c||c.passage)return;
    c.passage=how;c.day=s.day;
    if(how==='alive')(globalThis.RetornoFonte||require('./retorno-fonte')).start(s);
    if(!v.flags.pipPerguntouFila)(v.remarks||={}).fila=s.day;
  }
  function enter(s,floor){
    if(floor===5)passage(s,'alive');
    const v=s.village,c=v?.continuity;
    if(!c)return;
    if(floor===75&&v.quests[mercy])v.quests[mercy].crossed=true;
    if(floor===100)c.helpers??=v.quests[mercy]?.freed||0;
  }
  function current(s){
    const v=s.village,c=v?.continuity,a=s.adv;
    if(!c||!a||a.dead)return;
    if(a.ending)return after.current(s);
    const q=v.quests,has=id=>a.fragments.includes(id),win=id=>a.kills[id]>0;
    const scene=(id,title,who,line,...labels)=>({id,title,who,line,options:(answers[id]||['next']).map((key,i)=>[key,labels[i]||tr('Continuar','Continue')])});
    if(!c.deed&&(q[first]?.done||c.passage))return scene('deed','A escritura','mara',
      'Reconheço essa letra até de cabeça pra baixo. Dário doou a fazenda em vida. Aqui não consta óbito nenhum. E por que a numeração pula uma página?');
    if(c.passage&&!c.margin)return scene('margin','A manga molhada','',
      (c.passage==='alive'?'O ramal enche. A corrente te segura por um instante. Você respira.':'Na volta, a febre cede. Uma mulher está na beira da água.')+
      ' Uma manga molhada roça sua mão. Três pancadas. Uma voz pergunta “Como vou saber que é você?”','Vou bater três vezes.','Vou abrir a mão.');
    if(c.passage&&!c.echo)return scene('echo','O sino rachado','pip','Trouxe as sementes! Tem uma carta no fundo do saco. Tio Dário mandou contar o feijão pelo nó no barbante. Ouviu o sino? Mesmo rachado ainda dá pra ouvir.');
    if(c.echo&&v.remarks?.fila&&s.day>c.day&&s.hour>=6&&!v.flags.pip_morto)
      return scene('fila','Manhã seguinte · Pip','pip',tr('Quando você tava lá embaixo, dava pra ver o fundo? É que eu queria saber se tinha fila.','When you were down there, could you see the bottom? I wanted to know if there was a line.'));
    if(!c.gate&&win('enemy_cave_mite_queen'))return scene('gate','A Comporta Viva','',
      'A rainha caiu. A sentinela de bronze fecha a palma quando a maré sobe. Os riscos da caneca cabem entre os dedos.','Encaixar a caneca','Esperar a maré baixar');
    if(!c.verse&&c.gate)return scene('verse','A passagem','corvus',
      (c.gate==='palm'?'Olha a marca na alça.':'Na vazante aparece a linha de baixo.')+' “Quem chama espera a resposta.” Era o verso que me faltava. Obrigado. Agora descansa um pouco.');
    if(!has('water'))return;
    if(!c.translation&&q[visitor]?.spoken)return scene('translation','O professor da capital','vaelrion',
      '“Turno da comporta”. Veja o desenho da caneca. Esses traços contam os intervalos. É por aí que se abre o Portão de Gelo. Pode levar meu decalque.');
    if(c.translation&&!c.ledgerNote&&v.chainLog?.sq_orlan_3?.done)
      return scene('ledgerNote','O quarto seis','orlan','Diz que acaba de chegar? Olha a data da conta. É a mesma letra das provas que guardamos. E ele já pagava dois pratos naquela época.');
    if(!c.lina&&c.translation&&win('enemy_rimelock_colossus'))return scene('lina','O livro de turnos','',
      'Atrás do Portão, uma página grudada pelo gelo. “Lina, segundo turno.” A água repete o nome com a voz de Dário.');
    if(!c.beans&&c.lina&&a.deepestXpFloor>=45)return scene('beans','O sobrevivente do 45','',
      '“Um feijão pra panela, dois pra plantar…” O homem desafina na última nota. “Aprendi com uma moça que cantava atrás da porta.”');
    if(!c.door&&c.beans&&win('enemy_cindershard_wyrm'))return scene('door','O fim da fita','mara',
      'É a cantiga da minha casa. Volta um pouquinho. Aí! Dário fala “fecha”. Depois… só água. Guarda essa fita pra mim?');
    if(!has('memory'))return;
    if(!c.counter)return scene('counter','Mercado · Sethra Veyl','yael',
      'Ela reabriu a loja. Deixei uma moeda de menos, de propósito. A Sethra pôs a que faltava no balcão antes de eu abrir a boca. Agora olha o lacre dessas caixas.');
    if(!c.rite&&Object.keys(q[ledger]?.found||{}).length>=3)return scene('rite','A cripta · depoimento de Ilessa','',
      'As três remessas levam à cripta. Ilessa anotou a ordem dos lacres. No rito, a voz de Oren repete até o mesmo soluço. “Veyl-Nocthar”, chamam. Sethra se vira.');
    if(c.rite&&!c.receipt)return scene('receipt','Sethra · a voz de Oren','',
      '“Eu queria acabar com as peregrinações. Prometeram fazer a voz dele parar. E guardaram até isso.” Sethra te entrega os recibos.','Avisar cada família em casa','Entregar os recibos a Mara');
    if(!c.proof&&c.receipt)return scene('proof','Remessas','thalindra',
      (c.receipt==='private'?'As famílias já sabem. Guardo os endereços a sete chaves.':'Mara já chamou as famílias pela lista do Mercado.')+' As cartas de Nela têm outras datas. Vou guardar os dois conjuntos separados.');
    if(q[watch]?.spoken&&!c.knot)return scene('knot','A vigia de Vel-Karaum','nymiriano',
      'Cindar foi a última do seu povo. Ela me ensinou a escutar. Se essa voz é de Dário, pergunte algo que ele nunca ouviu.','Hoje faltou um feijão. Onde faço o nó?','Ouvir a cantiga mais uma vez');
    if(c.knot&&!c.response)return scene('response','O barbante','',
      (c.knot==='listen'?'A nota falha de novo. Você pergunta onde dar o nó se faltar um feijão. ':'')+'“Hoje? Não dá nó. Manda a conta pra mim. E tira esse pé da minha mão!” Uma mão quente se fecha na sua.');
    if(c.response&&!c.rescue)return scene('rescue','Dário','',
      'Você o puxa para a escada. “Esvaziei a bacia pra vistoria e a guarda passou de mim pra você. Disseram que você tinha lido as condições. Onde está a folha?”');
    if(q[mercy]?.crossed&&!c.stretcher)return scene('stretcher','Enfermaria Afogada','',
      'A roda da maca emperra na curva à esquerda. Você levanta o eixo. Sob a roda, a outra metade da fita. “Fecha, Dário. Antes que a água alcance a praça.”');
    if(c.stretcher&&!c.mother)return scene('mother','A outra metade','mara',
      'Lina era minha mãe. Ela ainda estava viva quando ele fechou a porta. Eu estava na praça. Hoje não consigo olhar pra ele. Amanhã… me pergunta amanhã.');
    if(q[trial]?.spoken&&!c.charge)return scene('charge','A vistoria','tovin',
      'Reconheço a cera do aviso falso. Renko guardou a nota. Hund testou a chave da escada. A página estava no livro de Corvus. Tibbet não precisa jurar nada.');
    if(c.charge&&!c.bargain)return scene('bargain','O livro de Corvus','corvus',
      'Eu tirei a folha. Na epidemia pedi alívio a Nyx. Depois apaguei a primeira queixa contra mim. Daí em diante, escolhi quem a cidade ia ouvir. Quer o índice? Me dê tempo de copiar os nomes.','Esperar pela cópia','Recolher o livro agora');
    if(c.bargain&&!c.book)return scene('book','A Câmara','mara',
      (c.bargain==='index'?'Conferi o índice. Achei duas denúncias sem assinatura. ':'Alaric já recolheu as chaves. ' )+'Se eu ler tudo agora, as vítimas se reconhecem. Mas vai sair muita coisa íntima também.','Publicar o livro inteiro','Separar as provas com Tovin');
    if(c.book&&!c.custody)return scene('custody','Sob guarda',c.book==='open'?'mara':'tovin',
      (c.book==='open'?'Li a ata. Duas casas reconheceram os nomes e pediram que eu não as chame em público.':'Assinei por extenso. Vou demorar mais, tenho que ir de casa em casa.')+' Corvus está vivo, sob guarda de Alaric. Savra assumiu a enfermaria. A escritura continua válida.');
    if(!has('life')||!c.book)return;
    if(!c.record)return scene('record','O reflexo preservado','thalindra',
      'Guardei três reflexos. Alihana mostra quem ficou na margem. Senya mistura duas vozes. Na noite de Nyx, uma delas tenta tomar o lugar da outra. Treinem uma de cada vez.');
    if(!c.litany&&q.mq_act4_01_litany_complete?.done)return scene('litany','A Litania','nymiriano',
      'Pode me apresentar à praça agora. Eu leio os intervalos. Treinem em separado. Se a maré levar uma voz, outra casa responde. Guardem os originais.');
    if(c.litany&&!c.bowl&&(v.flags.maelor_publico||v.flags.maelor_guardado))
      return scene('bowl',v.flags.maelor_publico?'Ensaio na praça':'A sós na margem','maelor',
        'Reconheço a tigela da inscrição. Cindar batia a colher na borda e eu marcava a Litania. Fui o primeiro a voltar. Uma noite no mar, séculos em terra.');
    if(q.mq_act4_03_vel_karaum?.spoken&&!c.verse95&&!v.rescue?.resolved)
      return scene('verse95','Antes da descarga','nymiriano',
        'Escute os dois canais. A roda e a maré isolam o ramal de Pip. Se houver alguém no arquivo, separe os originais e leve uma testemunha que conheça a voz. Ainda dá tempo de voltar.');
    if(!v.rescue?.resolved)return;
    const pip=v.rescue.pip;
    if(!c.roll)return scene('roll','Depois da descarga',pip?'pip':'gruta',
      (pip?'Tô aqui! A folha secou toda torta. Dá pra ler assim mesmo.':'Guardei a folha do Pip. Orlan pegou a escala de cuidados. Vou ler a parte dele.')+
      (v.rescue.lost?' Ficou um lugar vazio. '+globalThis.AldeiaDados.people[v.rescue.lost].name+' não voltou.':''));
    if(!c.escort)return scene('escort','A descida','alaric',
      'Ele conhece o sino. Posso levá-lo sob escolta. A denúncia continua de pé. Se preferir, Brumdar já está com o cabo na mão.','Levar Corvus sob guarda','Confiar o sino à cidade');
    if(c.helpers===undefined)return;
    const n=c.helpers;
    if(!c.lock)return scene('lock','O Carcereiro','',
      'A tranca de Bromécia se move com o Ancião. '+(n?'Quem você libertou segura o contrapeso. Mãos no cabo: '+n+'.':'A corrente pesa por inteiro. Ainda dá para vencer o Ancião.'));
    if(!a.gate)return;
    if(!c.inscription)return scene('inscription','A inscrição de Cindar','nymiriano',
      '“A quem chama, respondam os vivos.” A água de Anya sustenta a passagem. O Arco de Bromécia só sabe repetir. Escute a diferença.');
    if(a.floor!==101&&!has('hope')&&!a.carried.includes('hope'))return;
    if(!win('boss_cindrathel'))return;
    if(!c.pardon)return scene('pardon','O Arquivista','vaelrion',
      'Ouviu? Iria disse que me perdoa. Espere. Esse rangido… é a roda da maca. Se tocarmos a gravação desde o começo…');
    if(!c.order)return scene('order','A gravação de Iria','',
      '“Esquerda! Pra enfermaria!” A roda prende. A voz de Vaelrion corta a de Iria. “Direita. Levem pra Fonte.” A fita termina aí.');
    if(!c.release)return scene('release','O último lacre','yael',
      'Sethra, os lacres! Eu cuido da trava. Isso. Agora solta, professor. Devagar. A gente vai discutir a conta depois.');
    if(!c.deposition)return scene('deposition','Fora do Arco','vaelrion',
      'Eu dei a ordem. Iria morreu e passei anos procurando outra resposta. Não posso mais comandar as escutas. Orlan ficou com o livro. Vou depor na Câmara.','Ouvir Vaelrion','Deixar o depoimento com Mara');
    if(!c.bells)return scene('bells','O sino rachado',c.escort==='guard'?'corvus':'tovin',
      (c.deposition==='hear'?'Você ouve o professor até o fim.':'Mara recolhe o depoimento.')+' '+(c.escort==='guard'?'Alaric, segura minha manga. Travei o sino. Mara, anote os nomes na ordem em que eu disser.':'Brumdar, firme no cabo! Eu conto os intervalos. Mara, chame as casas.'));
    if(!c.tide)return scene('tide','Na borda do Arco','',
      (c.receipt==='private'?'Uma família responde por trás da porta. As outras batem nos canos.':'Mara confere a lista de remessas. As famílias ocupam os intervalos.')+
      (c.bargain==='index'?' Duas batidas vêm dos endereços recuperados no índice.':'')+
      (n>=3?' Os sobreviventes juntam a curva da maca, a hora do sino e a voz atrás do lacre.':n===2?' Duas vozes lembram a curva e o sino.':n===1?' Uma voz reconhece a curva da maca.':''));
    if(!c.rest)return scene('rest','Nyx · a mulher na margem','',
      'A manga molhada roça sua mão. '+(c.margin==='hand'?'“Vou abrir a mão.”':'“Vou bater três vezes.”')+' Nyx fecha os dedos. Na voz de Dário, oferece um minuto de descanso.','Aceitar a pausa','Chamar a cidade agora');
    if(c.rest==='pause'&&!c.repeat)return scene('repeat','O mesmo segundo','',
      'A respiração engasga no mesmo lugar. Até a gota na manga sobe e cai de novo.','Pedir ajuda');
    if(!c.voices)return scene('voices','A resposta dos vivos',pip?'pip':'gruta',
      (pip?'Quer saber se tem fila? Tem! Eu tô na frente!':'É a Gruta. Tô com a folha do Pip. A primeira linha é minha.')+' Dário passa o chamado '+(c.book==='sealed'?'de porta em porta.':'às casas que aceitaram falar.')+(n?' Quem saiu da enfermaria responde também. Vozes: '+n+'.':'')+' A mão se abre.');
    if(win('boss_archivist_of_silence')&&!c.hope)return scene('hope','Esperança','mara','A decisão é sua. Repartir a guarda, fechar a escuta ou usar a parte purificada. Ninguém aqui vai escolher por você.');
  }
  function answer(s,id,key){
    if(s.adv.ending)return after.answer(s,id,key);
    const page=current(s);
    if(!page||page.id!==id||!page.options.some(([k])=>k===key))return false;
    const v=s.village;
    if(id==='fila'){
      delete v.remarks.fila;v.flags.pipPerguntouFila=true;
      return true;
    }
    v.continuity[id]=key;
    if(id==='book')v.quests[trial].verdict=key;
    return true;
  }
  const api={current,answer,enter,passage,valid,mercy,trial};
  globalThis.Continuidade=api;
  if(typeof module!=='undefined')module.exports=api;
})();
