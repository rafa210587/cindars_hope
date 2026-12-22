# Refinamento · Missões dos moradores e eventos de vínculo (v1)

Avaliação de 2026-12-19. O ENREDO é a história válida. O jogo continua difícil e com grind: nada aqui facilita combate, cura, saque ou progressão. As missões passam a mostrar quem cada pessoa é, e os eventos passam a criar amizades, romances e inimizades que duram.

Fontes: pedidos do protótipo (`prototipo/aldeia-dados.js`, 69 pedidos de 23 moradores), [ENREDO](../../design/lore/ENREDO.md) (seção "Segredos dos 28 moradores"), [A última mentira de Liora](../../design/lore/A_ULTIMA_MENTIRA_DE_LIORA.md) e [As chaves da casa de Pip](../../design/lore/AS_CHAVES_DA_CASA_DE_PIP.md).

## Estado do protótipo
- **Feito:** pedidos com cena e escolha para 28 moradores (80 cenas e 162 escolhas em `prototipo/cenas-moradores.js`), escolha e atitude gravadas no save, falas que respondem às escolhas e rede de relações (`prototipo/relacoes-moradores.js`, mapa em `docs/design/lore/RELACOES_MORADORES.md`).
- **Pedidos concluídos na revisão** — Corvus tem cenas para as velas, a conversa sobre fé e o fragmento da litania. Tovin exige o testemunho de Yael e cinco assinaturas distintas. Nimble aguarda uma mudança de construção concluída.
- **Encontros entre moradores (evento 1)** — 16 conversas distribuídas em três fases, quatro consequências de pedidos com duas versões cada e duas cenas de luto reservadas para uma rota de perda confirmada. A campanha atual ainda não grava essa perda. O jogador pode ler a conversa por proximidade ou no painel e encontrar o resultado mais tarde. A amizade entre os participantes vem dos encontros registrados na partida.
- **Calendário e eventos de vínculo (2 e 3)** — 28 aniversários, oito festivais, quatro momentos de estação, oito lunares, dois de chuva e um de madrugada. O [mapa interativo de autoria](../../../prototipo/moradores.html) apresenta as fichas e os vínculos. Os guias de [Semeio e Brasa](../../design/lore/SEGREDOS_SEMEIO_BRASA.md) e [Véu e Gelo](../../design/lore/SEGREDOS_VEU_GELO.md) registram a origem dos segredos e quando revelá-los. A data da morte do marido de Mella continua em aberto.
- **Reações na conversa (evento 4)** — 28 comentários de conhecidos sobre presentes, 28 aniversários esquecidos e 22 respostas a atitudes e acontecimentos. Amizade próxima começa no nível 3. Comentários sobre presentes expiram após sete dias. O primeiro retorno, a ajuda de trigo, a venda com demanda abaixo do normal a Renko, as escolhas em disputas e o destino dos servos usam os registros da partida. A pessoa libertada agradece por intermédio de Savra. Sethra e o encontro de rua com a pessoa resgatada ainda aguardam personagens em cena. Ver [recapitulação com spoilers](../../design/lore/RECAPITULACAO_ENREDO.md).
- **Pendentes** — inimizade duradoura (5, exige spec de save) e romance com cenas (6).

## Diagnóstico geral

- **A forma não muda.** Quase todo pedido é "consiga N itens", "investigue um lugar", "derrote um chefe" ou "converse 1 vez". Os de conversa se concluem com qualquer papo.
- **O segredo não aparece.** Cada morador tem um segredo escrito no ENREDO. Nenhum pedido o revela.
- **Sem escolha.** Nenhum pedido pede uma decisão. Por isso nenhum cria inimizade ou dilema.
- **Gente central sem pedido.** Tibbet, Mella, Sael, Hess e Velorin não têm nenhum.
- **Romance mecânico.** Ele avança com 3 conversas e 1 presente por estágio. A inimizade só existe como humor de um dia depois de um presente ruim.
- **Mundo sem reação.** Não há eventos aleatórios nem reação dos moradores ao que o jogador faz.

## Princípios para reescrever

1. **Cada cadeia tem três tempos:**
   - o pedido mostra o ofício;
   - o segundo mostra o medo ou a falha;
   - o terceiro revela o segredo e pede uma escolha.
2. **Conversa com cena.** Um pedido de conversa só se conclui na cena escrita, no lugar e na hora certos, com uma resposta do jogador.
3. **Toda escolha mexe em mais de uma pessoa.** Ajudar alguém pode afastar outro morador.
4. **Ganchos da caverna.** O ofício de cada um aponta para um andar da descida (Vel-Karaum, guardiões, Thralls).
5. **Recompensas sem facilitar.**
   - Valem: serviço, receita, item de identidade, fala nova ou acesso.
   - Não valem: poder bruto ou cura.

## Análise por morador

Formato: personalidade · o que é hoje · proposta (1, 2, 3) · o que a cadeia revela.

### Pip Semente-Solta · o menino que entrega tudo e espera uma carta
- **Hoje:** buscar encomenda; "conversar sobre o fantasma"; buscar carta trocada.
- **Problema:** é o coração da história, e as três tarefas são de leva e traz.
- **Proposta:**
  1. *Primeira entrega.* Acompanhar Pip até Sylveth. A mochila rasga e cai a ficha com o endereço do lote do portão sul. O jogador escolhe ler ou devolver sem ler.
  2. *Vi o Fantasma* (noite, Jardim das Estátuas). Pip assobia duas notas ruins do que ouviu. Com a flauta de Bento, ou com a ajuda de Liora, o jogador acha a pedra presa atrás da estátua.
  3. *A carta trocada.* O carimbo da última noite prova que Gruta esteve na casa. Pip exige a verdade. O jogador escolhe ficar ao lado de Pip na cobrança, mediar ou proteger Gruta. Pip e Gruta reagem de formas opostas.
- **Revela:** Pip ainda espera a carta da mãe em cada aniversário.

### Gruta Panela-Funda · a taverneira que sustenta uma mentira por amor
- **Hoje:** uvas, peixe, banquete do festival.
- **Problema:** puro catálogo de ingredientes, sem nada da promessa a Nela.
- **Proposta:**
  1. *Caldo ou assado.* Durante três noites, levar a Liora um assunto para a canção da noite. A reação de Gruta muda a cada noite.
  2. *O livro de fiados.* Gruta pede ajuda para cobrar. Os devedores são famílias da febre. O jogador escolhe cobrar ou perdoar uma dívida. Renko e Gruta reagem.
  3. *A conversa que Gruta evitou.* Depois da cobrança de Pip, ela conta a noite em que voltou sozinha. O jogador escolhe guardar o segredo ou levá-la até Pip.
- **Revela:** ela prometeu a Nela buscar Pip e voltou sozinha.

### Corvus · o padre que segurou a corda e depois trancou a escada
- **Hoje:** fazer velas; "conversar sobre fé"; investigar um fragmento.
- **Problema:** é o vilão humano da campanha e hoje é só um balcão.
- **Proposta:**
  1. *As velas da vigília.* Fabricar velas com Tibbet. Corvus manda acender só as retas. Tibbet guarda as tortas.
  2. *O sino.* Tocar o sino enquanto ele canta a parte recuperada da Litania. O jogador nota que Corvus respira justamente no intervalo da resposta.
  3. *A segunda oração.* O jogador escolhe que nome dar no aviso "a quem avisar", ou deixa a linha em branco. Essa escolha alimenta o sonho de Nyx mais adiante.
- **Revela:** as duas faces de Corvus. A cadeia nunca prova a culpa dele; isso fica para a campanha.

### Tibbet Vela-Torta · *novo, três pedidos*
- **Personalidade:** o gnomo que vela os mortos que ninguém visita.
- **Proposta:**
  1. *A roseira.* Plantar a roseira onde o marido da senhora possa ver as flores. Tibbet testa os dois lados de barriga para cima.
  2. *A vigília.* Ficar à meia-noite numa sepultura sem visita. A vela cai três vezes; na quarta, fica deitada.
  3. *A carta das sete versões.* O jogador vê a lua negra sob a gola. Escolhe guardar o segredo, incentivar Tibbet a contar a Corvus ou contar o jogador mesmo. A última opção gera inimizade com Tibbet por muito tempo.
- **Revela:** a fé em Nyx herdada da avó e o amor por Corvus.

### Mella · *nova, três pedidos*
- **Personalidade:** a padeira viúva que canta só o primeiro verso.
- **Proposta:**
  1. *A mó.* Ajudar a nivelar a mó que ela trouxe por três províncias.
  2. *O freguês miserável.* Descobrir quem compra a fornada seguinte em segredo, e o jogador escolhe contar a ela ou guardar. É Renko.
  3. *O espirro.* Depois do Preço do Silêncio, levar a cópia da gravação à irmã do marido.
- **Revela:** o luto com humor e a amizade escondida com Renko.

### Sael · *nova, três pedidos*
- **Personalidade:** o pescador dos pântanos do sul que alimenta um espírito do rio.
- **Proposta:**
  1. *Ficar até o escurecer.* Consultar as marés e não tocar no peixe deixado na pedra.
  2. *Tubos de argila.* Recolher três tubos que a maré soltou e entregar a Pip.
  3. *As respostas fechadas.* Sael tem coragem de abrir a caixa das cartas que voltaram. O jogador escolhe levar a caixa a Maelor agora ou depois.
- **Revela:** o nome que Sael não diz e a culpa de guardar as cartas.

### Hess · *novo, dois pedidos*
- **Personalidade:** o coureiro que agradece a cada pele.
- **Proposta:**
  1. *As duas fivelas.* A correia de Liora: o jogador escolhe deixar curta, como ela pediu, ou alongar, como Mirela sugere.
  2. *Couro de caverna.* Trazer uma pele de criatura do andar 15 sem rasgo e esperar Hess terminar de falar com ela.
- **Revela:** respeito pelas criaturas e um contraponto ao grind.

### Velorin · *novo, dois pedidos*
- **Personalidade:** o ancião que sabe mais do que conta.
- **Proposta:**
  1. *A ata.* Achar a ata em que ele votou contra abrir o ramal e depois assinou a autorização.
  2. *A pedra.* Escolher o que vai gravado em cima da pedra de alguém da cidade e o que vai embaixo.
- **Revela:** a culpa da Câmara.

### Yael Noite-Mansa · a comerciante que devolve o que vendeu
- **Hoje:** conversar depois da meia-noite; pistas no bosque; "conversar sobre o preço do silêncio".
- **Problema:** os nomes certos, sem nenhuma das cenas.
- **Proposta:**
  1. *Aberto Depois da Meia-Noite.* Buscar troco na loja de Sethra. Ela entrega as moedas certas antes de saber a quantia. A caderneta tem metades das duas.
  2. *O comprador de pedras.* Pistas no mercado noturno, não no bosque. A pedra de poucos segundos guarda a criança pedindo "áua".
  3. *Preço do Silêncio.* Yael confessa a venda dos três relatos. O jogador escolhe avisar as famílias em particular ou entregar os recibos a Mara.
    - **Em particular:** Hund e Gurd ficam mais próximos.
    - **Recibos a Mara:** Mella se afasta de Yael, e Tovin passa a confiar no jogador.
- **Revela:** a mãe, a caneca na lamparina e a dúvida sobre Nyx.

### Maelor Cinza · o marinheiro que chegou de manhã, séculos depois
- **Hoje:** conversar; registro apagado; conversar.
- **Proposta:**
  1. *Conte as luas* (noite). O jogador conta no céu e na água, depois vira a caneca da fazenda.
  2. *Passos Onde Não Há Luz.* Acompanhá-lo até a argola atrás da estátua. Liora reconhece a cantiga.
  3. *O Silêncio Também Protege.* Com a lente de Luandil, decidir com ele se publica o relato ou o guarda. Corvus pergunta "como chamar o barco", e Maelor nunca mais toma chá com ele.
- **Revela:** Cindar, a companheira afogada e o medo de ser uma gravação.

### Liora Canta-Rio · a comediante que só canta músicas sagradas
- **Hoje:** conversar 3 vezes; jardim à noite; eco do sonho.
- **Proposta:**
  1. *Uma mentira boa.* Inventar com ela a história da noite, com três respostas. A do peixe com aliança vira lenda na cidade.
  2. *O compasso rasgado.* Ver Liora e Thalindra rasgarem o último compasso.
  3. *O primeiro espetáculo.* Juntar público para a estreia de comédia. O jogador escolhe convidar Gruta, Orlan ou os dois. A falta de alguém pesa.
- **Revela:** o medo de não ser ouvida sem as canções sagradas.

### Thalindra Véu-de-Lua · a arquivista que guarda o que prometeu destruir
- **Hoje:** livros, amostras, gravura.
- **Proposta:**
  1. *Livros.* Na entrega, uma página traz o peixe de boca aberta, a letra de Iria.
  2. *A promessa.* Testemunhar a promessa feita a Liora.
  3. *Dezessete.* Depois da febre, o jogador descobre a cópia. Escolhe contar a Liora, pedir que Thalindra conte ou guardar. Se guardar e Liora descobrir, ela rompe com os dois.
- **Revela:** o medo de ouvir "não".

### Hund Carvalho-Torto · o guarda que sobreviveu a Bento
- **Hoje:** ronda noturna; pegadas; chefe Ruvash.
- **Proposta:**
  1. *Ronda.* À noite, Hund para sempre no mesmo cano.
  2. *O armário de Bento.* Hund reconhece a cobrança do ramal e abre o armário.
  3. *A ponte.* O jogador vê Gurd e Hund perguntarem "tem troco?". Ruvash vira o chefe que ameaça a primeira caravana, e Gurd precisa estar junto.
- **Revela:** a culpa por ter deixado Gruta sustentar a mentira.

### Gurd Carvalho-Torto · o irmão que treina para não derrubar o teto
- **Hoje:** pedras; muro antigo; briga na taverna.
- **Proposta:**
  1. *Pedras certas.* Pedras para escorar uma galeria, não para construir.
  2. *O treino escondido.* Flagrá-lo abrindo passagem sem derrubar o teto.
  3. *A briga.* Na taverna, alguém zomba de Hund. O jogador escolhe apartar ou deixar Gurd resolver. Alaric reage.
- **Revela:** o medo de Hund voltar para debaixo da terra.

### Mara Vellum · a escrivã que escora o feijão da mãe sem saber
- **Hoje:** formulário; páginas rasgadas; caso da licença.
- **Proposta:**
  1. *A escritura.* Registrar a doação. Ela nota que falta a certidão de óbito.
  2. *O feijão do lote vazio.* Mara escora o feijão todo ano, com a mesma data nos pedidos.
  3. *Paradeiro desconhecido.* A correção no livro da cidade. O jogador escolhe apoiar a correção pública ou pedir discrição, e Corvus reage.
- **Revela:** Lina, sem dizer o nome cedo.

### Tovin Mãos-de-Selo · o tabelião que põe o próprio nome
- **Hoje:** formulário; testemunho de Yael; assinaturas.
- **Proposta:** manter as assinaturas, mas cada morador assina ou recusa segundo a amizade com o jogador. No fim, Tovin oferece o próprio nome para proteger os doentes.
- **Revela:** a febre na semana em que Mara dormiu no arquivo.

### Alaric · o guarda que assinou o que não devia
- **Hoje:** criaturas; relatório; chefe.
- **Proposta:**
  1. *Criaturas da estrada.* Durante a caçada, ele fala do soldo atrasado do "mensageiro".
  2. *A patente de Pip.* A inspeção exige que Pip se apresente. O jogador escolhe ajudar Alaric a regularizar ou ir à inspeção com o menino.
  3. *Chefe.* Mantido, com Alaric lutando ao lado.
- **Revela:** a bondade que dobra regras.

### Savra Escama-Verde · a curandeira que guardou a cópia manchada de chá
- **Hoje:** ervas; pragas; fungos.
- **Proposta:**
  1. *Ervas.* Mantido.
  2. *Os horários.* Ajudar a anotar os horários da febre na rua do conduto.
  3. *O relatório devolvido.* Achar a cópia original com o diagnóstico de Savra. O jogador escolhe levar a Mara ou esperar provas.
- **Revela:** a teimosia e a desconfiança do templo.

### Orlan Pouso-Curto · o estalajadeiro que reconheceu o professor
- **Hoje:** suprimentos; hóspede sem sombra; conta em aberto.
- **Proposta:** manter o hóspede sem sombra, que vira um Thrall de volta. A conta em aberto é a de duas refeições de Iria e Vaelrion. O jogador decide quando abrir a caixa.
- **Revela:** a discrição de quem guarda segredo de hóspede.

### Renko Três-Sorrisos · o miserável que paga o pão dos outros
- **Hoje:** pedidos atrasados; mercadorias sem dono; três sorrisos.
- **Proposta:** pedidos atrasados mostram o comerciante duro. As mercadorias sem dono são a prateleira de Yael. Nos "três sorrisos", Renko admite a cera vendida à sacristia.
- **Revela:** a avareza fingida e a culpa pela cera.

### Brumdar · o ferreiro que escondeu o nome da aprendiz
- **Proposta:**
  1. *Minério.* Mantido.
  2. *O cabo.* Na bigorna da ruína rasa, um martelo com duas iniciais.
  3. *Crédito.* O jogador escolhe pedir que Brumdar devolva o crédito à aprendiz. Ela pode virar moradora.

### Dagna Rocha-Morna · a mineira que trocou de turno com Bento
- **Proposta:** pedras; veio cantante no 15, onde ela fala do turno trocado; pele glacial para a galeria que ela mantém com o adicional daquele turno.

### Nimble Galhobaixo · o carpinteiro que serra a mesma tábua todo inverno
- **Proposta:** madeira; amostra regenerativa; mostrar a tábua da casa de Pip que cresce de volta.

### Ozzra Fumacazul · o alquimista que pegou um cristal do incensário
- **Proposta:** cogumelos; essência de gelo; confissão do furto e escolha: devolver o cristal a Corvus ou estudá-lo. Corvus nota o que sumiu.

### Sylveth · a semeadora que recebeu um dos nove envelopes
- **Proposta:** colheita qualquer; lágrima de Alihana; ela reconhece a letra do jogador no envelope da colheita fracassada.

### Eiran Valeclaro · o tratador que esconde um bicho de caverna
- **Proposta:** entrada da caverna; tratar o animal ferido no estábulo, com ração e sem matar; o jogador decide soltá-lo no andar 10 ou mantê-lo.

### Mirela dos Laços · a costureira dos nomes no forro
- **Proposta:** fibras; tecido do véu; no vestido da meia-noite, Pip reconhece vinte nomes na manga.

### Zrix das Estradas · o mapeador da estrada apagada
- **Proposta:** marcas da patrulha; equipamento; o Peregrino reconhece a ponte no vazio. O jogador guarda ou revela a rota de fuga, e Alaric reage.

## Eventos de vínculo

Todos usam regras e IDs estáveis. Nada concede poder bruto.

### 1. Encontros entre moradores (diários, aleatórios)
- **Quando:** dois moradores cuja rotina se cruza têm chance de tocar uma cena curta.
- **De onde vêm as cenas:** as que estão em *A última mentira de Liora*. Exemplos: Sylveth e Pip na banca, Dagna e Brumdar na forja, Corvus e Maelor no templo.
- **Quem chega depois** vê o resultado, como a fileira de pacotinhos na banca de Sylveth.
- **Fases:** antes da febre, forno aceso e depois da descoberta.
- **Efeito:** a amizade entre os dois sobe. Se o jogador presencia, ganha +1 com quem tomou o lado dele na cena.

### 2. Eventos pela época
- **Festas:** cada uma das 8 ganha um momento de vínculo, por exemplo:
  - Plantio: ajudar Sylveth a separar o trigo de Thandra.
  - Luas: Liora canta sob Alihana.
  - Véus: o tubo com Maelor (ENREDO).
  - Vigília: Tibbet e as velas sem visita.
- **Aniversários (28):** a data muda a fala e permite uma visita.
  - Pip espera a carta da mãe e Orlan abre o escaninho.
  - No aniversário da morte do marido, Mella assa o dobro.
- **Estações:** inverno traz a tábua de Nimble; verão traz a seca e o nível do lago na tábua de Sael.

### 3. Eventos pelo momento
- **Lua negra (Nyx):**
  - Yael reza com a caneca na lamparina.
  - Tibbet vela.
  - O sonho da mulher de mangas molhadas.
- **Alihana cheia:** a Fonte mostra quem está de fato na margem. Liora sonha.
- **Senya:** o Arco mistura vozes, a praça fica barulhenta e os Thralls se agitam.
- **Chuva:** Savra arma barraca na sala; Gurd verifica as escoras.
- **Madrugada:** o mercado noturno e as pancadas nos canos.

### 4. Eventos pelas ações do jogador
| Ação do jogador | Quem reage | Efeito |
|---|---|---|
| Liberta Thralls na caverna | Yael, Tibbet, Savra | Amizade sobe. O libertado reconhece o jogador na rua. |
| Mata muitos Thralls | Yael, Tibbet | Esfriam. Sethra elogia, o que é sinal de alerta. |
| Ajuda famílias da febre (celeiro, pão) | Mella, Savra, Orlan | Amizade sobe e há falas novas. |
| Vende a Renko abaixo do preço | Renko | Amizade sobe, e Gruta brinca que o jogador foi explorado. |
| Morre e volta pela Fonte | Pip | A pergunta da fila na manhã seguinte. |
| Morre e volta pela Fonte | Corvus | Pede o nome para o aviso. |
| Conta o segredo de alguém | O dono do segredo | Inimizade duradoura. Quem recebeu a informação confia mais no jogador. |
| Escolhe um lado numa disputa | Os dois lados | Um sobe e o outro desce: Gruta × Pip, Yael × Mella, Liora × Thalindra, Mara × Corvus. |
| Esquece um aniversário de amigo próximo | O amigo | Comentário na próxima conversa, sem perder pontos. |

### 5. Inimizade duradoura
- **Escala:** a amizade passa a aceitar valores negativos.
- **Rivalidade:** abaixo de um limite, o morador vira rival.
  - Fala diferente e cobra mais caro.
  - Não convida o jogador para festas.
  - Pode atrapalhar uma missão, por exemplo recusando assinar a carta de Tovin.
- **Reconciliação:** existe e é uma missão. Pedir desculpa com o presente certo, ou ajudar alguém que o rival ama.
- **Rivalidades da lore:** Yael × Sethra e Mara × Corvus ganham escolhas que exigem tomar lado.

### 6. Romance com história
- **Estágios com cena:** cada estágio passa a exigir a cena do parceiro, além das conversas e presentes. Exemplos:
  - Yael: a lamparina na janela.
  - Maelor: a tigela na soleira.
  - Liora: o lado da cama.
- **Ciúme leve:** romance com dois moradores rivais gera ciúme, nunca punição de gameplay.

## Ordem sugerida
1. Pedidos com cena e escolha para Pip, Gruta, Yael, Maelor e Tibbet: os cinco mais ligados à reviravolta.
2. Encontros entre moradores (evento 1) e eventos pelo momento (evento 3).
3. Inimizade duradoura e reações às ações do jogador (eventos 4 e 5).
4. Os demais moradores.
5. Romance com cenas.

## Decisões pendentes
- Confirmar a amizade negativa e a rivalidade: mudam saves e IDs, por isso precisam de spec.
- Confirmar a aprendiz de Brumdar como moradora nova.
- Definir quantas escolhas por cadeia (sugestão: uma, no terceiro pedido).
