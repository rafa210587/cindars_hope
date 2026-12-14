# Cindar’s Hope · plano de refinamento da experiência

> **Status** · Proposta para decisão de design  
> **Data** · 12 de dezembro de 2026  
> **Domínio** · Protótipo web, interface, interação, direção de arte e combate  
> **Escopo** · Da primeira semente ao retorno de uma expedição  
> **Base** · [Revisão visual](../../audits/prototipo-2026-12-12/REVISAO.md) e [galeria](../../audits/prototipo-2026-12-12/galeria.html)

## Decisão de produção

Priorizar a ação que o jogador acabou de pedir. Hoje o atalho de magia abre a ficha no começo, selecionar uma arma muda uma seção distante e atravessar uma estrada leva ao centro do mapa. O jogador perde a referência em três escalas diferentes. Corrigir primeiro os destinos desses comandos. Desenvolver em paralelo uma peixaria-piloto para aprovar a linguagem visual antes de produzir os demais interiores.

## O que a segunda análise mediu

Chromium isolado, personagem de nível 4, machado de ferro disponível. Em cada resolução, abrir talentos, acionar “Preparar magias e habilidades”, investir pelo atalho de atributos, abrir a mochila e tocar na mão principal. Repetir a mochila com 26 itens de equipamento adicionados à partida temporária e selecionar a última célula visível. As três primeiras larguras usaram emulação de toque. A sequência acionou controles por clique programático. Os valores medem geometria da interface, não tempo de reação humano.

| Janela | Altura útil da ficha | Início do seletor de magia | Início das opções de equipamento após escolher a mão | Início do detalhe na mochila abastecida / altura útil |
|---|---:|---:|---:|---:|
| 320 × 700 | 547 | 1.327 | 930 | 473 / 547 |
| 390 × 800 | 639 | 1.318 | 916 | 449 / 639 |
| 844 × 390 | 223 | 988 | 588 | 447 / 223 |
| 1280 × 800 | 567 | 950 | 568 | 198 / 567 |

Todos os números estão em pixels CSS contados do alto da região rolável. O seletor e as opções de equipamento ficaram fora da primeira vista em quatro de quatro tamanhos. A rolagem inicial permaneceu em zero. Já “Distribuir pontos” posicionou o primeiro atributo a 74–77 px do topo. Esse é o comportamento a replicar. A 390 px, a seleção de equipamento na mochila aumentou o conteúdo de 839 para 1.427 px sem deslocar a tela. A 844 × 390, o detalhe inteiro começou abaixo da área visível. A faixa de ramos dos talentos tinha 180 px além da largura disponível a 390 px e 250 px a 320 px.

O código abre a ficha pelo mesmo caminho em Talentos e Combate, zera a posição e monta o preparo depois do equipamento. O comparador já possui prévia e confirmação. Reusar esses controles reduz o risco de alterar cálculos e transações. [Abertura da ficha](../../../prototipo/app.js#L234) · [Preparo](../../../prototipo/app.js#L473) · [Comparação](../../../prototipo/app.js#L1307)

## Sequência de entrega

| Lote | Dono principal | Depende de | Resultado a avaliar |
|---|---|---|---|
| A · prioridade imediata | UX e interface | Pode começar agora | A1–A4, ação solicitada visível em quatro resoluções |
| B · prioridade imediata | Design de jogo e cenário | Pode começar junto com A | B1–B3, primeiro cultivo e viagem reversível |
| C · piloto artístico | Sprites e composição | Pode começar junto com A | C1, peixaria reconhecível e navegável |
| D · combate | Animação e gameplay | D1 pode começar agora. D2 usa o preparo de A1 | Prova curta de leitura, cadência e resposta |
| E · expansão | Conteúdo, UI e teste | Resultados aprovados de A, B, C e D por área | Repetir padrões por família com regressão curta |

### A · Ficha, mochila, talentos e conversa

**A1. Destino e retorno.** Abrir “Preparar” já com magia, custo, recarga e quatro atalhos em foco. Se a altura for curta, mostrar a magia e o primeiro encaixe com indicação dos demais. Voltar restaura o ramo, a habilidade e a posição de origem. Ação de mão principal leva às candidatas compatíveis. Atributos preservam o salto já funcional. Primeira entrega pode usar foco e rolagem antes de decidir se a ficha precisa de páginas internas.

**A2. Comparação.** Ao selecionar uma arma, manter visíveis seu nome, a atual e as diferenças de dano, intervalo e vigor. Mostrar o que será desequipado quando a troca ocupar duas mãos. Reservar a tabela completa para “Ver todos os atributos”. Em paisagem curta, grade à esquerda e detalhe à direita. Em retrato, abrir detalhe com volta à célula, preservando página e seleção. Usar o mesmo cálculo no comércio, na mochila e na ficha. Testar dois anéis, arma quebrada, arco sem flechas, mochila cheia e cancelamento após trocar a candidata.

**A3. Ação principal e treinamento.** Semente oferece orientação para o canteiro ou plantio no lote válido, alimento oferece consumir, equipamento oferece comparar. Preservar o recibo de descarte e as reservas. Para os cinco ramos, exibir o ramo ativo e uma forma evidente de chegar aos demais. Expor custo, requisito faltante e efeito do próximo grau antes da compra. Após treinar uma ativa, oferecer encaixe com indicação do que será substituído. Passivas informam a condição de ativação. Validar com zero pontos, último grau e quatro espaços ocupados.

**A4. Conversa e serviços.** Manter retrato, tratamento, última fala e gesto. Eliminar a repetição da frase em aviso. Mostrar ganho de vínculo junto ao medidor e missão recebida junto à opção que a concedeu. A agenda continua servindo para localizar a pessoa. Organizar serviços por comprar, reparar, dormir e encontrar. Testar Eiran na rua, Renko no balcão e visita à fazenda, com atendimento aberto e fechado. Aprovar quando a primeira resposta permanecer legível após conversar e o vínculo avançar uma única vez. [Renko](../../audits/prototipo-2026-12-12/conversa-renko.webp)

### B · Fazenda e cidade

**B1. Primeiro ciclo.** Usar o canal como referência e variar discretamente a borda de uma parcela inicial. Projetar no chão o alcance da ferramenta sobre a mesma parcela usada pela interação. Verificar terra firme, arada, semeada, regada e pronta para colher com a interface fechada. Testar duas parcelas adjacentes e a estufa. Uma ação deve atingir somente a parcela indicada, consumir uma única vez e manter o estado ao sair e voltar. [Seleção](../../../prototipo/fazenda-visual.js#L25) · [Regras de cultivo](../../../prototipo/aldeia.js#L995)

**B2. Estradas.** Na ida pelo portão leste, aparecer pelo caminho sul da cidade olhando para a praça. Na volta, chegar junto à saída leste da fazenda olhando para dentro. Usar ponto livre além do gatilho, orientar câmera e impedir reentrada automática quando o jogador segura o direcional. O mapa deve distinguir deslocamento imediato de caminhar até um ponto. Preservar a volta pela soleira dos interiores e a entrada independente da mina. [Travessia medida](../../audits/prototipo-2026-12-12/travessia.json)

**B3. Prova integrada.** Partir da casa, preparar terra, plantar, regar, sair pela estrada, localizar Renko, comprar uma semente e voltar ao mesmo canteiro. Repetir à noite ou com loja fechada. Registrar onde foi preciso abrir o mapa, onde o destaque mudou de alvo e se houve objeto encobrindo o herói. Essa prova completa ainda está pendente. A revisão anterior isolou as duas pontas da estrada.

### C · Identidade dos interiores e sprites

**C1. Peixaria.** Desenhar primeiro a rota do peixe e os espaços do cliente e do vendedor. Recebimento e caixas na área de serviço, bancada molhada e balança atrás do balcão, exposição voltada à entrada. Preservar passagem de funcionários. Usar o herói como régua para a altura de trabalho. Separar base, frente e objetos altos para oclusão. Dar movimento discreto a um único foco, como reflexos na água em 5–8 quadros. Testar porta, quinas, aproximação pelos dois lados e retorno com um NPC no corredor. [Peixaria atual](../../audits/prototipo-2026-12-12/casas/Fishery.webp)

**C2. Replicação condicionada ao piloto.** Estalagem com recepção visível, mesas agrupadas e acesso aos quartos. Casa de Pip com objetos pessoais vinculados às falas e espaço doméstico menos simétrico. Depois agrupar comércio, oficinas, residências e prédios públicos. Para os anexos rurais, fazer o processo orientar os objetos — entrada do insumo, estação e saída do produto. Comparar na câmera de jogo com o nome oculto. Antes da expansão, pedir a três pessoas que identifiquem os três pilotos e encontrem o atendimento ou saída. Registrar respostas individuais. [Painel das 24 casas](../../audits/prototipo-2026-12-12/interiores.webp)

### D · Combate e progressão

**D1. Leitura e tempo.** O quadro com toque exibe “Preparar combate” sobre o cenário e no comando, mais “Golpe no ar.”. Remover a repetição e reservar mensagens para falhas acionáveis, como falta de vigor. Medir início do gesto, contato, dano, fim da recuperação e primeiro comando aceito. Separar tempo visual e prontidão é aceitável quando a pose comunica a espera. A prioridade é impedir perda de contato ou aparência de comando ignorado. [Captura](../../audits/prototipo-2026-12-12/telas/golpe-toque.webp)

| Arma, golpe leve | Intervalo básico da ficha | Ciclo visual nominal | Risco a conferir em movimento |
|---|---:|---:|---|
| Espada | 320 ms | 340 ms | Próxima entrada durante o retorno |
| Adaga | 220 ms | 250 ms | Corte antecipado da recuperação |
| Arco | 800 ms | 580 ms | 220 ms de espera após a pose |
| Machado | 430 ms | 430 ms | Referência de comparação |
| Martelo | 510 ms | 470 ms | Peso após o impacto |
| Lança | 370 ms | 380 ms | Continuidade da ponta ao repetir |
| Cajado | 430 ms | 440 ms | Transição entre golpe e magia |
| Varinha | 430 ms | 320 ms | Sinal de prontidão antes da hora |
| Pá | 510 ms | 400 ms | Diferença entre ferramenta e golpe |

Valores obtidos consultando a ficha das 30 armas em estado básico e o perfil de animação. A ficha arredonda a centésimos. São previsões de tempo, sem medição de atraso de entrada em aparelho físico. [Lógica de intervalo](../../../prototipo/aventura.js#L2376) · [Ciclo visual](../../../prototipo/arsenal-visual.js#L40)

**D2. Velocidade.** Primeiro aproximar a leitura da cadência efetiva já em vigor. Depois decidir a progressão. Hoje três graus de duas lâminas reduzem o intervalo em 15%, levando 320 ms a 272 ms. A regra proposta no refinamento de habilidades, +30% de velocidade, levaria o mesmo ataque a 320 / 1,30 ≈ 246 ms. A diferença afeta dano por segundo e consumo de vigor. Comparar com o arco de três graus, que cai de 800 para 608 ms. Medir sequências de cinco golpes com e sem alvo, custo real, troca de mão e tempo para retomar a esquiva. Antes de combinar com Destreza, definir a curva e o teto. Evitar aplicar o mesmo bônus duas vezes. [Regra de duas lâminas](ref_skill_catalog_functional_contract_v3.md#L183)

### E · Outras telas e fechamento

| Família | Ajuste | Prova curta |
|---|---|---|
| Oficina, obras, baú, remessas | Exibir o pronto para retirar, custo total, falta e prazo. Preservar a prévia da transferência. | Recurso insuficiente, inventário cheio, cancelamento e coleta única |
| Animais, bosque, pesca, sono | Mostrar estado do animal, rendimento, janela de fisgada e efeito da passagem do tempo | Animal já alimentado, lago sem isca, dia seguinte |
| Diário, calendário, visita e festival | Ligar objetivo à pessoa, horário e destino disponível | NPC muda de lugar ou fecha o serviço durante a viagem |
| Mina, mercador, tesouro e bestiário | Associar veio à posição e à ferramenta. Mostrar o que foi descoberto | Dois veios iguais, mercador ativo, baú já aberto e revisita |
| Fonte, marcas e derrota | Separar as escolhas de destino das ações frequentes. Manter a confirmação existente e tornar a consequência visível perto de confirmar e cancelar | Curar, iniciar escolha, cancelar e escolher outro destino em cópia isolada |
| Título, pausa, ajustes, atalhos de teste | Mostrar os controles do dispositivo ativo e agrupar ferramentas de revisão | Retomar, alternar idioma, recuperar foco e cancelar nova campanha |

## Portões de aprovação

1. **Interação.** Nos quatro tamanhos medidos, o controle de destino ou a primeira candidata precisa estar na região visível após o comando. Voltar recupera origem, seleção e posição. Conferir com dedo em aparelho físico antes de aprovar o layout móvel.
2. **Mundo.** Aprovar o percurso de B3 e as três salas-piloto em comparação lado a lado. Repetir as 24 soleiras após qualquer ajuste compartilhado de colisão.
3. **Combate.** Conferir primeiro espada, adaga e arco. Ampliar para as nove famílias após validar o sinal de prontidão e o contato. Separar a aprovação estética da decisão de balanceamento.
4. **Regressão.** Usar os testes existentes de ficha, mochila bilíngue, habilidades, moradores e portas. Guardar antes/depois na mesma resolução, estado e posição. Registrar cenário, comando, esperado, observado e pendência. Só promover as partes verificadas.

O primeiro pacote recomendado reúne A1, A4 e B2, com protótipo visual de C1 em paralelo. Ele aproveita comportamentos já existentes, tem critérios objetivos e permite avaliar as decisões de arte e balanceamento separadamente.
