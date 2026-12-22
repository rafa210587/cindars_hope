// Leitura editorial de ENREDO.md. A etapa marca a pista em foco, não autorização para revelar o segredo.
(()=>{
'use strict';
const periods=['Água','Memória','Vida','Crise','Esperança'];
// Morador, origem, segredo, alcance do conhecimento, pista, dilema de autoria.
const secrets={
pip:['E','Ainda espera uma carta da mãe a cada aniversário.','Orlan conhece a espera. A assinatura de Gruta é outra descoberta.','O escaninho vazio que Orlan confere antes do pedido.','Quem escolhe a hora de contar a uma criança?'],
gruta:['E','Prometeu buscar Pip e voltou sozinha.','Nela recebeu a promessa. Hund sabe que a versão sustentada por Gruta é incompleta.','A assinatura no último envelope.','Cumprir a promessa de silêncio ou responder ao menino?'],
hund:['E','Sobreviveu ao desabamento e sabe que Nela ficou na cidade.','Hund conhece o destino de Bento. Não atribuir a Pip o que Hund sabe.','Confrontar as versões sobre a última noite.','Proteger Gruta ou assumir a própria omissão?'],
mara:['E','Procura a dona do terreno sem saber que cuida do quintal da mãe.','Mara conhece os pedidos. A identidade de Lina depende da investigação.','A data repetida e a escritura de Lina.','Quando tornar pública uma descoberta que também é de família?'],
maelor:['E','Pediu a Cindar que o incluísse na lista dos que ficariam para trás.','Cindar recebeu o pedido. O jogador precisa encontrar a ordem.','A folha dobrada e as marcas de maré.','A cidade pode exigir que ele publique as cartas?'],
corvus:['E','Reteve a página de Dário e listou lembranças que deseja apagar.','Dário percebe a falta da página. Alaric encontra o original. Apenas o livro expõe a lista.','Rascunho na lata, folha na sacristia e assinatura do guardião.','Como expor o abuso sem divulgar as memórias das vítimas?'],
yael:['E','Vendeu uma escuta de três relatos para recuperar uma lembrança de Ilessa.','Mella, Gurd e Nela deram os relatos em confiança. Isso não significa que soubessem da venda.','A terceira cópia no Jardim das Estátuas.','Quem pode publicar um depoimento depois da confissão?'],
thalindra:['E','Recompôs uma música que prometeu destruir.','Ela conhece a montagem. Reconhecer um ruído não prova quem fez a cópia.','O sino e a tampa de panela vêm de ensaios distintos.','Uma prova útil justifica usar uma voz sem licença?'],
liora:['E','Economiza para estrear na comédia e teme perder o público.','Gruta guarda os ingressos. A plateia não conhece esse medo.','O primeiro espetáculo e os ingressos guardados.','Apoiar a estreia ou respeitar o desejo de adiar?'],
orlan:['E','Reconhece Vaelrion e guarda as provas do livro de Iria.','Orlan reconhece o hóspede. Só a gravação esclarece a ordem dada à maca.','A troca de quarto e a conta de duas refeições.','Quando abrir uma caixa confiada à estalagem?'],
tovin:['E','Foi ele quem teve febre enquanto Mara dormia no arquivo.','Yael viu a luz acesa. Tovin é quem pode confirmar a doença.','Um depoimento em nome próprio e cinco linhas acrescentadas.','Como denunciar uma fraude sem identificar os pacientes?'],
tibbet:['F','Cultua Nyx em segredo e acompanha os mortos à noite.','Corvus já sabe da lua negra. Alaric pode investigar a cera por outro caminho.','A vela torta, a gola e o pano da sacristia.','Expor a fé dele acrescenta algo à prova?'],
hess:['F','Agradece à pele pela memória que acredita que ela conserva.','Mirela conhece o costume. O conteúdo da prece continua privado.','A espera na soleira antes do corte.','Quem pode transformar um rito íntimo em espetáculo?'],
mella:['F','No aniversário da morte do marido, assa o dobro e distribui as sobras.','Renko conhece a data e sabe quando a segunda fornada não combina com o luto.','O forno aceso duas vezes longe do aniversário.','Quando investigar a febre sem invadir o luto?'],
sael:['F','Deixa um peixe ao espírito do rio e evita nomear a terra natal.','O jogador pode assistir à oferenda sem conhecer sua origem.','A pedra ao crepúsculo depois de consultar as marés.','É preciso saber o nome do lugar para respeitar o gesto?'],
sylveth:['P','Recebeu sementes do protagonista e guardou o envelope de uma colheita perdida.','Ela reconhece a letra. Cada destinatário só conhece seu envelope.','A letra na primeira encomenda.','Divulgar um fracasso para provar que a ajuda chegou?'],
brumdar:['P','Foi ele quem escondeu sob o cabo a marca da verdadeira autora.','A aprendiz conhece a autoria. Dagna lê a carta se ele der crédito.','Duas iniciais no molde e sob o cabo.','Quem recebe o crédito e quem assume a garantia?'],
nimble:['P','Consertou o assoalho de Pip com madeira que se regenera.','Nimble sabe por que volta todo inverno. Pip pode perceber o conserto sem conhecer a madeira.','A mesma tábua serrada no inverno.','Revelar o material ou proteger a casa de curiosos?'],
gurd:['P','Treina para abrir uma passagem sem derrubar o teto. Teme falhar com Hund.','Gurd conhece o motivo. O relato confiado a Yael não é público.','Os treinos em segredo e o relato da ponte.','É justo usar o relato para convencer Hund?'],
ozzra:['P','Retirou sem licença um cristal do incensário e omitiu a origem.','Ozzra sabe a procedência. O registro deixa a origem em aberto.','A primeira amostra e o incensário do templo.','Assumir o furto mesmo que isso interrompa a pesquisa?'],
zrix:['P','Apagou do mapa a rota de fuga de famílias endividadas.','O Peregrino reconhece uma ponte. Isso não identifica as famílias.','A ponte no trecho em branco.','Corrigir o mapa ou preservar a fuga?'],
dagna:['P','Trocou o turno com Bento para cuidar de uma colega ferida.','Dagna sabe por que trocou. O livro de turnos só mostra a troca.','O adicional que financia a manutenção da galeria.','A quem pertence a explicação daquele turno?'],
alaric:['P','Usou um formulário legítimo sem autorização para nomear Pip mensageiro.','Alaric conhece a irregularidade. Pip pode acreditar que a patente vale.','A convocação para receber o soldo atrasado.','Preservar a patente ou evitar que a guarda cobre serviço?'],
mirela:['P','Borda no forro das roupas os nomes de quem ajudou a pagá-las.','Pip pode reconhecer as assinaturas na manga. Isso não autoriza publicá-las.','Vinte nomes no avesso da roupa de festa.','Mostrar a rede de ajuda ou guardar o anonimato?'],
renko:['P','Compra anonimamente a fornada seguinte quando Mella distribui pão.','Renko conhece o pagamento. O apelido no livro não revela por si só quem comprou.','O freguês chamado “o miserável”.','Dar crédito a quem prefere ajudar em segredo?'],
eiran:['P','Acolheu o filhote que percebeu o perigo da parede antes dos demais.','Eiran conhece o rastro. Alaric e Savra não recebem automaticamente a localização.','O primeiro afastamento da parede e as pegadas.','Quem ganha acesso à trilha depois da venda?'],
savra:['P','Recebeu seu relatório sobre Nela e os vizinhos com o diagnóstico alterado.','Savra reconhece a alteração. A cópia não identifica sozinha o responsável.','A via manchada de chá.','Como provar a alteração preservando o sigilo médico?'],
velorin:['P','A ata proposta registra que votou contra o ramal e depois autorizou a obra.','Velorin pode explicar a divergência. A assinatura não explica o motivo.','O voto e a assinatura em documentos distintos.','Incoerência, pressão ou uma mudança legítima de ideia?']
};
// Posição, primeira pista pública escolhida para o mapa, função na disputa e evidência.
const actors={
brumdar:[65,55,0,'Brumdar','pista','Consertar o sino.','Um segundo cabo desce pela parede. Cortá-lo preserva uma peça marcada por Bento.'],
corvus:[310,55,0,'Corvus','poder','Escolher quais lembranças a cidade poderá conservar.','A Litania recuperada é uma pista. A página retida e a lista só são comprovadas na investigação do templo.'],
vaelrion:[570,55,1,'Vaelrion','poder','Reaver Iria e entender o retorno pela Fonte.','Orlan reconhece o hóspede. Na gravação original, o professor ordena seguir pela direita.'],
orlan:[815,55,1,'Orlan','pista','Guardar as provas do livro da hóspede.','A caixa e a conta ligam o professor à primeira visita.'],
dario:[65,220,0,'Dário','pista','Transmitir a guarda sem perder a possibilidade de recusá-la.','O rascunho da página e os nove envelopes ficam atrás do forro da lata.'],
alaric:[310,220,2,'Alaric','pista','Estabelecer o que foi retirado da carta.','A página aparece no livro de Corvus, junto da queixa que não chegou a Mara.'],
arco:[570,220,1,'Arco','lugar','Preservar e reproduzir vozes.','Uma gravação perfeita pode soar como uma pessoa que voltou.'],
iria:[815,220,2,'Iria','pista','Preservar a lacuna quando o texto é ilegível.','O peixe no texto e o rangido da maca contradizem a versão que consola o pai.'],
yael:[65,385,1,'Yael','pista','Recuperar a lembrança de Ilessa e responder pelos relatos vendidos.','Conhece a trava do armário. O consentimento para divulgar cada relato cabe à família.'],
sethra:[310,385,1,'Sethra','poder','Calar o Arco para encerrar o sofrimento.','A rota das pedras leva à cripta. A liderança se revela no Ato III mesmo sem os pedidos de Yael.'],
nyx:[570,385,2,'Nyx','poder','Fazer a passagem da Fonte terminar em suas mãos.','Maelor reconhece o sinal no andar 60. A mulher de mangas molhadas é identificada no santuário.'],
maelor:[815,385,0,'Maelor','pista','Reconhecer a passagem que já tentou destruir.','As três marcas da caneca e a lua ausente levam ao testemunho sobre Nyx.'],
mara:[65,550,1,'Mara','pista','Preservar documentos sem apagar as pessoas por trás deles.','Recebe o registro do culto. A publicação depende do que as famílias autorizam.'],
arquivo:[310,550,3,'Arquivo','lugar','Separar as vozes no resgate.','Os originais de Thalindra e uma testemunha permitem reconhecer a pessoa em risco.'],
fonte:[570,550,0,'Fonte','lugar','Passagem do guardião.','No primeiro retorno, a corrente percorre a rede inteira. A pergunta decisiva é quem recebeu o guardião.'],
cidade:[815,550,4,'Cidade','pista','Responder ao chamado do guardião.','A ronda de Tibbet é uma das respostas. A cidade pode responder mesmo depois de perdas.']
};
// Sentido de leitura, primeira etapa em que a conexão entra no recorte, legenda e limite da inferência.
const links=[
['brumdar','corvus',0,'segundo cabo','O pedido de corte é observável. Ainda não revela a lista.'],
['corvus','vaelrion',0,'impressão','Após o fragmento da Água, Corvus envia a impressão completa ao professor. O destino da remessa é informação de autoria.'],
['orlan','vaelrion',1,'hospedagem','A hesitação de Orlan indica uma visita anterior.'],
['dario','fonte',0,'guarda','A instrução da caneca vem da carta de sucessão.'],
['alaric','corvus',2,'página retida','A investigação entre 60 e 75 encontra a folha no livro.'],
['dario','alaric',2,'rascunho e original','São duas provas complementares. Não pressupõe uma conversa entre ambos.'],
['vaelrion','arco',1,'abrir','O professor quer abrir a passagem. Na crise ele propõe reunir as vozes.'],
['iria','vaelrion',2,'pedido ignorado','Iria pediu a enfermaria. A versão integral da ordem volta no santuário.'],
['iria','arco',4,'gravação','O rangido da roda permite recuperar a fala original.'],
['yael','sethra',1,'pedras','A rota das pedras e a lembrança de Ilessa ligam as duas. A liderança só é confirmada na cripta.'],
['corvus','sethra',2,'promessa','Prometeu silêncio completo, mas pretende preservar registros convenientes.'],
['sethra','vaelrion',2,'selo','Sethra fez a impressão chegar ao professor e mostrou como abrir o selo em troca das traduções.'],
['sethra','arco',2,'silenciar','O rito de silêncio pode continuar gravado mesmo quando as pedras param.'],
['nyx','sethra',2,'falso descanso','Sethra crê oferecer descanso aos enlutados. Nyx quer capturar o retorno.'],
['maelor','nyx',2,'lua negra','A marca no reflexo leva ao testemunho de Maelor.'],
['nyx','fonte',4,'tomar o retorno','Se for a única a responder, Nyx pode desviar a corrente.'],
['cidade','fonte',4,'responder','Os vínculos oferecem respostas distintas à pretensão de Nyx.'],
['mara','arquivo',3,'testemunha','Se Thalindra estiver em risco, Mara abre o arquivo com outra testemunha.'],
['arquivo','arco',3,'separar vozes','Um amigo pode identificar a voz sem exigir vínculo romântico.'],
['sethra','mara',4,'registro do culto','A cooperação de Sethra não encerra sua responsabilidade.']
];
// Opções de discussão. Nenhuma delas habilita ações no protótipo.
const conflicts=[
['corvus','A lista do padre','Depois da descoberta na sacristia','Como responsabilizar Corvus sem expor a intimidade das famílias?',[
 ['Entregar a lista lacrada','Mara pode ouvir cada família em separado.','O padre ainda tem tempo para disputar a versão pública.'],
 ['Divulgar só a própria linha','O guardião arrisca a própria privacidade e dá um exemplo verificável.','As outras vítimas precisam decidir por si.'],
 ['Negociar acesso ao arquivo','Corvus oferece indicações sobre os documentos que tentou esconder.','O acordo dá influência ao jogador. Mara exigirá uma segunda prova para aceitar a acusação.']]],
['sethra','A chave da loja','Depois que a liderança foi revelada na cripta','Quem ganha o direito de contar a história do culto?',[
 ['Ouvir Sethra em público','Algumas famílias reconhecem a origem das pedras.','Sethra também pode conquistar simpatizantes.'],
 ['Deixar Yael conduzir a devolução','Os donos das lembranças escolhem o que se divulga.','Uma família pode recusar e deixar uma lacuna na investigação.'],
 ['Exigir a primeira cópia do registro','O jogador ganha informação antecipada sobre uma remessa.','Sethra quer que sua versão também seja preservada. A cooperação não apaga os crimes.']]],
['vaelrion','O nome na capa','Depois que Orlan abre a caixa com autorização','Quem decide como publicar os erros de uma testemunha?',[
 ['Publicar a lacuna de Iria','Marca o limite da tradução do professor.','Leitores podem usar a dúvida para rejeitar também o trabalho dela.'],
 ['Deixar o professor responder','O jogador obtém uma segunda versão da visita.','O professor escolhe o que omitir. A prova independente continua na hospedaria.'],
 ['Vender a primeira entrevista','O jogador e Orlan podem negociar a publicação com a capital.','A editora exige exclusividade temporária. A cidade ainda pode examinar os documentos originais.']]],
['nyx','A única testemunha','Quando a identidade da mulher é revelada','Até onde o protagonista vai para ouvir alguém outra vez?',[
 ['Chamar a cidade','Outras pessoas respondem à Fonte.','O guardião compartilha o que preferia manter íntimo.'],
 ['Ouvir a oferta até o fim','O jogador descobre qual ausência Nyx tentou explorar.','A voz ouvida precisa de confirmação independente.'],
 ['Fingir aceitar para ganhar tempo','Maelor pode reconhecer o momento de interromper a repetição.','Nyx aprende quais palavras convencem o guardião. A resposta da cidade continua possível.']]],
['yael','O preço da escuta','Após a confissão da venda','Quem lucra quando uma lembrança vira prova?',[
 ['Devolver os relatos em privado','Cada família decide se testemunha.','O registro público pode ficar incompleto.'],
 ['Cobrar do colecionador pela devolução','O jogador recebe uma comissão por intermediar o acordo.','Yael exige um recibo. Ele também pode incriminar o comprador.'],
 ['Guardar a dívida como favor','O jogador pode trocar o favor por uma audiência.','As famílias mantêm o direito de recusar a divulgação.']]],
['mara','A escritura e o quintal','Após a identificação de Lina','Quem pode usar a terra enquanto se resolve a escritura?',[
 ['Abrir uma horta comunitária','Novas famílias recebem um canteiro.','Mara perde a privacidade de um lugar de memória.'],
 ['Preservar o quintal','Mara pode decidir a quem convidar.','A cidade precisa de outra área de plantio.'],
 ['Negociar o uso da colheita','Um contrato dá renda ao jogador e financia a busca documental.','A colheita comprometida deixa de estar disponível para doações.']]]
];
globalThis.TramaVaalara={periods,secrets,actors,links,conflicts};
})();

