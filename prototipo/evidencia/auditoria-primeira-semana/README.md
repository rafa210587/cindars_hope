# A primeira semana em Cindar’s Hope

**Prioridade para a próxima rodada** — Fazer a carta, Corvus e Thalindra conduzirem o jogador até Maelor. Hoje é possível cumprir os objetivos sem ouvir dos moradores por que eles importam. O melhor exemplo de como resolver isso já está no jogo. Pip lembra de um gesto e pede que o jogador o repita.

## O que aconteceu na partida

| Semeio | Percurso e resultado |
| --- | --- |
| 1 | Plantei trigo e cenoura, reguei, li a carta e visitei Corvus. Recarreguei antes e depois da conclusão no diário. Busquei a encomenda de Pip, li a ficha e comprei uma semente de trigo por 5. Terminei com 128 de ouro. |
| 2 | O Arquivo estava fechado às 8h10. Acompanhei Pip e pedi desculpas. O ressentimento caiu de 20 para 8 e a confiança subiu de 0 para 2. Entrei no Arquivo depois das 9h, falei com Thalindra e consegui duas pedras na fazenda. |
| 3 | Reabasteci o regador no poço. Entrei no primeiro andar da caverna, derrotei três inimigos e voltei no nível 2 com 46 de vida, três esporos e uma quitina. A visita foi opcional. |
| 4 | Colhi dois trigos, adubei a cenoura e cheguei a seis pedras. Usei a espera para testar Maelor à noite. Encontrei-o pelo mapa de moradores. Concluir Registros Perdidos consumiu cinco pedras e pagou 40 de ouro. O Eco da Água indicou andar 1/5. |
| 5 | Colhi três cenouras de qualidade prata. Visitei a Fonte e recordei As Três Águas. Hund contou sobre pegadas descalças que desaparecem no portão leste. |
| 6 | Estendi a mão a Pip e escolhi “No seu passo”. Ele levou sete passos para ir e onze para voltar. Conversar duas vezes em seguida levou a amizade de 9 para 10 e depois manteve 10. [Cena](passos.png) |
| 7 | Recebi torta e presente, fiz a inscrição, plantei as cinco sementes de Thandra nos canteiros 2 a 6 e voltei à barraca. A entrega aceitou o plantio ainda seco. Ouro 168 → 208, experiência 25 → 85. Após recarregar, o objetivo continuava concluído, sem segunda entrega. [Barraca](festival-reload.png) |
| Virada | Orei na Fonte às 18h30 de Alihana. Dormi e conferi apenas o despertar do dia 8 às 3h30. A mensagem de despertar registrou nove horas de sono. |

## O que ajustar, em ordem

### 1. Deixar a história acontecer na conversa

- **Carta.** M → Carta da fazenda levou à caixa de remessas. Ao abrir a [carta](mensagem.png), li primeiro as instruções de Nimble para fabricar móveis. O diário a situa na cama. Abrir a mensagem familiar primeiro, alinhar a localização e guardar as instruções de Nimble para a primeira tentativa de mobiliar. Preservar a dúvida sobre o paradeiro do tio.
- **Corvus.** A [fala](corvus.png) recorda uma promessa ao tio e pede atenção ao rosto de quem está por perto. Ao concluir Cartas de Cindar’s Hope, o [diário](cap2.png) atribui a ele uma explicação sobre a água adormecida e a Litania que não ouvi nesse percurso. Dar ao padre uma breve continuação que explique por que procurar Thalindra. Registrar somente o que ele chegou a contar.
- **Thalindra.** A brincadeira da pilha que desaba já prepara o pedido. Aproveitar a mesma fala para mostrar a estante cedendo, pedir as cinco pedras e indicar por que Maelor importa. Na partida, precisei do diário para entender o pedido. Mesmo faltando pedras, o destaque durante a visita à caverna apontou apenas para Maelor.
- **Maelor.** Ele pede para contar as luas no céu e na água. No dia seguinte a Fonte abriu uma lista de rituais, fragmentos e requisitos. Recordar As Três Águas devolveu uma frase genérica. Depois dessa pista, mostrar uma observação curta do reflexo na primeira visita. Guardar a explicação para a fase correta e manter os rituais acessíveis.

**Teste de aceitação** — Em uma partida nova, antes de abrir o diário, verificar se as falas dão destino, motivo e quantidade. Voltar à Fonte antes e depois de falar com Maelor e comparar a primeira impressão. Conferir também a ordem inversa de coleta das pedras.

### 2. Fazer a escolha de Pip durar

A [ficha lida](ficha.png) revela sementes pintadas e uma casa no portão sul em um aviso passageiro. O balão já volta à saudação. A mágoa é perceptível quando o jogador pergunta como estão. No sexto dia o gesto da mão volta de forma natural. Essa cena funciona como referência para outras relações. A partida não demonstra que ela seja exclusiva de quem leu a ficha.

| Decisão | Ouro recebido | Amizade final | Confiança | Respeito | Ressentimento |
| --- | ---: | ---: | ---: | ---: | ---: |
| Ler | 33 | 9 | 0 | 8 | 20 |
| Devolver sem ler | 33 | 13 | 17 | 8 | 0 |

[Comparação isolada](alternativas.json) a partir de [Pip antes do pedido](pip.json). As duas respostas exigiram a encomenda e recusaram pagamento repetido. O aviso de ambas informa +8 de amizade, embora os totais divirjam. A devolução sem leitura foi simulada na lógica do jogo. Somente a leitura seguiu até o festival no navegador.

**Próximo ajuste** — Manter a reação na conversa até o jogador avançar. Permitir reconhecer a pista do portão sul mais tarde se leu. Se respeitou a privacidade, deixar Pip decidir quando pedir ajuda. Preservar a recompensa e a possibilidade de reconciliação. Testar as duas rotas após salvar e reabrir, inclusive sem pedir desculpas.

### 3. Acertar o momento dos avisos

- **Festival.** No dia 7 o HUD mostrou o luar às 18h. Encontrei o festival no mapa da cidade. A barraca indicou a meta sem contador e prometeu novo prato “amanhã”, embora o calendário reserve o Plantio ao dia 7. Mostrar a festa no início do dia e confirmar o recebimento sem prometer nova oferta. [Inscrição](inscricao.json)
- **Alihana.** A [memória do sonho](oracao.png) apareceu ao orar, antes de dormir. Em marcas.js a oração já adiciona a memória. Separar a bênção imediata da lembrança ao acordar. Conferir a transição com recarga entre oração e sono.
- **Horários.** Indicar a abertura do Arquivo ao orientar a viagem. À noite, o atalho até o objetivo ficou indisponível, mas Moradores → Maelor funcionou. No Mercado às 9h40, Corvus apareceu como “healing_blessing_temple · Fechado · 09h–22h” com opção de ir ao templo. Explicar onde ocorre o atendimento e remover o identificador interno.

## Alcance da evidência

Protótipo web local, base Git 09fe476d com alterações de trabalho, semente 1090981296. Uma sessão automatizada em Chromium 1280 × 800, perfil separado, teclado e botões da interface, sem conceder itens ou alterar o relógio por código. Usei a espera disponível na cama para alcançar os horários de Maelor e Alihana. Não foi necessário testar se essas esperas eram a única opção.

[Registro de ações e telas](sessao.jsonl) e [estado ao fim do dia 7](final.json). Relógio do ambiente em UTC, 20/12/2026 das 15h25min27 às 15h42min38. Foram 350 registros, incluindo leituras, capturas e esperas. A soma das ações foi de 7min36s, incluindo tentativas redundantes na abertura. O intervalo total de 17min10s inclui análise entre comandos. Nenhuma dessas medidas estima duração humana.

Seis tentativas não encontraram o controle solicitado naquele instante. Foram três de sono, uma de rocha, uma de rota até o objetivo e uma de conversa com Hund. Foi possível prosseguir em todos os casos. Nenhum erro de navegador registrado pelo coletor. Os achados de apresentação são observações de uma passagem, sem estimativa de frequência.

Testes complementares com Node em inicio-campanha.test.cjs, historias-vaalara.test.cjs e ritmo-campanha.test.cjs. 45 aprovados. Não houve validação de Unity, controle, celular, morte, andares seguintes, transição de ato ou experiência de um jogador humano. A próxima sessão humana deve observar se a pessoa consegue explicar o pedido de Thalindra e se volta por iniciativa própria à Fonte ou a Pip.
