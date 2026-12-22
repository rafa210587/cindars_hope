# Rodada 15 · Espada, grimório e postura

**45min00,008s ativos no Chromium.** O personagem passou do nível 62 ao 63, fez 585 abates, sofreu cinco derrotas e chegou ao andar 96. No fim estava na fazenda, no dia 706, após a última visita ao 95. Reabrimos o save e conferimos a carteira, a progressão, o equipamento e os andares. Em um total de 20 lançamentos, o saldo passou de 5.670 para 4.420 moedas. A diferença foi de 250 pelas cinco recuperações com Anya, 500 pelas duas redistribuições, 450 por seis reparos e 50 pelas duas magias. As 24.000 moedas recuperadas eram do próprio personagem. [Progressão](resumo-jogabilidade.json) · [Caixa diário](caixa-diario.md) · [Save final](partida-final.json)

**Dificuldade observada.** No andar 95, a mediana do primeiro dano à vitória foi de 3,314 s em 73 duelos comparáveis, com percentil 90 de 12 s. Na campanha toda, 293 dos 551 abates comparáveis ocorreram dentro de uma única amostra. Nos 258 com múltiplas observações de dano, a mediana foi de 3,181 s. A duração de um duelo vencido não mede por si só o risco de enfrentar o grupo. As cinco derrotas e o custo de recuperação ajudam a distinguir esses dois aspectos. [Duelos por andar e espécie](resumo-confrontos.json)

A campanha retomou na fazenda no dia 666, com 23 PV, nível 62 e 5.670 moedas. O arquivo de origem é o save final da R14, cujo SHA-256 começa com `F8A1DE0D`. Os controles de estalagem, de Anya e dos guardiões usaram cópias independentes. [Checkpoint inicial](../campanha-45-r14/partida-final.json)

## Espada e habilidades na campanha

No arquivo de Thalindra, o jogador aprendeu Cone de Chamas e Cura. A patrulha confirmou gasto de mana nas oito magias comuns do grimório, incluindo barreira, ataque de área e cura. A compra revelou três nomes de magia ainda em inglês. Os nomes agora aparecem como Cura, Bola de Fogo e Espinho de Gelo. [Cone de Chamas no jogo](cone-de-chamas.webp)

A redistribuição na Fonte permitiu treinar as três patentes de Ritmo de Batalha e escolher Kanthor. Um bloqueio preciso abriu a janela de oito segundos, e o primeiro contra-ataque confirmado levou os PV de 94 a 97. Golpes no ar e dano periódico não consomem a carga de cura. O último grau devolve vigor quando o personagem está com a vida cheia. A postura dos inimigos usa a dificuldade de cada uma das 178 fichas, acumula o impacto dos golpes e se recupera quando a pressão cessa. Testes pareados conferiram as condições de Kaand, o intervalo entre quebras e a restauração do efeito. [Árvore treinada](ritmo-de-batalha-r3.webp) · [Kanthor em combate](ritmo-ativo.webp)

Quando a espada de aço quebrou, a patrulha continuou registrando o nome da arma selecionada, embora o personagem já golpeasse com os punhos. O painel de combate agora informa essa situação. A patrulha passou a conferir integridade, equipou a espada de ferro e voltou à banca para reparar a de aço. Os intervalos de recarga do navegador ficaram fora do tempo jogado.

O primeiro percurso de Kanthor também mostrou que o protótipo ainda deixava passar dano durante o bloqueio preciso. Ajustamos o primeiro impacto aos 150 ms do contrato de combate. A janela concede uma única defesa precisa e pode ser rearmada 0,4 s após o fim da guarda. Na retomada da campanha, no andar 56, a preparação da criatura foi seguida por defesa e impacto negado. O personagem permaneceu em 51 PV, sem barreira ou invulnerabilidade de entrada. Os testes verificaram ainda o segundo impacto e uma tentativa aos 160 ms.

## Confluência Elemental

A versão anterior concedia benefícios fixos de Anya e Senya após uma única compra. A correção restaurou as três patentes, o gasto de 35% da mana máxima em até seis segundos, o consumo pela disciplina apropriada e o intervalo de 25 segundos. Na tela emulada de 412 × 850, o jogador comprou três patentes, escolheu Anya, usou Barreira Arcana e Eco de Anya e então conjurou Cura Menor por 9 de mana. Após o consumo, a cotação voltou a 18 e a recarga persistiu ao reabrir o save. [Recibo do controle móvel](confluencia-anya.json)

Na campanha principal, o jogador voltou à Fonte, pagou a redistribuição, comprou três patentes pela árvore e escolheu Senya. No andar 55, duas Bolas de Fogo de 25 de mana armaram a semente. A terceira passou a custar 28. Após o lançamento, a cotação voltou a 25 e o relógio registrou a recarga de 25 s. A bancada verificou separadamente o dano do impacto e a rolagem única de crítico. [Compra na árvore](confluencia-r3.webp) · [Consumo em jogo](semente-consumida.webp)

## Guardiões e estalagem

Em 128 duelos controlados, cruzamos quatro sementes, quatro equipamentos reais, dois guardiões e quatro tempos de abertura. Com abertura imediata, Cindrathel sinalizou um ataque em 16 de 16 duelos. Com dois segundos de atraso, em zero de 16. O Arquivista conseguiu preparar um ataque em todos os atrasos. Com dois segundos de espera, acertou o personagem em 8 dos 16 casos. Todos esses controles começaram a curta distância, com vida e recursos cheios. [Matriz completa](espelho-arquivista-matriz.json)

O Arquivista escondia os números no cenário, mas ainda revelava o dano pelo diário e pelo texto do golpe. A supressão agora também cobre esses canais durante a fase correspondente. Para Cindrathel, novas configurações de adaga ou sobrevivência passaram a usar os movimentos do Escaramuçador Veilkin e configurações de ofício usam os do Sacerdote Rúnico. São as escolhas de ataques do protótipo para os dois arquétipos do mapeador Unity. A configuração já gravada em um andar visitado continua sendo lida do próprio save.

### Ajuste de dificuldade após a matriz inicial

O gerador aplicava raiz quadrada à vida de catálogo. No andar 101 isso reduzia Cindrathel de 5.500 para 272 PV e o Arquivista de 9.000 para 335 PV. Para novos encontros, calibramos os dois separadamente. Cindrathel começa com 1.150 PV e o Arquivista com 815. Mantivemos os danos e os avisos dos ataques. As criaturas que já existem nos snapshots preservam seus PV.

Nos mesmos 16 casos por chefe, só atacar antes do ajuste vencia 16/16 contra ambos. Depois, só atacar venceu 0/16 contra Cindrathel e 8/16 contra o Arquivista. Acrescentar bloqueio em resposta ao gesto levou as vitórias a 8/16 e 16/16, respectivamente. As vitórias contra Cindrathel duraram de 21,5 a 26,5 s do primeiro impacto ao último. Contra o Arquivista, de 7 a 36,5 s. São quatro construções de personagem cruzadas com quatro sementes, com a mesma política de entrada em cada par.

No controle de navegador com a espada de mithril da R8, manter a ofensiva sem se defender levou à derrota em aproximadamente 7 s, com Cindrathel ainda em 243 PV na segunda fase. O acesso à arena foi preparado em uma cópia. [Resultado dos 64 duelos](duelos-rebalanceados.json) · [Duelo no Chromium](cindrathel-chromium.json) · [Captura para celular](cindrathel-em-combate.webp)

Na cópia da campanha usada para a estalagem, o personagem entrou pela rua, chegou às duas camas e pagou 50 moedas por noite. A carteira foi de 5.670 a 5.570. Ao reabrir após cada pagamento, ele acordou às 8h no quarto contratado. [Percurso e recibos](estalagem.json) · [Segundo quarto](estalagem-quarto2.webp)

Os 376 testes do protótipo passaram. A cadeia do 95 ao 101 também passou no ensaio de progressão, incluindo seus três desfechos. A CLI do Fable recusou a consulta agregada com HTTP 429 por falta de créditos para o modelo. Não houve parecer externo nesta rodada. A duração dos duelos finais ajustados ainda precisa de confirmação em uma campanha que chegue ao 101 sem preparar o acesso e com controle humano por toque. [Regressões](regressoes.txt) · [Resposta da CLI](fable-indisponivel.json)
