# V8 · O que vale a pena deixar crescendo?

> Aprovada por Rafa em 14/12/2026 para implementação sequencial no navegador. [Implementação, resultados e limites](../../prototipo/evidencia/FAZENDA-V5-V13.md) · [Diário V8](../../prototipo/evidencia/safras-progressivas/v8.json). Aceite integral pendente.

Revisão 1 · 14/12/2026 · Proposta para navegador, aprovada por Rafa para implementação. Requer endereços e rega V5, limites de obras e apiário [V7](spec_prototipo_fazenda_v7.md). Alimenta a [V9](spec_prototipo_fazenda_v9.md). Valores de projeto, sujeitos a ensaio.

## Spec

O jogador decide entre colher uma flor para vender, deixá-la para as abelhas ou transformá-la em essência. Decide também se ocupa terreno por um ano com árvores, se planta no Gelo e se vale a pena esperar uma colheita gigante. Começar sem visitar a mina. As sementes iniciais e as 12 culturas atuais continuam disponíveis.

### A8.1 · Quadro de plantio

No seletor de sementes e na banca de Renko, mostrar estações, preço pago, dias regados, próxima colheita mais cedo, número de unidades, rebrotas possíveis até a troca e venda comum prevista. Considerar a passagem acelerada para o dia 14 existente em `aldeia.js:dawn`. Sinalizar em âmbar quando faltar tempo. Permitir semear no fim da estação válida após confirmação. Fora da estação, manter a dormência e permitir retirar a planta com pá e confirmação sem devolver sementes. Planta que amadureceu no último amanhecer válido pode ser colhida depois. Estufa ignora estação e chuva.

| Sufixo de item_seed_ e item_crop_ | Venda da semente na loja | Estações | Dias regados | Colheita comum | Margem/dia regado |
|---|---:|---|---:|---:|---:|
| sunbell · sineta solar | 8 | Semeio e Brasa | 4 | 2 × 18 | 7 |
| veil_iris · íris do Véu | 12 | Véu | 5 | 2 × 24 | 7,2 |
| frost_turnip · nabo de geada | 10 | Gelo | 6 | 2 × 18 | 4,33 |

Renko repõe 12 pacotes de cada espécie ativa por manhã, mais 4 da próxima estação nos últimos três dias. Usar preço explícito antes de desconto. Sem rebrota nestas três variedades. Prata rende uma unidade extra a 1,5×, ouro uma extra a 2×, como no jogo. No Gelo a água comum basta. O nabo permite trabalho externo, mantendo a vantagem da estufa para uvas. Exibir ganho incremental após custo do adubo, inclusive quando negativo. O cálculo de margem simples desconta só a semente. Não antecipar bonificações na carteira.

### A8.2 · Pomar

O seletor da ferramenta Muda oferece o pinheiro atual de 12 e as três mudas abaixo. Comprar e plantar com 3 de vigor e uma transação. Informar em qual estação esperar o fruto antes de debitar. Permitir na fazenda e no sul, com sugestão de quatro centros em (2,20), (5,20), (8,20), (11,20) no terreno sudoeste. Área de 3×3 inteiramente livre ao plantar. Depois, os oito vizinhos permitem caminhar, flores e piso, mas impedem outra copa sobreposta ou obra. Bloquear somente o tronco para navegação. Rejeitar estufa, cercas, água, rotas de acesso e zona reservada para construção.

| ID do fruto | Muda | Amadurece em | Produz em | Venda | Receita máxima em 28 dias adultos |
|---|---:|---:|---|---:|---:|
| item_fruit_pear | 180 | 14 noites | Semeio | 24 | 336 |
| item_fruit_amber_plum | 240 | 18 noites | Brasa | 30 | 420 |
| item_fruit_apple | 180 | 14 noites | Véu | 24 | 336 |

Dividir a idade em broto, muda e jovem nos primeiros três terços antes de adulto. Crescer mesmo no Gelo. Sem rega. A cada duas noites completas como adulta em estação produtiva, adicionar um fruto, até três. Ao encher, pausar sem crédito retroativo. Fora da estação, zerar progresso parcial, conservar frutos maduros. Sacudir junto ao tronco custa 1 de vigor e recolhe tudo se couber. A macieira comprada precisa de oito frutos para superar o preço da muda, a ameixeira empata no oitavo. Comparar com o custo de oportunidade dos vizinhos e o tempo até a próxima estação.

As macieiras nativas identificadas por `ArvoresRurais` começam adultas sem frutos retroativos. Preservar exatamente tocos, dias restantes e remoções da V4. Permitir corte adulto, avisando quantidade de frutos que será perdida. Receber quatro madeiras uma vez, zerar fruta e contador. Rebrota em sete dias, mesma espécie. Pá sobre toco encerra o ciclo. Árvore comprada ainda imatura só admite desistência com pá, sem madeira ou devolução. Ajudante de lenha ignora frutíferas por padrão. Nunca repor árvore nativa removida por troca de estação.

### A8.3 · Flores e abelhas

Em cada caixa `apiary#1..4` concluída, visualizar raio de três células pela maior distância entre eixos e a flor atendida. Ao fechar o dia, fazer uma única alocação, no mesmo mapa, das flores maduras externas em estação. Ordenar caixas por ID e escolher a flor livre mais próxima, desempate por linha e coluna. Uma flor por caixa e por dia. Uma flor atende apenas uma caixa. Exemplo no sul com flores na linha 13 e caixas na 11. Colher a flor antes de dormir impede o bônus daquela noite.

Em Semeio, Brasa e Véu uma caixa trabalha quatro noites, inclusive com chuva. Gelo pausa o progresso. Ao completar, entregar um `item_artisan_honey` de 36 ou, se ao menos três das quatro noites tiveram flor, um `item_artisan_honey_floral` de 54. Uma saída por posto. Recolher manualmente. O ciclo só recomeça após retirada. Nenhuma flor é consumida. O ganho adicional de 18 por ciclo precisa de duas entregas para igualar uma colheita comum de sineta e três para superar uma de íris. A caixa custa 240 e 8 madeiras, equivalentes a 264 com madeira a 3. Oito entregas comuns ou cinco florais cobrem a caixa antes do custo das flores. Registre o período inicial sem floração.

### A8.4 · Outras escolhas de terreno

- **Trepadeira**. Para novas uvas, oferecer suporte reutilizável de 2 madeiras, na própria célula, removível após a cultura. Reduzir a rebrota de quatro para três dias regados. Preservar as vinhas atuais. Não mudar a colisão. Limitar o bônus à primeira rebrota de cada plantio e medir o salto de rendimento no limite de estação.
- **Abóbora gigante**. Marcar no quadro uma área 3×3 de abóboras comuns maduras, externas e sem adubo. Travar as nove individualmente contra colheita por ajudante. Esperar duas noites regadas no Véu. Ação única com machado por 6 de vigor rende 21 unidades em vez de 18, ganho bruto de 132. Confirmar só se restarem as duas noites. Falta de rega pausa. Ao virar a estação, devolver nove maduras se incompleta. Se completa, permanecer inteira. Nunca recolher a gigante e as nove separadamente.
- **Espantalhos**. Receituário da oficina, 6 madeiras e 2 fibras. Cobertura de raio 3 em cada eixo, quadrado 7×7. Fazer bandos anunciados na véspera dos dias 7 e 21 de Semeio, Brasa e Véu. Mostrar célula-alvo entre maduras externas descobertas da propriedade inteira, escolhendo a de menor valor unitário e desempate por endereço. Proteger, colher ou espantar interagindo até 17h. Sem defesa, perder uma unidade da próxima colheita daquela planta, mínimo de uma restante. Uma ocorrência por data, sem substituir alvo após ação. Excluir flores, árvores, gigantes, estufa e primeiro ano até o dia 14. Medir uma rota sem defesa antes de tornar a regra padrão.
- **Solo**. Reutilizar prata e ouro. Acrescentar cobertura de palha opcional em vez de adubo, 1 fibra por célula. Enquanto durar aquele plantio, a primeira rega cobre dois dias consecutivos uma única vez. Sem empilhar com chuva ou aspersor e sem reativar na rebrota. Guardar indicador de retenção. Extração de sementes fica na V9.

## Plan

1. Em `prototipo/aldeia.js`, registrar novos itens antes de percorrer `varieties`, pois o laço atual só corrige itens existentes. Usar o catálogo comum para nomes, preços, pilhas de 99 e estoque. Criar `prototipo/safras-rurais.js` com `forecast(s,address,seed)`, `preview(s,command)`, `apply(s,command)`, `dawn(s,closedDay)`. Incluir nos dois HTML e no carregador Node. Ações `v:crop8:<ação>:<id>` passam por `Estado.dispatch` e revalidam área, alcance, vigor, itens, espaço e saldo. IDs estáveis, sem índices do vetor ou endereço de tela.
2. Em `aldeia.js:dawn`, computar elegibilidade floral antes do avanço da lavoura e dos ajudantes usando o dia encerrado. Aplicar retenção, idade e chuva na ordem existente, depois árvores e gigantes, por último novos alvos e automação. Rodar mesmo com jogador fora. Em `cultivate`, compartilhar rendimento e proteção com colheita manual, menu e ajudante. Uma única atualização por dia pelo marcador de fechamento.
3. Em `arvores-rurais.js`, integrar espécie ao índice, invalidar ao cortar, remover ou mudar mapa. Não gravar alterações no editor. Em `terreno-livre.js` e `fazenda-visual.js`, consultar a mesma máscara para prévia e colocação. Em `estado.js`, validar `village.crops8={version:1,lastDay,trees,plots,hives,giants,birds}`. Chaves de árvore nativa por ID existente, as outras por endereço V5. Guardar só espécie, data, contador 0–1 e estoque 0–3 além da referência lógica ao tronco. Em parcelas, suporte, bônus usado, retenção, redução e grupo. Nas caixas, noites 0–4, florações até noites e saída pendente mantida exclusivamente em village.stationJobs no posto V7. Rejeitar interseções, dias futuros ou saída simultânea em dois registros. Save anterior cria estruturas vazias no dia corrente, sem retroagir, sem alterar `v.orchard`.
4. Em `solo-vivo.js`, `fazenda-visual.js`, `gestos-rurais.js`, `barra-rural.js` e `app.js`, desenhar semente, broto, folhas, floração e maturidade por silhueta. Sineta dourada pendente, íris violeta ereta, nabo branco exposto na geada. Cachos na treliça e sombra contínua sob a gigante. Troncos com flores, frutos contáveis e folhas balançando ao sacudir. Caixa com voo curto entre flor e entrada, sem voo na chuva, favo visível ao ficar pronta. Indicar texto e ícone de cobertura, sem depender de cor. Desenhar apenas na câmera. O relógio da animação nunca produz itens.

## Tasks e aceite

Na ordem A8.1 → A8.2 → A8.3 → A8.4, adicionar testes em `prototipo/testes/safras-rurais.test.cjs`. Executar `node --test prototipo/testes/safras-rurais.test.cjs prototipo/testes/terreno-livre.test.cjs prototipo/testes/arvores-rurais.test.cjs`. Esperado `fail 0`.

| Caso | Resultado exigido |
|---|---|
| Virada | Nabo semeado no dia 85 e regado seis dias amadurece no 91. Sem água fica parado. Estufa permite plantio fora do Gelo. |
| Fruta | Muda no dia 1 adulta no 15, pera no 17, três no 21. Dia 25 ainda três. Salvar, colher, recarregar save posterior e tentar novamente rende zero. |
| Caixa | Duas caixas com uma flor durante quatro noites rendem 54 + 36. Tirar a flor na terceira tarde limita a 36 + 36. Moeda só após venda. |
| Colheita | Gigante com mochila cheia continua inteira. Liberar espaço rende 21 uma vez. Ajudante, menu e ação direta respeitam a reserva. |
| Proteção | Recarregar não troca o alvo. Proteção colocada antes do prazo evita a perda. Um bando nunca desconta duas vezes. |

Em navegador, filmar sacudida e colheita em teclado e toque. Comparar em partidas novas de 112 dias com 100 de ouro, sem concessões, a rota base, nabo externo, uma de cada árvore, flor para venda, mel com e sem flor e uva com e sem suporte. Registrar datas, ocupação, incentivos perdidos, vigor e remessas. Os 12 cultivos originais continuam jogáveis sem comprar estruturas. Os preços acima só passam a recomendação final após medição.
