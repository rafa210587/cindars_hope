# V12 · Encomendas, feira e legado da fazenda

> Aprovada por Rafa em 14/12/2026 para implementação sequencial no navegador. [Implementação, resultados e limites](../../prototipo/evidencia/FAZENDA-V5-V13.md) · [Diário V12](../../prototipo/evidencia/safras-progressivas/v12.json). Aceite integral pendente.

R1 · proposta para navegador, 14/12/2026 · aprovada por Rafa para implementação. Depende de [V6](spec_prototipo_fazenda_v6.md), [V8](spec_prototipo_fazenda_v8.md) e [V9](spec_prototipo_fazenda_v9.md). V11 dá espaço de exposição. [Contratos comuns](../../docs/refinements/a_implementar/ref_fazenda_vaalara_v5_v13.md).

## Spec

**12A · Quadro junto às remessas.** Na primeira manhã de cada semana oferecer um pedido básico e um especializado. Aceitar um, sem taxa. Prazo até dormir no sétimo dia da semana. Exibir retrato do cliente, destino, quantidade, qualidade mínima, saldo elegível, preço total, comparação com remessa e dias úteis restantes. Manter a oferta no quadro da fazenda e no diário mesmo depois de mudar de cena. Permitir desistir sem multa, sem rerrolar até a semana seguinte. D1 apresentar tutorial curto, destacando que encomendas são opcionais.

| Cliente e condição | Lote comum | Valor bruto | Prêmio | Total |
|---|---|---:|---:|---:|
| Renko em Semeio ou Brasa | 6 trigos | 72 | 10 | 82 |
| Pip em Véu | 4 cenouras | 64 | 9 | 73 |
| Estalagem no Gelo | 4 nabos | 72 | 10 | 82 |
| Eiran com poedeiras | 4 ovos | 48 | 7 | 55 |
| Estalagem com produção de queijo | 2 queijos de cabra | 250 | 37 | 287 |
| Hess com tear | 2 tecidos de lã | 220 | 33 | 253 |

Todos os valores usam produtos próprios comuns. Prêmio = mínimo entre 60 e piso de 15% da referência comum, uma vez por semana. Pagamento da mercadoria respeita o valor da qualidade efetivamente aceita. Não aplicar marca de remessa ou desconto de loja. Proibir revenda de lotes comprados pelo sistema de prêmio. Transformações devem manter a procedência da V9. Prévia separa itens elegíveis dos reservados ou comprados. Não consumir ouro ou prata sem escolha explícita. Exigir confirmação do lote completo. Não duplicar entregas de missão, festival e remessa. Transferir para caixa lacrada, liquidar no próximo amanhecer em linha própria e liberar os itens da mochila na entrega. Não expirar caixa já lacrada.

Gerar a partir de ano, semana absoluta e ID da propriedade já persistido ou semente do mundo. Congelar ofertas. Só ofertar se houver estoque próprio, produção já encaminhada ou prazo plausível. Exemplo D1, quatro sementes iniciais de trigo rendem oito unidades ao amadurecer. Para nabo no Gelo, 6 noites exigem semear no primeiro dia. Oferecer alternativa com estoque quando a semente não for acessível. Se só houver pedido básico viável, segunda vaga informa o requisito. Não exigir possuir animais para participar. Não substituir os pedidos narrativos de moradores.

**12B · Feiras dentro do calendário.** Preservar os oito eventos de `AldeiaDados.festivals`, suas missões e horários. Incluir bancas opcionais somente nos dias indicados. Permitir inscrição na véspera e entrega até 17h no dia, resultado às 18h ou na carta do amanhecer se a pessoa dormir cedo.

| Dia anual | Evento | Modalidade |
|---|---|---|
| 7 | Plantio | Mostruário iniciante de uma cultura. Participar concede placa de madeira, uma por perfil |
| 21 | Caravana | Mostra de animais, prévia do animal e nome no cercado. Sem retirar o animal do ciclo diário |
| 63 | Colheita | Cesta de até três itens de espécies distintas, em paralelo à missão de colheita dourada |
| 112 | Ano Novo | Artesanato e balanço anual da propriedade. Mostrar troféus, produção e receitas líquidas |

Pontuação de cesta e artesanato por espaço ocupado = 15 + 0/5/10 por qualidade comum/prata/ouro, premium equivale a prata. Mais 15 pela presença de três famílias distintas entre campo, pomar, animal, artesanato e mel. Máximo 90. Produto sem graduação recebe 5 extras se processado com ingredientes próprios. Aplicar só uma regra de qualidade. Animal recebe até 40 por vínculo (4 por dia contínuo até 10), 30 por dias alimentados nos últimos 7 (piso proporcional), e 20 se adulto e sem negligência. Em histórico antigo desconhecido computar dias registrados, exibir projeção antes de inscrever. Bronze 30, prata 55, ouro 75. Mostrar como ganhar os pontos faltantes. Premiar roseta na coleção e aparência de placa, sem multiplicador permanente.

Bloquear uma única inscrição por modalidade e ano. Consumir os itens aceitos como doação à feira, informando perda e preço antes de confirmar. A inscrição de animal guarda retrato, ID e nota, sem transferir posse ou congelar o estoque. Eventos sem inscrição não punem. Painel da fazenda oferece caminho até a banca, não inscrição remota na cidade. Não bloquear a missão de D63 se a última colheita dourada seria doada sem aviso.

**12C · Ano 2.** Livro de safras com abas por ano, quatro estações, totais por família, melhor nota, contratos e primeiro produto. Desbloquear moldura de especialista com 6 encomendas e duas modalidades, dar alternativa de 12 encomendas para quem evita a cidade. Ano 2 oferece pedido de qualidade, ainda limitado a 60 de prêmio, e encomendas decorativas de brasão, espantalho e ladrilho. Sem zerar progresso. Não conceder prêmio retroativo com dados desconhecidos. Registrar movimentações da fazenda a partir da migração. Mostrar separadamente caixa recebido, compras rurais, obras e estoque, sem confundir saldo geral do RPG com lucro agrícola.

## Plan e tarefas

1. `prototipo/feira-rural.js` cria offers(s,week), eligibleLots(s,line), quoteDelivery(s,id,lots), score(entry), settle(v,day). Consultar as receitas, prazos e estoques reais. Em `aldeia.js:list/info/act` adicionar área ruralOrders e ações v:ruralOrders:accept, deliver, exhibit com validação integral no despacho. Usar as funções existentes de procedência de `shipmentQuote` para conferir quantidades, sem gravar itens simultaneamente no envio. Em dawn liquidar antes de gerar semana, computar resultado antes da virada anual. Fazer a mesma operação no sono e no avanço de tempo.
2. Em `estado.js` validar village.fair={week,offers,chosen,locked,exhibits,awards,years}. Pagamento keyed por contrato e semana, um crédito por chave. Contadores inteiros, enums, itens válidos. Migrar vazio, reconstruir ofertas no dia corrente sem desfazer entregas. Não usar data real. Manter apenas totais anuais, oito resultados recentes e livro de melhores notas. Eventos anteriores mantêm seus próprios IDs.
3. `app.js` liga diário, quadro e confirmação. Em `fazenda-visual.js` desenhar lacre antes da coleta e envelope pela manhã. Em `mundo.js` e no ponto de festival existente, bandeirolas, banca, fitas de cor e selo também distinguível por forma. Tela de celular com preço e perda visíveis na mesma confirmação. Resultado legível mesmo com animações reduzidas.
4. Testar `node --test prototipo/testes/feira-rural.test.cjs` com zero falhas. `pedido_renko` D1 → D4 doa 6 trigos, +82 uma vez D5. `comprado` recusa 6 trigos de loja. `semana_fechada` D7 aceita antes de dormir e paga D8 apesar da troca. `dupla_cesta` recusa replay após recarga. `ultima_dourada` preserva o item ao cancelar. `ano_113` mantém troféu e cria outra chave. `sem_evento` mantém tarefas de Luas e Torneio. Capturar a jornada da banca e o diário. Repetir 112 dias com e sem contrato. Prêmio máximo anual de 960 antes de custos, equivalente a 16 semanas × 60.
