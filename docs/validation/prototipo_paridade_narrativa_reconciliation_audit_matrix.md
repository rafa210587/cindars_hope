# Paridade narrativa de Cindar’s Hope · rodada 10

**Documento de autoria com spoilers até o pós-jogo.** [Painel de fechamento](../../prototipo/evidencia/MATURIDADE.md) · [Enredo de referência](../design/lore/ENREDO.md) · [Recapitulação](../design/lore/RECAPITULACAO_ENREDO.md) · [Direção anterior](../design/gameplay/quests/QUESTS_MAIN_LORE_DIRECTION.md)

## Veredito

A aventura consegue chegar à decisão da Fonte com as regras antigas. O roteiro revisado precisa que o jogador aprenda a distinguir uma voz gravada de uma pessoa viva. Hoje há pistas nas histórias pessoais, mas a campanha permite chegar ao fim sem reconstruir essa diferença em Lina, Dário e Iria. **A prioridade é ligar as pistas existentes à investigação principal e permitir escolhas coerentes com o que o jogador aprendeu.**

Usei o [ENREDO](../design/lore/ENREDO.md) como alvo de comparação por indicação da recapitulação. Ele é um tratamento em revisão. Uma lacuna em relação a uma proposta não equivale a uma funcionalidade aprovada para construção. Preservei os marcos 20/50/75/95 e 100–101, a possibilidade de salvar Pip, a liberdade de jogar sem família e a expansão dos filhos congelada.

| Classificação | Evidência exigida nesta auditoria |
|---|---|
| Implementado | Localizei a regra ou a cena e sua ligação ao fluxo indicado. Vale somente para o trecho descrito. |
| Parcial | Há uma pista ou parte da cadeia. Falta uma etapa ou um efeito posterior identificável. |
| Marcador | O objetivo, registro ou combate existe. A interação ainda não entrega a cena descrita. |
| Não localizado | Não encontrei caminho jogável correspondente nos módulos revisados. Verificar antes de escrever conteúdo novo. |
| Divergente | A versão jogável faz algo diferente do tratamento. Decidir qual versão deve prevalecer. |
| Proposta | A própria referência mantém a decisão em aberto ou sugere uma expansão opcional. |

## 1. Enredo principal

O [catálogo](../../prototipo/aldeia-dados.js) tem **21 missões principais**. [Objetivos e ações](../../prototipo/aldeia.js) e [portões de calendário](../../prototipo/ritmo-campanha.js) mostram o que de fato condiciona o avanço. Os intervalos abaixo cobrem as 21 em ordem de catálogo. O número de missões não mede cobertura do roteiro.

| Trecho e IDs | Implementado | Diferença e critério de fechamento |
|---|---|---|
| Prólogo e I · `mq_act1_00` a `05` · 6 | Carta de Dário, versão da viagem dada por Corvus, arquivo, eco no 5, inimigos no 10 e 20, Água e espera. Mara trata a doação em `sq_mara_1`. Pip tem a pergunta da fila. | **Parcial.** Não localizei a ação das duas mãos na caneca ligando as bacias à sucessão. A pista das pancadas existe nas velas de Corvus. Ligar o gesto inicial, o primeiro retorno e a primeira evidência de vida, preservando o mistério. Não tornar derrotas repetidas necessárias. |
| II · `mq_act2_01` a `05` · 5 | Registros, professor no 25, canção de Liora, Colosso no 30 e Memória no 50. Tovin, Renko, Hund e Orlan têm pistas pessoais. | **Marcador e parcial.** A audiência do 25 usa a descrição e registra conversa. Falta confrontar o álibi e fazer a voz de Lina no 50 mudar a investigação. O jogador precisa de uma via principal mesmo sem amizade com Orlan. |
| III · `mq_act3_01` a `05` · 5 | Três páginas do livro, libertação de servos, veredito, audiência de Nymirian no 60 e Vida no 75. | **Divergente.** A ordem do diário exige servos nos andares 71–80 antes da audiência no 60. A revisão usa o 60 para ensinar a distinguir gravações. Falta a revelação obrigatória de Sethra e a cadeia feijão → resposta inédita → escada → resgate de Dário → gravação completa de Lina. Conciliar a ordem sem bloquear ida e volta. |
| Crise · `mq_act4_01` a `03` · 3 | Litania, Arauto no 90, autorização em Vel-Karaum no 95. [Resgate](../../prototipo/vida-moradores.js) abre após a Vida. | **Parcial.** Preservar o preparo já funcional. Verificar se o jogador entende os dois riscos e consegue reconstruir as pistas perdidas antes de autorizar. Mostrar no trecho 96–99 quem voltou e quem falta. |
| IV · `mq_act4_04` e `05` · 2 | Esperança, integração, guardiões, decisão e retorno à Fonte. | **Parcial.** O objetivo final verifica o fragmento e a decisão. Faltam na cadeia principal a resposta dos vivos, o papel ativo de Sethra e Yael, o testemunho de Iria e a identificação de Nyx. Separar o término das missões do encontro posterior. |

**Ritmo implementado.** A espera mínima é de 28 dias desde o marco anterior, com dias mais cedo 29, 57, 85 e 113 se a carta for entregue no dia 1. A regra trata saves antigos e permite circulação até 80 no trecho da Vida. A entrada em Brasa por si só não devolve a Água. Há [20 roteiros da transição](../../prototipo/evidencia/semana-perfis/BRASA.md).

## 2. Antagonistas e revelações

| Pessoa | O que o jogador pode encontrar | O que falta ou precisa de decisão |
|---|---|---|
| **Sethra Veyl** | **Parcial.** A moeda na loja em `sq_yael_1`, Oren, referências de [Marcas](../../prototipo/marcas.js) e lembranças posteriores já a mencionam. | **P0.** É a antagonista de entrada tardia da [direção do Ato III](../design/gameplay/quests/QUESTS_MAIN_PROGRESSION_REFINEMENT_DIRECTION.md). Não encontrei comerciante com presença e atendimento próprios nem revelação obrigatória da chefia da célula. Apresentar a rivalidade e a loja primeiro. Revelar o papel ritual na campanha mesmo sem fazer os pedidos de Yael. A quarta cadeira e detalhes de Ilessa são propostas. |
| **Vaelrion** | **Marcador.** `mq_act2_02_the_veiled_visitor`, orientação do Portão e vestígios. `sq_orlan_3` contém a conta e o nome de Iria. | **P0.** Dar uma contribuição útil ao professor antes da suspeita. Levar da tradução à inscrição incompleta, à ordem dada aos carregadores e à fusão. A existência do chefe não conta essa história. Destino físico após a fusão em aberto. |
| **Corvus** | **Divergente.** A carta, a página, a lista e as velas preparam a suspeita. Em `mq_act3_03_the_quiet_priest` o jogador escolhe prisão ou exílio de outro sacerdote e Corvus registra a decisão. | **P0, decisão de autoria.** O tratamento coloca Corvus sob investigação. Se adotado, reescrever a acusação, preservar escolha sobre testemunho e definir quem conduz as missões seguintes sem depender do acusado livre. A fé de Corvus, o parentesco de Dário e a sucessão seguem em discussão no próprio texto. |
| **Nyx** | **Parcial.** Calendário, noite própria, lente, pistas de Maelor e fé privada dos moradores. | O tratamento propõe a mulher de mangas molhadas e a tentativa de tomar a próxima passagem. Preparar o reconhecimento no primeiro retorno e concluir no 101, sem equiparar devotos a cúmplices. |
| **Arquivista do Silêncio** | **Marcador.** `boss_archivist_of_silence` integra as mortes exigidas na [conclusão](../../prototipo/testes/lab/conclusao.cjs). | **P0.** Fazer a oferta de absolvição falsa e a gravação original de Iria produzirem a decisão de Vaelrion. Não antecipar a ordem verdadeira nos encontros iniciais. |

## 3. Elenco e vínculos

Cruzei os 28 nomes do [tratamento](../design/lore/ENREDO.md) com [segredos de Semeio e Brasa](../design/lore/SEGREDOS_SEMEIO_BRASA.md), [Véu e Gelo](../design/lore/SEGREDOS_VEU_GELO.md), [relações](../design/lore/RELACOES_MORADORES.md), [cenas](../../prototipo/cenas-moradores.js), [escolhas de ofício](../../prototipo/escolhas-oficios.js) e [vínculos](../../prototipo/relacoes-moradores.js). Os dois papéis adicionais são Peregrino e Nymirian. Sethra, Vaelrion e as testemunhas históricas são tratados à parte.

O catálogo de cenas pessoais contém **80 cenas e 162 alternativas**. Os 69 IDs de pedidos de 23 moradores possuem cena correspondente. Outros 11 IDs de confiança cobrem cinco moradores. O Peregrino e Nymirian têm escolhas em outro módulo. Esses números não contam visitas reais. A coluna final indica o próximo elo a conferir ou criar, sem exigir que todo segredo opcional vire missão obrigatória.

| Morador | Evidência e status do trecho | Próximo elo |
|---|---|---|
| Pip | Parcial · pergunta da fila, carimbo de entrega e operação de resgate | [Cartas de Nela e mapa de Bento](../design/lore/AS_CHAVES_DA_CASA_DE_PIP.md), barco se viver e resposta de Gruta se faltar. |
| Gruta | Parcial · promessa feita a Nela em `sq_gruta_3` | Confrontar a assinatura e manter o papel de testemunha após a crise. |
| Hund | Parcial · tubulação de Bento, ponte e roda | Explicar o silêncio diante de Pip e conectar ao resgate do templo. |
| Gurd | Implementado · escoras e treino na passagem | Verificar reencontro com Hund e tratamento do relato vendido. |
| Dagna | Implementado · troca de turno e nome na escora | Conferir se a decisão volta na galeria. |
| Mara | Parcial · doação e retificação do paradeiro | Ligar a busca à história da mãe e à escritura de Lina. |
| Sylveth | Implementado · feijão pintado e pista sob o celeiro | Reaproveitar a pista no teste da voz viva. |
| Brumdar | Implementado · duas iniciais sob o cabo | Conectar sino, segundo cabo e resgate de Dário. |
| Nimble | Implementado · madeira que se refaz na casa de Pip | Conferir acesso e retorno ao assoalho. |
| Eiran | Implementado · filhote e decisão sobre soltura | Confirmar o comportamento dos animais antes da febre. |
| Hess | Implementado · agradecimento à pele e correia de Liora | Preservar privacidade e consequência com Mirela. |
| Mirela | Implementado · nomes bordados na manga | Conferir descoberta por Pip respeitando a presença. |
| Mella | Parcial · mó do marido e cliente anônimo | Distinguir luto da repetição provocada pela febre. |
| Renko | Implementado · pão anônimo e cera do templo | Fazer a venda servir de contraprova na história principal. |
| Sael | Implementado · oferenda ao rio e cartas | Conferir como o jogador obtém a pista das marés sem perder a oportunidade. |
| Savra | Parcial · diagnóstico alterado e voluntariado | Ligar a cópia à enfermaria e à investigação da febre. |
| Tovin | Parcial · aviso de inspeção e assinaturas | Usar o testemunho para contestar o álibi sem expor pacientes. |
| Orlan | Parcial · livro de Iria e duas refeições | Permitir confrontar a data da chegada do professor. |
| Liora | Parcial · canção, sonho e perda condicional | Conferir espetáculo e sobrevivência na amizade. A [versão anterior](../design/lore/A_ULTIMA_MENTIRA_DE_LIORA.md) não obriga sua morte no tratamento atual. |
| Thalindra | Parcial · música preservada e arquivo | Tornar observável a entrega ao professor e a identificação de ensaios misturados. |
| Yael | Parcial · Oren, troco e três relatos vendidos | Distinguir os relatos de Mella, Gurd e Nela, recuperar a terceira cópia e atuar com Sethra. |
| Ozzra | Implementado · origem do cristal do incensário | Conferir efeito de entregar ou preservar a origem. |
| Zrix | Parcial · rota omitida e patrulha escondida | Conciliar o esconderijo com as famílias endividadas do tratamento. |
| Alaric | Implementado · registro de mensageiro e soldo | Conectar a ronda à investigação e à escolta. |
| Velorin | Implementado · voto e assinatura contraditórios | Verificar a repercussão na ata e com Alaric. |
| Corvus | Divergente · página e lista existem, julgamento aponta para outro | Resolver a autoria antes de alterar as reações. |
| Tibbet | Parcial · três cenas de confiança e sacristia | Dar espaço ao depoimento, à lealdade e à visita. Sua fé não comprova culpa. |
| Maelor | Parcial · lente, reflexo e coluna da lista | Travessia, autoria da Litania e vínculo com Cindar são propostas. Preservar o direito ao sigilo. |
| Peregrino | Implementado · escolha de travessia com Zrix em `ford` | Conferir a ponte como evidência da rota apagada. |
| Nymirian | Parcial · audiência no 60, Vel-Karaum e marcos de caminho em `markers` | Ensinar a distinguir gravação de resposta. Separar encontro subterrâneo da chegada à cidade após a Vida. |
**Rastreio dos guias sazonais.** Os 18 códigos distintos de cena pessoal ou confiança citados por extenso no guia de Semeio e Brasa e os 20 no de Véu e Gelo resolvem para cenas disponíveis no catálogo. Isso confirma o vínculo editorial. Datas, cores, objetivos e inspirações propostos não foram certificados em campo.

## 4. Mundo de Vaalara e mitologia

Base de comparação [Cânone de Vaalara](../design/lore/VAALARA_GAME_CANON_DIRECTION_v1.0.md), [direção da história](../design/gameplay/quests/QUESTS_MAIN_LORE_DIRECTION.md) e seções de descida e continuidade do [tratamento](../design/lore/ENREDO.md).

| Tema | Existe no protótipo | Falta demonstrar ao jogador |
|---|---|---|
| Anya e a Água Viva | [Retorno na Fonte](../../prototipo/retorno-fonte.js), testemunha sorteada entre Pip, Hund, Maelor e Savra com exclusões de presença, falas por fase e memória de Anya em Marcas. | **Parcial.** Mostrar por que o vínculo preparado em vida permite o retorno e uma gravação não ressuscita Nela, Bento, Lina ou Iria. A pergunta da fila está na [reação de Pip](../../prototipo/reacoes-moradores.js), distinta da testemunha do retorno. Testar quando Pip não foi sorteado. |
| Cindar, Nymirianos e Litania | Arquivo, gravura, fragmentos, guardião e oração. | **Parcial.** Explicar Cindar, a origem da guarda e o limite do retorno através da investigação. Não tornar obrigatória a revelação pública de Maelor. |
| Elyndor, Bromécia, mana, Arco e Pedras Negras | Materiais e efeitos, páginas do livro, Marcas, exploração e corrupção. | **Parcial.** Distinguir tecnologia de registro, drenagem e passagem da alma. Mostrar o preço de escutar e quando uma cópia mistura vozes. Poder gastar mana ou extrair uma liga não comprova que a explicação chegou ao jogador. |
| Alihana, Senya e Nyx | [Ciclo lunar](../../prototipo/ciclo-lunar.js), [momentos](../../prototipo/momentos-vaalara.js), calendário, sonho de Liora, lente e [Festival das Luas](../../prototipo/evidencia/pos-correcoes/festival-das-luas-r13.md). | **Parcial.** Fazer Alihana ajudar a reconhecer presença real, Senya explicar a gravação misturada e Nyx devolver uma resposta antiga do jogador. Garantir outra oportunidade de reunir a pista após perder uma noite. |
| Povo, devoção e culto | Cenas de Tibbet, Yael e Maelor e o templo de Kanthor. | **Parcial.** Dar provas distintas de devoção e participação no culto. Não tratar o símbolo de Tibbet como prova bastante. |

### Guardiões e andares

Conferência dos inimigos com `boss` no save de controle 192 da fase 3C, após recarga pelo Estado. Uma amostra de uma campanha, antes de resolver Ithryndor. A [estrutura jogável](../../prototipo/aventura.js) difere da seção “Os guardiões dos fragmentos” do tratamento.

| Andar | Save | Tratamento e decisão |
|---|---|---|
| 10 | `enemy_cave_mite_queen` | Comporta Viva com as marcas da caneca. Decidir se a pista virá da comporta após a luta ou se a sentinela deve substituir o chefe. |
| 20 e 50 | `enemy_fungal_patriarch` e `enemy_cindershard_wyrm` | Marcos compatíveis. Aguardar a volta à cidade para conferir Corvus e a primeira gravação de Lina com Mara. |
| 30 e 60 | `enemy_rimelock_colossus` e `enemy_gravedelver_artificer_lord` | Falta comprovar o livro de turnos e o teste de repetição. Nymirian é uma audiência no 60, diferente do inimigo do save. |
| 75 | `enemy_meteor_ooze_king` | Enfermaria Afogada e continuação da voz de Lina. Há espaço para entregar a cena sem exigir nova criatura. |
| 90, 95 e 100 | `enemy_void_herald`, nenhum chefe marcado no 95 e `enemy_draconic_elder` no 100 | O diário chama a missão do 90 de Carcereiro. O roteiro posiciona o Carcereiro no 100. Preservar a decisão do resgate no 95 ao reconciliar os papéis. |
| 101 | Vel-Karaum, Cindrathel e Arquivista | O Arquivista está presente. A decisão na Fonte e a interação com Ithryndor são etapas distintas. Resolver o papel dos outros guardiões antes de substituir conteúdo. |

## 5. Escolhas e consequências

| Caso | O que funciona | Lacuna, prioridade e verificação |
|---|---|---|
| **Servos corrompidos** | A batalha permite libertar um alvo enfraquecido e [há reação a perdas](../../prototipo/reacoes-moradores.js). | **P0, divergente.** O tratamento permite vencer matando todos e ouvir menos vozes no 101. `mq_act3_02_thrall_mercy` exige três libertações e [o verificador](../../prototipo/testes/lab/conclusao.cjs) também. Se adotado o tratamento, alterar objetivo, continuidade e verificação juntos. Comparar zero, uma ou duas e três libertações, sem recompensa moral automática. |
| **Julgamento** | Prisão e exílio persistem em `verdict`. | **P0.** Não equivalem à escolha de levar Corvus escoltado ou confiar a resposta aos vizinhos. Conferir o papel de Tibbet e um caminho sem o padre. O julgamento antigo não permite inferir retroativamente a culpa dele. |
| **Água, Memória e relações** | [Registro social](../../prototipo/evidencia/repercussoes-cidade/CHECKPOINTS.md) cobre três disputas, nove opções, 36 sequências comerciais preparadas e 30 rotas de Memória. Há [encontros](../../prototipo/encontros-moradores.js), conselho e decisão autônoma. | **P1, parcial.** Na mesma partida, testemunhar uma abertura, aconselhar ou calar, conferir mudança de serviço ou rotina e resposta posterior. Comparar uma alternativa oportunista que também permita progredir. |
| **Vida e crise** | [Estado de resgate](../../prototipo/vida-moradores.js) guarda roda e maré para Pip, registros e voz para o arquivo, plano e perdas. O código permite salvar ambos. Liora, Alaric, Savra e Thalindra têm papéis de voluntariado. | **P0, implementado no núcleo.** Não impor perda de Liora. A recapitulação ficou desatualizada quanto a `liora_morta`. Conferir sem parceiro, com parceiro exposto, ambos salvos, perda e recarga. Não presumir risco idêntico para todo cônjuge. |
| **Ausência, família e romance** | Há rotinas, cartas, vínculos, casamento e efeitos de ausência. Foram simuladas [rotas da crise](../../prototipo/evidencia/repercussoes-cidade/CHECKPOINTS.md). | **P1.** Conferir se convite, festa, testemunho e epílogo respeitam o mesmo estado de perda e sigilo. Padrinhos, novas rotinas infantis e romance tardio proposto ficam fora da construção prioritária. |

## 6. Finais e epílogos

Os três caminhos têm [lógica da Fonte](../../prototipo/aventura.js) e percursos anteriores no Chromium, com cópias a partir da decisão. O significado do que se escolhe ainda difere em pontos centrais.

| Ramo | Evidência jogável | O que o tratamento pede |
|---|---|---|
| [Proteger](../../prototipo/evidencia/pos-correcoes/campanha-45-r12/resultado.md) | Preservação da memória, aliança com Ithryndor, Água Viva e mana. | **Parcial.** Identificar quem assume a guarda e mostrar a memória comunitária com as testemunhas que restaram. |
| [Selar](../../prototipo/evidencia/pos-correcoes/campanha-45-r13/resultado.md) | Perda parcial de memória no texto, barreira e duelo cerimonial. | **Decisão.** Esclarecer o que se fecha no Arco e o que continua na Fonte. Conferir se a perda anunciada realmente altera lembranças ou se deve mudar o texto. |
| [Usar](../../prototipo/evidencia/pos-correcoes/campanha-45-r14/resultado.md) | Liga bromeciana, corrupção e confronto com Ithryndor. | **Divergente.** A revisão propõe escuta consentida. Decidir se ela convive com a extração, quem pode recusar e que custo persiste. |

**Não localizei a sequência completa** de Nyx segurando o pulso, a mão oferecida pelos vivos e a resposta de casa em casa. Também ficam por fechar o barco de Pip ou a alternativa com Gruta, a repercussão do testemunho de Tibbet e o lugar de Dário depois do resgate. A visita de quinta-feira, a quarta cadeira e as cenas românticas adicionais são propostas. Não declarar o destino de Vaelrion após a fusão sem decisão de autoria.

**Aceite sugerido.** Uma partida contínua até o 101 e duas cópias na decisão. Conferir separadamente `ending`, `branchDone`, possibilidade de voltar a jogar, reação da cidade no dia seguinte e recarga. `epilogueDay` mede uso do benefício diário opcional. Nos [20 registros da fase 3C](../../prototipo/evidencia/game-lab/fase-3c/alcance.csv), Proteger foi confirmado sem a conclusão de Ithryndor. Esses registros não substituem a avaliação do epílogo.

## Ordem de fechamento

1. **N1 · Decidir continuidade.** Corvus e o sacerdote, liberdade diante dos servos, posição dos guardiões e significado de Selar e Usar. Registrar decisões e preservar separadamente as propostas.
2. **N2 · Preparar a investigação.** Doação, caneca, primeiro retorno, pergunta de Pip e pancadas. Encerrar o trecho quando o jogador reconhecer a pista sem receber a solução.
3. **N3 · Ligar Memória à Vida.** Professor, arquivos, revelação de Sethra, Lina, voz viva de Dário, templo e julgamento. Oferecer uma rota principal com pistas opcionais que aprofundam a descoberta.
4. **N4 · Pagar as escolhas no 101.** Levar os sobreviventes, os servos, o sigilo e as alternativas de testemunho à Litania. Ligar Iria, Vaelrion, Arquivista e Nyx ao gesto inicial.
5. **N5 · Fechar os três pós-jogos.** Aplicar os critérios acima e repetir com presença e ausência de Pip. Cobrir famílias com saves existentes, sem ampliar filhos.

### Escopo e rastreabilidade

Revisão estática da cópia de trabalho do protótipo sobre `845e6786`. Li os objetivos, condições e efeitos dos módulos citados e confrontei IDs do catálogo com cenas. Para repetir a contagem na raiz, execute em Node:

```js
const d = require('./prototipo/aldeia-dados')
const c = require('./prototipo/cenas-moradores')
console.log(d.story.length, d.chains.length, new Set(d.chains.map(q => q.npc)).size)
console.log(c.ids.length, c.ids.reduce((n, id) => n + c.get(id).choices.length, 0))
console.log(d.chains.filter(q => !c.get(q.id)).map(q => q.id))
```

Resultados esperados na base examinada — 21, 69, 23, depois 80 e 162, e lista vazia de pedidos do catálogo sem cena. Para os guardiões, o save local foi `Library/r8/controle-192/jornada-192-equilibrado-arqueiro/final.json`, campo `bruto` recarregado com `Estado.carregar` e inimigos com `boss` em cada `adv.visited`. Não houve nova campanha, teste humano, mudança de código ou certificação de todas as combinações. Uma menção num relato, uma tradução ou uma ficha no atlas, sozinhas, não provam acesso à cena.
