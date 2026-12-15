# V9 · Vender hoje, transformar ou guardar?

> Aprovada por Rafa em 14/12/2026 para implementação sequencial no navegador. [Implementação, resultados e limites](../../prototipo/evidencia/FAZENDA-V5-V13.md) · [Diário V9](../../prototipo/evidencia/safras-progressivas/v9.json). Aceite integral pendente.

Revisão 1 · 14/12/2026 · Proposta para navegador, aprovada por Rafa para implementação. Requer os abrigos da [V6](spec_prototipo_fazenda_v6.md), postos da [V7](spec_prototipo_fazenda_v7.md) e culturas da [V8](spec_prototipo_fazenda_v8.md). Valores experimentais. A V10 moverá equipamentos e a V11 oferecerá adega doméstica.

## Spec

### A9.1 · Escolher por margem

Diante de uma máquina, mostrar saldo, quantidade livre, valor de vender ingredientes, taxa, saídas, amanhecer de liberação, dinheiro previsto se remetido assim que pronto e margem por noite ocupada. Alternar entre venda imediata e remessa. Mostrar limite de procedência e bônus conhecidos separadamente. Lucro incremental = venda prevista do lote menos venda dos insumos e taxas. Não prometer preço de mercado futuro. Distinguir prazo até coleta e prazo até receber no dia seguinte. Filtrar ingredientes por qualidade e preservar os de primeira por padrão.

Referências em [aldeia.js](../../prototipo/aldeia.js), [procedencia.js](../../prototipo/procedencia.js) e [balanço anterior](../../prototipo/evidencia/TEMPORADA.md). Ovo 12, leite bovino 35, leite caprino 50, lã 75, trigo 12, cenoura 16, uva 52, suco 60, queijo 125 e vinho 140. A receita atual de duas lãs para um pano comum converte 150 em 22. Manter sua utilidade de emergência com alerta, oferecer tecido fino distinto. A oficina já converte duas fibras em adubo de 25. A composteira deve aproveitar sobras reais.

### A9.2 · Oficina rural e especialidades

O galpão custa 900, 30 madeiras e 12 pedras, equivalentes a 1.014 com madeira a 3 e pedra a 2. Seis bases de máquina, uma máquina por base, instalar em base vazia no mesmo dia. Equipamento removido ocioso volta ao armário por ID sem reembolso. Proibir desmontar ocupado ou duplicar por troca de mapa. Máquinas podem repetir. Um posto processa um lote por vez e não produz outro até a retirada. Sem taxa recorrente no primeiro ensaio.

| Base e investimento em ouro | Insumo próprio por lote | Saída e preço total | Noites | Ganho/noite |
|---|---|---|---:|---:|
| Emulsor 140 | 2 ovos de galinha, 24 | 2 mayo, 42 | 1 | 18 |
| Batedeira 220 | 1 leite bovino, 35 | 1 butter, 54 | 1 | 19 |
| Tear 270 | 1 lã, 75 | 1 wool_cloth, 110 | 1 | 35 |
| Tacho 180 | 2 maçãs, 48 | 1 apple_jam, 70 | 1 | 22 |
| Mesmo tacho | 2 cenouras, 32 | 1 pickle, 46 | 1 | 14 |
| Fermentador 320 | 2 méis comuns, 72 | 1 mead, 105 | 2 | 16,5 |
| Destilador 260 | 2 íris do Véu, 48 | 1 essence, 70 | 1 | 22 |
| Selecionador 160 | 1 colheita comum elegível | Sementes da mesma espécie | 1 | economia no replantio |
| Moinho, 4 postos | 2 trigos, 24 | 1 flour, 36 | 1 | 12 |
| Mesmo moinho | 1 trigo, 12 | 15 rações para consumo | 1 | 3 de compra evitada |
| Composteira | 1 fibra e 1 nabo de geada, 24 | 1 adubo simples, 25 | 1 | 1 |
| Queijaria existente | 1 leite caprino, 50 | 1 queijo, 125 | 1 | 75 |
| Vinícola existente | 5 uvas, 260 | 3 vinhos, 420 | 2 | 80 ou 60 sobre suco |

IDs novos com prefixo `item_artisan_` e sufixos da tabela. Registrar nomes locais, pilha de 99 e ícone distinto. Alimentos novos são comercializáveis, sem efeito de combate nesta etapa. Aceitar em receita secundária 1 farinha e 1 manteiga por 1 pão amanteigado de 110 na cozinha, mantendo pão de dois trigos. Na rota prioritária da composteira, usar **3 resíduos sem preço** para 1 adubo. Cada colheita manual de planta sem rebrota ou retirada de planta dormente após ao menos um dia regado acrescenta 1 resíduo ao depósito da composteira construída, limitado a 24. Remover sulco vazio ou repetição de ajudante não rende resíduo. Não ocupar a mochila nem comprar resíduos. Operar um ciclo de uma noite, sem aporte de outra matéria, para 1 adubo. Informar ganho de até 25 por noite e comparar com uso no solo. O lote de nabo é opcional e requer confirmação.

Selecionador aceita trigo, cenoura, sineta, íris e nabo comuns. Dois pacotes por unidade. Ganho em compras evitadas por lote a preços-base de 10−12, 12−16, 16−18, 24−24 e 20−18 respectivamente. Exibir quando perder dinheiro. Sem duplicação de raras, pratas, ouro ou frutos. O objetivo é semear com loja fechada ou estoque esgotado. Não tornar compra da semente obrigatória após liberar a máquina.

Emulsor aceita ainda um ovo de pato de 36 para uma maionese de pato de 52. Tear aceita um pelo de coelho de 80 para um feltro de 115. Trufa de 95 continua disponível para venda direta. Nas novas receitas, usar por padrão insumos comuns de um tipo por lote. Explicar recusa de ouro ou premium. No queijo e vinho, manter receitas, misturas e cálculo de grau atuais. Em cada instalação III o último posto aceita alternativamente **uma** unidade comum por 14 noites, sem bônus cumulativo. Queijo de 125 → `item_artisan_aged_cheese` de 175, vinho de 140 → `item_artisan_aged_wine` de 196. A adega V11 reutiliza o contrato em barris dedicados. Mostrar que maturar dá 3,57 ou 4 por noite em vez de usar o posto em produção ativa.

**Retorno mínimo teórico.** Emulsor isolado no galpão novo exige 65 lotes com dois ovos comuns por dia, oito em galpão já pago. Duas galinhas com vínculo produzem ovos de 18, o que reduz a oferta de ovos comuns. Adicionar receita alternativa no emulsor para 2 ovos premium de 18 → 2 `item_artisan_mayo_fine` de 26. Batedeira e tear admitem, como exceções equivalentes, leite premium de 53 → manteiga fina de 69 e lã premium de 113 → tecido fino de 144. Medir margem por dia de animal, inclusive noites ociosas. Uma ovelha comum fornece lã a cada três dias, logo 35 por lote equivalem a 11,67 por dia alimentado. O moinho de 560 equivalentes precisa de 47 lotes de farinha ou 187 lotes de ração, antes da disponibilidade de trigo. Dois pães comuns por quatro trigos valem 60 contra duas farinhas de 72.

### A9.3 · Viveiro

No píer, pescar normalmente com janela de fisgada. Levar ao viveiro do sul dois a seis peixes da mesma espécie capturados na propriedade. Aceitar peixe comum de 10, truta âmbar de 30 e barbatana-espelho de 55 quando disponíveis. Apenas lotes de procedência própria. Se a versão atual não distinguir captura de presente ou ajudante, aceitar todos os próprios dessas espécies e informar a origem permitida, sem criar um segundo inventário. Manter custo de oportunidade dos reprodutores enquanto ocupam o viveiro. Permitir retirá-los com espaço livre após retirar produto e finalizar ciclo. Sem clonagem dos peixes.

Reservar uma ração por noite para o viveiro inteiro, até sete antecipadas, separadas do silo. Sem ração, pausar sem morte ou débito. A cada três noites alimentadas, entregar uma porção de ovas por par completo, máximo de três. Valores por espécie 18, 27 ou 36. Um lote pendente pausa alimentação e produção. Recolher integralmente. Não muda a espécie no Gelo. Com seis trutas reservadas, instalação de 720 + 12 madeiras + 24 pedras e capital imobilizado de 180 somam 984. Cada ciclo entrega 81 menos três rações compradas a 1, logo 13 ciclos para superar o investimento incluindo os peixes. Medir tempo para capturar seis peixes e dias sem ração. Um peixe ímpar adicional não produz sozinho.

## Plan

1. Criar `prototipo/oficios-rurais.js` com catálogo imutável e funções `quote(s,post,recipe)`, `start(s,post,recipe,revision)`, `collect(s,post,revision)`, `dawn(s,closedDay)`. Carregar nos HTML e Node. Em `aldeia.js:list/act` expor `v:artisan:<ação>:<buildingId>:<slot>:<recipe>:<revision>`. Verificar acesso, nível, posto, propriedade, preço, quantidades e revisão antes da mutação. Entrada e retirada pela mesma função em menu e interior. Disparar via `Estado.dispatch`. Preservar `v:workshop:process` e `finish` para o posto 0 de queijo e vinho e as receitas rápidas de oficina em segundos reais.
2. Usar `village.stationJobs` da V7, chave estável por edifício e posição. Em `estado.js`, manter um único dono para cada lote. Se o posto 0 ainda usar `v.process`, fazer leitura compatível até a migração atômica desse lote. Carregar `ready`, grau, quantidade, saída e `originLots` sem recalcular preços ou reiniciar espera. Não usar chaves adicionais em `v.process`, cujo validador hoje só aceita cheese/wine. Rejeitar sobreposição, dia inválido, receitas sem catálogo e origens com soma divergente. Salvar por IDs e inteiros as máquinas, reserva de resíduos, população, ração, progresso 0–3, estoque e último dia. Não persistir animações ou orçamento.
3. Em `procedencia.js`, respeitar `derive` por lote antes de descontar ingredientes e `give` somente ao retirar. Matéria comprada restrita conserva teto por lote, sem contaminar outros postos. **Ração** tem valor no catálogo de 8 mas `animals:feedbag` vende cinco por 5. Na moagem garantir teto de 1 por unidade para qualquer canal e derivados, inclusive origem própria, ou o lote de 12 seria remetido a 120. Limitar sementes recuperadas ao menor entre valor dos insumos e venda-base de saída. Repartir teto inteiro entre unidades com o mecanismo de alocação existente, aplicar em loja, remessa e revenda após passagem pelo baú. Transferência nunca apaga restrição. Testar bônus antes e depois da venda.
4. Em `app.js`, interiores e `fazenda-visual.js`, deixar um ícone do produto pronto no exterior do edifício e acesso a detalhes por posto. Animações curtas com roda e pó de farinha, vaivém da lançadeira, bolhas no fermentador, vapor do tacho, selo de cera no barril, ondulação e contagem visual dos peixes. Parar ao faltar ingrediente ou atingir o fim. A barra de dias depende de `s.day`. Fora da câmera apenas avanço de calendário. Reutilizar chaves de edifício ao mover, impedir coleta duplicada por clique e tecla simultâneos.

## Tasks e aceite

Executar A9.1 e migração antes de A9.2, depois A9.3. Criar `prototipo/testes/oficios-rurais.test.cjs`. Comando `node --test prototipo/testes/oficios-rurais.test.cjs prototipo/testes/temporada-fazenda.test.cjs prototipo/testes/economia-vale.test.cjs`. Esperado `fail 0`.

- **Saldo real**. Duas unidades próprias de ovo comum entregam 42 em remessa após uma noite de processamento e outra de liquidação. Antes da segunda noite a carteira não sobe. Falta de uma unidade preserva tudo.
- **Quatro moagens**. Quatro trigos viram 60 rações. O quinto lote fica bloqueado. Mesmo com bônus, baú e recarga, venda nunca ultrapassa 60. Misturar comprado e próprio sem apagar limites.
- **Fila**. O último posto ocupado com maturação não aceita vinho novo. Agir no posto vizinho não afeta o anterior. Salvar noite 13, recarregar e concluir na 14. Mochila cheia mantém saída e origem até retirada. Save legado com queijo e vinho pendentes permite cada coleta uma vez.
- **Viveiro**. Seis trutas e duas rações terminam três noites sem ovas e com duas noites creditadas. Mais uma porção permite obter três ovas no dia seguinte. Saída presa impede gastar outra ração.
- **Ritmo**. Rodar 28 e 112 dias desde 100 de ouro sem recursos extras. Comparar vendas cruas, cozinha, moinho, galpão e viveiro com mesmas fontes e datas. Registrar ociosidade, qualidade, desgaste de estoque, lotes, margem por posto, primeira data em que supera a alternativa e saldo após última remessa. Contar como não alcançada a obra que não couber na estação. Capturar teclado, toque, portas, coleta lotada e pesca bem-sucedida. Os cálculos acima são hipóteses, não resultados de campanha.
