# Cindar’s Hope · painel de maturidade do protótipo

## Retorno à Fonte de Anya · presença na fazenda

- [x] **Reproduzido.** No retorno após a queda, Pip ainda tinha a cidade como destino durante o diálogo na fazenda.
- [x] **Corrigido.** A testemunha fica ao lado do herói sentado. Mara e Pip acompanham o socorro quando a escritura e a entrega ainda fazem parte da sequência. A mesma pessoa só ocupa um lugar. A mulher na água aparece como uma silhueta durante a lembrança. Ao sair da fazenda, o grupo se desfaz.
- [x] **Simulador.** `node prototipo/testes/lab/continuidade.cjs` completou 40 percursos preparados e 120 decisões finais. Inclui recarga, quatro possíveis testemunhas, repetição da queda, ausência de Pip e saída para a cidade.
- [x] **Navegador.** `node prototipo/testes/navegador.cjs --ritmo-fonte` passou com queda no andar 4, Savra como testemunha, recarga durante a resposta, participantes após a conversa e ida e volta pelo mapa. [Socorro em 1160 × 800](fonte-socorro.webp) · [Mara](fonte-mara.webp) · [Margem](fonte-margem.webp) · [Pip em 390 × 844](fonte-pip.webp).
- [ ] **Auditoria do restante da história.** Em cada conversa presencial, conferir se o interlocutor aparece no cenário e permanece acessível até a despedida. Diferenciar lembranças, cartas e ecos dos encontros físicos. Esta rodada cobre o socorro na fazenda.

## Rodada 25 · Mobilidade e economia

**Etapa 2B no protótipo web.** Na simulação, as três classes começam a combater no dia 2 em vez do dia 62. O requisito de uma estação por ato segue em vigor. A campanha usou as regras do jogo e dois estilos de decisão de combate. Diversão e conforto dos controles ainda exigem avaliação humana.

[Campanhas e interrupções](game-lab/jogabilidade-25.json) · [Contra-ataque no navegador](mobilidade-resposta.png) · [Como repetir](../testes/SIMULACOES.md#rodada-25--mobilidade-e-economia)

### O que o jogador encontra

- [x] **Mobilidade.** Avanço de Aço alcança até 46 unidades no primeiro grau, com recarga de 2,5 s. Tiro de Recuo afasta até 46 e recarrega em 4,5 s. Passagem de Cinza mantém a direção da mira e passa a 6, 5 e 4 s conforme o grau. As três técnicas existentes respeitam colisão e imobilização. Nenhuma nova tecla.
- [x] **Reação.** Menos lentidão durante o ataque. A esquiva nos últimos 0,22 s antes do impacto libera a recuperação de movimento e de vigor, sem renovar a arma. A janela para responder com ataque leve passou de 0,8 para 1,1 s. O HUD sinaliza X e +25%, com destaque no botão de toque.
- [x] **Fazenda e calendário.** A planta dormente sai da lista de rega e explica o custo de arrancá-la. A opção de conservar a planta permanece. Há sugestões na barreira e atalhos do diário para o calendário e, quando disponível, um pedido ativo. O cenário de rotação voltou a liberar dez canteiros e fechou o ano com 9.425 moedas nos dois mundos. As quatro passagens respeitaram os dias mínimos 29, 57, 85 e 113 no cenário preparado.
- [x] **Economia.** O valor base da flecha de madeira caiu de 2 para 1. A reserva inicial de 3.600 era uma decisão do simulador. A nova rota começa com a espada de ferro, o cajado de aprendiz ou a compra do arco básico. Cultiva durante o retorno com caixa baixo e usa a cama normal. Não há ouro gratuito.

### Campanhas com mobilidade contextual

| Classe | Semente | Decisão / pós-jogo | Recuos / lutas | Usos da técnica | Final |
|---|---:|---:|---:|---:|---|
| arqueiro | 192 | 310 / 313 | 145 / 669 | 28 | Usar |
| arqueiro | 441 | 278 / 281 | 151 / 671 | 32 | Usar |
| guerreiro | 192 | 300 / 302 | 73 / 749 | 372 | Proteger |
| guerreiro | 441 | 290 / 292 | 74 / 730 | 373 | Proteger |
| mago | 192 | 231 / 233 | 91 / 543 | 40 | Proteger |
| mago | 441 | 222 / 224 | 98 / 512 | 43 | Proteger |

As seis rotas concluíram 21 missões, chegaram ao 101 e abriram o diário no pós-jogo, sem derrotas. O piloto recua cedo. A amostra final cobre Proteger e Usar. Selar ficou fora desse recorte.

**Falha reproduzida e corrigida.** O mago 192 parou no 95 por falta de material. A conversa com Nymirian passou a orientar a busca pelas placas e o piloto segue nomes completos quando precisa de material. Descartei da comparação uma tentativa que confundiu “Vazio” com parte de outro nome. Na confirmação, a sequência até o 94 foi idêntica à da falha. O mago venceu o cavaleiro no 95 e terminou no dia 231.

### Próximos checkpoints

- [ ] **Alta · Arqueiro.** Recuou em 296 de 1.340 lutas (22,1%), contra 147 de 1.479 do guerreiro (9,9%) e 189 de 1.055 do mago (17,9%). Foram 276 recuos por vida e dois por falta de flechas. Comparar o espaço para escapar e o tempo para voltar a atirar antes de reduzir outro preço. O arqueiro ainda cultivou em 277 de 310 dias e 215 de 278, inclusive em dias com exploração.
- [ ] **Alta · Sensação de combate.** Jogar as três classes com teclado e toque. Verificar se dá para ler o ataque, escolher a direção, sair do perigo e acertar a resposta. No simulador, guardar o avanço para a oportunidade certa reduziu os recuos do guerreiro de 94 para 73 e de 83 para 74 em relação ao uso livre. A mudança foi menor no arqueiro, de 147 para 145 e de 156 para 151.
- [ ] **Média · Esperas.** Verificar com jogadores se encontram atividades pela agenda e pelos pedidos sem ajuda. O navegador confirmou a orientação de dormência e o acesso ao calendário em tela estreita, além da indicação temporária de contra-ataque no desktop. As campanhas integrais rodaram no simulador.

A comparação com o controle de 192 combina mudanças de equipamento, economia, combate e decisões do piloto. O início no dia 62 era efeito da estratégia de poupança. A comparação entre uso livre e contextual mantém as mesmas regras de combate.

## Rodada 24 · Auditoria de jogabilidade e diversão

**Etapa 2 concluída no simulador web.** O perfil misto chegou à Água só um ou dois dias depois do explorador, com mais dinheiro e três pedidos pessoais concluídos. O risco para quem prefere explorar é passar boa parte de Semeio voltando à mesma barreira. Mais tarde, o problema passa a ser a frequência das retiradas em combates comuns.

[Dados por semente, perfil e trecho](game-lab/auditoria-jogabilidade-24.json) · [Reprodução e limites](../testes/SIMULACOES.md#rodada-24--auditoria-de-jogabilidade)

### Primeiros 42 dias · sementes 192 / 441

| Rotina | Entradas na mina | Maior andar | Dia da Água | Missões / pedidos pessoais | Ouro ao acordar no dia 43 |
|---|---:|---:|---:|---:|---:|
| Mista | 18 | 25 / 24 | 32 / 32 | 6 / 3 | 1.156 / 1.178 |
| Mista com mineração direcionada | 18 | 29 / 24 | 30 / 32 | 7 ou 6 / 3 | 1.089 / 1.015 |
| Exploradora | 42 | 25 / 25 | 30 / 31 | 6 / 0 | 654 / 650 |
| Altruísta | 1 | 1 / 1 | — | 3 / 5 | 1.023 / 1.053 |
| Oportunista | 1 | 1 / 1 | — | 3 / 1 | 2.119 / 2.149 |

- **Exploração e tempo.** O explorador chegou ao 19 nos dias 11 e 10. Ao tentar descer, recebeu 16 e 17 avisos da espera até o dia 29. O misto chegou nos dias 27 e 23 e recebeu um e dois avisos. As duas rotinas menos voltadas à mina só descem no quarto dia por decisão do roteiro. Sua permanência na terceira missão não demonstra bloqueio.
- **Mineração e progressão.** Com a picareta melhorada no dia 6, o misto entregou a prata no dia 41 em 192. Em 441, ainda estava no 24 no dia 42. Estender a mesma partida simulada até 56 dias, reproduzindo os 42 primeiros, confirmou a entrega no 48. O roteiro normal limita a exploração ao 25 e não busca o minério. A diferença entre variantes inclui essa mudança de rota.
- **Fazenda e comércio.** Em 112 dias, saldo de 19.644 na fazenda diversificada com oito obras e quatro animais, 10.229 na rota caótica com galinheiro e 3.205 na comercial, iguais entre sementes. A última parou de produzir renda após o dia 29. Em ambas, remover as dez bagas de cristal dormentes no dia 30 e deixar a rotina replantar elevou o saldo a 9.425. É uma comparação de manejo. Não justifica aumentar preços nem prova que o jogador encontre o comando. Sem estufa, o roteiro comercial não planta no Gelo.

### Campanha integrada · do prólogo ao pós-jogo

Duas campanhas livres de guerreiro equilibrado repetiram os dias e escolhas da 23C, com 21 missões, 101 andares, 11 registros, Pip vivo e recarga no pós-jogo. A mesma estratégia automatizou 60 dias de cultivo antes da primeira expedição, comprou equipamento e continuou vendendo materiais. Não voltou a acionar o financiamento agrícola. Esse preparo impede usar as campanhas para estimar quanto um iniciante precisa cultivar. Os dias de integração da Água acima pertencem ao cenário curto.

| Medida | 192 | 441 |
|---|---:|---:|
| Encontros / recuos / derrotas | 760 / 82 / 0 | 734 / 77 / 0 |
| Recuos por vida / limite do simulador / arma | 77 / 3 / 2 | 68 / 4 / 5 |
| Recuos entre 70 e 90 | 47 de 248 | 37 de 222 |
| Recuos entre 84 e 86 | 9 de 34 | 13 de 41 |
| Saldo no 75 / 90 / fim | 1.246 / 1.943 / 4.889 | 4.224 / 8.858 / 12.842 |
| Final / dia da decisão / pós-jogo | Usar / 370 / 372 | Proteger / 353 / 355 |

**Combate e economia.** Entre 70 e 90, a vida disparou 82 dos 84 recuos. Entre 84 e 86, todos os 22 ocorreram contra inimigos comuns, abaixo do limite de 38% de vida do piloto e com menos de dois pontos de vigor. É uma associação. Para separar dano, defesa e exaustão, comparar a mesma luta com uma variável por vez. Entre 70 e 83, vendas menos gastos nas visitas de preparo somaram −4.125 e +1.735. O saldo inclui venda de espólios, reparos, aprimoramentos e compras. Evitar alterar preços globais com apenas duas sementes.

### Próximos checkpoints

- [x] **P0 · Continuidade.** O controle que ignorava as cenas travou os perfis de exploração no 19. Com as cenas do jogo e as mesmas rotinas, as seis tentativas de exploração e perfil misto integraram a Água. Nenhum bloqueio de campanha reproduzido nesses percursos.
- [ ] **P1 · Primeiro teste humano.** Observar sem instruções o primeiro retorno ao 19 e a chegada de Brasa. Registrar a próxima atividade escolhida, a leitura do requisito de estação e se o jogador entende como liberar os canteiros. Preservar o mínimo de uma estação por ato.
- [ ] **P1 · Combate.** Repetir 84–86 com controle manual, arqueiro e mago. Medir recuos por encontro, dano recebido, poções consumidas e se há oportunidade perceptível de recuperar o fôlego. Verificar também o tempo de volta à ação.
- [ ] **P1 · Economia.** Comparar uma campanha com renda distribuída ao longo das estações e a reserva inicial do piloto. Medir quantos dias o jogador dedica exclusivamente a pagar o retorno à mina e quando deixa de ter motivo para cultivar.
- [ ] **P2 · Adiar.** Novos sistemas, mais conteúdo e ajustes globais de preços ou vigor. Diversão, tensão e vontade de continuar dependem de observação humana.

## Rodada 23 · Desgaste e revelações

[Referência 22B](game-lab/descoberta-22b.json) · [Bloqueio 23A](game-lab/descoberta-23a.json) · [Recuperação gradual 23B](game-lab/descoberta-23b.json) · [Recuperação localizada 23C](game-lab/descoberta-23c.json) · [Protocolo](../testes/SIMULACOES.md#rodada-23--desgaste-e-revelações)

### O que mudou

- [x] **P0 · Julgamento.** Na primeira tentativa, adiar a guarda de Corvus impediu a entrega de A página retirada nas duas sementes. O julgamento agora confirma a guarda e a validade da escritura no próprio 75. A revelação de Mara continua depois da maca. As três entregas ainda podem ocorrer no mesmo dia.
- [x] **P1 · Consequências.** No 76, o jogador recebe o retorno de Mara ou de Tovin, conforme a decisão sobre o livro. O ensaio no 77 precede a leitura dos reflexos por Thalindra no 79. Quem conclui a Litania antes recupera os relatos obrigatórios na ordem correta. A mudança separa momentos de exploração sem impor espera no calendário.
- [x] **P1 · Savra e o Peregrino.** Savra informa cada mudança de preparo uma vez, com as tarefas ainda disponíveis no diário. O Peregrino mantinha o texto fixo da abertura sobre as falas escolhidas. A tela agora acompanha o histórico e mantém as perguntas sobre a cidade e o viajante.
- [x] **P1 · Vigor localizado.** Mantida a versão 23C. A recuperação extra atua abaixo de meio vigor, chega a 5 pontos por segundo adicionais na reserva vazia antes dos modificadores e cessa na metade. Só se aplica ao 73 e ao 89. Custos, dano, inimigos, recompensas e chefes permaneceram iguais.

### Playtest livre · mesmas sementes, mesmo piloto

| Indicador de 22B para 23C | 192 | 441 |
|---|---:|---:|
| Recuos no 73 | 7 → 0 | 4 → 1 |
| Recuos no 89 | 5 → 4 | 5 → 4 |
| Recuos no 73 ou 89 com menos de 2 de vigor | 10 → 3 | 8 → 4 |
| Recuos entre 70 e 90 | 43 → 47 | 30 → 37 |
| Dias entre a curva e a entrega do Arauto | 111 → 115 | 99 → 99 |
| Maior pausa entre cenas ou entregas nesse trecho | 19 → 20 dias | 24 → 23 dias |
| Repetições / conversas de Savra | 5/20 → 1/15 | 6/22 → 1/22 |
| Repetições / conversas do Peregrino | 3/4 → 0/8 | 5/6 → 0/5 |
| Repetições / conversas do elenco | 42/335 → 35/335 | 33/313 → 24/322 |
| Registros guardados | 10 → 11 | 10 → 11 |
| Escolha da Fonte | selar → usar | usar → proteger |
| Dia da escolha / pós-jogo | 365 / 367 → 370 / 372 | 353 / 356 → 353 / 355 |

**Resultado.** Em 23C, as duas viagens concluíram 21 missões e 101 andares, com Pip vivo na recarga e pós-jogo concluído. A fala de cabeceira de Savra apareceu uma única vez por partida. Nenhuma saudação repetida nas 13 visitas ao Peregrino. A resposta das famílias chegou no 76 no mesmo dia da guarda em ambas. A leitura dos reflexos veio 22 e 19 dias depois, respectivamente.

**Comparação.** A versão gradual 23B também levou os recuos nos dois andares de 21 a 9. Entre 70 e 90 somou 77 recuos e consumiu 131 e 102 dias. Em 192, o piloto financiou o retorno ao chefe do 75 com 19 dias de cultivo. Preferimos 23C pela intervenção restrita e pelo tempo de travessia mais próximo da referência. O piloto toma decisões diferentes à medida que a partida muda. Os finais e registros encontrados não são efeitos garantidos do ajuste.

- [ ] **P1 · Ritmo geral parcial.** De 22B para 23C os recuos caíram de 14 para 6 no trecho 72–74, ficaram em 18 no 88–90 e subiram de 73 para 84 no conjunto 70–90. Investigar 84–86 antes de ampliar o bônus. Separar falta de vida, equipamento e vigor. Duas sementes não estabelecem a dificuldade típica.
- [x] **Validações.** 40 percursos com 120 decisões finais, vida social com recarga de Savra e três visitas ao Peregrino, revisão do risco no navegador em 23B e campanhas no simulador. A experiência humana de ritmo continua pendente.

## Rodada 22 · Orientação, resgate e ritmo

**Duas campanhas livres concluíram 21 missões, atravessaram os 101 andares e chegaram ao pós-jogo com Pip vivo.** O piloto seguiu as pistas de Hund e Sael sem alteração na política de leitura. As duas escolhas finais divergiram. A amostra cobre dois mundos e não mede como uma pessoa interpreta as pistas.

[Referência 21B](game-lab/descoberta-21b.json) · [Parada no 95 em 22A](game-lab/descoberta-22a.json) · [Campanhas 22B](game-lab/descoberta-22b.json) · [Reprodução](../testes/SIMULACOES.md#rodada-22--orientação-resgate-e-ritmo)

| Indicador de 21B para 22B | Semente 192 | Semente 441 |
|---|---:|---:|
| Pip no save final | morreu → viveu | morreu → viveu |
| Escolha da Fonte | usar → selar | usar → usar |
| Dia da escolha / pós-jogo | 365 / 369 → 365 / 367 | 358 / 362 → 353 / 356 |
| Moradores com conversa | 27 → 27 | 26 → 26 |
| Repetições literais / conversas | 73/349 → 42/335 | 74/338 → 33/313 |
| Resposta genérica do cabo / socorros | 64/67 → 0/67 | 45/48 → 0/48 |
| Maior intervalo entre cenas ou entregas do 70 ao 90 | 38 → 19 dias | 46 → 24 dias |
| Dias da curva no 70 até a entrega do Arauto no 90 | 111 → 111 | 105 → 99 |

- [x] **P0 · Missões.** Nos recortes do 19 e 49, a barreira indica Registros Perdidos e O Visitante Velado. O diário aponta a venda de pedra no Arquivo, identifica Vaelrion e orienta o retorno à escada. O piloto já sabia procurar ofertas e voltar a marcos em 21B. Esses recortes isolam o novo aviso.
- [x] **P0 · Pip.** Savra distingue qual ajuda falta. O diário associa Sael aos carimbos de Nela. Em 22A ambos prepararam a maré e a roda, mas pararam com 18 entregas no 95. “Válvula pronta” não indicava a função da peça. Com “válvula pronta para isolar o ramal”, os dois escolheram o isolamento, nos dias 342 e 331. O risco, o retorno ao preparo e a confirmação permanecem disponíveis.
- [x] **P1 · Conversas.** Eiran, Sael, Hund e Gruta ganharam 12 histórias em duas visitas. Repetições da mesma fala pelo mesmo morador caíram de 147/687 (21,4%) para 75/648 (11,6%). Parte da diferença vem de visitas que deixaram de ser necessárias. Nos 115 socorros, 107 retornos foram contadores. Eles não entram como falas novas.
- [x] **P1 · Ritmo.** O fio no 73, a respiração no 77, a segunda voz no 82 e os canos no 87 apareceram em ambos os percursos. As cenas têm janelas de descoberta e não se acumulam para quem pula o trecho. O espaçamento melhorou sem mudar vigor, inimigos ou requisitos.
- [ ] **P1 · Ainda medir com jogadores.** Os recuos entre 70 e 90 somaram 43 e 30. A maior espera ocorreu do 73 ao 75 em 192 e do 82 ao 87 em 441. Conferir se o combate e a concentração de entregas no 75 cansam. Savra repetiu a mesma fala de cabeceira cinco e seis vezes. O Peregrino repetiu a apresentação em 441. As duas campanhas guardaram 10/11 registros. Faltou a inscrição do Arco em 192 e a ata em 441.

**Validação.** 40 percursos com recarga e 120 decisões finais, vida social e diário em navegador a 412 × 780 passaram. A validação do navegador usa estados preparados. O percurso integral usa o simulador, que automatiza economia inicial, deslocamento, combate e confirmação. A leitura por palavras em comum não avalia emoção nem entendimento humano. A rodada 21 abaixo permanece como histórico.

## Rodada 21 · Descoberta sem roteiro de respostas

**Duas tentativas iniciais pararam. Duas campanhas novas chegaram do prólogo ao pós-jogo** depois de ampliar a capacidade de busca do piloto. Em ambas, ele concluiu as 21 missões, atravessou os 101 andares, viu a inscrição do Arco e tomou a decisão final sem receber o veredito ou o final de antemão. Os saves foram recarregados depois da escolha e do encontro com Ithryndor. Só o simulador e a documentação mudaram.

[Primeiras tentativas](game-lab/descoberta-21a.json) · [Campanhas e contraste de Sael](game-lab/descoberta-21b.json) · [Reprodução](../testes/SIMULACOES.md#rodada-21--descoberta-sem-roteiro)

| Indicador | Semente 192 | Semente 441 |
|---|---:|---:|
| Dia da escolha / desfecho | 365 / 369 | 358 / 362 |
| Registros guardados antes da escolha | 10 de 11 | 10 de 11 |
| Moradores com conversa registrada | 27 | 26 |
| Conversas livres / moradores distintos nelas | 86 / 19 | 81 / 19 |
| Visitas por convite / anfitriões distintos | 83 / 23 | 83 / 21 |
| Conversas totais / repetições literais | 349 / 73 | 338 / 74 |
| Socorros / vezes em que apareceu a mesma resposta genérica | 67 / 64 | 48 / 45 |
| Dias entre a pista da roda e a revelação de Mara | 35 | 26 |
| Dias entre a Litania e a derrota do Arauto | 38 | 46 |

### O que o piloto conseguiu descobrir

- **Estante e visitante.** A primeira tentativa de 192 parou no 19 com a entrega de pedra pendente. A de 441 parou no 49 com a audiência do 25 pendente. O aviso do portão citava uma missão posterior à pendência real nas duas. O segundo piloto consultou ofertas pelo nome e marcos pelo número do diário. Nas duas partidas, comprou cinco pedras no Arquivo e voltou do 30 ao 25. A reserva de materiais também mudou. A comparação não isola uma causa única.
- **Investigação.** Encontrou as três páginas, ouviu as audiências, recuperou os três versos e reconheceu a ação da Câmara. Escolheu separar as provas com Tovin e usar a Fonte nas duas sementes. Viu a inscrição do Arco no 100 e escolheu seguir sem copiar nas duas. O único registro ausente foi a cópia da inscrição. Em ambos os pós-jogos houve três entradas na arena. O destino da primeira encomenda foi diferente.
- **Crise.** O piloto abordou Sael nove vezes por indicação do diário em cada viagem. Preparou a roda com Hund e deixou a maré pendente. Savra avisou sobre o risco antes da autorização. O piloto confirma entregas habilitadas e não reconsidera avisos. Pip morreu nas duas partidas. Isso mede uma limitação do seletor e um possível problema de orientação. Não estima a frequência dessa perda entre jogadores.
- **Contraste.** Em dois estados preparados, com a mesma lista de assuntos, “cartas e marés” não levou o seletor a “Conferir os carimbos de Nela”. Mudando só o texto entregue ao seletor para “carimbos de Nela e marés”, ele selecionou a fala e o jogo confirmou a maré nos dois casos. Não foi uma terceira campanha nem uma alteração publicada.
- **Ritmo.** O intervalo inicial de 70 / 69 dias entre marcos inclui 60 dias do plano de poupança do simulador. Os intervalos acima medem cenas principais e entregas. Não incluem anotações que podem ser lidas no diário. As três entregas do 75 ainda ocorreram no mesmo dia em cada percurso. A volta ao diário permitiu adiar a Câmara, mas o piloto decidiu de imediato.
- **Vida social.** Houve 147 repetições em 687 conversas, cerca de 21%. Contagem por personagem e fala idêntica dentro de cada partida, incluindo retornos pedidos pelo diário. As falas dos servos são outra contagem. A política aceita convites disponíveis, consulta o calendário e escolhe um morador disponível nos dias livres. Esses números medem exposição e variedade. Não demonstram preferência, compreensão ou apego.

### Prioridades após o playtest

- [ ] **P1 · Orientação.** Aproximar o vocabulário de Sael e do diário. Testar com alguém que desconheça a consequência. No portão, apontar também o primeiro objetivo incompleto.
- [ ] **P1 · Repetição.** Rever a confirmação de resgates sucessivos. A mesma frase apareceu 109 vezes em 115 socorros. Avaliar a concentração de visitas e falas antes de escrever mais diálogos.
- [ ] **P1 · Ritmo.** Observar o trecho 80–90 com alguém que possa alternar exploração e vida na cidade. Conferir se os lembretes do diário bastam e se há espaço para assimilar a decisão de Mara.
- [ ] **N19 · Aceite humano em aberto.** O piloto fez o percurso integral de decisões narrativas por texto e ações visíveis. O Game Lab automatizou deslocamento, disponibilidade de personagens, economia, calendário, progressão, coleta e combate. O ensaio não mede navegação manual, compreensão de subtexto, reação a spoilers nem envolvimento emocional. Um único guerreiro equilibrado por semente e um único final observado. As três ramificações controladas continuam documentadas na rodada 20.

## Rodada 20 · N13 a N20

**Seis campanhas terminaram as 21 missões. Os 18 desfechos passaram na recarga.** No trecho entre Dário e a Câmara, o maior intervalo observado entre cenas da investigação caiu de 68 para 21 dias de jogo. A curva de entregas e os valores anunciados permaneceram iguais aos da rodada 19. O piloto pode decidir no mesmo dia ou fechar o diário e voltar depois.

[Revisão das 21 missões](N13-N20.md) · [Resultados por perfil](game-lab/campanhas-20.json) · [Como reproduzir](../testes/SIMULACOES.md#rodada-20--n13-a-n20)

| Frente | Resultado e limite |
|---|---|
| N13 · Missões | 21 entregas em ordem por campanha. 4.400 moedas anunciadas em cada uma. Diário conferido nos três finais. Corrigidas instruções de itens, socorro e locais. |
| N14 · Ritmo | Fita no 65, curva no 70, revelação no 75. O diário retoma pistas na busca da Memória e o ensaio no caminho do Arauto. A Câmara exige uma ação consciente após a confissão. |
| N15 · Vínculos | 72 registros revisados. As direções que podem mudar passaram de 9 a 13. Tovin, Savra, Velorin e Pip reagem conforme o que vivenciaram. |
| N16 · Revelações | Passagem direta e caminho com pistas em 40 percursos. Identidade protegida nas pistas intermediárias. Ordem da prova, livro, inscrição e chamado conferida nas seis campanhas. |
| N17 · Perdas | Os dois destinos de Pip alteram a conversa com Gruta. Corrigidos três registros indevidos de ações de ausentes. Testadas as recargas e as conversas tardias. |
| N18 · Pedidos | 80 cenas pessoais e 162 escolhas executadas por ações do jogo, com objetivos preparados. Conferida a escolha gravada e bloqueada a repetição imediata. |
| N19 · Descoberta | O piloto escolheu pelo texto nos três edifícios, nas três audiências e na retomada da Câmara. Sem empate nesses recortes. Faltam percurso integral sem roteiro e leitura humana. |
| N20 · Campanhas | Guerreiro equilibrado nas sementes 192 e 441. Três perfis, cada um ramificado em Proteger, Selar e Usar. Zero derrotas antes da decisão. |

| Perfil | Dia da Fonte 192 / 441 | Registros antes de decidir | Visitas por convite | Finais recarregados |
|---|---:|---:|---:|---:|
| Altruísta | 372 / 328 | 11 / 11 | 78 / 67 | 6 de 6 |
| Oportunista | 369 / 331 | 11 / 10 | 0 / 0 | 6 de 6 |
| Misto | 372 / 328 | 11 / 11 | 39 / 34 | 6 de 6 |

**Leitura dos números** · O simulador passou a verificar as cenas ao entrar no setor. Na rodada anterior, algumas só eram anotadas na volta à cidade. No 75 as sete cenas ainda podem cair no mesmo dia, mas a fita, a confissão, a decisão e a entrega a Mara passaram a ter momentos de interação separados. A campanha automatizada conhece os destinos e abrevia deslocamentos. Os recortes por texto usam um seletor separado. O teste do Chrome cobriu a pausa e a retomada em tela estreita, a Fonte e os finais com partidas preparadas.

### Próximo aceite

- [ ] **P1 · Primeira experiência.** Observar uma pessoa sem instruções até o julgamento. Registrar o que deduziu antes do 75, se identificou o custo do sigilo ou da publicação e se conseguiu voltar à Câmara. O maior intervalo observado ainda é de três semanas.
- [ ] **P1 · Ritmo e emoção.** Verificar se há tempo para absorver a revelação sobre Lina e reconhecer as consequências de Pip sem ajuda. A conclusão técnica não mede envolvimento.
- [ ] **P1 · Combate.** Mantida a pendência da rodada 19 para arqueiro, mago e controle manual. Filhos continuam congelados. Sem validação Unity nesta rodada.

## Rodada 19 · Vigor, preparação e finais

**As seis campanhas concluíram as 21 missões. Os 18 desfechos passaram na recarga.** Em todas as partidas houve menos recuos após o 75 e no próprio andar 100. A rota Usar preservou o confronto em quatro fases e exigiu duas ou três entradas. O combate acumulado até a decisão ficou 4,2% mais longo.

[Resultados finais](game-lab/campanhas-19.json) · [Ensaio intermediário](game-lab/campanhas-19a.json) · [Referência](game-lab/campanhas-18.json) · [Reprodução](../testes/SIMULACOES.md#rodada-19--vigor-e-finais)

### Comparação com a rodada 18

As setas mostram referência → versão atual. Recuos e dias contam do fim do 75 à decisão. A última coluna conta entradas na arena após escolher Usar.

| Perfil | Semente | Recuos após 75 | Desses, no 100 | Dias após 75 | Usar |
|---|---:|---:|---:|---:|---:|
| Altruísta | 192 | 67 → 58 | 9 → 4 | 130 → 121 | 2 → 2 |
| Oportunista | 192 | 67 → 54 | 9 → 6 | 130 → 118 | 2 → 2 |
| Misto | 192 | 67 → 58 | 9 → 4 | 130 → 121 | 2 → 2 |
| Altruísta | 441 | 73 → 53 | 12 → 9 | 111 → 99 | 11 → 3 |
| Oportunista | 441 | 58 → 51 | 9 → 7 | 107 → 103 | 8 → 2 |
| Misto | 441 | 73 → 53 | 12 → 9 | 111 → 99 | 11 → 3 |

- [x] **Vigor.** A recuperação adicional começa abaixo de meio vigor e cresce gradualmente do 76 ao 100. Os recuos caíram de 405 para 327. Aqueles com vigor zerado caíram de 278 para 203. O valor na saída não identifica sozinho a causa do recuo.
- [x] **Preparação.** A escada do 99 avisa sobre a névoa antes da descida. Mantivemos preços, rotina de compras, restrições de cura e recuperação da fase do Ancião ao dormir. Dias de cultivo para financiar a exploração após o 75 caíram de 82 para 57, todos na semente 192. Poções usadas desde o início até a escolha caíram de 2.093 para 1.995. As seis rotas completaram seis tarefas de festival cada.
- [x] **Andar 100.** Mais intervalo entre ataques, menos pressão dos especiais e menor dano dos comuns. O primeiro ensaio reduziu os recuos de 60 para 48, mas o oportunista da 441 piorou. O segundo reduziu a resistência das escamas fora da preparação do salto e o dano dos comuns. Os diários dos dois ensaios coincidiram até o 99. Resultado final de 39 recuos, dos quais 22 contra o Ancião, antes 30. Os 1.814 PV e as três fases foram preservados.
- [x] **Finais.** Proteger resolve pela aliança sem luta. Selar manteve um duelo cerimonial de uma entrada. Usar leva Ithryndor para perto do local do Arquivista derrotado, com 2.604 PV em vez de 3.340. Todas as lutas completas chegaram à fase quatro e mantiveram o dano ao voltar à arena. As entradas caíram de 36 para 14 somadas as seis partidas.

### O que ainda exige avaliação

- [ ] **P1 · Ritmo percebido.** O calendário caiu de 719 para 661 dias após o 75. O combate simulado subiu de 13.022 para 13.570 segundos, cerca de 91 segundos a mais por campanha. Avaliar se as lutas mais longas compensam as interrupções evitadas. Na 441, altruísta e misto ainda recuam cinco vezes contra o Ancião.
- [ ] **P1 · Outras classes e controle manual.** Conferir arqueiro, mago e a leitura dos ataques com jogadores. Em cinco das seis rotas Usar, a última entrada durou no máximo quatro segundos. Observar se esse retorno curto prejudica o desfecho.

**Evidência** · Guerreiro equilibrado, duas sementes e três perfis sociais. Cada ensaio partiu de seis jogos novos, com três ramos por decisão. Marcos idênticos à rodada 18 até o 75 e nenhuma derrota antes da escolha. A inscrição apareceu nas seis jornadas. O simulador abrevia deslocamentos. Foram 40 percursos curtos e 120 decisões. O Chrome conferiu o aviso em 390 px, a Fonte, a recarga e os finais com estados preparados. Campanhas completas apenas no simulador do protótipo. Diários locais em `Library/rotas19` e `Library/rotas19b`.

## Rodada 18 · Inscrição do Arco e reta final

**6 de 6 campanhas concluíram as 21 missões e viram a inscrição completa antes da escolha.** Os três finais de cada partida passaram na recarga. Do 76 até a decisão, os recuos caíram 21% e o tempo de combate simulado caiu 15%. O calendário avançou 7% menos nesse trecho.

[Dados por partida](game-lab/campanhas-18.json) · [Rodada anterior](game-lab/campanhas-17.json) · [Reprodução](../testes/SIMULACOES.md#rodada-18--inscrição-e-reta-final)

### Pistas e ritmo da história

- [x] **Arco.** Antes, a tranca dava uma pista curta e só 2 de 6 partidas consultavam o documento completo antes da decisão. Agora, após o Ancião no 100, o texto aparece na própria tranca. Copiar continua opcional. Quatro pilotos copiaram ali por roteiro. O oportunista da semente 441 consultou o Arquivo antes da decisão. Na 192 ele seguiu com 10 de 11 registros e conseguiu guardar o último em cópias dos três pós-jogos. Ver o texto e registrar a descoberta são medidas diferentes.
- [x] **Último ato.** O simulador conferiu onze marcos da história, da escritura ao chamado da Esperança. No 101, quatro cenas após Cindrathel e cinco ou seis após o Arquivista, conforme o resgate. A luta separa os blocos. A recarga preservou a pausa. O piloto agora verifica as cenas dentro da mina, como o navegador.
- [x] **Dificuldade.** A parcela da defesa por profundidade para nos valores do nível 75 para inimigos comuns e elites. PV, ataque, minichefes e chefes mantêm as regras anteriores. Os marcos até o 75 foram idênticos em cada comparação.

### Comparação com a rodada 17

Cada seta vai da rodada 17 para a 18. Recuos e dias contam do fim do 75 à decisão. A última coluna mostra o dia da campanha.

| Perfil | Semente | Recuos | Dias após o 75 | Dia da Fonte |
|---|---:|---:|---:|---:|
| Altruísta | 192 | 81 → 67 | 137 → 130 | 388 → 381 |
| Oportunista | 192 | 75 → 67 | 131 → 130 | 382 → 381 |
| Misto | 192 | 81 → 67 | 137 → 130 | 388 → 381 |
| Altruísta | 441 | 93 → 73 | 127 → 111 | 356 → 340 |
| Oportunista | 441 | 90 → 58 | 115 → 107 | 343 → 335 |
| Misto | 441 | 93 → 73 | 127 → 111 | 356 → 340 |

Somadas as partidas, foram 513 → 405 recuos, 15.310 → 13.022 segundos de combate e 774 → 719 dias. Nenhuma derrota até a decisão em ambas as rodadas. Os recuos caíram em todas as faixas, sobretudo no 95–99 (92 → 59) e no 101 (41 → 16). A comparação inclui a mudança de ordem das cenas no piloto.

### Pendências prioritárias

- [ ] **P1 · Andar 100 e vigor.** Ainda houve 60 recuos só no 100. Dos 405 recuos após o 75, 278 terminaram com vigor zerado. Os dias de cultivo e remessas subiram de 57 para 82. Investigar o custo de preparação antes de reduzir mais a defesa. Na semente 192 os três perfis concluíram cinco tarefas de festival em vez de seis.
- [ ] **P1 · Rota de uso da Fonte.** Foram duas tentativas na 192 e 8 a 11 na 441, contra 8 a 11 nessa mesma semente antes. Verificar a diferença de preparo e a leitura da luta com outras classes.
- [ ] **P1 · Leitura humana.** Conferir se jogadores entendem o chamado sem abrir o Arquivo e se a pausa no 101 basta. A simulação mede exposição e sequência.

**Validação** · Guerreiro equilibrado, seis campanhas com três ramificações cada, 40 percursos de continuidade e 120 decisões no cenário curto. Chrome a 390 e 1160 px com estados preparados para inscrição, recarga, diário e finais. As campanhas completas e o combate foram simulados. Sem campanha manual ou validação Unity. Diários em `Library/rotas18`.

## Rodada 17 · Reencontros e prêmios da praça

**As seis campanhas completaram as 21 missões. Os 18 finais passaram na recarga.** Dentro de cada partida, nenhuma visita por convite repetiu o texto de conclusão. Na rodada 16, 141 de 243 visitas repetiam uma resposta anterior. Nesta rodada, foram 0 de 233. A soma considera cada partida separadamente.

[Dados da rodada 17](game-lab/campanhas-17.json) · [Referência da rodada 16](game-lab/campanhas-16.json) · [Reprodução no Game Lab](../testes/SIMULACOES.md#rodada-17--reencontros-e-barraca)

### O que mudou

- [x] **Convites.** Os 28 anfitriões ganharam 66 variações com uma lembrança correspondente para a conversa seguinte. A primeira visita mantém a cena original. As cartas seguem a fase da história. Recusar, perder ou remarcar um convite preserva a próxima cena. A rotação recomeça quando se esgotam as opções daquele morador.
- [x] **Festivais.** O jogador pode levar prato e presente ou enviar os dois ao baú. A barraca só entrega uma vez por dia, inclusive após recarregar. Se faltar espaço para o par no baú, a retirada na mochila continua disponível. As quantidades e os pagamentos das missões foram mantidos.
- [x] **Controle de estoque.** Os agentes preferiram o baú em todas as 152 retiradas. O relatório conferiu as quantidades antes da escolha e nos 18 saves finais. As transferências posteriores de pratos e presentes da mochila ao baú caíram de 182 para zero. As novas tentativas de coleta no pós-jogo por falta de espaço caíram de sete para zero.

### Comparação por partida

Cada par de valores segue a ordem **192 / 441**. A coluna de repetições conta respostas já vistas no mesmo save. Os números de convites excluem aniversários, visitas à barraca e encontros espontâneos.

| Perfil | Dia da Fonte | Visitas por convite | Repetições antes | Repetições agora | Envios ao baú | Registros antes da escolha |
|---|---:|---:|---:|---:|---:|---:|
| Altruísta | 388 / 356 | 81 / 74 | 53 / 53 | 0 / 0 | 26 / 25 | 10 / 11 |
| Oportunista | 382 / 343 | 0 / 0 | — | — | 26 / 24 | 10 / 10 |
| Misto | 388 / 356 | 41 / 37 | 18 / 17 | 0 / 0 | 26 / 25 | 10 / 11 |

O oportunista recusou 56 e 49 convites. Continuou a frequentar as festas e chegou aos três finais. Os três perfis concluíram seis tarefas de festival por partida. O percurso automatizado prioriza Véus e Vigília.

### Pendências

- [ ] **P1 · Inscrição do Arco.** Quatro das seis partidas chegaram à decisão sem essa pista, contra uma na rodada 16. Nas quatro, a leitura foi recuperada no Arquivo e persistiu nos três pós-jogos. Verificar como chamar atenção para a inscrição antes da escolha sem revelar a resposta. A diferença de datas entre as campanhas impede atribuir esse resultado apenas à mudança das recompensas.
- [ ] **P1 · Variedade percebida.** A medição compara o texto da conclusão. A atividade proposta e a carta ainda podem se repetir na mesma fase. Conferir com jogadores a frequência dos convites, a naturalidade das lembranças e a repetição após completar a rotação.
- [ ] **P2 · Espaço na fazenda.** Guardar todas as coleções ocupa 16 dos 24 tipos de item que cabem no baú inicial. O cenário verificou a alternativa de retirada com baú cheio. Observar o uso junto com ferramentas, colheitas e materiais.

**Validação** · Guerreiro equilibrado, mesmas sementes, perfis e rotina de exploração da rodada 16. Preferência pela entrega no baú nesta rodada. Seis campanhas novas, três ramos por decisão. O cenário anual percorreu 94 visitas com recarga e oito festivais. O cenário social conferiu 30 moradores, 72 ligações e a família de Sylveth. No Chrome, calendário, remarcação, conversa de Pip, inglês, barraca a 390 px e persistência dos dois prêmios. Percursos completos no simulador, sem aceite humano ou campanha Unity. Logs locais em `Library/rotas17`.

## Rodada 16 · Última missão e vida social em campanha

**6 campanhas com 21 entregas e 18 finais recarregados.** O jogador conseguiu avançar ao recusar todos os convites e ao tomar a decisão mais arriscada da Vida. O aceite humano continua em aberto.

[Resultados por partida, dia e origem das pistas](game-lab/campanhas-16.json) · [Reprodução no Game Lab](../testes/SIMULACOES.md#rodada-16--última-missão-e-perfis-sociais)

### P0 · Última missão corrigida

- [x] O simulador confirmou um final com o chamado pendente. O Chrome retomou o chamado após recarga, mas exibiu as três opções antes da entrega. O bloqueio completo foi reproduzido no simulador.
- [x] A Fonte agora exige a conclusão de Lembrança quebrada quando a missão está ativa. O atalho abre o diário. A escolha anterior de um save afetado fica preservada enquanto o chamado é retomado.
- [x] Game Lab com 40 trajetos e 120 decisões, incluindo integração antes e depois da entrega. No Chrome, recarga antes de responder, entrega pelo atalho, confirmação de Proteger, 21 missões concluídas e nova recarga. Os três epílogos foram conferidos em trechos preparados.
- [x] O save original da rodada 15 voltou no dia 443, recuperou as cenas e fechou as duas últimas missões sem repetir a escolha.

### Comparação antes da decisão

Cada par mostra as sementes **192 / 441**. As respostas distintas contam o texto recebido ao comparecer. Os aniversários e momentos de festival incluem repetições anuais. A conclusão de uma tarefa é medida separadamente da presença na festa.

| Perfil | Dia da Fonte | Registros de 11 | Convites aceitos | Visitas realizadas | Respostas distintas | Aniversários | Momentos de festival | Tarefas concluídas |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Altruísta | 386 / 392 | 11 / 11 | 81 / 83 | 81 / 81 | 28 / 28 | 92 / 93 | 24 / 25 | 6 / 6 |
| Oportunista | 417 / 363 | 11 / 10 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 25 / 23 | 7 / 6 |
| Misto | 386 / 392 | 11 / 11 | 41 / 42 | 41 / 40 | 23 / 23 | 92 / 93 | 24 / 25 | 6 / 6 |

**Consequências observadas, com spoilers**

- O altruísta priorizou a horta do templo, separou as provas com Tovin e preparou a válvula com Hund e Sael. O misto tentou dividir a água, acabou escolhendo a horta, publicou o livro e também salvou Pip. Os dois chegaram à Fonte no mesmo dia e com o mesmo saldo em cada semente.
- O oportunista direcionou a calha às mudas de Sylveth, publicou o livro e seguiu com a descarga imediata após o aviso de Savra. Pip não sobreviveu. Foram 65 / 54 recusas de convites e 13 moradores com afinidade, frente a 28 nos outros perfis. Houve uma derrota em 192. As três escolhas finais permaneceram disponíveis.
- A pista de Alihana foi observada na Fonte no dia 84 pelo altruísta e pelo misto. O oportunista a encontrou no Arquivo nos dias 195 / 165. Na semente 441, faltou a inscrição do Arco antes da escolha. Em cópias dos três finais, o Arquivo permitiu a leitura no dia 366 após Proteger ou Selar e no dia 374 após Usar. O registro persistiu na recarga.
- O agente completou Véus e Vigília. Faltam percursos dedicados às demais tarefas. Inscrever-se sem cumprir o objetivo não demonstra dificuldade excessiva do festival.

### Prioridades de fechamento

- [ ] **P1 · Convites.** Em cada campanha altruísta, 53 das 81 respostas repetiram texto. Priorizar variação após a primeira visita, levando em conta o ato e decisões recentes, antes de aumentar a frequência.
- [ ] **P1 · Descoberta e liberdade.** Conferir sem roteiro se a pista do Arco chega a tempo, se o jogador reconhece a repercussão da calha e se entende o risco da descarga. Os critérios 03, 11 e 12 ainda precisam dessa avaliação.
- [ ] **P1 · Espaço e ritmo.** Pratos e presentes acumularam na mochila. O agente passou a guardar lotes no baú e a retomar a ação após recusa. As três campanhas de 192 precisaram liberar espaço para receber Água Viva ou liga. A oportunista de 441 precisou fazer isso pelas sementes. Recarga, nova tentativa no dia e limite diário conferidos. Avaliar a frequência das idas ao baú pelos controles normais.

**Limites** · Guerreiro equilibrado e mesmas sementes da rodada 15. O agente conhece a agenda, posiciona o herói e procura registros. Os perfis são estratégias definidas, sem estimativa da frequência entre pessoas. Cinco partidas seguiram sem retomada. O oportunista de 441 continuou do próprio save do andar 95 após lotação na barraca e perda de referência do simulador. Cada save de decisão gerou três ramos com o equipamento da partida. Repetições técnicas foram excluídas. Logs locais em `Library/rotas16`. Sem campanha completa no navegador, mudança de balanceamento ou validação Unity.


## Rodada 15 · Do prólogo ao pós-jogo no simulador web

**10 de 10 campanhas fecharam o diário. Os 30 desfechos sobreviveram à recarga.** Para cada partida nova, o simulador percorreu as cinco cenas da abertura, leu a carta no dia 1, passou pelos 101 andares e obteve os quatro fragmentos. A partir de cada save anterior à escolha, percorreu os três finais até resolver Ithryndor. Cada recarga final confirmou as 21 missões, os guardiões, a escolha, a moradia de Dário, o dia e o saldo.

[Dados por partida e final](game-lab/campanhas-15.json) · [Como repetir](../testes/SIMULACOES.md#rodada-15--do-prólogo-ao-pós-jogo-no-protótipo)

### Ritmo por perfil

Cada par de valores segue a ordem **semente 192 / 441**. Cultivo conta só os dias de financiamento do agente. Recuos e combates são anteriores à decisão. A última coluna conta entradas no combate de Usar, incluindo a vitória.

| Perfil | Dia da decisão | Dias de cultivo | Recuos | Tentativas em Usar |
|---|---:|---:|---:|---:|
| Padrão | 399 / 331 | 108 / 60 | 119 / 102 | 2 / 9 |
| Iniciante | 418 / 327 | 145 / 60 | 105 / 95 | 2 / 8 |
| Explorador | 355 / 341 | 79 / 60 | 102 / 113 | 3 / 8 |
| Colecionador | 396 / 353 | 102 / 60 | 118 / 118 | 2 / 6 |
| Improvisador | 387 / 428 | 97 / 146 | 106 / 116 | 2 / 10 |

O explorador foi o mais rápido em 192. O iniciante passou de último em 192 a primeiro em 441. O improvisador precisou de 86 dias extras de cultivo em 441. Duas sementes mostram variação suficiente para evitar classificar um perfil como superior.

| Final | Resultado em dez partidas | Limite da verificação |
|---|---|---|
| Proteger | Aliança sem luta, Água Viva e sementes. | Falta observar a rega numa fazenda ativa. |
| Selar | Um duelo por partida, barreira de 30, ronda e relato na manhã seguinte. | A passagem ficou livre. Falta comparar cercar e sofrer dano com lavoura exposta. |
| Usar | Liga vendida por 80, corrupção +1. Combate resolvido em 2–3 entradas em 192 e 6–10 em 441. | A venda foi só da liga. Faltam as decisões de consentimento em percurso contínuo. |

Nos três ramos houve conselho, convite a Dário para morar na fazenda, bloqueio da segunda coleta no mesmo dia e recarga após o encontro. O pós-jogo observado durou de 2 a 11 dias. O agente dormiu e repôs recursos entre tentativas com o equipamento da partida. Nenhuma arena preparada.

### Checklist de fechamento

- [x] **04 e 05 · Evidência do simulador.** Todos passaram pelos marcos 20, 50, 75, 95, 100 e 101. O controle Proteger e a repetição desse ramo contam uma vez por partida. Os critérios globais continuam abertos para avaliação pelos controles normais.
- [ ] **P0 · Ordem da última missão.** O piloto padrão 192 no simulador antigo confirmou Proteger no dia 443 antes de responder ao chamado. Parou no 101 com Lembrança quebrada pendente. O novo percurso conclui essa missão antes de decidir. A ação da Fonte testa acesso e Esperança. A interface abre cenas automaticamente. Reproduzir no navegador, incluindo sair e recarregar antes do chamado, antes de concluir que um jogador pode travar.
- [ ] **P1 · Reduzir repetição onde ela for confirmada.** De 1.094 recuos em 7.182 combates, 822 ocorreram do 75 em diante e 727 terminaram com vigor zero. Esses grupos se sobrepõem. Nenhuma derrota na rota principal. Comparar recuperação e recuo com um jogador e repetir Ithryndor em 441. Vigor zerado no registro não prova o motivo do recuo.
- [ ] **P1 · Medir economia sem o plano de poupança.** As dez partidas reservaram 60 dias iniciais para juntar 3.600 moedas. Testar expedições intercaladas com a fazenda desde a primeira semana antes de mudar preços ou duração dos atos.
- [ ] **03, 11 e 12 · Lore e liberdade.** O eixo principal é concluível. Todos abriram o livro, libertaram três servos e seguiram as mesmas respostas principais. Cada partida registrou 48 encontros, nove moradores com afinidade e nenhuma participação pelo registro de eventos. O agente ignorou convites e não respondeu à visita do retorno à Fonte. Conferir descoberta sem roteiro, recusa, sigilo, reações tardias, calendário e rotas solidária e oportunista. Usar os vínculos existentes. Manter filhos congelados.

**Escopo da medição** · Base local af0462c3d com mudanças em andamento. Guerreiro equilibrado, espada de aço, reposição de poções e melhorias na ferraria. Variações de defesa, exploração, extração e estoque. O agente posiciona o personagem nos destinos e conhece os objetivos. Abertura sem renderização. Tempo de máquina de 225 a 293 segundos por campanha principal com processos concorrentes. Datas e segundos simulados de combate estão no arquivo de dados. Logs e saves locais em `Library/n12-r15`. Sem alteração de balanceamento, campanha Unity, localização integral ou aceite humano nesta rodada.

### Histórico da rodada 14 · N6–N12 no protótipo web · validação por trechos

[Fichas dos 30 moradores e mapa dos 72 vínculos](ELENCO-N6.md) · [Especificação e resultados](../../.specs/a_implementar/spec_n6_n12_vida_social_web.md) · [Reprodução no Game Lab](../testes/SIMULACOES.md)

| Frente | Resultado | Limite do recorte |
|---|---|---|
| N6 · Moradores | 30 fichas e uma resposta contextual acessível por morador no cenário preparado. | As 80 cenas e suas 162 alternativas são o inventário, sem alegação de que todas foram jogadas. |
| N7 · Relações | 72 vínculos dirigidos revisados. Nove direções têm mudanças condicionais. Escolhas privadas, ausentes e relações secretas têm filtros de reação. | Não se pressupõe reciprocidade. O almanaque só mostra mudanças em relações presenciadas. |
| N8 · Calendário | 67 momentos, 224 datas de convite e oito festivais com memória de participação. | Posição e relógio preparados. Datas de convite não equivalem a visitas realizadas. |
| N9 · Casais | 12 pares, 60 respostas para o livro e os finais, 36 recargas após o desfecho. Trabalho, sono, crise e ausência verificados. | A matriz dos pares começa com o vínculo preparado. Filhos continuam congelados. |
| N10 · Mundo | Arquivo, templo e Fonte. Onze registros, incluindo três observações lunares com recuperação em papel. | Conferir descoberta espontânea e entendimento com jogadores. |
| N11 · Ano seguinte | O mesmo festival considera participação anterior, fase e escolha da Fonte. Reações de parceiros e moradores respeitam as decisões. | Ano seguinte preparado. Não foram jogados dois anos contínuos. |
| N12 · Integração | Escolhas de Yael e Zrix, ausências, sigilo, retorno de conversas, noites lunares e recarga. Repetidos os 48 pós-jogos. | Campanhas pausadas na rodada 14 e retomadas na 15. Aceite humano e localização integral pendentes. |

**Meta da rodada 14** · Critérios 05, 11 e 12 em partida contínua. Verificar quando o jogador encontra cada pista, se reconhece quem soube das decisões e se consegue recusar um evento sem perder o caminho principal. As contagens desta tabela não se somam aos critérios globais.

### Rodada 13 · N5 implementado no protótipo · aceite da campanha contínua pendente

[Escopo e evidência N5](../../.specs/a_implementar/spec_n5_pos_jogo_web.md) · [Regras do pós-jogo](../epilogo.js) · [Cenário do Game Lab](../testes/lab/epilogo.cjs)

| Final | Consequência recorrente | Escolha opcional na Fonte | Ithryndor |
|---|---|---|---|
| Proteger | A guarda passa pelas casas. A praça rega o primeiro canteiro seco. Orlan preserva as lacunas de Iria. | Duas sementes de trigo por semana. Água Viva e mana por dia. | Aliança |
| Selar | Cartas e lembranças permanecem. O Arco fecha. Hund avisa da ronda semanal. Sem defesa, uma rega pode ser perdida. | Barreira e proteção contra a próxima armadilha. | Duelo cerimonial |
| Usar | O regulador rega até dois canteiros. A leitura pública de Mara requer autorização única, cancelável e válida no dia. Liora só registra recusa se consultada. | Liga com exposição à corrupção. A primeira encomenda permite recusar ou vender somente metal. | Desafio em quatro fases |

**Game Lab** · 16 estados de partida × 3 decisões = 48 pós-jogos com recarga. Inclui Pip ou Gruta, ausência de Liora, Dário na fazenda ou com Orlan, livro reservado ou público e as duas escoltas. Conferidos o benefício diário, a segunda ronda, a perda de uma rega sem perda da planta e o vencimento da permissão. Os três encontros de Ithryndor foram exercitados uma vez cada, separadamente. As lutas usaram barreira ampliada, reposição e arena isolada. Dificuldade normal em aberto.

**Navegador** · As três decisões foram confirmadas pelos botões da Fonte. Com o dia avançado pelo cenário, a recarga abriu as conversas e permitiu usar os benefícios. Proteger e Usar em 390 px, Selar em 1160 px. Sem aprovação visual humana.

**Próximo checkpoint 05** · Quando as campanhas forem retomadas, chegar à decisão pelos controles normais, comparar cópias e conferir risco, ritmo e clareza. Sem expansão familiar nem alteração dos totais de aceite.

### Rodada 12 · N2–N4 por trechos

[Especificação e limites](../../.specs/a_implementar/spec_n2_n3_n4_continuidade_web.md) · [Cenário do Game Lab](../testes/lab/continuidade.cjs) · [Cenário no navegador](../testes/ritmo-fonte-web.cjs)

| Trecho | Caminho jogável | Evidência da rodada |
|---|---|---|
| N2 | A carta, as bacias, a margem e a pergunta de Pip. | Queda antes do 5 e refluxo vivo sem nova incursão nem débito de ouro. Resposta e testemunha preservadas na recarga. |
| N3 | Registro, cripta, vigia, resposta de Dário e livro de Corvus. | Sem amizade de Yael ou depoimento de Tibbet. Entrega pública e reservada, custódia, duas conversas com Mara, zero a quatro resgates. |
| N4 | Preparação, descarga, contrapeso, Iria, Vaelrion e chamado. | Pip ou Gruta, Corvus escoltado ou Tovin, pausa ou chamado direto. Os três finais continuam disponíveis. |

**Medição** · 40 percursos preparados, cada um com três decisões finais a partir da mesma recarga. São 120 confirmações, não 120 campanhas. O cenário prepara itens, vitórias e parte do diário. O navegador confere a Fonte, o livro reservado após recarga e o chamado de Gruta a 390 px. A checagem de largura não substitui revisão artística.

**Próxima validação P0** · Percorrer os atos pelos controles normais quando as campanhas forem retomadas. Conferir ritmo de leitura, descoberta das pistas, voluntários da Vida, dano no 100 e dificuldade do 101. N5 cobre o dia seguinte. Filhos continuam congelados. Sem alteração dos totais globais de aceite.

### Histórico da rodada 11 · decisões anteriores à implementação

[Decisões definitivas de continuidade N1](../../docs/refinements/a_implementar/ref_n1_continuidade_cindars_hope.md) · [Enredo](../../docs/design/lore/ENREDO.md) · [Resumo por ato](../../docs/design/lore/RECAPITULACAO_ENREDO.md)

| Decisão de autoria | Diferença para a versão jogável | Entrega |
|---|---|---|
| Dário é o tio materno e a escritura continua válida. O jogador pode voltar vivo no 5. | Ligar a caneca, a primeira passagem e a pergunta de Pip sem exigir derrota. | N2 |
| Corvus responde pelo próprio ato. Publicidade das provas e escolta são escolhas independentes. | Substituir o julgamento de outro sacerdote, preservar negociação e transferir objetivos após a custódia. | N3 |
| Sethra retorna ao balcão após Memória. A prova do rito independe de Yael. | Integrar loja, cripta, voz de Lina e resposta viva de Dário ao diário. | N3 |
| Zero libertações permite vencer. A vigia do 60 antecede os servos e o Carcereiro pertence ao 100. | Atualizar sequência, objetivo, verificador e repercussões sem apagar encontros existentes. | N3–N4 |
| Vaelrion sobrevive e depõe. Nyx enfrenta a resposta da cidade. | Levar sobreviventes, ausências e sigilo ao 101. | N4 |
| Proteger traz prosperidade, Selar preserva memórias pessoais e Usar exige consentimento para escutas. | Verificar as três respostas de Ithryndor, custos e cotidiano posterior. | N5 |


### Diagnóstico de paridade · rodada 10, anterior às decisões N1

[Auditoria narrativa com spoilers, elenco e critérios de aceite](../../docs/validation/prototipo_paridade_narrativa_reconciliation_audit_matrix.md)

O quadro abaixo registra a versão jogável examinada antes de N1. A coluna de pendências descreve o trabalho identificado naquela rodada. Para as decisões atuais, consultar a rodada 11.

| Frente | O que já existe | O que falta para a paridade |
|---|---|---|
| 1 · Enredo | 21 missões, espera por estação, quatro fragmentos e resgate | Ligar primeiro retorno, vozes gravadas, investigação do templo e resposta final. |
| 2 · Antagonistas | Pistas pessoais, audiência de Vaelrion e combate do Arquivista | Entrada e revelação de Sethra, motivação do professor e decisão sobre Corvus. |
| 3 · Elenco | 80 cenas pessoais com 162 alternativas, mais escolhas de ofício | Conectar pistas opcionais à trama sem exigir amizade, casamento ou presença de quem se perdeu. |
| 4 · Mundo | Retorno, três luas, marcas e calendário | Mostrar os limites da Fonte e usar as luas para distinguir presença de gravação. Reconciliar guardiões. |
| 5 · Escolhas | Disputas, Memória, perdas e possibilidade de salvar ambos | A missão exige três servos libertados. O tratamento permite terminar com zero. Resolver também o julgamento e a resposta da cidade. |
| 6 · Finais | Três ramos já percorridos em sessões anteriores | Decidir o sentido de Selar e Usar, fechar a participação das testemunhas e conferir o dia seguinte. |

### Pendências narrativas ligadas aos critérios 03 a 05 e 11 a 12

São cinco etapas de trabalho dentro dos critérios de aceite existentes. Não somar novamente como testes ou calcular percentual de enredo pelo número de falas.

- [x] **N1 · P0 · Autoria.** Continuidade, limites de revelação, escolhas e consequências dos três finais consolidados na rodada 11.
- [x] **N2 · P0 · Implementação.** Primeira passagem e pergunta de Pip pelas duas rotas.
- [x] **N3 · P0 · Implementação.** Investigação e decisões independentes sobre os registros e a escolta.
- [x] **N4 · P0 · Implementação.** Chamado conforme as ausências, as respostas e os resgates.
- [ ] **N2–N4 · P0 · Aceite.** Validar a sequência sem saltos e revisar o ritmo no navegador.
- [x] **N5 · P1 · Implementação e cenários.** Três pós-jogos com efeitos recorrentes, testemunhas, escolhas opcionais e recarga. O aceite contínuo permanece no item 05.

### Fechamento funcional · base da rodada 9

[Auditoria por sistema e evidências](../../docs/validation/prototipo_fechamento_reconciliation_audit_matrix.md) · [Extrato dos 20 saves](game-lab/fase-3c/alcance.csv) · [Como reproduzir as simulações](../testes/SIMULACOES.md)

| Prioridade | Situação na rodada 9 | Decisão |
|---|---|---|
| P0 · Fechar a campanha | 6 verificações abertas | Começar por 01 a 03 no mesmo save. Abrir correção imediata se houver bloqueio ou perda de progresso. |
| P1 · Qualidade e integração | 8 verificações abertas | Aproveitar a mesma partida e retomar saves avançados somente para trechos específicos. |
| Construção | Sistemas principais presentes, conteúdo narrativo incompleto | Validar N2 a N4 em sequência. A mudança da cobrança de flechas permanece candidata. |
| P2 · Adiar ou dispensar | Fora da contagem de fechamento | Preservar conteúdo existente e evitar expansão. |

**O que mudou na leitura.** Os 20 saves da fase 3C chegaram ao 101 e registraram Proteger. Nenhum tinha o encontro final concluído ou a data de uso do benefício. Cada save registrou 48 encontros da cidade e zero presenciados. [Os três finais já foram percorridos em sessões separadas](../../docs/validation/prototipo_fechamento_reconciliation_audit_matrix.md). O risco está em descobrir e completar o percurso sem um roteiro.

## Evidências que podemos reaproveitar

- [x] **Estabilidade** · Cinco espaços avançados, falha de gravação preservando o estado anterior, nove migrações e recargas das viradas verificadas nas rodadas 1 e 2.
- [x] **Primeira semana assistida** · [Desktop](semana-jogavel/rodada-5/README.md) e [tela estreita](semana-jogavel/rodada-4/README.md) até o dia 8. A falha visual da mina foi corrigida e a pose de reserva foi exercitada.
- [x] **Campanha no simulador** · [75 combinações](game-lab/fase-3/MATRIZ.md) até a escolha Proteger e [20 comparações de munição](game-lab/fase-3c/LEITURA.md). O agente conhece as rotas e abrevia deslocamentos.
- [x] **Conteúdo existente** · [25 endereços no jogo](interiores-jogo/revisao.md), [30 moradores com decisões](repercussoes-cidade/CHECKPOINTS.md) e três caminhos da Fonte com evidência por trecho.

## P0 · O que precisa funcionar do começo ao fim

Marcar cada item quando houver registro da versão, percurso, resultado e evidência. Os critérios abaixo são uma proposta de aceite. Uma partida pode cobrir vários itens.

- [ ] **01 · Validar o começo sem ajuda.** Em partida nova, observar os primeiros 30 minutos de uma pessoa sem roteiro. Ela consegue explicar o objetivo, plantar, identificar para onde ir e retomar uma missão pelo diário? Anotar a primeira dúvida e cada ajuda necessária. Não aprovar por automação.
- [ ] **02 · Validar uma estação mista.** Continuar até Brasa 1 pelos controles, com fazenda, conversa, comércio, mina, retorno e descanso. Registrar dias de trabalho só para financiar a próxima saída, primeira melhoria, repetições e motivo para continuar. Não exigir Água no dia da virada.
- [ ] **03 · Validar descoberta e consequência.** Encontrar uma cena sem indicação de horário, escolher uma resposta e reconhecer a reação na rotina, no serviço, no diálogo ou no cenário após dormir e recarregar. Se nada surgir, separar falta de oportunidade, ausência do NPC e pista insuficiente. Não exigir ver todas as variantes.
- [ ] **04 · Validar os atos.** Levar o mesmo save aos andares 20, 50, 75, 95 e 100–101. Em cada marco registrar dia, condição de tempo ou missão, indicação recebida, retorno à cidade e mudança percebida. O jogador deve saber como sair de uma espera sem consultar o código.
- [ ] **05 · Validar o desfecho.** Concluir uma rota pela partida principal e usar cópias da mesma decisão nas outras duas. Conferir escolha salva, encontro com Ithryndor resolvido, consequência reconhecível na cidade e retorno após recarga. Registrar o benefício diário separadamente como opcional.
- [ ] **06 · Validar continuidade na versão candidata.** Fechar e reabrir após remessa, derrota, transição de ato e final. Conferir saldo, inventário, vínculos, objetivo, andares e resgate. Repetir falta de espaço e nova tentativa. Qualquer perda ou duplicação exige correção e repetição do trecho.

## P1 · O que validar e quando ajustar

- [ ] **07 · Fazenda e renda.** Fazer uma colheita, processar e vender parte dela, alimentar animais e pagar uma melhoria. Comparar renda por tempo ativo com pesca ou coleta. Ajustar se a mesma atividade for indispensável para sustentar todas as rotas.
- [ ] **08 · Inventário e ofícios.** Obter ingrediente, cozinhar ou fabricar, usar e repor. Exercitar bolsa cheia, atalhos, reserva de espaço, fome, fadiga e reparo. A recusa deve explicar o motivo e preservar recursos. Corrigir cobranças indevidas antes de alterar preços.
- [ ] **09 · Combate e progressão.** Jogar com espada, arco e magia contra inimigo comum e chefe. Conferir aviso, esquiva, dano, troca de equipamento, grimório e contribuição de um companheiro. Registrar se a vantagem simulada do iniciante aparece nos controles.
- [ ] **10 · Exploração e derrota.** Comparar biomas inicial, intermediário e profundo. Minerar, descobrir um altar ou relíquia, consultar o bestiário, sair vivo e depois conferir uma morte, a pista da Fonte e o resgate. Ajustar sinalização quando uma saída ou recompensa passar despercebida.
- [ ] **11 · Calendário e vínculos.** Descobrir gosto, aniversário e convite, participar ou recusar um evento, conferir uma noite lunar e conquistar um serviço. Usar saves existentes para romance, casamento e crise com e sem família. Conferir que ausentes não aparecem e segredos não vazam.
- [ ] **12 · Liberdade de escolha.** A partir de uma decisão comum, comparar uma resposta solidária e uma oportunista. Conferir ganho, custo e reação posterior em Água, Memória ou Vida. As duas rotas devem permitir progresso sem exigir reconciliação ou romance.
- [ ] **13 · Apresentação e controles.** Revisar retrato, personagem, texto, sombras, oclusão, alcance de interação, áudio e legibilidade dos golpes em escala jogável. Testar pausa, foco, mapa, idioma e opções após recarga. Registrar cena e comando de cada falha.
- [ ] **14 · Desempenho e toque.** Reabrir um save avançado, atravessar cidade e mina e medir travamentos ao salvar. Em aparelho físico, repetir movimento, combate, conversa e saída de menus somente por toque. Registrar dispositivo. Tratar a aprovação móvel separadamente da de desktop.

## Ajustes funcionais além das pendências narrativas

| Situação | Trabalho proposto | Como decidir |
|---|---|---|
| Ajuste candidato · P1 | Levar a cobrança na soltura ao jogo se aprovada. Ainda existe só no simulador. | [Ensaio 3C](game-lab/fase-3c/LEITURA.md). Verificar último disparo, cancelamento, tiro errado e flechas especiais. Manter preço inicial e coleta inalterados durante a comparação. |
| Acesso e clareza · P0 | Conferir 03 a 05 em conjunto com N2 a N5. | Distinguir a cena ausente da pista existente que o jogador não encontrou. Evitar duplicar conteúdo pessoal. |
| Ajuste condicional · P1 | Renda, custos do mago, reposição de poções, frequência de defesa e variedade da mina. | Usar o tempo ativo, as compras e as decisões observadas em 02 e 07 a 10. A reserva inicial de 61 dias do agente não é exigência do jogo. |

## P2 · O que dispensar nesta versão

- **Congelar** filhos e novas rotinas familiares. Preservar a verificação de continuidade das escolhas existentes.
- **Adiar** novos moradores, festivais, blocos de falas, biomas, habilidades e refação visual em lote. Corrigir somente lacunas identificadas nos percursos.
- **Dispensar por ora** coleta automática, novas rodadas de desconto e repetição das 75 campanhas sem alteração relevante. Não recriar talentos retirados só para completar o catálogo antigo.
- **Separar** ferramentas de revisão, novos painéis e paridade com Unity do aceite do protótipo web. Nenhum conteúdo foi removido.

## Como acompanhar a próxima rodada

**Primeira entrega sugerida** · 01 a 03 até a manhã de Brasa 1. Uma partida normal, sem teleporte, dinheiro extra ou consulta à agenda interna. Registrar também o que não aconteceu. Se houver bloqueio, guardar o save anterior e retestar a menor transição afetada.

| Registro por sessão | Medida |
|---|---|
| Identificação | Versão, dispositivo, save, dia, estação, andar e minutos ativos. Separar humano, controles automatizados e simulador. |
| Autonomia | Primeira dúvida, número de intervenções, objetivo retomado e motivo de parada. |
| Ritmo e escolhas | Dias de financiamento, oportunidades sociais disponíveis, presenciadas, recusadas e retomadas, consequência reconhecida. |
| Fechamento | IDs aprovados, bloqueios reproduzíveis, correções pendentes, evidência e próximo trecho. |

Os totais contam critérios de aceite, sem estimar percentual do jogo pronto. Ao mudar uma regra, reabrir só os itens afetados. As prioridades antigas abaixo ficam como histórico.

---

## Histórico da rodada 8

**Rodada 8 · Fase 3C · Consumo na soltura validado no simulador**

[Comparação por mundo e recomendação](game-lab/fase-3c/LEITURA.md) · [Dados das 20 campanhas](game-lab/fase-3c/comparacao.json)

**20/20 campanhas e recargas validadas.** Arqueiro padrão equilibrado, cinco mundos, quatro regras. Todos terminaram no nível 76 sem mortes. Os cinco controles reproduziram a fase 3B.

| Mudança | Mundos com final mais cedo | Diferença mediana pareada | Economia mediana em flechas |
|---|---:|---:|---:|
| Cobrar na soltura em vez da preparação | 5/5 | −77 dias | 2.860 moedas |
| Baixar o lote de 20 para 15 após a mudança | 4/5 | −26 dias adicionais | 1.345 moedas |
| Adicionar coleta à soltura mantendo 20 | 2/5 | +32 dias | 1.560 moedas |

**Recomendação** — priorizar a soltura com preço atual e sem coleta automática. Verificar o ritmo com outros perfis e no navegador antes de decidir pelo desconto. O jogo continua com a regra original. A vantagem do iniciante, os custos do mago e as compras graduais seguem em aberto. Filhos congelados.

## Histórico da rodada 7

**Rodada 7 · Fase 3B · Guarda do simulador corrigida e economia do arqueiro investigada**

[Diagnóstico e resultados por mundo](game-lab/fase-3b/LEITURA.md) · [19 campanhas](game-lab/fase-3b/diagnostico.json) · [Cinco trechos finais](game-lab/fase-3b/trechos.json)

**19/19 finais e recargas validados.** Arqueiro em cinco mundos com três combinações de comportamento e munição. Guerreiro e mago em dois perfis no mundo 192. As cinco retomadas do andar 95 são medidas separadas.

| Checkpoint | Evidência | Situação |
|---|---|---|
| Guarda contínua | Uma defesa para dois impactos consecutivos, nenhuma para projéteis se afastando | Corrigido no simulador |
| Iniciante | Terminou mais cedo em 7/7 pares e recuou menos | Vantagem ainda em investigação |
| Disparo Carregado | 12 cenários de arena. Reembolso exige grau 3 e abertura no impacto. O agente terminou no grau 1 | Regra confirmada |
| Flechas | 699 ataques leves interrompidos pela defesa nos trechos finais com 2.280 flechas líquidas consumidas | Alta prioridade |
| Coleta experimental | Economia mediana de 2.400 moedas. Reduziu a duração em 4/5 mundos, mas acrescentou seis dias em 192 | Somente no simulador |
| Vigor | 1.410 recuos com vigor zero. A vida baixa acionou 1.404 deles e o limite de tempo acionou seis | Causa indireta ainda em aberto |

**Próximo passo recomendado** — testar no simulador o consumo de flecha na soltura do arco, antes de alterar preços ou adicionar coleta. Medir a diferença de cancelamentos entre padrão e iniciante. Manter o acompanhamento do mago, das compras graduais e da avaliação humana. Filhos congelados.

## Histórico da rodada 6

**Rodada 6 · Fase 3 · Comparação concluída, ajustes de equilíbrio pendentes**

[Leitura e prioridades](game-lab/fase-3/LEITURA.md) · [Matriz dos 15 grupos](game-lab/fase-3/MATRIZ.md) · [Gráficos do Game Lab](game-lab/fase-3/index.html) · [CSV](game-lab/fase-3/campanhas.csv)

**75/75 campanhas e 75/75 recargas validadas** até o andar 101, com 21 missões e final Proteger. Cruzamos padrão, iniciante, explorador, colecionador e improvisador com as três classes nos mundos 192, 441, 713, 987 e 1321. Personalidade equilibrada em todos os grupos.

| Classe | Dia final mediano | Dias financiando a campanha | Ouro final | Recuos por 100 tentativas | Mortes totais |
|---|---:|---:|---:|---:|---:|
| Guerreiro | 387 | 90 | 4.314 | 16,4 | 1 |
| Arqueiro | 569 | 338 | 5.359 | 24,0 | 3 |
| Mago | 235 | 61 | 15.713 | 16,4 | 1 |

Medianas de 25 partidas por classe, exceto mortes. O agente passou os primeiros 61 dias juntando ouro em todas as campanhas. Os dias medem o ritmo dessa estratégia. Em 25/25 comparações, descontando o financiamento, o arqueiro chegou antes do guerreiro.

| Prioridade | Próximo checkpoint | Evidência que motivou a investigação |
|---|---|---|
| Alta · Munição | Conferir D03 e repetir a recuperação de flechas nos cinco perfis | Recuperação simulada poupou 51 dias na mediana do padrão, mas custou 20 dias extras no mundo 713 |
| Alta · Dificuldade | Medir tempo de guarda e motivo de recuo antes de ajustar inimigos | Iniciante mais rápido em 13/15 pares. Vigor zerado com vida em 60% dos recuos |
| Média · Progressão | Comparar compras graduais com a reserva inicial e detalhar gastos por classe | Mago terminou primeiro em 25/25 comparações e nunca voltou a financiar a campanha |

Regras do jogo preservadas. Avaliação humana sem orientação e aparelho físico seguem pendentes. Filhos congelados.

## Histórico da rodada 5

**Rodada 5 · Fase 1 concluída · Fase 2 validada pelos controles em duas larguras**

[Semana em desktop e investigação da mina](semana-jogavel/rodada-5/README.md) · [Semana em tela estreita](semana-jogavel/rodada-4/README.md)

| Checkpoint | Tela estreita · 412 × 780 | Desktop · 1280 × 800 |
|---|---|---|
| Semana com as novas rotas | 7/7 dias, até a manhã do dia 8 | 7/7 dias, até a manhã do dia 8 |
| Templo, fazenda e remessa | Corvus, dois trigos e +24 | Corvus, dois trigos e +24 |
| Retorno da mina pela escada | 2/2 sem derrota, falha visual na primeira visita | 2/2 sem derrota, com 100 e 97 de vida. Herói visível nas capturas |
| Dagna e Brumdar | Espada de 96 para 100, custo 2 | Espada de 96 para 100, custo 2, recarga conferida |
| Festival e saldo | 5/5, nível 2 e 162 moedas | 5/5, nível 2 e 162 moedas |

**Mina** · Corrigida a perda da pose quando o desenho do equipamento falha. Em 412 px o cenário simulou uma exceção de um quadro e outra persistente. A [pose básica](biomas/heroi-pose-reserva.png) ficou visível e a equipada voltou após retirar a falha. [Subida e descida](biomas/escadas-subida-descida.webp) passaram. A origem da exceção espontânea da rodada 4 permanece sem confirmação. Monitorar novas ocorrências.

**Próxima etapa** · Fase 3, comparar economia e progressão entre cinco perfis e três classes com sementes iguais. A avaliação humana sem orientação e o teste em aparelho físico seguem pendentes. Filhos congelados.

## Histórico da rodada 4

[Semana em 412 × 780 · roteiro, comandos e imagens](semana-jogavel/rodada-4/README.md)

| Checkpoint | Rodada 3 | Rodada 4 |
|---|---|---|
| Campanha assistida em tela estreita | Largura mista | 7/7 dias em 412 × 780, teclado e ponteiro |
| Atlas | Rolagem para encontrar rotas | Rotas no topo e atalho para caminhar. Templo, ferraria, fazenda, mina e festival visitados |
| Dagna | Pendente | Conversa na ferraria às 16h20 do dia 5 |
| Reparo com Brumdar | Pendente | Espada de 96 para 100, saldo de 124 para 122. Recarga conferida |
| Saída pela escada no andar 1 | Derrota e recuperação | Duas saídas sem morte na semana. Em outro perfil, retorno com 94 de vida |
| Festival do Plantio | 5/5, saldo 114 após recuperação | 5/5, prêmio de 40, nível 2 e saldo 162 após reparo |
| Simulação de referência | 3 perfis × 7 dias | Mesma semente 192, mesmos saldos e andares máximos |

**Alta prioridade** · Investigar o sumiço do herói no primeiro percurso da mina. Houve erro de JavaScript na sessão. A causa segue em aberto e o defeito não se repetiu nos dois percursos seguintes. A saída funcional passou.

**Próxima validação** · Percorrer a semana inteira em desktop com as novas rotas e observar uma pessoa jogando sem orientação. Conferir também o toque em aparelho físico. Filhos seguem congelados.

## Histórico da rodada 3

[Percurso, imagens e comandos da semana](semana-jogavel/rodada-3/README.md)

| Checkpoint | Rodada 2 | Rodada 3 |
|---|---|---|
| Campanha assistida no Chrome | Dia 1 e retomada | 7/7 dias em uma campanha com troca de largura |
| Introdução em 412 px | Dica cobria a missão | Dica separada e seleção de sementes por ícones e quantidades |
| Missões e mapa | Prazo aparente e dois comandos | Diário abre o destino selecionado em um comando. Corvus concluído e Arquivo localizado |
| Fazenda e comércio | Primeiro plantio | Dois trigos enviados no dia 4, +24 no dia 5 |
| Exploração e recuperação | Pendente | Queda, encontro com Savra e recuperação por 50 moedas |
| Ferraria | Pendente | Horário e conversa com Brumdar conferidos. Dagna e reparo pendentes |
| Festival e recarga | Pendente | 5/5 sementes, +40, nível 2 e 114 moedas. Conclusão mantida ao reabrir |
| Simulador com semente 192 | 3 perfis × 7 dias | 3 perfis × 7 dias, mesmos saldos e andares máximos |

**Próximos checkpoints** · Prioridade alta para localizar Dagna, executar um reparo e completar a semana inteira em tela estreita. Conferir também a saída da mina sem queda. Depois, observar uma pessoa jogando sem orientação, especialmente a descoberta das rotas abaixo da dobra do Atlas. Filhos seguem congelados.

## Histórico da rodada 2

| Indicador | Rodada 1 | Rodada 2 |
|---|---:|---:|
| Mudanças de fase com recarga imediatamente antes e depois | Pendente | 4/4 |
| Integrações de fragmentos e decisão final com recarga dupla | Pendente | 5/5 |
| Plantas do Ventos iguais à geração de referência | 1/101 | 101/101 |
| Seleção de integração do protótipo e editor | 38/39 | 39/39 |
| Semana simulada, semente 192 | — | 3 perfis × 7 dias |
| Playtest pelos controles no Chrome | Pendente | Dia 1 até a retomada no dia 2 |

**Viradas** · Na campanha contínua 192, Proteger, o laboratório abriu uma cópia imediatamente antes de cada ação, executou a ação nela, salvou e carregou de novo. Comparou o resultado com a partida sem interrupção, usando o mesmo estado aleatório. As quatro mudanças ocorreram nos dias 92, 162, 268 e 360. Esperança e a escolha vieram no dia 408. As 18 recargas preservaram as plantas, a fase, as missões e as escolhas verificadas. [Registro das nove ações](semana-jogavel/viradas.json).

**Ventos** · O livro de referência estava desatualizado a partir do andar 2. Sincronizados o livro e os 100 arquivos individuais com a geração do protótipo para a partida arquivada. O andar 1 permaneceu idêntico. A coleção passou de 8.585 para 12.328 criaturas e manteve 15 chefes. A comparação integral, a revisão dos caminhos e a importação passaram. A geração do jogo e os saves pessoais ficaram intactos.

**Fase 2** · [Roteiro, capturas e pendências](semana-jogavel/README.md). A suíte de 2.233 testes é evidência da rodada 1. Nesta rodada foi repetida a seleção de integração.

## Histórico da rodada 1 · 21/12/2026

Base Git `09fe476d` com alterações locais. [Auditoria inicial](../../docs/validation/prototipo_web_reconciliation_audit_matrix.md) · [Como simular](../testes/SIMULACOES.md)

**Decisão na rodada 1** — o bloqueio dos cinco saves foi resolvido na amostra do Chrome. A primeira semana pelos controles é o próximo teste de jogo. A divergência do editor auxiliar continua aberta. Filhos congelados. Nenhuma avaliação humana ou de Unity nesta rodada.

## Linha de base e rodada 1

| Indicador | Auditoria inicial | Primeira reprodução | Após correção | Meta |
|---|---:|---:|---:|---:|
| Suíte principal do protótipo | 2.211/2.233 | 2.210/2.233 | **2.233/2.233** | Todos aprovados |
| Falhas nessa suíte | 22 | 23 | **0** | 0 |
| Espaços simultâneos no Chrome, dia 408 | 1/5 | — | **5/5** | 5/5 |
| Caracteres do save do dia 408 | 4.662.214 | — | **801.644** | Caber com mais quatro campanhas |
| Gravação recusada, original íntegro e nova tentativa | Parcial | — | **Passou** | Passar |
| Cenários sem perdas nos indicadores monitorados | 27/27 | 27/27 | **27/27** | 27/27 |
| Saves históricos com andares, inventário, fragmentos e missões conferidos | — | — | **9/9** | 9/9 |
| Retomadas do andar 95 até a decisão salva no 101 | — | — | **3/3** | 3/3 |
| Seleção complementar de integração, com sobreposição à suíte principal | — | — | **38/39** | 39/39 |

O traço indica ausência de medição comparável. A taxa de testes aprovados mede a cobertura exercitada. A maturidade geral continua sem nota até levantar a linha de base das sete dimensões.

## Checkpoints

| Fase | Peso da dimensão | Evidência atual | Próximo critério de saída |
|---|---:|---|---|
| 1 · Estabilidade | 20% | Concluída na rodada 2 | Manter a comparação dos 101 andares e das recargas |
| 2 · Gameplay e controles | 20% | Critério assistido atingido nas rodadas 4 e 5 | Preservar sete dias pelos controles em desktop e tela estreita. Monitorar a visibilidade na mina |
| 3 · Economia e progressão | 15% | 75 campanhas de referência, 19 na fase 3B e 20 na fase 3C | Confirmar soltura com outros perfis e avaliar o ritmo antes de mudar preços |
| 4 · História e consequências | 15% | Três decisões persistidas | Verificar retorno à cidade e efeitos a partir de um save comum |
| 4 · Mundo e vínculos | 10% | Evidência parcial por cena | Presenciar, descobrir e rever consequências após a recarga |
| 5 · Arte, interface e áudio | 10% | Sem revisão nesta rodada | Rever cenas e controles em escala jogável |
| 6 · Validação integral | 10% | Campanhas automáticas na auditoria | Campanha mista contínua e playtest humano |
| 7 · Congelamento | — | Pendente | Fixar a versão aprovada e revisar a paridade com Unity |

Em cada rodada, preservar os resultados anteriores, identificar versão e entradas e registrar o que mudou, evidência, pendências e próximo passo. Usar os níveis planejado, implementado, simulado, validado pelos controles e aprovado. Perda de progresso ou bloqueio da campanha impede o fechamento.

## Fase 1 · saves na rodada 1

- [x] **1.1 e 1.2** · Compactar os andares e manter cinco campanhas. A partida do dia 408 encolheu 82,8%. Cada espaço recebeu uma cópia com saldo diferente. O Chrome releu os cinco e todos os andares coincidiram.
- [x] **1.3** · Forçar falha de gravação por falta de espaço, reler o saldo anterior, liberar espaço e repetir a gravação do mesmo estado em memória. Os outros quatro espaços permaneceram intactos.
- [x] **1.4 a 1.6** · Investigar as 22 falhas e a instabilidade adicional. Corrigir o contato do Ferrão e as condições dos cenários. Os 19 arquivos afetados passaram em 113 verificações.
- [x] **1.7** · Migrar nove checkpoints e retomar as três rotas do 95 ao 101. Verificar os marcos acumulados após recarga. Recargas em cada virada concluídas na rodada 2.
- [x] **1.8** · Reexecutar os 303 arquivos da suíte principal e os nove perfis em três sementes. Duas passagens completas da suíte, com concorrência 3 e 4, aprovaram os 2.233 testes sem cancelamentos ou omissões.
- [x] **Integração auxiliar** · Resolvida na rodada 2. A comparação de plantas do Ventos divergia no andar 2 em inimigos, terreno, população e descobertas. O teste compara o livro estático com a geração direta, sem passar pelo armazenamento. A referência do editor foi preservada. A importação dos três históricos compactados passou.

| Semente e decisão | Dia no 95 | Tamanho no 95 após gravação | Dia no 101 | Caracteres antes → depois no 101 |
|---|---:|---:|---:|---:|
| 192 · Proteger | 360 | 739.775 | 408 | 4.662.214 → 801.644 |
| 441 · Selar | 359 | 733.455 | 387 | 4.647.329 → 795.277 |
| 713 · Usar | 336 | 741.556 | 369 | 4.668.100 → 806.277 |

A leitura aceita JSON simples, o dicionário antigo e o novo formato `floor-lz-1`. A atualização acontece ao salvar. Os andares são restaurados integralmente. O limite de expansão é de 24 milhões de unidades UTF-16, em base binária. O navegador continua sujeito à cota da origem. Uma aba fechada antes da nova tentativa pode perder o progresso ainda em memória. A verificação cobriu falta de espaço, sem simular destruição do perfil.

## Diagnóstico das 22 falhas

| Casos | Evidência e decisão |
|---:|---|
| 1 | **Ferrão Farpado.** O pouso terminou a 24,000000000001698 px do alvo para um raio de 24 px. Aplicada tolerância de 0,0000001 px na comparação. Contato, veneno, fuga lateral e recarga passaram. |
| 6 | **Escala da caverna.** Artífice, combo D01, Frenético, oferenda, punhos e tentáculo usavam dimensões antigas. Posicionar em pixels da planta atual. Para o punho, 23 px ainda acertam e 24 px ficam fora. A adaga alcança 24 px. |
| 4 | **Vida dos inimigos.** Dois chefes iniciais, Ithryndor e elites. Considerar a vida dos guardiões, o ajuste dos bandos, o afixo e a pressão por andar. Conferir o bônus de 25% antes da pressão. |
| 2 | **Esquiva.** A montagem oferecia 12 de vigor para custo efetivo superior a 15. Conferir o custo nominal de 16 com desconto de Fôlego e preservar as verificações de colisão. |
| 4 | **Ação e tempo.** Golpe pesado para testar postura do Blindado. Frenesi medido dentro do alcance. Observar a retaliação por oito segundos. A Bola de Fogo chega a 0,44 s e o teste verificava a imunidade a 0,30 s. |
| 2 | **Recursos da mina.** O lago do 26 existe na semente 717. Os hashes antigos de mithril antecediam as mudanças de bioma e população. Nova referência integral para 55, 56, 70 e 71, conferência do veio garantido nas Ruínas e do veio natural no 71 com semente 714. O teste de save antigo permanece. |
| 2 | **Estalagem.** O banho persiste às 02h30 até dormir. O quarto de Orlan concede de oito a dez horas de descanso a partir das 10h, ainda no mesmo dia. |
| 1 | **Criação rural.** A cobrança ocorre à meia-noite. Avançar até essa hora elimina a dependência de acordar às 08h. |

A reprodução acrescentou **uma falha intermitente** na orquídea lunar. Conferir a floração às 18h do sétimo dia evita antecipar a leitura quando o despertar ocorre às 06h ou 07h. As mudanças de expectativas não alteram preços, vigor, horários, taxas de aparecimento ou vida dos chefes.

## Reprodução

Partir da raiz do repositório. Os checkpoints ficam em `Library/maturidade-web`. Se ausentes, gerar com os três comandos de campanha da auditoria inicial. Usar uma pasta separada para preservar as amostras originais.

```powershell
node prototipo/testes/simular.cjs --sementes 192,441,713 --comparar prototipo/evidencia/simulacoes/referencia.json --saida Library/maturidade-web/depois.json
node prototipo/testes/lab/validar-saves.cjs
node prototipo/testes/lab/campanha.cjs 192 protect Library/maturidade-web/pos-192 Library/maturidade-web/192/antes-do-dragao.json
node prototipo/testes/lab/campanha.cjs 441 seal Library/maturidade-web/pos-441 Library/maturidade-web/441/antes-do-dragao.json
node prototipo/testes/lab/campanha.cjs 713 use Library/maturidade-web/pos-713 Library/maturidade-web/713/antes-do-dragao.json
node prototipo/testes/navegador.cjs --saves-longos
node --test --test-concurrency=3 --test-reporter=tap "prototipo/testes/*.test.cjs"
node --test prototipo/testes/estado.test.cjs prototipo/testes/cinco-saves.test.cjs prototipo/engine/nativo/saves.test.cjs prototipo/engine/ventos/expedicao52.test.cjs
```
