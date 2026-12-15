# Fazenda de Vaalara · histórico da v1

> Os preços e testes abaixo descrevem a primeira versão. Consulte a [fazenda v2](FAZENDA-V2.md) para os valores e imagens atuais.

14/12/2026 · [Spec aprovada](../../.specs/a_implementar/spec_prototipo_progressao_fazenda_v1.md) · [Projetos no jogo](obras-projetos.webp) · [Casa inicial](obras-casa-inicial.webp) · [Casa ampliada](obras-casa-ampliada.webp)

## Como começar

No mapa de viagem, escolha **Bosque**, derrube duas árvores e abra **Construções**. Os 100 de ouro iniciais permitem escolher entre a cozinha, a estufa ou um abrigo. Uma obra por vez. O preço é debitado ao contratar, com o desconto vigente quando aplicável. A entrega acontece ao amanhecer. Cama, carta, baú, remessas e dez canteiros continuam disponíveis.

| Obra | Ouro base | Madeira | Noites | Entrega |
|---|---:|---:|---:|---|
| Galinheiro | 35 | 4 | 1 | Até quatro galinhas |
| Celeiro | 70 | 8 | 1 | Até seis animais de pasto |
| Expansão do terreno | 60 | 6 | 1 | Quatro canteiros externos |
| Estufa | 100 | 8 | 1 | Quatro canteiros em qualquer estação, com rega própria |
| Cozinha | 80 | 8 | 2 | Fogão e receitas da estação de cozinha dentro da casa |
| Despensa, depois da cozinha | 140 | 12 | 2 | Segundo acesso ao baú compartilhado, de 24 para 48 tipos |
| Queijaria | 90 | 8 | 1 | Um leite de cabra comum vira um queijo em uma noite |
| Vinícola | 120 | 10 | 2 | Cinco uvas Brigandini comuns viram três garrafas em duas noites |

Os últimos quatro preços e prazos são escolhas de balanceamento desta rodada. A ampliação abre áreas úteis dentro do perímetro existente. As fachadas dos anexos continuam visíveis com placas de projeto ou obra. Partidas anteriores recebem cozinha, queijaria e vinícola para preservar as funções já disponíveis. A despensa continua como objetivo. As cópias de teste foram isoladas da campanha pessoal.

## O que o ritmo atual permite

Na simulação das ações da fazenda, duas árvores e 80 de ouro pagaram a cozinha no dia 1. Quatro sementes iniciais de trigo produziram 12 unidades no dia 4. A remessa rendeu 144 ao amanhecer. Com seis cortes de lenha adicionais, foi possível contratar a despensa no dia 5 e terminar no dia 7 com 24 de ouro. A simulação inclui sono, água e pagamento, sem tempo de caminhada. A rota privilegia armazenamento e deixa pouco dinheiro para animais.

Pelos preços básicos do catálogo, transformar leite próprio aumenta o valor de 28 para 65. Três lotes cobrem os 90 de ouro da queijaria. Para vinho, 260 em uvas viram 360 em garrafas. Dois lotes cobrem os 120 da vinícola. Essa conta exclui madeira, abrigo, criação, alimentação, bônus e limites de revenda de itens comprados. **Risco de design** — adubar as uvas ou cuidar bem da cabra pode gerar variantes que a máquina não aceita. Antes de ampliar o catálogo, testar a escolha entre vender a qualidade superior e transformá-la com uma prévia do resultado.

## Comparação de mecânicas e próximos testes

A primeira coluna reúne referências de Stardew Valley. As demais separam o comportamento observado ou localizado no protótipo das propostas para Vaalara. São famílias de mecânicas, sem inventário exaustivo de receitas, eventos ou variantes. As propostas abaixo ainda precisam de decisão de design e spec antes de implementação.

| Referência | Situação em Vaalara | Aplicação sugerida e forma de testar |
|---|---|---|
| [Mapas de fazenda](https://stardewvalleywiki.com/Farm_Maps) e [organização do terreno](https://stardewvalleywiki.com/The_Farm) | Vale fixo, dez canteiros e duas expansões de quatro. | Criar especializações por zona. Comparar tempo de caminhada da casa até lago, cultivos, animais e remessas. |
| [Carpintaria](https://stardewvalleywiki.com/Carpenter%27s_Shop) | Oito projetos em locais fixos. | Mostrar o terreno livre antes da obra e o edifício depois. Para mover uma construção, testar a passagem e a restituição do conteúdo. |
| [Casa](https://stardewvalleywiki.com/Farmhouse) e [cozinha](https://stardewvalleywiki.com/Cooking) | Duas ampliações internas. A cozinha usa ingredientes da mochila. | Permitir selecionar ingredientes guardados, prever o consumo e impedir débito duplo. Depois avaliar quarto, mobiliário e adega. |
| [Ferramentas](https://stardewvalleywiki.com/Tools) e [fabricação](https://stardewvalleywiki.com/Crafting) | Ações custam energia, oficina tem níveis e produção em lotes. | Comparar energia e tempo de preparar dez canteiros antes e depois de melhorar uma ferramenta rural. |
| [Culturas](https://stardewvalleywiki.com/Crops) | Doze sementes, quatro com rebrota. A mudança de estação suspende o crescimento de culturas incompatíveis. | Preservar a dormência de Vaalara e avisar antes do plantio quando a colheita não couber na estação. |
| [Adubação](https://stardewvalleywiki.com/Fertilizer) | Adubos simples e melhorado dão quantidade e qualidade. | Tornar visíveis ganho de qualidade, retenção de água e velocidade como escolhas distintas. Medir ouro por dia ocupado. |
| [Aspersores](https://stardewvalleywiki.com/Sprinkler) e [estufa](https://stardewvalleywiki.com/Greenhouse) | Regador de cinco cargas, chuva externa, irrigador portátil e ajudante de rega. | Testar cobertura fixa por posição com prévia. O portátil usa distância por índice, que pode atravessar ambientes. |
| [Espantalhos](https://stardewvalleywiki.com/Scarecrow) e [tempestades](https://stardewvalleywiki.com/Lightning_Rod) | Clima afeta a rega. Não foi identificada defesa de lavoura por área. | Antes de introduzir perdas, mostrar previsão, área protegida e custo de prevenção. Preservar a primeira safra. |
| [Bosque](https://stardewvalleywiki.com/Trees) e [pomar](https://stardewvalleywiki.com/Fruit_Trees) | Árvores rebrotam em sete dias, videira silvestre em três e hiberna no Gelo. | Vincular coleta a cada árvore visível e distinguir frutas, seiva, madeira e tocos. Verificar persistência individual. |
| [Animais](https://stardewvalleywiki.com/Animals) | Galinha e vaca produzem a cada dia alimentado, cabra a cada dois e ovelha a cada três. Vínculo e negligência afetam o rebanho. | Mostrar próxima produção e alerta de abandono. Avaliar reprodução e ampliações de capacidade depois do abrigo básico. |
| [Feno e silo](https://stardewvalleywiki.com/Hay) | Ração comprada, pasto temporário e ajudante. | Associar corte de capim a reserva de inverno. Comparar custo de sete dias com compra de ração e com silo. |
| [Produtos artesanais](https://stardewvalleywiki.com/Artisan_Goods) e [moinho](https://stardewvalleywiki.com/Mill) | Queijo e vinho agora exigem obra. | Priorizar variantes de qualidade, depois ovos, lã, mel, conservas e farinha. Medir a alternativa de venda direta por lote. |
| [Pesqueiro](https://stardewvalleywiki.com/Fish_Pond) | Lago com pesca, isca e reabastecimento do regador. | Avaliar tanque com lotação, espécie, produção e pedidos. Separar reserva de alimento e venda. |
| [Remessas](https://stardewvalleywiki.com/Shipping) | Prévia, origem das pilhas e liquidação ao dormir. | Apresentar receita por categoria, custo dos insumos e saldo diário. Reabrir o save antes e depois do pagamento. |
| [Agricultura](https://stardewvalleywiki.com/Farming) e [maestria](https://stardewvalleywiki.com/Mastery_Cave) | Experiência pela primeira colheita e habilidades de produção. | Comparar especializações de cultivo, criação e transformação sem tornar uma rota obrigatória. |
| [Coleta automática](https://stardewvalleywiki.com/Auto-Grabber), [colheita assistida](https://stardewvalleywiki.com/Junimo_Hut) e [relatório](https://stardewvalleywiki.com/Farm_Computer) | Até três ajudantes, nove funções. O depósito automático agora respeita a lotação. | Mostrar tarefa, insumos, resultado e motivo de pausa. Testar estoque cheio e ausência de ração. |
| [Eventos noturnos](https://stardewvalleywiki.com/Random_Events), [gruta rural](https://stardewvalleywiki.com/The_Cave) e [coleções comunitárias](https://stardewvalleywiki.com/Bundles) | Visitas, calendário e missões já existem. | Ligar restaurações do vale a entregas sazonais e escolhas locais, sem depender da caverna de combate. |
| [Mascotes](https://stardewvalleywiki.com/Pet_Bowl), [montaria](https://stardewvalleywiki.com/Animals) e [cooperação](https://stardewvalleywiki.com/Multiplayer) | Companheiros trabalham na fazenda. Não foi verificado modo cooperativo. | Priorizar sinais de cuidado e deslocamento. Cabines e propriedade compartilhada dependeriam de decisão sobre multijogador. |

## Specs e responsabilidades

Em [specs implementadas](../../.specs/implementados/), a família **spec_05_farm** cobre construções e armazenamento, expansão, solo e qualidade, irrigação, animais, coleta, árvores, pesca, processamento e venda. A [grade de construção](../../.specs/a_implementar/executadas_build_validated/05_spec_farm_building_footprints_placement_grid_runtime.md) orienta as futuras validações espaciais. [Acesso e feedback](../../.specs/a_implementar/spec_playtest_ui_access_feedback_v1.md) e [pesca](../../.specs/a_implementar/spec_playtest_fishing_lifecycle_v1.md) complementam a consulta. As séries 14, 21 e 23 em [features futuras](../../.specs/features_futuras/) tratam de ajudantes, automação e mascotes. O status Unity dessas specs não certifica a versão web.

Esta sessão tratou de regras, acesso e circulação da fazenda. A sessão de cenários cuidou de árvores, fontes e água. A de NPCs trabalhou em moradores, companheiros e relacionamentos. Não houve alteração de cenas Unity.

## Validação de 14/12/2026

- PASS em `node --test --test-reporter=spec prototipo/testes/*.test.cjs` com 775 de 775 testes. Os [seis casos de progressão](../testes/progressao-fazenda.test.cjs) cobrem o ciclo de sete dias, capacidade, cobrança, colisões, cozinha urbana e migração. A falha de seleção de combate vista na primeira rodada não reapareceu na final. Nenhum código de combate foi alterado nesta sessão.
- PASS no Chromium com `node prototipo/testes/navegador.cjs`, uma variável de ambiente por execução com valor 1. `PROTO_OBRAS_FAZENDA` usou uma cópia nova sem prólogo, com recursos iniciais até entrar na cozinha. Para testar as duas obras posteriores, a cópia recebeu 400 de ouro e 22 madeiras. `PROTO_CIRCUITO_FAZENDA` percorreu baú, cultivo, píer, rega, animais, estufa, cama e recarga em 412 px. `PROTO_ALVOS_FAZENDA` verificou a interação com E e o caminho até a remessa. `PROTO_ANEXOS_FAZENDA` partiu de anexos prontos, animais e insumos de teste e verificou manejo, portas, recarga e coleta após duas noites.
- A captura da casa ampliada revelou chuva dentro da casa. A camada climática passou a excluir os interiores rurais. O teste da despensa passou a conferir o texto do elemento sem depender da caixa aplicada por CSS. A travessia longa no celular teve a espera ajustada.
- PASS em `git diff --check` nos arquivos de código e testes do escopo. O servidor local respondeu HTTP 200 com a versão rural. Os roteiros longos campanha-45 e ciclo-vinicola-campanha foram ajustados e tiveram a sintaxe verificada, sem execução integral.
- Pendente de avaliação humana no navegador. Comparar a clareza das áreas fechadas com as abertas, o peso de gastar 80 dos 100 de ouro no primeiro dia e a conveniência do baú compartilhado. Uma estação inteira, o catálogo completo de pescaria e todas as combinações de ajudantes não foram percorridos manualmente.

Unity validation: NOT RUN  
Reason: escopo aprovado exclusivo do protótipo web.  
Command attempted: nenhum comando Unity.  
Residual risk: Unity compile not validated locally
