# V11 · A casa ao longo dos anos

> Aprovada por Rafa em 14/12/2026 para implementação sequencial no navegador. [Implementação, resultados e limites](../../prototipo/evidencia/FAZENDA-V5-V13.md) · [Diário V11](../../prototipo/evidencia/safras-progressivas/v11.json). Aceite integral pendente.

Revisão 1 · 14/12/2026 · **Proposta de navegador, aprovada por Rafa para implementação.** Ordem de execucao 11. Depende da [produção V9](spec_prototipo_fazenda_v9.md) e do [editor V10](spec_prototipo_fazenda_v10.md). Bloqueia a integração dos troféus domésticos V12. Valores novos são hipóteses.

# /speckit.specify

## AC11.1 · Crescimento modular

Manter o primeiro quarto habitável, com cama, lareira, carta e baú. A cozinha prepara alimentos, a despensa concentra o estoque. Depois, o jogador escolhe entre conforto, memória da campanha, produção e jardim. Não exigir uma decoração para receber o benefício de outra. Projetos usam a fila comum de construção, o calendário e o preço descontado de `projectPrice` quando elegível. Indicar preço efetivo, madeira, data de entrega, acesso e utilidade antes de pagar.

| ID | Requisito | Ouro / madeira / noites | Mudança observável |
|---|---|---|---|
| kitchen | Casa inicial | 800 / 24 / 3 atuais | Fogão e geladeira ao norte. Janela com luz quente e chaminé ativa ao cozinhar. |
| pantry | kitchen | 1.600 / 40 / 3 atuais | Baú de 24 para 48 tipos. Estantes, mesa de jantar e acesso à lista de ingredientes. |
| houseSuite | pantry | 1.200 / 30 / 3 | Quarto lateral com cama opcional e banheiro. Janela com veneziana, vapor durante banho e toalhas no varal. |
| houseLibrary | pantry | 2.400 / 48 / 4 | Pavimento superior, escada, biblioteca, álbum da produção, seis lugares de exposição. Duas janelas no sótão. |
| houseCellar | pantry e pelo menos uma queijaria ou vinícola construída | 1.800 / 36 / 4 | Porão com quatro barris de maturação e espaço para doze. Alçapão, lanternas e respiro de pedra. |
| houseVeranda | kitchen | 900 / 20 / 2 | Varanda lateral, jardim ornamental privado, bancos e quatro jardineiras. Guarda-corpo e trepadeiras sazonais. |

Os quatro módulos novos custam juntos 6.300 de ouro, 134 madeiras e 13 noites sem desconto. O conjunto com cozinha e despensa custa 8.700, 198 madeiras e 19 noites. A rota mista histórica encerrou o ano com [26.516 de ouro](../../prototipo/evidencia/TEMPORADA.md). A carteira futura inclui também ferramentas e máquinas. Medir competição entre compras, sem supor que 26.516 continuam livres. Proteger a primeira cama, o fogão comprado e o baú durante todas as obras.

## AC11.2 · Atividades e limites

- **Geladeira e despensa.** Uma vista dos ingredientes do baú com filtro por receita. Nenhuma segunda cópia do alimento. Cozinhar na própria cozinha pode combinar mochila e baú com autorização explícita no painel. Mostrar quantidade por origem e resultado previsto. Por padrão consumir primeiro a mochila. Revalidar tudo na confirmação e preservar a procedência por pilha. Limitar à casa, inclusive quando acessada pelo mapa. Não consumir itens do baú em uma cozinha urbana. Usar a fila de preparo existente. Se não couber a retirada, manter o lote pronto.
- **Jantar e descanso.** Servir uma porção na mesa usa o mesmo consumo do inventário, com prato visível e animação de refeição. Proibir bônus ou porção duplicada. A cama do quarto novo permite escolher despertar ali ou no térreo. O banho leva 30 minutos de jogo e recupera até 15 de vigor uma vez por dia. Desabilitar com vigor cheio, após uso, em transição ou quando o horário final atravessaria o limite diário. Aplicar o relógio e o cansaço normais. Sem cura de vida, mana ou doenças. Um banho de 15 vigor equivale no máximo a sete regas básicas de 2 vigor e sobra 1. Registrar se esse ganho trivializa o custo de outra recuperação.
- **Biblioteca.** Exibir receitas descobertas, recordes de remessas efetivamente pagas e melhor qualidade já colhida por produto. Registrar dados novos desde a atualização, sem inventar histórico antigo. Estante vazia apresenta uma sugestão de atividade. Medalhas e troféus são representações de conquistas identificadas, sem valor de revenda. Cada troféu único ocupa um só pedestal.
- **Varanda e jardim.** Um acesso lateral separado do vão central. Luzes ao anoitecer, folhas ao vento, vaso seco ou florido conforme estação. Plantas ornamentais não produzem itens, nem influenciam apiários. O jardim não substitui o pomar. Nenhum canteiro existente é apagado para ampliar a casa.

## AC11.3 · Maturação

Cada barril usa um posto próprio `houseCellar:0` a `houseCellar:11`. Os primeiros quatro vêm com a obra. Os outros oito custam 100 ouro e 4 madeiras cada, instalação imediata em pedestais livres. O barril pertence ao porão e não pode ser desmontado em materiais. Mostrar a placa vazia, a torneira lacrada com contagem de noites e um selo dourado na retirada.

Reutilizar os lotes V9, com um queijo de cabra comum de 125 ou um vinho comum de 140 por barril. Após 14 amanheceres, entregar respectivamente `item_artisan_aged_cheese` de 175 ou `item_artisan_aged_wine` de 196. Recusar produto já maturado, prata, ouro ou receita incompatível. Usar a mesma regra dos postos industriais, que voltam a ficar disponíveis para produção regular se o jogador escolher maturar em casa. Não transportar lotes em andamento. A remessa continua liquidada na manhã seguinte.

| Hipótese com ocupação integral | Queijo | Vinho |
|---|---:|---:|
| Ganho por unidade frente à venda comum | 50 | 56 |
| Quatro barris por 14 noites | 200 | 224 |
| Lotes simultâneos para cobrir 1.800 de ouro | 9 ciclos | 9 ciclos |
| Doze barris por 14 noites | 600 | 672 |
| Ciclos para recuperar 2.600 com doze barris | 5 | 4 |

Os 126 dias com quatro barris excedem o primeiro ano. Com doze barris e madeira a 3, o custo econômico sobe para 2.804, exigindo cinco ciclos completos para ambas as opções. São limites inferiores que desconsideram a formação do estoque, o valor de liberar máquinas, a remessa final e a produção que já poderia amadurecer em V9. Comparar partidas idênticas com venda direta, postos industriais e porão. Não anunciar lucro se não houver fornecimento suficiente.

## AC11.4 · Planta, mobiliário e identidade

1. Preservar [a planta original](../../prototipo/fazenda-visual.js) e o vão em (1006,320). Não aumentar a escala de toda a fachada a cada compra. Usar módulos de telhado, vãos e materiais delimitados pela área atual, com máscaras independentes por piso. O corredor original da cama ao baú e à porta fica reservado. A mesa e a cadeira existentes podem mudar de lugar após instalar a despensa.
2. Abrir um hall pelo fundo do térreo. A partir dele usar plantas locais de 16 × 16 pixels por quadrado. Hall 14×8 com retorno sul, suíte 18×12 com banheiro 6×6 incluído, biblioteca 20×12, porão 20×12 em duas fileiras de seis barris com corredor central, varanda 18×8. Cada porta tem faixa livre de duas células. Voltar restaura o lado correto da escada. Botão de mapa resolve o trajeto por essas portas até o objeto solicitado.
3. Reutilizar o editor V10 para cadeira 1×1 a 25 ouro, mesa 3×2 a 90, tapete 3×2 a 45, luminária 1×1 a 55, quadro de parede a 75, papel de parede ou piso por sala a 120. Móveis de origem permanecem pertencentes ao perfil. Aplicar camadas de piso, móvel sólido, superfície e parede. Tapete sob mesa permitido. Quadro sobre porta, armário sobre escada e sofá cobrindo a cama são inválidos. Acesso garantido à cama, carta, fogão, despensa, baú, escadas, barris ocupados e saídas. Cama inicial fixa.
4. Porta abre, fogo pulsa, estantes enchem por faixas de ocupação e janelas refletem horário e chuva. Recorte do telhado pelo piso ativo. Degrau e sombra distinguem corredor de parede. Desenho de cada estação deve coincidir com a posição de uso. No toque, separar seleção de interação. Modo reduzido elimina oscilação e vapor contínuos. Indicadores incluem texto e forma.

# /speckit.plan

- Criar `prototipo/casa-rural.js` com `rooms(s)`, `route(s,target)`, `previewMeal(s,recipe,n,useChest)`, `applyBath(s)`, `bedAnchor(s)` e `validate(s)`. Criar plantas locais em `interiores-fazenda/casa.js` usando `interiores-fazenda.js` para máscara, objetos, área visual e estações. Fora do térreo, consultar a planta local antes de classificar coordenadas pela posição exterior. Impedir uso simultâneo de anexo rural, cômodo residencial e casa urbana.
- Em `aldeia.js`, ampliar `blueprint` e requisitos por ID. Integrar a fila única ao amanhecer, o preparo à confirmação de receita e a adega a `village.stationJobs` de V9. Em `bau-pilhas.js`, projetar retiradas de ingredientes por origem e validar o lote completo. Em `estado.js`, usar uma só transação por `v:home:*`, com rollback para saldo, relógio, pilhas, procedência e posto. Nenhuma entrada de produto na conclusão de obra além dos quatro postos vazios.
- Preservar `village.homesBuilt`, `construction`, `chest`, `chestStacks`, os bits originais de `layoutFor` e saves V1 com cozinha adquirida. Incluir `village.home` versão 1 com `roomId`, `returnDoor`, `bedId`, `bathDay`, `barrelCount`, `records` e `displays`. Móveis usam o depósito V10 e chave de cômodo. Ausência de dados significa térreo, cama antiga, banho disponível e nenhum prêmio inventado. Derivar quatro barris apenas da entrega do porão. Validar datas, limites 4–12 se construído e zero caso contrário, referências de posto, ocupação, sala desbloqueada e unicidade. Se o ponto de regresso não estiver livre, restaurar na entrada segura do térreo sem apagar itens.
- Em `fazenda-visual.js` e `mundo.js`, usar resolução de portas e malha por perfil, sala e revisão V10. Em `app.js`, integrar novas opções ao painel de obras, jornada até o posto, depósito e relógio. Carregar o catálogo e os desenhos em `index.html` e `previa-modular.html`. Atualizar localização e prévias dos projetos. A câmara nunca exibe jogadores ou animais do lado de fora atravessando paredes.

# /speckit.tasks

| Ordem | Entrega | Critério binário |
|---|---|---|
| T11.1 · AC11.1 | Catálogo, compra e migração | `legacyHome` conserva despensa de 48 tipos, cozinha e obra pendente. `homeOrder` entrega todos os módulos em ordens válidas sem alterar o custo sem desconto de 8.700. |
| T11.2 · AC11.2 | Cozinha, jantar, banho e recordes | `sharedIngredients` consome 1 da mochila e 2 do baú em uma receita de três, sem débito se a confirmação falhar. `bathOnce` passa de 80 para 95 antes do cansaço, avança 30 minutos e recusa repetição após recarga. |
| T11.3 · AC11.3 | Barris e maturação | `cellar14` recusa a retirada na noite 13 e entrega uma unidade após a 14ª. `fullPack` mantém o lote. `noDoubleAge` recusa reinserir o vinho maturado. |
| T11.4 · AC11.4 | Plantas, aparência e móveis | `homePaths` alcança cada sala desbloqueada, retorna e dorme. `rugAndChair` aceita tapete sob cadeira e rejeita cadeira sobre saída. `reloadUpstairs` mantém sala, posição e estoque. |

Criar `prototipo/testes/casa-rural.test.cjs` e executar `node --test prototipo/testes/casa-rural.test.cjs prototipo/testes/progressao-fazenda.test.cjs prototipo/testes/temporada-fazenda.test.cjs`. Esperado `fail 0`. Acrescentar em `prototipo/testes/navegador.cjs` o percurso com `PROTO_CASA_FAZENDA=1`, esperado `PASS · casa, móveis, cozinha e adega`. Gravar a visita em teclado e toque, a troca de dia dentro da casa e a saída após recarregar. Usar partidas preparadas apenas para visuais e casos extremos. Medir o caixa em 28, 112 e 224 dias desde 100 de ouro sem injeção de recursos. Evidência futura, sem atribuir aprovação ou resultado.
