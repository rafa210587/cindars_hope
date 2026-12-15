# V5 · Ferramentas, água e trabalho agrícola

> Aprovada por Rafa em 14/12/2026 para implementação sequencial no navegador. [Implementação, resultados e limites](../../prototipo/evidencia/FAZENDA-V5-V13.md) · [Diário V5](../../prototipo/evidencia/safras-progressivas/v5.json). Aceite integral pendente.

Proposta r1 · navegador · 14/12/2026 · aprovada por Rafa para implementação. Depende da [V4](../a_implementar/spec_prototipo_terreno_livre_v4.md). [Refinamento e contratos comuns](../../docs/refinements/a_implementar/ref_fazenda_vaalara_v5_v13.md).

## Spec

**5A · Primeiro dia.** De frente para a horta, um toque executa a ação individual atual. No poço, E escolhe o recipiente, regador equipado recarrega diretamente. Preservar o cantil para receitas. Na margem do lago usar somente o píer. Solicitar água pelo menu distante oferece caminhar até a fonte alcançável mais próxima da mesma área, com nome e distância. Cancelar por movimento, bloqueio ou mudança de área não enche. Personagem encosta, vira, anima uma vez. Nenhum consumo enquanto anda. Indicar gotas restantes junto à ferramenta e oferecer retorno à última célula sem executar rega automática.

**5B · Ferraria.** Melhorar uma ferramenta por vez com Dagna. Preços incrementais por ferramenta, apenas nível anterior, sem bônus de obra. Aceitar materiais próprios ou encomendar o serviço completo da coluna final, inclusive para quem nunca desceu à mina. Conservar a ferramenta anterior durante o prazo e instalar a peça no amanhecer indicado sem perder usos restantes. O nível pertence à propriedade e não ocupa a mochila.

| Nível | Taxa + minérios | Completo | Noites | Água | Enxada e regador | Machado, vigor por árvore |
|---|---|---:|---:|---:|---|---:|
| Inicial | incluso | 0 | 0 | 5 | 1 | 6 |
| Cobre | 160 + 3 cobre | 220 | 1 | 10 | 3 em linha | 5 |
| Ferro | 420 + 4 ferro | 540 | 2 | 20 | 5 em linha | 4 |
| Aço | 960 + 6 ferro + 2 prata | 1.260 | 2 | 35 | 3×3 | 3 |
| Cristal | 2.200 + 3 cristal arcano + 2 mithril | 2.860 | 3 | 50 | 3×5 | 3 |

Aço é um serviço de liga da ferraria. Ferro permite retirar troncos grossos marcados como removíveis na V7, aço faz em um golpe o que ferro faz em dois. Cada golpe custa o vigor do nível, apenas o último entrega 6 madeiras. Cristal recolhe madeira no baú se faltar espaço na mochila, sempre um destino por lote. Sem espaço, recusar o último golpe. Sem derrubada em área. Pá, sementes, adubo, colheita, cerca, capim e muda conservam efeitos. A foice da V6 é agrícola. V13 acrescenta um encaixe opcional.

**5C · Gesto.** Segurar E, mouse ou botão de ação por 350 ms mostra a primeira forma ampliada. A cada 220 ms avança até o nível possuído, sem voltar ao início. Soltar confirma, Esc, perda de foco, segundo dedo ou mudança de cena cancelam. Toque no chão apenas mira. Alternativa acessível por seletor de tamanho. Âncora a até 50 px lógicos, orientação no eixo dominante, linha avança para a frente e os retângulos têm 3 de largura. Desenhar áreas válidas, já atendidas e obstruídas com traços distintos e custo total. A câmera não deve deslocar o alvo durante a carga.

Uma célula válida custa uma carga de água. Para n alvos úteis, rega custa 2 + teto(1,25 × (n−1)) e enxada 3 + teto(1,75 × (n−1)) de vigor, com redução existente aplicada uma vez ao total e mínimo 1. Zero alvos custa zero. Com 3 alvos a rega custa 5, com 15 custa 20. Ignorar áreas já úmidas, maduras ou ocupadas conforme a ferramenta. Se faltar água ou vigor para o conjunto indicado, oferecer reduzir a forma, nunca cobrar parcialmente. Uma barreira interrompe sua coluna. Chuva não gasta água. Sem bônus de produção pelo tamanho.

**5D · Ajuda.** Corrigir primeiro o Irrigador Portátil. Preservar a magnitude da habilidade e o preço de uma carga. Ordenar canteiros secos do mesmo exterior ou recinto pela distância ao personagem, raio de 96 px, desempate por linha, coluna e ID. Excluir bloqueados, não gastar a carga sem alvo. Na ausência de coordenadas válidas recusar e registrar inconsistência de migração. O trabalhador de rega atende 8 plantas secas por manhã, 12 após 14 manhãs úteis. Mostrar fila e permitir marcar área prioritária. Pular chuva, planta madura, ausência do parceiro e células já cobertas. Manter três vagas e demais funções. Para partidas antigas com rega já atribuída, avisar na carga e manter a capacidade anterior até a virada da estação corrente. Comparar as duas regras antes de promover a mudança.

**5E · Equipamento fixo.** Construção na oficina, sem requisito de combate. Valores por unidade com fabricação incluída. Encomenda completa substitui taxa e insumos.

| Peça | Taxa + materiais | Completo | Cobertura |
|---|---|---:|---|
| Aspersor simples | 260 + 2 cobre | 300 | 4 ortogonais |
| Aspersor de ferro | 700 + 3 ferro + 1 prata | 850 | 8 ao redor |
| Aspersor arcano | 2.700 + 3 cristais + 2 mithril | 3.360 | 24 ao redor |
| Cisterna | 320 + 12 madeiras + 8 pedras | 400 | 40 medidas |
| Bomba | 600 + 4 ferro | 720 | até 32 medidas por manhã |
| Canal | 6 + 1 pedra | 10 | uma célula transitável |

Aspersor ocupa um centro livre. Pode ser abastecido manualmente para uma manhã, com depósito interno igual à cobertura. Se conectado, gastar primeiro depósito, depois cisterna, depois bomba. Uma chuva deposita 20 por cisterna e tempestade 40, respeitar capacidade. Conexão ortogonal pelos canais rasos até a saída do poço ou canal central, bomba junto à saída. Uma bomba por saída, sem criar vazão em ciclos. Fonte manual continua livre. V7 fornece uma saída no sul. Autorizar retirada com ferramenta de posicionamento, preservar saldo interno, proibir duplicação e revenda. Permitir apenas uma cisterna por saída na primeira versão. Mostrar células atendidas, falta de água e quantas manhãs restam. Na estufa, somente depósito próprio até a ampliação prever conexão.

O simples desloca até 8 de vigor por manhã seca com rega individual. No rendimento histórico de 2,09 ouro/vigor, 300 ÷ (8 × 2,09) ≈ 18 manhãs de oportunidade, antes de infraestrutura. Se o vigor poupado não for reaplicado, retorno monetário zero. Comparar também com cobre e ajudante. Rota intensiva com 436 usos prevê 87, 43, 21, 12 ou 8 recargas conforme capacidade e tanque inicial cheio. [Medição](../../prototipo/evidencia/diagnostico-rural.json).

## Plan

1. Em `prototipo/ferramentas-rurais.js` criar catálogo e funções puras capacity(v), quoteTool(v,id,tier,mode), targets(s,origin,dir,shape), quoteStroke(s,input). Em `terreno-livre.js` separar elegibilidade de alcance. Manter o alcance individual, validar alcance da âncora para grupos. Projetar os dez canteiros irregulares em duas linhas de cinco por slot e os quatro de expansão por ala. Para formas físicas, associar a cada posição ideal o centro real mais próximo até 18 px horizontais e 13 verticais, sem reutilizar IDs. Na estufa usar slots vizinhos do layout. Prévia e execução chamam a mesma função. Aplicar uma única transação em Estado.dispatch, recusando lote alterado.
2. Em `aldeia.js`, substituir os limites fixos de água na criação, menus, recarga e avisos. Separar retirada no píer de pesca, verificar cena, área, raio 38 px e passagem. Em `mundo.js`, `app.js`, `barra-rural.js` e `gestos-rurais.js` ligar caminhada, cancelamento, medidor proporcional, brilho do metal e gesto. Desenhar água saindo do bico até o último sulco e terra reagindo em ordem, sem repetir uma animação inteira por célula. Som e respingos cessam ao cancelar. Exibir número em vez de 50 segmentos.
3. Em `irrigacao-rural.js` calcular componentes conexos ao editar instalação. Em `aldeia.js:dawn` concluir crescimento de ontem, aplicar obra pronta, clima e reservas, operar rede uma vez em ordem estável de IDs e distribuir ajudantes em seguida. Um único conjunto de IDs molhados por área. Usar filas rotativas em falta de vazão. Em `aventura.js` substituir ordenação por índice no irrigador e usar a mesma busca no requisito e no efeito. Preservar distância e custos de outras habilidades.
4. `estado.js` valida village.tools={hoe,water,axe,order}, irrigation={pieces,stocks,lastDay,rotation}, workersWater={days,legacyUntil}. Inteiros e IDs simples. Ausência inicia nível 0 e rede vazia. Recusar nível impossível, saldo acima da capacidade, peças duplicadas e prazo negativo. Registro de ordem guarda preço quitado e dia absoluto. Carregar módulos antes dos consumidores em ambas as páginas e nos testes Node. Atualizar `temporada-fazenda.cjs` com rota explícita ao píer e registrar distância separada do tempo real. Preservar comparativo anterior identificado por versão.

## Tasks e aceite

- 5A · `fonte_distante` reproduz antes e depois em (0,5, 0,6). Despacho remoto deixa 0 cargas. Chegada ao poço dá 5, mochila cheia recusa apenas cantil. Testar acesso após construir.
- 5B · `cobre_219_220` recusa 219 sem minério. Com 220, D1 paga uma vez, D2 capacidade 10 e as cargas antigas. Recarregar save antes e depois da entrega.
- 5C · `linha_mista` ignora um solo úmido em linha de três, exige 2 cargas e 4 vigor. Com uma carga não altera nada. Filmar teclado, clique e toque.
- 5D · `vizinho_fora_de_ordem` usa x 608, 832, 800, 640 na mesma linha e origem 608. Regar 608 e 640 apenas. `ajuda_22` entrega 8 no primeiro dia útil sem rede.
- 5E · `anel_seco` prova que dois aspersores sobrepostos descontam uma vez por alvo, nunca excedem 32 por bomba. Chuva no exterior não rega estufa. Salvar e recarregar não repete a manhã.
- Executar `node --test prototipo/testes/ferramentas-rurais.test.cjs prototipo/testes/irrigacao-rural.test.cjs prototipo/testes/temporada-livre.test.cjs` com zero falhas. Repetir 28 dias com 100 de ouro e 10 ou 22 parcelas, com e sem ajudante, controlando semente e clima. Capturar uma manhã de 22 plantas sem teleporte. Medir minutos reais e tempo restante para os animais.
