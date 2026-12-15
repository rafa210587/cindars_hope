# V7 · Obras progressivas e distrito rural ao sul

## Ampliação aprovada após a temporada de Semeio

Esta revisão substitui as capacidades anteriores. Estufa I, II e III oferecem 8, 16 e 32 vagas cumulativas em salas de 8, 8 e 16. Preservar preços, prazos, cultivos e posições lógicas existentes. Manter o limite de oito cultivos lunares. A porta externa leva a um interior próprio com corredores, acesso às alas liberadas e reservatório para reabastecer a pé. Aproximar o posto dos animais do corredor central e sinalizá-lo no terreno. Verificar as rotas, a migração e a economia durante 28 dias de Brasa sem crédito adicional.

> Aprovada por Rafa em 14/12/2026 para implementação sequencial no navegador. [Implementação, resultados e limites](../../prototipo/evidencia/FAZENDA-V5-V13.md) · [Diário V7](../../prototipo/evidencia/safras-progressivas/v7.json). Aceite integral pendente.

Proposta de 14/12/2026 para o navegador, aprovada por Rafa para implementação. Dependências de comportamento em [V6](spec_prototipo_fazenda_v6.md) e de circulação da área `south` no plano da fazenda. Base de preços e retornos no [estudo de Semeio](../../prototipo/evidencia/TEMPORADA.md). Terreno livre e moradia permanecem adquiridos. V11 assume a casa e a adega.

## Spec

**R7.1 · Decidir antes de pagar.** Em Construções, separar novas obras, melhorias possíveis e concluídas. Exibir nível atual e seguinte, planta, fachada, ocupação, requisitos, preço com desconto, saldo projetado, materiais faltantes e data no calendário local. Mostrar a utilidade marginal e o insumo limitante. A confirmação redesenha previamente o lote no mapa com saída e caminho. Um projeto ativo por campanha, uma cobrança no aceite. Durante a reforma o nível anterior continua funcional. Bloquear compra dupla, salto de nível e instalação sobre passagem reservada. A primeira noite mostra base, a intermediária estrutura e a última acabamento. Obras de uma noite mostram apenas montagem. Nenhum consumo de insumos ao visualizar.

### R7.2 · Melhorias de instalações existentes

Preço de cada etapa em ouro / madeira / pedra / noites, sempre adicional. Nível I preserva os valores vigentes. Exigir nível anterior e vaga de obra. Preservar o desconto de Nimble de 20% com os requisitos vigentes, arredondando o ouro para cima uma vez. Não descontar tempo, insumos nem aplicar ao mesmo orçamento duas vezes.

| ID | I existente | II proposto | III proposto |
|---|---|---|---|
| coop | 250/12/0/2 · 4 aves | 620/22/6/3 · 8 vagas, incubadora, pato, coelho | 1500/42/16/4 · 12 vagas, dispensador e cesto coletivo |
| barn | 650/24/0/3 · 6 vagas | 1300/40/16/4 · 10 vagas, maternidade, porco | 3200/70/30/5 · 16 vagas, manjedoura automática e coleta em lote |
| greenhouse | 2800/60/0/5 · 4 canteiros | 4100/72/24/5 · 12 canteiros | 8400/96/48/7 · 24 canteiros e rede interna |
| cheese | 1000/30/0/3 · 1 cuba | 1300/32/12/3 · 2 cubas | 3000/54/24/5 · 3 postos, o último admite cura |
| wine | 1800/40/0/4 · 1 prensa | 2200/44/16/4 · 2 prensas | 4600/68/32/6 · 3 postos, o último admite envelhecimento |

- **Galinheiro.** A segunda ala abre corredor de ninhos, bacia rasa para patos e refúgios para coelhos. A terceira exibe rosca de distribuição, janela do reservatório e caixa de coleta. Agrupar por espécie e contar vagas reservadas de V6. Aves e coelhos consomem ração. Sem estoque, sinalizar fome.
- **Celeiro.** Ampliar internamente com uma segunda sala ligada às baias. Manter a porta original e o silo independente da reforma. II abre maternidade e terreiro de trufas. III mostra trilho de feno e carrinho de coleta. Não criar comida nem recolher produtos que não caibam na mochila. A transferência coletiva é integral com prévia de espaço, mantendo a retirada individual.
- **Estufa.** Manter os quatro pontos originais. Acrescentar duas salas de vidro com entrada interna, uma de 4×2 e outra de 4×3 canteiros. Espaçar centros em 40×36 pixels locais, reservar borda de 32 e corredor de 24 após cada duas linhas. Cada ponto acessível sem atravessar mobília. Na III, ligar à água da V5 com prioridade configurável. Falta de água libera rega manual. Chuva externa não atravessa o vidro. A cobertura permanece por canteiro, sem empilhar dias de crescimento.
- **Produção.** Na queijaria mostrar cubas de cobre, formas e prateleira de cura. Na vinícola instalar lagar, torneiras e barris marcados por lote. Cada posto mostra vazio, trabalhando, pronto e saída bloqueada. O último posto III aceita lote comum ou maturação de 14 noites com adicional de 40% sobre queijo ou vinho comum, conforme V9. Nunca simultâneos. Exibir a receita e comparar a margem com vender o insumo ou ocupar o posto com outro lote. A maturação e as receitas novas aguardam V9.
- **Arte.** No mapa principal manter as bases sólidas e portas antigas. Diferenciar II por água de telhado, materiais e bandeirola. III recebe torre de ventilação, janelas de claraboia, engrenagens ou chaminé de acordo com a função. Alas internas devem estar legíveis na fachada. Remover a frente superior quando o jogador passa atrás. Sem esticar sprites existentes.

### R7.3 · Capacidade e retorno

Hipóteses a testar sem subsídio. Madeira vale 3 e pedra 2 na comparação com remessa. O tempo até compensar usa custo da reforma e dos animais adicionais dividido pela margem incremental realizada após crescimento. Abaixo, aproximações sem bônus de qualidade, custo financeiro ou mão de obra.

- Galinheiro II com quatro novas galinhas custa 620 + 66 + 12 + 320 = 1018. Com ração a 1 cada, quatro ovos comuns rendem 44 líquidos por dia. Acrescentar 12 rações da infância. São 24 dias produtivos, mais 3 de crescimento e 3 de obra.
- Celeiro II com quatro vacas custa 1300 + 120 + 32 + 1040 = 2492. Mais vinte rações iniciais e 136 líquidos por dia maduro, são 19 dias produtivos, mais cinco de crescimento e quatro de obra. Se a vaca dominar, verificar abastecimento, preço do leite e demanda da indústria antes de aumentar o preço de todos os animais.
- Vinícola II custa 2364 equivalentes. Cada lote adicional de cinco uvas comuns concorre com suco por 300 e rende 420. Precisa de 20 lotes adicionais, 100 uvas e ao menos 40 noites de ocupação contínua. Sem produção excedente o posto extra não dá retorno. Os 24 canteiros protegidos da estufa III devem ser testados junto a três prensas, inclusive durante o Gelo.
- As dez reformas somam 30.220 em ouro antes de materiais e do desconto. Comparar com 26.516 de saldo no ano misto anterior, sem supor que o saldo se repita após novos ganhos. Objetivo de projeto é sustentar escolhas no segundo ano, sem exigir que o primeiro ano complete todas as obras.

### R7.4 · Instalações ao sul

Saída gratuita pela estrada sul da sede. Área `south` com 32 colunas e 24 linhas, célula de 32×24 pixels lógicos. Origem noroeste em (0,0), âncora superior esquerda, medidas incluem base e apoios. Estradas livres nas colunas 15–16 e linhas 8–9 e 16–17. Em construções fechadas reservar a saída na primeira célula livre ao sul da porta, preferir o centro à esquerda e manter duas células de aproximação. Cada posição pode ser alterada pela V10 após validar rotas. Não mover o ponto de água nem a faixa coletiva de forragem.

| ID e origem | Tamanho | Ouro / madeira / pedra / noites | Uso e leitura no mundo |
|---|---|---|---|
| mill (2,2) | 4×4 | 480/20/10/3 | Quatro postos, pás giram conforme a fila, sacos indicam saída. Moagem V9 |
| shed (8,2) | 6×5 | 900/30/12/3 | Seis bases de máquina, passagem central e bancada de manutenção. Máquinas cobradas à parte na V9 |
| stable (18,2) | 5×4 | 1200/36/14/4 | Uma montaria, sela visível e bebedouro. Serviço abaixo |
| pond (24,2) | 6×4 | 720/12/24/4 | Até seis peixes. Margem de coleta e ondulação por atividade. Ciclo V9 |
| southWell (10,13) | 1×1 | Gratuito | Água e saída para bomba. Acesso garantido em (10,14). Mesmo fluxo de abastecimento da V5 |
| apiary#1 a apiary#4 (2 a 5,11) | 1×1 cada | 240/8/0/1 por caixa | Uma saída por caixa, abelhas e flores. Polinização V8 |
| compostBin (12,11) | 2×1 | 120/6/0/1 | Um lote fechado, tampa, vapor e cor de composto. Conversão V9 |
| Forragem (19,11) | 8×4 | Terreno livre | 32 células exclusivas para semear e cortar com V6, sem animais atravessando mapas |

Construir apenas instalações com rotina de uso disponível na versão entregue. Para as demais, mostrar projeto futuro sem botão de compra. Nos postos individuais, reservar a célula imediatamente ao sul para uso, inclusive entre caixas. V8 e V9 são donos da biologia, receitas, preços e duração de lotes. V7 entrega capacidade, portas, prévia, contratação e persistência. O estoque pronto bloqueia a reutilização de cada posto até retirada.

**Estábulo.** A primeira montaria integra o custo da obra. Ação junto à sela, +30% de velocidade de caminhada somente no exterior de `farm` e `south`. Não acumular com outro bônus de montaria. Limitar ao menor espaço livre da rota de ida e volta. Exigir uma ração no primeiro passeio do dia, sem nova cobrança na volta. Se faltar alimento, continuar a pé. Desmontar em ponto validado antes de porta, canteiro em uso, cidade ou caverna. Nunca teletransportar entre áreas bloqueadas. Recuperar montaria no estábulo ao dormir. Comparar 10 percursos iguais com e sem sela, excluindo telas e incluindo embarque. Sem vantagem medida em trajeto longo, revisar o custo antes da publicação.

## Plano técnico

1. Em `prototipo/obras-rurais.js`, cadastrar planos por ID e nível. Exportar `nivel(v,id)`, `capacidade(v,id)`, `quote(s,id,target)` e `stations(v,id)`. Tratar IDs de caixa como instâncias independentes, nunca como níveis. Em `aldeia.js`, reaproveitar `projectPrice`, `buildings` e conclusão em `dawn`. Manter comandos antigos para I e acrescentar `v:buildings:upgrade:<id>:<target>`. Revalidar recursos, desconto, posição e pré-requisitos no despacho antes de debitar tudo. O marco de oito obras históricas conta os oito IDs originais, sem somar níveis ou novas instalações.
2. Em `estado.js`, migrar `homesBuilt` distintos para `village.buildingLevels` com nível I, mantendo `homesBuilt` e sua ordem para consumidores legados. `construction` recebe `id,target,ready`, sendo I o alvo legado. Na entrega só adicionar a `homesBuilt` se ausente. Reservar `village.farmArea` com padrão `farm`. Manter localização de retorno de interior em área e célula de entrada. Não salvar o cavalo em movimento. Salvar o último dia de alimentação da montaria.
3. Migrar lotes de `v.process` para `village.stationJobs` na chave `<buildingId>:<slot>` com índice a partir de 0, preservando `ready`, qualidade e origem dos insumos do posto 0. Uma única fonte de escrita. Trocar leituras de menu, visual, teste e coleta para o mesmo acesso. Caso existam duas versões divergentes do mesmo lote, recusar a gravação e manter a cópia íntegra. Rejeitar posto fora do nível, receita incompatível, materiais negativos e data inválida. Sem repetir débito, vencimento ou resultado após recarga.
4. Em `fazenda-visual.js`, substituir módulo quatro em `location` por tabela de sala e slot para `greenhouse`. Em `estado.js` e `terreno-livre.js` aceitar slots exclusivos de 0 até capacidade menos um, manter expansão com quatro. Acrescentar somente a diferença de canteiros e preservar adubo, idade, umidade e seleção. Em `interiores-fazenda.js`, suas plantas, `mundo.js`, `app.js` e páginas de entrada, resolver por área, sala e ID antes de desenhar ou navegar. Invalidar rotas ao concluir obra ou reposicionar lotes. Exibir preços e dependências em português e inglês.

## Tarefas e aceite

1. R7.1–2. `orcamentoNoLimite` com 619 e 620 de ouro para galinheiro II sem desconto, insumos completos. Com desconto cobrar 496. `obraEmUso` mantém quatro vagas até a entrega e oito na manhã exata. `nivelLegado` mantém as oito obras e as duas ordens de estufa e expansão.
2. R7.2–3. `estufaSemSobreposicao` exige 24 destinos únicos por sala e slot. `postosIndependentes` mantém três filas sem duplicar ao recarregar. `loteAntigo` retira uma única vez o vinho de ouro iniciado antes da atualização. `saidasLotadas` conserva os lotes e produtos quando não couberem.
3. R7.4. `plantaSul` confere limites, estradas, acessos, retorno ao mapa e rotas sem atravessar água, objetos ou portões. `selaDiaria` exige uma única ração em dois passeios no mesmo dia. Executar `node --test prototipo/testes/obras-niveis.test.cjs prototipo/testes/progressao-fazenda.test.cjs prototipo/testes/terreno-livre.test.cjs`, esperar `fail 0`. Registrar imagens por nível, entrada e saída com mouse, teclado e toque.
4. Repetir 28, 112 e 224 dias com 100 de ouro iniciais e inventário normal. Medir caixa e rotas com o mesmo plantio e níveis diferentes, insumo ocioso, custo por posto ocupado, primeiro dia de vantagem sustentada e tempo de trabalho. Executar também roteiro rural sem mineração para provar acesso a pedra e madeira. Valores de III, ganho de montaria e densidade visual ficam sujeitos à medição e aceite.
