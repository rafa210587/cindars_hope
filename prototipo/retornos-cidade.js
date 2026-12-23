// Leituras tardias dos mesmos pedidos. Preserva IDs, custos e progressão do diário.
(()=>{
  'use strict';
  const absent=(v,id)=>globalThis.EncontrosMoradores.absent(v,'npc_'+id);
  const line=pt=>({pt,en:pt});
  function project(v,id,base){
    if(!base)return base;
    const c=v.continuity||{};
    let scene=base;
    function revise(text,...choices){
      scene={...scene,text:text?line(text):scene.text,choices:scene.choices.map((original,i)=>{
        if(!choices[i])return original;
        const [label,result,flags=original.flags]=choices[i];
        return {...original,flags,label:label?line(label):original.label,result:line(result)};
      })};
    }
    if(c.rescue&&id==='sq_mara_1')revise('Mara compara a escritura com a antiga versão da viagem. “Que detalhe você lembra daquele dia?”',null,['Contar o que o padre disse na chegada','Mara registra a versão antiga na margem, junto da data do resgate.']);
    if(c.rescue&&id==='sq_mara_3')revise('Mara abre o registro de partida. “Aqui ainda diz que Dário viajou. Ele voltou. Quem vai poder ler o que aconteceu?”',
      ['Anotar a data do resgate','Mara corrige a linha diante de Tovin. A data fica pública. O depoimento vai em outro envelope.'],
      ['Deixar Dário escrever primeiro','Mara guarda uma folha entre as páginas. “Ele pode vir quando quiser.”']);
    if(c.mother&&id==='sq_mara_2')revise('“Eu conheço a assinatura da minha mãe agora.” Mara alisa as páginas dos pedidos de busca por Lina.',[null,'Mara deixa um feijão entre as folhas. “Ela fazia isso com os livros de receita.”'],[null,'Mara numera as páginas e guarda a última numa capa de pano.']);
    if(c.book){
      if(id==='sq_alaric_3')revise('“Quando recolhi as chaves do templo, ouvi meu próprio nome na praça. Você teria ficado do meu lado?”');
      if(id==='sq_ozzra_2')revise(null,['Devolver ao templo','Mara registra a devolução. Ozzra confere duas vezes o número do lacre.']);
      if(id==='sq_ozzra_3')revise(null,[null,'Velorin pede silêncio e manda anexar o cristal à vistoria. Ozzra fica até o fim da ata.']);
      if(id==='sq_maelor_3')revise(null,[null,'A praça aprende o nome do barco. Maelor sorri e volta pela rua de cima, longe da sacristia.']);
      if(id==='trust_npc_tibbet_3')revise('Tibbet segura uma carta dobrada oito vezes. “É pra ele. Alaric disse que leva se eu quiser.”',null,
        ['Oferecer papel para outra carta','“Talvez amanhã.” Tibbet começa a nona versão.'],
        ['Entregar a carta sem licença','Alaric recebe a carta para o padre. Tibbet esconde o resto do papel quando você se aproxima.']);
    }
    if(c.deposition&&id==='sq_orlan_3')revise('Orlan guardou a capa das provas depois do depoimento. “Aqui. Iria vem primeiro. Era assim que ela queria.”',
      ['Guardar a capa com o livro','Orlan dobra uma proteção de papel em volta da capa.']);
    if(absent(v,'pip')){
      if(id==='sq_gruta_3')revise('“Prometi a Nela que buscava o menino. Agora sobrou a carta.” Gruta puxa a cadeira vazia.',
        ['Guardar a carta fechada','Gruta guarda o envelope junto da folha de Pip.'],['Ler com Gruta','Gruta lê duas vezes o trecho em que Nela fala do filho.',['gruta_leu_carta']]);
      if(id==='sq_hund_2')revise(null,null,['Deixar o armário fechado','“Quando eu conseguir, levo o desenho pra Gruta.” Hund guarda a chave.']);
      if(id==='sq_dagna_2')revise(null,null,['Perguntar o que Pip chegou a saber','“Eu não consegui contar.” Dagna apoia a testa na escora.']);
      if(id==='sq_mirela_3')revise('Mirela desdobra a manga. “Vinte nomes. A mãe do Pip é a última.”',
        ['Ler os nomes com ela','Mirela acompanha cada nome com o dedo.',['mirela_leitura']],['Dobrar a manga','Mirela guarda a manga junto das linhas do menino.']);
      if(id==='sq_nimble_2')revise(null,['Contar a Gruta','Nimble leva a amostra a Gruta embrulhada no avental.']);
      if(id==='sq_nimble_3')revise(null,['Guardar a lasca num vaso','Nimble escreve o nome de Pip no vaso.']);
    }
    if(absent(v,'liora')){
      if(id==='sq_gruta_1')revise('Gruta separa as uvas pro assado. “A Liora sempre pedia uma história pra cantar a essa hora.”',
        ['Contar uma lembrança boa','Gruta põe a travessa na mesa e pede que você conte outra vez.'],[null,'Orlan apalpa a aliança e sorri. Gruta reparte o assado.']);
      if(id==='sq_thalindra_3')revise('Thalindra fecha a partitura. “Prometi que destruiria a cópia. Não posso mais pedir licença.”',
        ['Registrar a quebra da promessa','Thalindra anota a própria falta. A música fica fechada.',['thalindra_registrou_falta']],[null,'Thalindra envolve o caderno em pano e o guarda sem tocar uma nota.']);
      if(id==='sq_mirela_2'||id==='trust_npc_hess_2')revise('A correia de Liora vai ficar na taverna. Sobrou uma medida a lápis no verso.',
        ['Usar a medida de Liora','A correia fica no último furo que ela usou.'],['Deixar uma folga','A fivela descansa sobre a madeira sem riscar o verniz.']);
    }
    if(absent(v,'alaric')){
      if(id==='sq_zrix_3')revise('Zrix abre a velha rota da patrulha. “Quem fica com o caminho agora?”',null,['Entregar a rota à Câmara','Mara registra a ponte. Zrix passa a cobrar mais caro de você.']);
      if(id==='sq_gurd_3')revise(null,[null,'Gurd baixa o braço. Hund paga a rodada.'],[null,'O carroceiro atravessa a taverna de quatro. Gruta entrega a conta da mesa quebrada.']);
      if(id==='sq_eiran_1')revise(null,null,['Avisar a guarda','Eiran leva o rastro à guarda, mas fica de olho no filhote.']);
      if(id==='sq_ozzra_3')revise(null,[null,'Velorin recebe os cristais e encerra a sessão.']);
    }
    if(absent(v,'savra')){
      if(id==='sq_liora_3')revise('Liora reconheceu no sonho as ruas atingidas pela febre. “Quem ficou com as anotações da Savra?”',['Levar o mapa a Eiran','Eiran confere o mapa com as instruções da enfermaria.']);
      if(id==='sq_orlan_2')revise(null,null,['Ir à enfermaria','Eiran abre a janela e pede ao hóspede que descreva a rua.']);
    }
    if(absent(v,'thalindra')){
      if(id==='sq_orlan_3')revise(null,null,['Entregar a folha a Mara','Mara guarda a folha no arquivo, com a assinatura virada para cima.']);
      if(id==='sq_liora_2')revise('“A Thalindra me fez uma promessa aqui.” Liora rasga o último compasso junto à estátua.', ['Testemunhar a decisão de Liora','Você recolhe os pedaços e os entrega a ela.']);
    }
    return scene;
  }
  // Cada conversa depende do que a própria pessoa viu. Um retorno por visita diária.
  const topics=[];
  function pair(id,title,a,first,b,second){
    topics.push([id,title,(f)=>f[a]?first:f[b]?second:null,a]);
  }
  // A fala de quem viveu o fato fica disponível uma vez, sem exigir nova missão.
  topics.push(
    ['mirela','Onde ficou a manga?',f=>f.mirela_leitura&&'Prendi a manga no avesso do vestido. A cada ponto eu disse um dos nomes. Desta vez cheguei ao último.','sleeve'],
    ['thalindra','E a promessa?',f=>f.thalindra_registrou_falta&&'Eu ia escrever “a pedido da família”. Risquei. Fui eu que guardei a cópia.','promise'],
    ['tovin','Renko trouxe a cera?',f=>f.renko_cera_testemunho&&'Ele fechou a loja pra vir aqui. Pedi o peso três vezes. Na quarta, trouxe a balança. Agora sou eu que levo os papéis até ele.','wax'],
    ['savra','E a letra no relatório?',(f,c)=>c.custody&&f.relatorio_savra_mara&&'A primeira linha é minha. Na segunda, ele trocou “febre” por “cansaço”. Agora eu leio o diagnóstico em voz alta pra quem está na cama.','report'],
    ['velorin','Você votou com Corvus?',(f,c)=>c.custody&&c.book==='open'&&'Votamos juntos. Ia pedir que tirassem meu nome da ata. Pedi uma cadeira no fundo e ouvi a leitura até o fim.','vote'],
    ['pip','Quem virou a roda?',(f,c,v)=>v.rescue?.resolved&&v.rescue.pip&&v.rescue.wheel&&'Hund. Fiz uma moeda de barro pra dar de troco. Ele furou o meio e pendurou no cinto. Agora eu ouço ele vindo!','wheel'],
    ['gruta','Quer ajuda com a louça?',(f,c,v)=>c.roll&&v.rescue?.resolved&&(v.rescue.pip?
      'Pip se ofereceu. Nunca vi um menino lavar a mesma colher tanto tempo. Deixa. Hoje não vou apressar ninguém.':
      'Lava as tigelas. A colher pequena fica comigo. Ele batia três vezes na borda antes de pedir mais. Eu já vinha com a panela na segunda.'),'spoon']
  );
  pair('pip','E o assobio?','pip_jardim_pedra','Assobiei de novo. Com o dedo no risco da pedra, o som para. Quer tentar?','pip_som_vento','Esperei um dia sem vento. A pedra cantou igual. Eu sabia!');
  pair('gruta','Como ficou o fiado?','gruta_prazo_fiado','Uma casa pagou com ovos. Se botarem mais uma dúzia na minha porta, abro um galinheiro.','gruta_perdoou','Apaguei a conta. A colher que sumiu voltou lavada, debaixo da porta.');
  pair('yael','E a terceira cópia?','silencio_particular','Mella e Gurd receberam as deles. Achei o lacre de Nela no lote do colecionador. Comprei de volta. Entreguei fechado à Gruta.','silencio_publico','Tovin reteve o lote. Gruta reconheceu a assinatura de Nela na terceira cópia. Está com ela. A multa ficou comigo.');
  pair('maelor','E o registro do barco?','maelor_registro_pedido','Pedi que contassem os dias. O escrivão voltou com um calendário de outro século.','maelor_registro_guardado','Guardei a página na capa da lente. A água salgada deixou o contorno de uma ilha.');
  pair('tibbet','A roseira pegou?','tibbet_roseira_esquerda','Pegou. A raiz levantou o ladrilho da esquerda. Deixei assim.','roseira_dupla','As duas abriram na mesma noite. Até eu confundo qual era a minha.');
  pair('hund','E o armário de Bento?','armario_bento','Copiei as duas válvulas do mapa. O peixe de boca aberta é o jeito dele de marcar a saída. Nunca tive coragem de dizer isso ao menino.','hund_espera_pip','Guardei a chave no bolso da frente. O dia de abrir aquela porta não sou eu que escolho.');
  pair('hund','Como ficou a ponte?','ponte_hund','Meu irmão veio com dois pregos. Segurou a tábua até eu atravessar.','hund_irmaos_sozinhos','Ficamos até escurecer. Da conversa, só te conto que ele ainda me deve troco.');
  pair('gurd','E o treino?','gurd_treino_segredo','Mudei a hora. Tem coisa que a gente precisa errar sozinho.','gurd_treina_hund','Ele já atravessa olhando pra frente. Eu ainda olho pros pés dele.');
  pair('gurd','Consertaram a mesa?','gurd_briga_evitada','Nem arranhou. Hund bateu na madeira e disse que eu tô ficando civilizado. Que ofensa.','gurd_briga','Paguei a minha parte. O Hund senta na outra ponta agora. Diz que dá pra sair mais depressa.');
  pair('liora','Como termina a cantiga?','liora_verso_inventado','Piorou! Agora a plateia canta o nosso verso errado antes de mim.','liora_anotou','O terceiro compasso ficou no papel. O quarto eu invento toda vez.');
  pair('liora','E a partitura?','promessa_compasso','Durmo melhor sabendo que alguém ouviu a promessa junto comigo.','liora_copia_sugerida','Ainda me incomoda aquela ideia de guardar uma cópia. Pergunta primeiro. Mesmo quando é por cuidado.');
  pair('liora','E o sonho?','mapa_febre_savra','Deixei o mapa na enfermaria. Agora consigo atravessar a rua sem contar janelas.','liora_comedia','Vendi sete lugares na primeira fila. A Gruta comprou os sete. Vou ter que fazer sete piadas.');
  pair('thalindra','Conseguiu separar as vozes?','thalindra_copia_sabida','Uma respiração começa antes da outra acabar. São ensaios de dias diferentes na mesma folha.','thalindra_copia_ouvida','Marquei a lápis cada inspiração. O segundo fôlego não é da mesma manhã.');
  pair('thalindra','O que fez com o livro?','thalindra_segredo_guardado','A capa continua sem título. Guardar segredo não me desobriga da promessa.','thalindra_contou_liora','Escrevi meu nome inteiro na coluna de empréstimos. Pela primeira vez.');
  pair('mara','Guardou os papéis?','mara_feijao','O feijão manchou o papel. Minha mãe dizia que assim a gente sempre achava a página certa.','mara_paginas_arquivadas','Pus as folhas em ordem. Tem dois pedidos no mesmo dia, com anos diferentes.');
  pair('alaric','E a patente?','patente_regular','Carimbo, data e o meu nome embaixo. Da próxima vez eu mesmo enfrento a fila.','patente_guardada','O papel ficou dobrado no bolso. Uma ordem minha não conserta uma assinatura torta.');
  pair('alaric','Ainda quer uma resposta?','alaric_aliado','Lembrei do seu aperto de mão. Às vezes é o que falta pra dar a ordem.','alaric_apoio_condicional','Fiquei pensando no seu “depende”. Passei a perguntar por quê antes de mandar alguém sair de casa.');
  pair('savra','E as camas?','camas_afastadas','Longe da parede, as crianças dormiram até de manhã. Também mandei medir o calor no estábulo.','savra_febre_acaso','Anotei o que você falou. Agora tenho duas colunas, uma pra cada lado da enfermaria.');
  pair('savra','E o diagnóstico?','relatorio_savra_mara','Mara me deu um recibo. Guardei junto da folha manchada, pra ninguém corrigir nada a limpo.','savra_aguarda_provas','Guardei a folha. Se houver outra alteração, vou poder comparar as letras.');
  pair('renko','O que ficou na prateleira?','prateleira_sem_dono','Nada. Nem o pão nem o nome de quem levou. É assim que eu quero.','renko_venda_sugerida','Cobrei pelo cesto. Pelo que tinha dentro, ninguém perguntou.');
  pair('renko','E a cera?','renko_cera_testemunho','Tovin me fez repetir o peso três vezes. Na quarta eu levei a balança.','recibo_cera','Dois recibos. Um no livro, outro debaixo do prato da balança.');
  pair('orlan','E o hóspede?','hospede_abrigado','Hoje ele pediu o café de sempre. Tive que perguntar qual era. Rimos os dois.','orlan_hospede_enfermaria','Mandei o travesseiro dele pra enfermaria. A fronha voltou com o nome bordado.');
  pair('orlan','E a caixa?','caixa_iria_guardada','Passei uma fita nova na tampa. Até a poeira eu deixei no lugar.','caixa_iria_thalindra','A folha está no arquivo. A conta dos dois pratos continua aqui comigo.');
  pair('sylveth','E os envelopes?','nove_envelopes','Nove fileiras. Agora vem a parte difícil. Lembrar qual ponta era a primeira.','sylveth_sementes_prometidas','Reservei um punhado pra devolver. Promessa de semente se paga depois da colheita.');
  pair('sylveth','O canteiro vingou?','cano_bento_campo','O cano do Bento sua antes de a gente abrir a água. Dá pra seguir a linha pelas folhas.','sylveth_raiz_replantada','A raiz virou pro mesmo lado de novo. Tem água correndo ali embaixo.');
  pair('brumdar','E o cabo?','brumdar_cabo','Bati de leve no cabo. O sino respondeu lá de baixo. Ainda tem uma segunda corda naquela torre.','brumdar_licao_fole','O fole já vai sozinho na metade do curso. Agora me escuta a volta.');
  pair('brumdar','E as iniciais?','iniciais_aprendiz','Deixei as duas letras de fora no cabo novo. A mão dela veio antes da minha.','brumdar_molde_intacto','O molde tá inteiro. Me falta coragem de pôr ele em cima da bancada.');
  pair('dagna','Como foi a galeria?','dagna_licao_galeria','Duas batidas e uma pausa. Se a terceira vier sozinha, larga a picareta.','dagna_pedras_anotadas','O risco mais comprido deu na mesma escora. Marquei dos dois lados.');
  pair('dagna','E o turno do Bento?','dagna_consolada','Paguei a manutenção de novo. Dessa vez consegui assinar sem virar o papel.','dagna_pergunta_pip','Aquela pergunta ainda me pega. Deixei minha parte da história por escrito.');
  pair('eiran','E a noite no estábulo?','eiran_filhote_escondido','Dormi no feno. Antes de a parede esquentar, todos os bichos já tinham virado a orelha.','eiran_avisou_alaric','A ronda anotou a hora. O bicho se afastou da parede um minuto antes de ela esquentar.');
  pair('eiran','E a pedra?','pedra_presa','Ficou no pote. Agora ouço a batida até sem encostar a orelha.','pedra_presa_ozzra','Ozzra devolveu o embrulho com um desenho da vibração. Parece uma pegada.');
  pair('mirela','Como ficou a correia?','mirela_correia_curta','Encurtei só um ponto. Guardei a sobra na bainha, por via das dúvidas.','mirela_correia_longa','Deixei folga pra respirar. Uma fivela não tem que decidir onde acaba o verso.');
  pair('mirela','E os nomes na manga?','pip_leu_nomes','Bordei uma flor depois do nome de Nela. Sobrou linha. Não sobrou espaço.','mirela_manga_dobrada','A dobra ainda esconde o último nome. Um dia a bainha vai precisar de conserto.');
  pair('nimble','Precisou serrar de novo?','tabua_pip','Medi com a régua do lado de dentro. A casa ganha um dedo por inverno.','nimble_tabua_serrada','A serragem voltou a se juntar no vão. Vou deixar uma marca pra conferir amanhã.');
  pair('ozzra','Para onde foi o cristal?','cristal_devolvido','Contei os encaixes do incensário depois da devolução. Todos ocupados.','cristal_estudado','Pus um pano no cristal. Até o ruído do tecido ele guardou.');
  pair('ozzra','E as outras pedras?','cristais_camara','Agora cada amostra tem número e testemunha. Pedi a minha via.','cristais_yael','Yael pesou uma por uma. Separou as ocas sem precisar bater nelas.');
  pair('zrix','E as pegadas?','zrix_explicou_rota','Família com dívida anda pelo leito seco. A marca funda é da roda, não da patrulha.','zrix_bota_devolvida','Quem calçou a bota pisou na água antes de subir. Aprendeu depressa.');
  pair('zrix','E a estrada?','rota_protegida','O mapa continua em branco. Ontem passaram duas carroças pelo leito seco.','rota_revelada','A ponte tem guarda nas duas pontas. Agora cada carga precisa de recibo.');
  pair('mella','Como está a mó?','mella_mo_nivelada','Parou de bater. De vez em quando ainda espero o barulho antes de abrir a porta.','mella_marido','Eu sei quando lembro dele. A frase muda. A febre repetia até o mesmo engasgo.');
  pair('sael','E a pesca?','peixe_rio','Devolvi o primeiro ao rio. O segundo levou o anzol junto. Isso já foi abuso.','sael_costume_questionado','Experimentei guardar o primeiro. O barco voltou igual. Eu é que passei a manhã inquieto.');
  pair('hess','E o couro?','hess_agradecimento_respeitado','Obrigado por esperar. Quando termino a prece, minha mão corta mais firme.','hess_costume_ridicularizado','Pode rir depois que eu terminar. Na bancada, eu peço silêncio.');
  pair('velorin','E a encomenda da pedra?','velorin_pedra_escolha','Tibbet conferiu a inscrição com a ponta do dedo. Não pediu emenda.','velorin_pedra_camara','Tibbet trouxe uma régua. Parece que o tamanho da letra também é uma decisão política.');
  pair('corvus','E a vela?','corvus_lugar_guardado','Ficou um espaço na fileira. Um homem veio ontem e perguntou se podia sentar ali.','corvus_vela_janela','Um viajante achou a porta pela luz. Pedi que deixasse a vela na janela pra quem vem depois.');
  pair('tovin','E a sua assinatura?','tovin_nome_proprio','Dormi mal. De manhã fui conferir e o nome ainda era meu.','tovin_depoimento_lacrado','O lacre continua inteiro. Desconfio até de quem pede só pra pesar.');
  topics.unshift(
    ['maelor','E a terceira pancada?',f=>f.read_nyx&&'Da próxima vez, pare na primeira. Quem conhece a canção pode errar de propósito. É por isso que eu erro.','moon'],
    ['yael','Por que guardar o nome?',(f,c)=>f.oren_nome&&c.rite&&'Oren não soluçava sempre no mesmo ponto. A Sethra sabe disso. Eu também.','oren'],
    ['mara','E a retificação?',(f,c)=>f.mara_correcao_adiada&&c.rescue&&'Deixei a pena com ele. Dário escreveu “voltei” tão pequeno que precisei chegar a folha na janela.','deed'],
    ['dagna','E o desenho do peixe?',f=>f.turno_bento&&f.armario_bento&&'Bento desenhava o peixe até no livro dos turnos. Foi assim que reconheci a troca, antes de ler meu nome.','shift'],
    ['eiran','Quando o estábulo esquenta?',f=>f.filhote_estabulo&&f.camas_afastadas&&'Os animais mudam de lado antes de o tijolo esquentar. Passei a anotar a hora na porta.','heat'],
    ['zrix','E quem ficou na ponte?',f=>f.rota_fuga&&f.rota_revelada&&'O guarda pediu os nomes. Dei o peso de cada carroça. É uma ponte, afinal.','route'],
    ['tibbet','Como foi a visita?',(f,c)=>c.custody&&(f.tibbet_traido?'Alaric me deixou entrar. Do que falei com o padre, você não vai saber dessa vez.':'Levei duas velas. O guarda ficou na porta. Rezei com ele e voltei com as duas. Não pedi que tirassem a denúncia.')],
    ['gruta','E a última assinatura?',(f,c)=>c.proof&&(f.gruta_contou_pip||f.gruta_segredo_guardado||f.gruta_leu_carta)&&'A letra de Nela eu conheço. O rabisco por cima é meu. Assinei que ia buscar o menino. Não dizia como contar a ele.'],
    ['tovin','Como ficou a ata?',(f,c)=>c.custody&&(c.book==='sealed'?'Minha assinatura está em cada envelope. Nenhum nome saiu na ata.':'Duas famílias pediram a palavra por escrito. Levei os papéis sem pedir que lessem em voz alta.')],
    ['mara','E a casa de Lina?',(f,c)=>c.mother&&(c.dario==='farm'?'Deixei a chave com você. Dário pode vir até a porta. Ainda não sei se vou abrir.':'Passei a manhã no degrau da casa da minha mãe. Hoje consigo dizer que ela salvou a praça. Ainda não consigo agradecer a ele.')],
    ['yael','E a conta dos lacres?',(f,c)=>c.release&&'Cobrei da Sethra metade do conserto. Pagou em moeda miúda, até o último cobre. Continuo contando.'],
    ['nymiriano','Quem lê as marcas?',(f,c,v)=>v.quests.mq_act3_05_fragment_of_life?.done&&(v.stories?.markers?.answer==='toll'?'Um viajante comprou o mapa. Pedi a Zrix que deixasse a primeira pedra livre pra quem vem sem bolso.':'Zrix desenha o caminho de ida. Eu marco a volta com a mão virada. Era assim que Cindar me ensinava.')],
    ['vaalara_wanderer_01','Ainda dá para atravessar?',(f,c,v)=>(v.stories?.ford||f.estrada_apagada||v.encounters?.ponte)&&(v.stories?.ford?.answer==='edition'?'Vendi a correção. No dia seguinte a água mudou a margem de novo.':'Zrix me mostrou a marca na ponte. Risco a data ao lado. Amanhã o rio pode mudar de ideia.')]
  );
  // A pergunta é única por pessoa. A ordem da fila pode mudar entre versões.
  const key=i=>topics[i][0]+'_'+(topics[i][3]||'story');
  const text=(v,i)=>topics[i]?.[2](v.flags,{...v.continuity,dario:v.epilogue?.dario},v);
  function offer(s,area,id,opt){
    const v=s.village;
    if(!v.daily['talk'+id]||v.daily['return_'+id]||absent(v,id.slice(4)))return;
    const i=topics.findIndex(([name],i)=>'npc_'+name===id&&!v.flags['heardReturn_'+key(i)]&&text(v,i));
    if(i<0)return;
    opt(area+':say:return_'+key(i),topics[i][1],'','',()=>{
      v.daily['return_'+id]=true;v.flags['heardReturn_'+key(i)]=true;
      v.node='return_'+key(i);
      return text(v,i);
    });
  }
  function reply(v,id){
    if(!v.node?.startsWith('return_'))return;
    const i=topics.findIndex((_,i)=>'return_'+key(i)===v.node);
    if(i!=null&&'npc_'+topics[i]?.[0]===id&&v.daily['return_'+id])return text(v,i);
  }
  const api={project,offer,reply};
  globalThis.RetornosCidade=api;
  if(typeof module!=='undefined')module.exports=api;
})();
