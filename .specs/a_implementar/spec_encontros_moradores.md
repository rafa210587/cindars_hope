# Protótipo web — encontros entre moradores

Pedido do jogador. Implementar o evento 1 de ref_missoes_moradores_e_eventos_v1 conforme ENREDO e a primeira rodada de A_ULTIMA_MENTIRA_DE_LIORA. Sem alterar a campanha principal, o destino dos personagens ou o combate.

- Em prototipo, catalogar os 14 diálogos em PT e EN. A rede de relacoes-moradores.js orienta os pares. Usar uma visita curta no plano de rotinas-cidade.js para os encontros que exigem deslocamento. Preservar sono, balcões em serviço, festivais e visitas à fazenda. Reunir os participantes no mesmo local. A lembrança do ensaio usa somente Gruta no presente.
- Antes do Fragmento da Água usar as cenas iniciais. A partir dele liberar as cenas da segunda fornada. A descoberta exige a cópia revelada no pedido de Thalindra ou o Guardião do Silêncio concluído. Na ausência de um marco específico, estes são os equivalentes da campanha atual. Exigir registro explícito da perda de Liora para o luto, sem inferi-la por nível ou ato.
- Agendar no máximo um encontro diário, com seleção variável e estável ao recarregar. Salvar IDs e dias em village, sem referências a objetos. Ao cruzar o horário, inclusive ao dormir, registrar o desfecho e +1 entre os envolvidos vivos uma única vez por cena. Se alguém defender o jogador, só conceder +1 pessoal na presença dele. Nos diálogos desta rodada ninguém declara esse apoio.
- Integrar a passagem do tempo em aldeia.js e apresentar a conversa ao encontrar os participantes e os vestígios posteriores na interface de app.js. Incluir scripts/versionamento em index.html. Sem sobrescrever pedidos pessoais.
- Testes em prototipo/testes para fases, disponibilidade, repetição, sono, recarga, consequências, traduções e compatibilidade. Conferir o fluxo em navegador e comparar node --test testes/*.test.cjs com a referência anterior de 24 falhas conhecidas e uma intermitente. Atualizar o estado no refinamento.

## Verificação no protótipo

- `node --test testes/encontros-moradores.test.cjs testes/rotinas-cidade.test.cjs testes/relacoes-moradores.test.cjs` em prototipo passou 14/14, saída 0. Cobertura dos 14 encontros com dados controlados, inclusive as duas cenas que exigem Fragmento da Vida concluído e village.flags.liora_morta verdadeiro. Nenhuma missão atual atribui essa marca.
- `node prototipo/testes/navegador.cjs --encontros` passou no Chrome, saída 0. A partida temporária começou perto da banca, mostrou as duas falas por proximidade, abriu a conversa com E e manteve o vínculo e os vestígios ao recarregar e mudar o idioma.
- `node --test testes/*.test.cjs` em prototipo teve 1.840 aprovados de 1.865, saída 1. As 25 falhas são as 24 da referência mais a manutenção intermitente das quatro vagas. Não houve falha nova identificada.
- Sem promoção para aceite humano. Conferir em gameplay a disposição dos demais grupos, em especial o trio do estábulo, a visita à padaria às 8h e a chegada de Thalindra ao mercado às 22h. Na integração futura da crise familiar, ligar a marca de perda ao desfecho de Liora e rever o restante de sua rotina.
