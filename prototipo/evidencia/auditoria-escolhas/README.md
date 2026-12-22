# Escolhas do elenco e consequências na cidade

> **Atualização após a auditoria** — Os seis arcos foram implementados. Os 30 moradores têm decisões próprias, contando os percursos especiais de Pip, Tibbet e Liora. O [novo inventário](apos-correcoes.json) encontrou zero respostas expostas em 60 pedidos pendentes. Veja [Zrix](zrix-corrigido.jpg), [Thalindra](thalindra-corrigido.jpg) e a [galeria de conversas](../dialogos-moradores/README.md). Os 280 testes focados passaram, incluindo presença e salvamento. O diagnóstico abaixo preserva a situação anterior.

## Auditoria original

Auditoria do protótipo web de Cindar’s Hope. Referência local em `09fe476d` com alterações de trabalho. Uso interno de design, com spoilers. O diagnóstico é separado das propostas. Nenhuma mudança de jogabilidade nesta auditoria.

## Decisão sugerida

1. Proteger as revelações na aba Ações. Há respostas legíveis antes de descobrir a pista.
2. Dar a primeira decisão ao Peregrino e usar a ponte de Zrix para mostrar uma consequência fora da conversa.
3. Fechar os cinco retornos restantes e reaproveitar os acordos que o jogador já fez antes de escrever mais histórias para quem já tem uma.
4. Revisar a presença dos moradores em situações de perda e o uso das escolhas no final antes de conectar a crise aos atos anteriores.

## O que já funciona

O [inventário](inventario.json) usa os 30 perfis da rotina. As duas entradas técnicas de lojas ficam de fora. Há 80 cenas de pedido com 162 respostas para 28 pessoas. São contagens de autoria, sem garantir que cada cena tenha sido alcançada jogando desde a fazenda.

| Cobertura por protagonista | Quantidade | Evidência |
| --- | ---: | --- |
| Decisão, interlocutor e reencontro em dias diferentes | 21 | 22 histórias e 96 combinações finais em [escolhas-oficios.js](../../escolhas-oficios.js). Tovin inicia duas. |
| Histórias com regras próprias | 3 | Pip, Tibbet e Liora em [historias-vaalara.js](../../historias-vaalara.js). Corvus também participa do arco de Tibbet. |
| Interlocutor em história alheia, com pedidos próprios | 3 | Dagna responde a Brumdar, Mella a Renko e Sael a Ozzra. |
| Decisões nos pedidos, sem conduzir retorno | 2 | Nimble e Sylveth. Ambos também participam de encontros. |
| Entregas e encontro, sem decisão pessoal identificada | 1 | Peregrino de Vaalara. |

Os 96 resultados são combinações de falas e efeitos locais. O registro de uma venda, vistoria ou placa no diálogo não coloca automaticamente esse objeto no mapa. Acordos já afetam ouro, relações e falas futuras. Nymirian usa amizade. Os serviços são liberados na conclusão do pedido correspondente, independentemente da resposta, em [finishChain](../../aldeia.js#L1074).

Há precedente para consequências públicas. [Encontros](../../encontros-moradores.js#L56) já selecionam oito variantes pela decisão em quatro pedidos de Brumdar, Eiran, Hess e Tovin. [Reações](../../reacoes-moradores.js#L50) usam um conjunto específico de marcadores. [Relações](../../dimensoes-sociais.js#L195) separam escolhas privadas da propagação geral. Não encontrei leitura direta dos finais de ofício para alterar o mapa, os festivais ou o desfecho principal nos módulos examinados.

Dos 165 marcadores distintos de cenas, 95 não têm outra ocorrência literal nos arquivos JS da raiz do protótipo. É uma lista para investigar. Uma decisão também pode ser lida por `chainLog.choice`, por relacionamento ou por chave construída em execução. O número não indica 95 escolhas inúteis.

## Riscos reproduzidos

| Prioridade | Evidência | Critério de correção proposto |
| --- | --- | --- |
| Alta · antecipação de pistas | Em 60 dos 69 pedidos de `AldeiaDados.chains` preparados separadamente, a API devolveu 121 opções bloqueadas. No navegador, [Zrix](zrix.jpg) menciona a bota antes de abrir o baú e [Thalindra](thalindra.jpg) liga Liora ao segredo sem receber a gravura. Ambos com progresso 0/1. | Até cumprir o objetivo e a janela de horário, mostrar só a instrução e o progresso. Ao cumprir, revelar cena e opções juntas. Testar antes e depois de recarregar. Os outros 58 casos não foram classificados visualmente como spoilers. |
| Alta · ausência inconsistente | Com `pip_morto` injetado, a rotina ao meio-dia retorna cidade, a conversa é aceita e a amizade sobe de 150 para 151. Calendário e Fonte já consultam a ausência. | Testar rotina, visita, entrega, encontro e festa com a mesma condição. A simulação comprova comportamento do estado preparado, sem comprovar que a campanha normal grava essa perda. |
| Alta · decisão prometida no fim | A missão do Sacerdote Silencioso promete uma lembrança na última pergunta. As referências a `verdict` encontradas registram a decisão e conferem o objetivo em [aldeia.js](../../aldeia.js#L683). [Aventura](../../aventura.js#L5402) registra a escolha final. | Repetir o mesmo final com cada veredito. Variar uma testemunha ou fala conforme a decisão. Preservar os finais disponíveis. Não foi feita uma campanha completa até o 101. |
| Média · contrato do descanso | O teste do quarto reservado espera dia 2. Com oito horas fixas, às 10h acorda às 18h do dia 1. Às 21h acorda às 5h do dia 2. Ambos devolvem 100 de vida e preservam 1000 de ouro. | Alinhar o teste com o serviço anunciado de 8 a 10 horas, cobrindo os dois lados da meia-noite. Não alterar o relógio da campanha para satisfazer o teste. |

## Próximos seis protagonistas

As propostas abaixo preservam alternativas rentáveis e não exigem uma reputação moral única. O segundo morador precisa ter visto algo ou recebido um objeto ou relato antes de reagir.

| Ordem | Disparo já disponível | Decisão e efeito observável propostos | Limite de informação |
| --- | --- | --- | --- |
| 1 · Peregrino | Mochila remendada em `trust_npc_vaalara_wanderer_01_1` e encontro com Zrix ou apresentação do mapa | Entregar a correção ao Arquivo ou negociar uma edição de viagem. Zrix confronta o mapa com a travessia. A legenda muda ou a banca paga comissão. | Só a divergência entre ponte e leito seco. Não citar famílias nem revelar a rota. Se o mapa já foi negociado, respeitar o acordo. |
| 2 · Sylveth | `sq_sylveth_2`, ajuda ou competição | Um canteiro compartilhado com Tibbet ou duas inscrições com prêmios distintos. Mostrar os vasos na próxima exposição elegível. | A disputa não expõe a raiz ou o cano do terceiro pedido. Se a data passar, reencontrar na banca. |
| 3 · Nimble | `sq_nimble_2`, contar ou guardar | Nimble pede uma segunda medição do quarto seis a Orlan. Testar um reparo em parceria ou cobrar uma vistoria particular. A reserva passa a indicar o quarto medido. | Apenas o reparo é público. Se Pip não ouviu a história, Orlan não pode contá-la. |
| 4 · Dagna | `sq_dagna_3`, nome escolhido na escora | Pedir a Brumdar uma marca visível ou guardar o registro na oficina. Repercutir na próxima inspeção da galeria e na autoria do trabalho. | A troca de turno e o nome gravado são fatos distintos. Não concluir culpa. |
| 5 · Mella | `trust_npc_mella_2` e estado da fornada de Renko, se houver | Reservar pães para o turno ou vender vales de retirada. Atualizar o balcão e a fala de Renko, sem pagar novamente pela entrega anterior. | Somente `mella_sabe_renko` permite nomear o freguês. Não ligar o pão ao episódio de Yael sem a revelação correspondente. |
| 6 · Sael | `trust_npc_sael_2`, caixa levada ou adiada | Entregar o que foi autorizado a Maelor ou guardar lacrado e cobrar pelo transporte. Registrar uma hora de maré verificável no cais. | Se a entrega foi adiada, começar pela permissão. O horário não revela o conteúdo da carta. Oferecer outra fonte para o horário na crise. |

## Elenco completo

Pedido mostra cenas e respostas. Finais conta somente as combinações do sistema de ofícios. A última coluna é proposta de design. A coluna de protagonismo indica o primeiro morador e para quem a decisão segue.

| Morador | Pedido | História própria | Finais | Próxima repercussão proposta |
| --- | ---: | --- | ---: | --- |
| Ser Alaric Veyr | 3 / 6 | `patrol` → Velorin | 4 | Na ronda seguinte, distinguir vistoria de registro sem nomes. Convocar Tovin só se participou da audiência. |
| Brumdar Ferro-Quieto | 3 / 6 | `stamp` → Dagna | 6 | Na próxima encomenda, mostrar o punção escolhido ou a garantia da marca do jogador. Dagna já reage na rotina. |
| Padre Corvus | 3 / 6 | `vigil` → Velorin | 4 | No jantar do templo, mudar a fila e o local das fichas. Separar a assistência da investigação da Câmara. |
| Dagna Rocha-Morna | 3 / 6 | — | — | Dar a ela a decisão de como apresentar a escora a Brumdar. Nome gravado não autoriza divulgar a troca de turno. |
| Eiran Valeclaro | 3 / 6 | `tracks` → Savra | 6 | Manter a tigela ou o assobio no estábulo. A etapa seguinte pode mudar o modo de acolher animais. |
| Gruta Panela-Funda | 3 / 6 | `tables` → Orlan | 4 | Exibir banco emprestado ou segundo horário na taverna. Usar a reserva já feita com Orlan. |
| Gurd Carvalho-Torto | 3 / 6 | `brace` → Hund | 4 | Na guarita, mostrar o degrau reparado e a fila desviada. Não revelar o treino a Hund se houve sigilo. |
| Hess Couro-Fundo | 2 / 4 | `leather` → Mirela | 6 | Na oficina, retomar de quem é o crédito pela correia. Respeitar a escolha da própria Liora e sua presença. |
| Hund Carvalho-Torto | 3 / 6 | `knock` → Gurd | 4 | Na ronda, reconhecer se a terceira batida sumiu. Não transformar o som em prova da origem das demais. |
| Liora Canta-Rio | 3 / 6 | Canção e vínculos | — | Preservar amizade, romance e votos como caminhos distintos. Na crise, usar só o gesto realmente aprendido. |
| Maelor Cinza | 3 / 6 | `reflection` → Zrix | 4 | Na ponte, som do guizo ou facho estreito. Separar a lanterna do conteúdo do registro tardio. |
| Mara Vellum | 3 / 6 | `receipt` → Yael | 4 | No cartório, expor apenas o protocolo corrigido. A cópia da febre pode circular sem a lista de pacientes. |
| Mella Forno-Quente | 2 / 4 | — | — | Permitir que decida a próxima fornada. O apelido do freguês respeita o que ela soube de Renko. |
| Mirela dos Laços | 3 / 6 | `ribbon` → Savra | 4 | Na banca, exibir a autoria do próximo lote conforme o acordo. A manga de Pip permanece privada. |
| Nimble Galhobaixo | 3 / 6 | — | — | No quarto seis, medir com Orlan ou fazer um reparo discreto. Proteger a história da tábua de Pip. |
| Orlan Pouso-Curto | 3 / 6 | `supper` → Gruta | 4 | Retomar no balcão a panela compartilhada ou a conta em aberto. Preservar o segredo do quarto seis. |
| Ozzra Fumacazul | 3 / 6 | `tide` → Sael | 4 | No cais, mostrar a proteção de vidro ou os entalhes. Permitir ganho com a distribuição das cópias. |
| Pip Semente-Solta | 3 / 7 | Carta e lar | — | Manter a escolha da carta e de quem participa da conversa em casa. Verificar ausência também no mundo. |
| Renko Três-Sorrisos | 3 / 6 | `batch` → Mella | 4 | No balcão, mostrar o pote devolvido e o destino do pão. Não identificar o pagador antes da revelação. |
| Sael Maré-Quieta | 2 / 4 | — | — | Dar a ele a iniciativa sobre a caixa de cartas. A tábua de marés pode ajudar na preparação tardia. |
| Savra Escama-Verde | 3 / 6 | `hours` → Mara | 4 | Distinguir o formulário anônimo da denúncia médica. Só abrir investigação após a escolha de encaminhar o relatório. |
| Sylveth | 3 / 6 | — | — | No concurso de flores, retomar a parceria ou rivalidade com Tibbet. A pista da raiz exige o pedido posterior. |
| Thalindra Véu-de-Lua | 3 / 6 | `margin` → Maelor | 4 | No Arquivo, registrar a lacuna, as versões ou a adaptação. Não usar a cantiga como pista da música de Liora. |
| Tibbet Vela-Torta | 3 / 7 | Roseira e portão | — | Manter a chave e o direito de recusar visitas. Participar do concurso não encerra a reparação com Corvus. |
| Tovin Mãos-de-Selo | 3 / 6 | `carbon` → Mara<br>`notice` → Alaric | 10 | Cruzar recibos com a patrulha, preservando lacres e a autoria de depoimentos. Não abrir nova trilha antes de usar as duas. |
| Peregrino de Vaalara | 0 / 0 | — | — | Dar voz própria à travessia. Confrontar a ponte desenhada com o leito seco sem revelar quem usa a estrada. |
| Nymirian | 0 / 0 | `markers` → Zrix | 4 | Após Vida, mostrar marcas táteis, placa ou aluguel. Manter uma travessia gratuita e usar amizade. |
| Ancião Velorin | 2 / 4 | `minutes` → Tovin | 4 | Na sessão, mostrar a folha dobrada ou a leitura da ata. A posição do conselho não prova intenção individual. |
| Yael Noite-Mansa | 3 / 6 | `coat` → Mirela | 4 | Na feira, lembrar botão ou remendo. Nunca expor quem dormiu atrás da cortina por causa de uma taxa. |
| Zrix das Estradas | 3 / 6 | `atlas` → Thalindra | 4 | Alterar a legenda e a circulação do mapa. Manter a rota protegida fora do mural mesmo após leilão. |

## Quando a cidade pode reagir

A [cronologia](../../../docs/design/lore/ENREDO.md#L472) e o [ritmo da campanha](../../ritmo-campanha.js) combinam entregas, profundidade e pelo menos 28 dias por trecho até o 95. Os nomes internos de missão não são uma equivalência automática com os atos da lore. Use o marco concluído e a escolha conhecida. Nível sugerido não é trava de enredo.

| Momento | O que pode mudar | O que fica reservado |
| --- | --- | --- |
| Carta até Água · 20 | Balcão, mesa, turno de pão, vasos e boatos de primeira mão após o pedido. | Intenções de Corvus e Velorin, origem da febre, destino da família. |
| Água até Memória · 50 | Vistorias, ata, escala da guarda e mapa parcial. A investigação de Alaric exige Água e o relatório. A rota de Zrix exige a descoberta específica do baú do 40. | Espaço em branco não identifica fugitivos. Cera não comprova autoria. |
| Memória até Vida · 75 | Depoimentos conforme o lacre, autorização de escuta e relato de Maelor apenas depois da cena correspondente. | Não inferir que Liora ouviu a verdade só porque o jogador conhece a canção. Não trazer Nymirian antes de Vida. |
| Vida até crise · 95 | Mostrar a sinalização da Fonte após o pedido de pedras. Cruzar provas independentes do mapa, horário e reparo para orientar a equipe. | Não tratar amizade como conhecimento. Conferir quem está presente e quem pode testemunhar. |
| Ato IV · 100–101 | Recuperar o veredito, a circulação dos registros e quem recebeu crédito. Variar pessoas e serviços no epílogo. | Evitar que uma escolha paga antiga bloqueie sozinha uma solução. Manter alternativas para quem preferiu sigilo. |

Para a primeira rodada, testar duas partidas com o mesmo avanço e respostas opostas. Comparar o objeto na cidade, a fala de um participante, a de alguém sem acesso e o estado após salvar e voltar. O ganho imediato não deve se repetir na mudança de ato.

## Reprodução e limites

- [Inventário em Node](../../testes/auditar-escolhas.cjs) com `node prototipo/testes/auditar-escolhas.cjs`. O ensaio de menus usa pedidos anteriores concluídos, amizade 150, capítulo técnico 5, sem completar o objetivo em exame. Inclui horários e restrições de local. Não inclui os pedidos de confiança criados em aldeia.js nessa amostra de 69. O censo de 80 cenas inclui os de confiança.
- [Inspeção de conversa](../../testes/retratos-elenco.cjs) com `node prototipo/testes/navegador.cjs --retratos-elenco --auditar-escolhas`. Dois pedidos preparados na mesma partida, em sequência, com a carta concluída e pedidos anteriores simulados. A aba Ações foi aberta e rolada até a resposta. O teste mantém a conversa aberta à distância. A localização mostrada no HUD não serve de prova de deslocamento. A inspeção registra o problema sem exigir que continue existindo.
- 231 testes em 12 arquivos, 230 passaram. A única falha ocorreu em [servicos-dos-moradores.test.cjs](../../testes/servicos-dos-moradores.test.cjs#L61). A cobertura inclui estados preparados, escolhas, salvamento, encontros, serviços e calendário. Não houve simulação integral dos quatro atos, de todos os presentes ou de todas as festas.

```powershell
node --test prototipo/testes/ritmo-campanha.test.cjs prototipo/testes/calendario-vinculos.test.cjs prototipo/testes/rotinas-cidade.test.cjs prototipo/testes/servicos-dos-moradores.test.cjs prototipo/testes/dimensoes-sociais.test.cjs prototipo/testes/missoes-e-afinidade.test.cjs prototipo/testes/historias-vaalara.test.cjs prototipo/testes/relacoes-moradores.test.cjs prototipo/testes/cenas-moradores.test.cjs prototipo/testes/reacoes-moradores.test.cjs prototipo/testes/convites-moradores.test.cjs prototipo/testes/encontros-moradores.test.cjs
```

