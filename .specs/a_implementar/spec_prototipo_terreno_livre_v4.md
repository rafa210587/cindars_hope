# Fazenda v4 · solo livre, pasto e árvores

Aprovada por Rafa em 14/12/2026 para implementação no navegador. Base na [v3](../a_implementar/spec_prototipo_temporada_rebanho_v3.md) e no [balanço de Semeio](../../prototipo/evidencia/TEMPORADA.md).

## Experiência proposta

**T1. Escolher o chão.** Ao equipar a enxada, realçar uma célula próxima pela direção, cursor ou toque. Mostrar prévia válida ou motivo do bloqueio antes da ação. Aceitar solo e grama livres dentro da propriedade. Reservar água, encostas, edificações e obras, cercas, troncos, passagens entre portões, portas e estações. Impedir que o jogador se prenda. Recusar alvo distante ou inválido sem gastar vigor ou itens.

**T2. Cultivar.** Arar, semear, adubar, regar e colher no ponto escolhido. Usar o mesmo ciclo dos cultivos existentes, inclusive chuva, estação, rebrota e estufa. Permitir desfazer um sulco vazio. Preservar os dez canteiros iniciais. Proposta para a expansão de 400 de ouro e 16 madeiras em duas noites — liberar uma faixa adicional de terra bruta para lavoura ou pasto e manter as quatro parcelas já pagas. Fora dessa faixa, o solo adequado é utilizável desde o início.

**T3. Aumentar o pasto.** Converter células livres ligadas ao cercado em pastagem, com prévia do contorno e custo em madeira por trecho novo. Recalcular cerca, entrada e circulação dos animais. Permitir recuar o limite quando não houver ocupantes ou obstáculos. Reservar os cultivos contra invasão. Onde houver capim maduro, o animal pode consumir uma porção ao dia em lugar de uma ração. Mostrar o capim baixo e a recuperação após dias de descanso. Manter o limite dos abrigos e o serviço de pasto premium. Nunca cobrar ração e pastagem pelo mesmo cuidado.

**T4. Manejar árvores.** Selecionar a árvore próxima com machado. Mostrar queda, entregar madeira uma única vez e deixar toco com colisão menor. Mantê-lo para rebrotar em sete amanheceres ou arrancá-lo com a pá, cancelando a rebrota e liberando a célula. Plantar ali ou em outra área válida uma muda comprada com ouro. Reservar a área adulta ao plantar. Exibir muda, árvore jovem e árvore adulta. Proposta inicial de sete dias até o primeiro corte, usando o ciclo existente como referência. Diferenciar visualmente macieiras e árvores de madeira. Frutificação não faz parte desta etapa.

## Contratos e sequência

1. Mapear as dez árvores e três tocos de `prototipo/fazenda-componentes-dados.js` pelos IDs de cenário. Conferir acesso e distinguir os elementos decorativos de borda. Em `fazenda-visual.js` e `mundo.js`, compartilhar a consulta de ocupação entre prévia, uso da ferramenta, colisão e rotas. Não gravar ações da campanha no editor compartilhado de componentes.
2. Em `aldeia.js` e `estado.js`, persistir somente células alteradas, IDs, coordenadas lógicas, tipo de cultivo, estado e dias de transição. Desvincular a identificação da estufa da posição no vetor de canteiros. Migrar por ordem de construção, preservando lavouras, umidade, adubação, obras e seleção. Associar os três temporizadores legados a árvores identificadas do bosque sem repor madeira já colhida. Fazer ajudantes e ações por menu consultarem o mesmo estado. Uma única transição ao amanhecer.
3. Em `app.js`, `mundo.js`, `fazenda-visual.js`, `rebanho.js` e páginas do navegador, ligar ferramentas, desenhos e alvos. Usar o inventário e o despacho de ações atuais. Consultar a área real de pasto na escolha de destinos dos animais. Manter o acesso aos cultivos pelos controles atuais.
4. Em `prototipo/testes`, cobrir T1–T4 e os casos de saldo, vigor ou mochila insuficientes, duplo corte, árvore removida após recarga, plantio sobre a futura saída, cerca fechando a porteira, chuva e passagem de estação. Conferir save antigo com estufa e expansão nas duas ordens. Registrar capturas de teclado e toque, espaços livres e bloqueados e cada fase da árvore em `prototipo/evidencia`.
5. Repetir 28 dias com 100 de ouro, sem concessão de insumos. Comparar dez canteiros, plantio livre intensivo, pasto ampliado e produção de madeira com o cenário v3. Medir ganho por dia e por vigor, gasto de ração, retorno da expansão e da estufa. Fixar custo das mudas, cerca e recuperação do capim após medir. Não permitir lucro imediato por compra, plantio e remoção.

Sem edição de Unity, realocação de prédios ou alterações do restante do RPG. Aceite visual humano pendente.

## Execução de 14/12/2026

Complemento de T2 solicitado por Rafa para o poço da horta. Oferecer as ações existentes de água ao chegar pela frente. Mostrar o balde subindo e despejando água no [regador](../../prototipo/evidencia/terreno-poco-regador.webp) ou no [cantil](../../prototipo/evidencia/terreno-poco-cantil.webp) apenas quando o abastecimento for confirmado. O cantil guarda uma medida de água para receitas na mochila. O regador completa cinco cargas. Preservar o acesso pelo lago, os custos e o formato de save. [Gravação](../../prototipo/evidencia/terreno-poco.webm).

T1 a T4 implementadas no protótipo. A barra e o despacho compartilham a consulta de terreno. O mapa preserva duas árvores decorativas nos limites. As demais oito e três tocos têm estado próprio. A apresentação inclui sulcos, umidade, margens, canal animado e gestos das dez ferramentas.

[Capturas, gravações e testes](../../prototipo/evidencia/TERRENO-LIVRE.md) · [Retorno por estratégia](../../prototipo/evidencia/TEMPORADA-LIVRE.md). A expansão preserva o preço aprovado. Seu benefício exclusivo é ampliar o pasto. Para lavoura, abrir espaço livre é mais econômico.
