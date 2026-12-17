# Protótipo · mobilidade, reação e magia de Vaalara

ID prototipo_reacao_vaalara · gameplay JS · prioridade combate · 17/12/2026.
Rafa aprovou aplicar e expandir a proposta de movimentos, fluidez, animações e magia na conversa. Primeira entrega jogável no protótipo. Valores de teste sujeitos a ajuste. Não alterar Unity, XP, schema, geração ou snapshots. Preservar trabalho concorrente em mundo.js e index.html. Sem promoção automática.

## Contratos e tarefas paralelas

1. Entrada e câmera (mundo.js, app.js, controles-campanha.js, testes/mobilidade*.cjs). Conservar dash de exploração. Na caverna Ctrl aciona av:dash, Espaço ou botão de esquiva aciona av:dodge. Obter direção do movimento em oito rumos independente da mira. Sem movimento, recuar no sentido oposto ao olhar ou alvo. Enviar s.adv.heading já resolvido ao domínio. Atualizar ajuda. Reutilizar apresentação de impulso para dash. Buffer de um ataque leve por até 150 ms no fim da recuperação, invalidar em mudança de cena, menu, morte ou esquiva. Não sequestrar atalhos do browser.
2. Domínio (aventura.js, testes/reacao*.cjs). av:dash é passo frontal curto sem dano, guarda ou proteção, limitado pelo piso, raiz, vigor e recarga. Esquiva conserva 0,35 s e fadiga. Nos primeiros 150 ms, contato hostil evitado permite uma resposta com o ataque leve em até 0,8 s. Aplicar bônus uma vez ao ataque válido, preservar munição, alcance e custos. Sem empilhar ou carregar entre andares. Respeitar recuperação e guarda perfeita. Não vender comandos fundamentais.
3. Animação (golpes-corporais.js, gestos-equipados.js, personagem-animado.js, heroi-equipado.js, poderes-visuais.js, combate-animado.js e testes/rolamento*.cjs). Diferenciar rolamento com corpo recolhido, apoio e retorno de arrancada em pé. Usar poses e equipamento existentes. Preservar pés, rumo, sombra e relógio. Identificar dash pelo sinal freeDash. Refinar antecipação, emissão e dissipação das técnicas mágicas. Comparar câmera e poses, declarar lacunas.
4. Expansão arcana (aventura-dados.js, novo magia-reacao.js, testes/magia-reacao*.cjs). Integrar no sistema de preparadas Contramágica, Imagem Espelhada, Aceleração e Drenar Vida. Implementar efeitos reais, custos, bloqueios, impacto e texto. Responsável por magia pode também editar SOMENTE blocos de magia, dano recebido e velocidade em aventura.js em coordenação com domínio. Reutilizar aprendizado de 25 moedas, sem nova moeda. Preservar magias e aliases antigos. Não duplicar M10, M16, M24 ou S08.

## Progressão e riscos

Grimorio.buy(s,id,expected) já cobra 1 ponto por patente com gates e pré-requisitos. Preservar C01, C11 (golpe e guarda), C12 (economia), C13, C16, D11, S06, S11, modos de aquisição e respec. Nenhum custo novo por nível. Ataque após esquiva livre, técnicas especiais continuam nos encaixes. Testar com zero pontos e com treino. Não confundir proteção de outras fontes, veneno ou armadilha com reação. Não introduzir estado persistente obrigatório.

## Aceite e continuidade

Executar node --test nos testes nomeados acima e aventura.test.cjs, esperar fail 0. Verificar direção, piso, custos, expiração, compras, dano e não regressão, registrar evidências visuais separadas. Aplicar padrões de combat-build-audit e action-feedback-pipeline. Demais escolas, concentração, reações elementais, formas, invocações, combos por família e balanceamento de chefes seguem na expansão após esta entrega, sem afirmar cobertura antecipada.
## Integração

Incluídos piloto-corpo.js e piloto-arte.js para poses, magias-visuais.js para efeitos, index.html para o script, app.js para descrições e testes/aventura.test.cjs e testes/preparo-magias.test.cjs para distinguir paridade Unity das novas magias. Impulso de até 36 px, 4 de vigor, 1 s de recarga. Resposta de +25% no próximo leve, janela transitória sem save. Manter o efeito próprio do Julgamento de Aço.

## Resultado da primeira entrega no protótipo

Em 16/12/2026 (Brasília), 198 testes Node passaram em 25 arquivos. Para reproduzir, em PowerShell na raiz, execute

~~~powershell
$files=Get-ChildItem prototipo/testes -Filter '*.test.cjs' | Where-Object { $_.Name -match 'grimorio|aventura|magia|reacao|rolamento|mobilidade|preparo|estilos-combate|continuidade-combate|prontidao-espada|poderes-visuais|confluencia|ensino-thalindra|golpes-perigosos|aparar-espelhado|atributos|ataque|esquiva|combo|controles-campanha' }
node --test --test-concurrency=4 $files.FullName
~~~

Em sessões separadas, PROTO_MOBILIDADE=1 e PROTO_PREPARO_MAGIAS=1 com node prototipo/testes/navegador.cjs passaram em Chromium isolado. Cenário de movimento no primeiro andar sem hostis, arqueiro nível 75. Ctrl+C preservado. [Impulso](../../prototipo/evidencia/mobilidade-impulso.png) custou 4 de vigor, [recuo](../../prototipo/evidencia/mobilidade-recuo.png) e [diagonal](../../prototipo/evidencia/mobilidade-diagonal.png) custaram 6 cada. [40 poses controladas](../../prototipo/evidencia/rolamento-vaalara.png). [Tempos de 14 magias](../../prototipo/evidencia/pos-correcoes/preparo-magias-chromium.json) verificados no domínio carregado no navegador. A mordida com 90 ms de antecedência, expiração e consumo da resposta foram verificadas em Node. A oportunidade é por contato protegido ou saída do alcance de um ataque direto. Sair completamente de uma área ou linha antes do impacto não garante contra-ataque.

A árvore atual tem 24 talentos por ramo, dos quais 15 ativos. A preparação de magias é separada. Confirmado no teste de compras em nível 12 com 6 pontos. C01 → C02 → C05 → C06 permite comprar C11 e C12 sem ouro. C11 requer C05 e quatro pontos no ramo. C12 aceita C05 ou C06 e quatro pontos. D11 recua atirando, S11 protege na retirada, M16 desloca pela mira. As quatro magias novas são ensinadas por Thalindra por 25 moedas cada. As dez anteriores preservam a verificação de assets Unity. Testes e carregamento incluem previa-modular.html, testes/navegador.cjs, testes/preparo-magias.cjs, testes/mobilidade-navegador.cjs e testes/rolamento-preview.cjs.

Sem promoção. Pendente avaliação humana de sensação de combate, controle, toque, leitura de todos os efeitos, transições com alvo travado e lutas reais contra chefes. Unity fora desta entrega. Sem alteração de cenas, scripts C# ou saves do jogador. Sem commit.

## Sequência de expansão aprovada em conceito

- Combos por família e cancelamento. Comparar espada, arco e cajado com zero pontos e com a mesma progressão. Preservar C06, Segundo Ímpeto, Tiro de Recuo e bônus de Julgamento de Aço. Cobrar pontos apenas pelas técnicas especializadas. Proteger munição e contatos já emitidos.
- Magia tática. Separar truques, reações, concentração, ampliação por mana e resistências. Reaproveitar M10 para relâmpagos, M16 para mobilidade, M24 para meteoros e S08 para raízes. Priorizar efeitos sem equivalente, como Sono, Dissipar Magia e invocação. Conferir uma aquisição por poder.
- Interações. Testar água com gelo e eletricidade, óleo com fogo, gelo com impacto pesado, raízes com fogo e vento com fogo. Limitar propagação e impedir ciclos. Validar custo, imunidades, duração e leitura na câmera antes de expandir para grupos e chefes.

## Segunda entrega · combos, cancelamento e animação de habilidades

Autorizada por Rafa em 17/12/2026 no protótipo. Alterações paralelas preservam a primeira entrega e trabalho concorrente. Padrões combat-build-audit, action-feedback-pipeline adaptado ao retorno de ações JS e animation-readability-audit. Sem Unity, persistência nova, alterações de árvore ou compra. Arquivos em prototipo/.

1. Domínio em aventura.js, aventura-dados.js e testes/combos-vaalara.test.cjs. Definir D.combos por família com keys (string de X e Q), name, effect (texto) e modificadores. Aventura.comboInfo(s) retorna null ou {keys,name,effect,step} para arma equipada. Cada ataque básico aceito registra no evento ev.comboStep (1..3 ou 0), ev.finisher (booleano), ev.comboName (nome). Fechar a sequência correta dentro da recuperação mais 0,65 s entre comandos. Erro recomeça pelo prefixo, fim zera, troca de arma/andar e morte invalidam. Não replicar técnicas, projéteis ou gasto. Esquiva ou guarda aceita cancela preparação do ataque básico, carga e sequência. Manter custos e recarga de golpes iniciados, conservar projétil emitido e dano já aplicado. Marcar ev.cancelled e done. Não cancelar ao recusar defesa.
2. Entrada e informação em app.js, controles-campanha.js, CSS da interface, testes/mobilidade-entrada.test.cjs. Aceitar último pedido leve ou pesado até 150 ms antes da liberação. Mostrar sequência da arma e progresso em combate de forma discreta e legível, explicar cancelamento na ajuda. Sem duplicar hotkeys ou atacar por trás de menu.
3. Corpo e leitura de combos em mundo.js, heroi-equipado.js, piloto-corpo.js, piloto-tecnicas.js, gestos-equipados.js, arsenal-visual.js e testes/combos-poses*.cjs. Levar comboStep e finisher da intenção visual ao corpo, diferenciar segundo golpe e finalização por família preservando fase de impacto, mãos, equipamento, oito rumos e arma oci​​osa. Não renderizar ataques cancelados. Validar poses com referência integrada e amostra comparativa.
4. Habilidades em poderes-visuais.js, magias-visuais.js, combate-animado.js e testes/skills-vaalara*.cjs. Diferenciar antecipação, emissão, impacto e dissipação das ativas do grimório por tipo, com trajetórias e efeitos coerentes. Respeitar relógio, direção, cancelamento, origem, área e visibilidade do alvo. Validar em amostra visual representativa.
5. Integração em testes/navegador.cjs e testes/combos-navegador.cjs, evidencia/combos* e evidencia/skills-vaalara*. Verificar interação em Chromium isolado, imagens e regressões. node --test nas suítes focais deve indicar fail 0. Registrar limites e resultados aqui. Não promover como aceite humano.

### Evidência da segunda entrega no protótipo

Implementado em aventura.js e aventura-dados.js, app.js, index.html, controles-campanha.js e CSS, hud-heroi.css, mundo.js, heroi-equipado.js, piloto-corpo.js, piloto-tecnicas.js, arsenal-visual.js, poderes-visuais.js e combate-animado.js. Sem commit ou alteração de Unity. Mantida a especificação aberta para aceite humano. Os cenários reutilizam navegador.cjs e os módulos de testes combos-*, skills-vaalara* e mobilidade-entrada.

- 40 armas em 12 famílias, sem a pá. Sequências de ataques aceitos, inclusive no ar. X é leve, Q é pesado. A fila recebe o último pedido nos 150 ms finais. A sequência tolera 650 ms depois da recuperação. A esquiva e a guarda aceitas cancelam preparo e carga, preservam despesas, contatos e projéteis emitidos. A soltura instantânea do arco fixa a origem mesmo antes do próximo quadro. O teste reproduziu a perda da flecha e passou depois da correção.
- [Comparativo das 12 famílias](../../prototipo/evidencia/combos-poses.png). Poses controladas com escala própria para a lança. [Habilidades por fase](../../prototipo/evidencia/skills-vaalara.png) mostra C06, D05, M05, S08 e O03. Cobertura sintética das 75 ativas, sem inspeção individual de cada uma em campanha.
- Em Chromium isolado, PROTO_COMBOS_VAALARA=1 com node prototipo/testes/navegador.cjs confirmou espada XXQ, cancelamento por recuo, fila de pesado e descarte via mochila. [HUD 1280×800](../../prototipo/evidencia/combos-segundo.png) e [412×850](../../prototipo/evidencia/combos-compacto.png).
- PROTO_COMBOS_VAALARA=treino com o mesmo runner registrou a [câmera da caverna](../../prototipo/evidencia/combos-treino.webp) em cópia de teste, andar 1, alvo com IA distraída e PV ampliados. PV 5000 → 4984 → 4968 → 4929 → 4929 ao cancelar outro pesado → 4899 com M05. O golpe cancelado precede a magia para isolar a queimadura. A gravação amostra o compositor e não mede FPS.
- 308 testes passaram em 49 arquivos. Reproduzir o comando Node da primeira entrega com o filtro de nomes ampliado para incluir também combate|armas|ataques|adaga|espada|flech|armadilhas|postura|guarda|golpe|skills-vaalara|projeteis|arco|contato|empunhadura|arsenal|vigor|arqueria|dano|ritmo|mira|gestos|heroi|piloto|arma-|magias|conjuracao. git diff --check prototipo sem erros.
- Pendentes controle físico, toque real, balanceamento em grupos e chefes e avaliação humana da fluidez. Para avaliar, comparar XXQ de espada e arco, XQ de cajado com mana parcial e QX de machado em meia vida. Alternar esquiva e guarda antes do contato e repetir após a saída da flecha. Conferir se a preparação é legível com vários inimigos e se a recuperação permite reagir sem repetir o golpe. Escolas adicionais e interações elementais seguem separadas desta entrega.
## Terceira entrega · teste contra grupos e chefes

Rafa solicitou testar no protótipo, gravar em vídeo e ajustar problemas observados de fluidez em combate. Usar perfis temporários, IA ativa, sem alterar saves pessoais, geração ou recompensas. Usar testes/filme-som.cjs, testes/combate-fluidez*.cjs e evidencia/combate-fluidez*. Registrar configuração, ações, resultado, limites e comparações após ajustes focais na segunda entrega. Testar os contratos afetados antes da filmagem final.

Ajustes de teste em app.js, hud-heroi.css e testes/combos-navegador.cjs. O aviso de esquiva cobriu o cinto no desktop e a recuperação por menu interrompeu o ritmo da luta. Reposicionar aviso em combate e expor av:breathe via G, sem repetir ao segurar, com as mesmas condições e risco do comando original. Confirmar por Chromium. Corrigir a rotação do piloto que antecipava básicos e impedia técnicas.

### Resultados dos encontros · IA ativa

[Rodada com som](../../prototipo/evidencia/combate-fluidez-partida.mp4) · [Ampliação a 0,5× sem áudio](../../prototipo/evidencia/combate-fluidez-detalhes.mp4) · [Repetição com som](../../prototipo/evidencia/combate-fluidez-reteste.mp4)

Chromium sem janela em perfil temporário, câmera de jogo 1280×720. Teclado automatizado em cópias de teste, semente 713. Os grupos foram posicionados próximos, demais inimigos isolados e reforços dos chefes mantidos. Armas de aço, habilidades e atributos pré-equipados. PV e dano das criaturas de catálogo. A faixa superior no MP4 identifica ações iniciadas, inclusive finalizações que a esquiva pode interromper. Os tempos abaixo são do primeiro vídeo.

| Início | Encontro | Personagem | Esquivas / perfeitas | Ativações de técnicas | PV restantes | PV no reteste |
|---|---|---|---|---|---|---|
| 00:00 | Quatro orcs, andar 15 | Espada, nível 11 | 3 / 2 | 2 | 96 | 96 |
| 00:06 | Quatro arqueiros, andar 25 | Arco, nível 19 | 1 / 0 | 1 | 58 | 70 |
| 00:12 | Colosso Trava-Gelo, andar 30 | Espada, nível 23 | 6 / 3 | 21 | 28 | 0 |
| 00:35 | Artífice e sentinelas, andar 60 | Arco, nível 45 | 10 / 1 | 7 | 0 | 0 |

Na bancada inicial, avisos cobriam os consumíveis e a antecipação do piloto impedia o uso de técnicas. O piloto agora consulta a disponibilidade das técnicas. G abrevia o acesso à recuperação existente com os mesmos custos e risco. A interface encurta avisos de combate, libera o cinto e descarta mensagens ao carregar outra partida. Não houve alteração de dano, IA ou janela de esquiva. A rotação e os tempos do piloto mudaram, portanto o resultado não mede o efeito isolado do atalho.

O teste inicial de interface acusou um recurso ausente intermitente. Incluída URL no diagnóstico. As duas rodadas entregues terminaram sem erros reportados. Houve lacunas de até 500 ms na captura do compositor, reduzidas para 317 ms no reteste com amostragem a cada dois quadros. A exportação usa os tempos originais. Não equivale a uma medição de FPS do jogador. As verificações incluem 84 testes Node em nove arquivos, PROTO_COMBOS_VAALARA=1 no Chromium (G, cinto, buffer e recuo) e decodificação integral dos três MP4 sem erros. Avaliação humana, toque e controle pendentes. Unity fora do escopo.

Para reproduzir no protótipo, definir PROTO_FLUIDEZ=15,25,30,60 e PROTO_FILME_SOM=combos-rodada em um processo isolado e executar node prototipo/testes/navegador.cjs. Depois executar node prototipo/testes/combate-fluidez-video.cjs rodada. O montador usa FFMPEG ou o binário em Library/revisao-codecs. O recorte combate-fluidez-detalhes.cjs refere-se aos tempos exclusivos de partida. Evidência bruta local em Library/FilmeVaalara/combos-*/fluidez.json e take.json. Sem commit.

## Quarta entrega · recuperação, impacto e leitura dos ataques

Rafa autorizou os três ajustes e nova gravação dos mesmos combates em 17/12/2026. Escopo JS do protótipo, controles de teste existentes, sem Unity, alteração de saves, atributos, dano, IA, geração ou custos. Preservar edições anteriores. Referências em prototipo/evidencia/combate-fluidez-partida.mp4 e combate-fluidez-reteste.mp4. Aplicar game-feel-checklist e animation-readability-audit.

1. aventura-dados.js e aventura.js. Recuperação adicional progressiva na caverna em vigor baixo, mantenha 4,5/s base antes dos modificadores, teto, pausa sob guarda, superfície e G. Exercitar os limites em testes/fluidez-vigor.test.cjs.
2. aventura.js, combate-animado.js (só recuo e impacto), mundo.js e som do combate se necessário. Identificar pesado e finalização confirmados em impact. Reforçar reação e breve acento no contato. Manter hitbox, acertos, controles, relógio e avisos, sem efeitos fantasmas em erro, bloqueio ou cancelamento. Testes/fluidez-impacto.test.cjs.
3. combate-animado.js (somente telegraphs de preparação, drawGround e auxiliares), testes/fluidez-avisos.test.cjs. Distinguir origem, direção, limite real e urgência final antes do contato, manter áreas seguras, contraste em gelo e ruínas e evitar poluição em grupos. Sem mudar colisão ou geometria de gameplay. Verificação das formas e do tempo por Node e inspeção nos quatro encontros.
4. Rodar testes e repetir o piloto de combate-fluidez.cjs sem trocar perfis, salas, posição inicial, habilidades, IA ou política de comandos. Arquivos de montagem testes/combate-fluidez*.cjs e evidencia/combate-fluidez*. Comparar por encontro na mesma velocidade com as gravações anteriores, relatar diferenças de execução e lacunas. Aceite humano pendente.
Adendo na mesma rodada autorizado por Rafa. Manter opacos os monstros visíveis inclusive atrás e à frente do herói, retirar ocultação do corpo pela isca e indicar o herói coberto. Preservar paredes, neblina e linha de visão real. Fortalecer vida e dano dos grupos comuns, manter chefes e encontros especiais no patamar anterior. Não recalcular vida de andares salvos. Criaturas grandes, enormes e chefes devem manter o ataque contra golpes comuns. Reservar travamento para controle explícito e mecânicas de quebra. Acrescentar grimorio.js e testes/fluidez-monstros.test.cjs ao escopo. Referência de snapshots em ADR-0005 e auditoria PR170–192, pois o caminho antigo do amendment não está presente nesta cópia.

### Evidência da quarta entrega

349 testes Node aprovados em 56 arquivos de combate e estado. O teste de taxas de contexto em testes/estado.test.cjs começa com 65 de vigor para isolar a taxa base. A faixa baixa é exercitada em fluidez-vigor.test.cjs. Navegador sem erros registrados. MP4s combate-fluidez-comparacao e combate-fluidez-refino em prototipo/evidencia decodificados integralmente, revisão visual por amostragem. Na sobreposição com o Colosso, o corpo permanece visível. Aceite de fluidez pelo jogador pendente.

Semente 713, piloto adaptativo, tempo de simulação até a primeira amostra de vitória ou derrota. Andares 15, 25, 30 e 60 passaram respectivamente de 5,65 para 5,62 s, 5,15 para 10,23 s, 22,87 para 18,39 s e 23,86 para 37,17 s. Derrota no 60 nas duas tomadas. Orcs ainda caem rapidamente. A montagem compara o trecho comum a partir do início de cada luta. Intervalo máximo entre imagens capturadas de 500 ms antes e 283 ms depois. Uma execução por versão não isola causalidade. Escopo limitado ao protótipo web.

## Quinta entrega · resistência e brechas
Rafa autorizou aumentar moderadamente população e resistência e tornar chefes e minichefes resistentes com pontos fracos. Ajustar curvas em populacao-caverna.js e aventura-dados.js, geração e multiplicadores existentes em aventura.js, leitura de guarda em mundo.js e testes de população e combate. Preservar snapshots, dano inimigo, controles, fases e fraquezas específicas. Validar geração, revisita e dano em guarda, recuperação e exposição no protótipo JS.

Quinta entrega validada com 394 testes em 66 arquivos Node. Curva 35–74, PV de comuns ×1,32/1,60 sobre base, chefes ×1,20 e minichefes ×1,15. Bandos novos após o quinto andar guardam packPower no snapshot. Grupos antigos sem esse campo usam a força original para preservar sequências como a do save do 90. Teste artifice-r22 usa as frações de vida originais e o golpe pesado para medir postura. Em arena controlada, espada, arco e cajado contra Colosso e Senhor da Guerra orc causaram dano crescente da guarda à recuperação e à exposição. Minichefe do 81 na semente 713 com 754 PV e revisita preservada. Vídeo prototipo/evidencia/combate-fluidez-brechas.mp4, piloto adaptativo na semente 713, espada de aço nível de personagem 23 no andar 30 e arco de aço nível 45 no 60. Vitória com 5 PV e derrota, respectivamente. Inspeção visual por amostragem, sem erros registrados pelo navegador. Equilíbrio da campanha completa e aceite humano pendentes.

## Sexta entrega · fraquezas individuais e população
Rafa autorizou expandir as fraquezas de todos os chefes e minichefes, com pistas visuais para exploração e cerca de 70% a mais de criaturas em relação à curva original de 32 a 68. No protótipo, usar guardas existentes com condições por espécie em taticas-inimigos.js, aventura.js, aventura-dados.js, mundo.js, populacao-caverna.js e testes e evidências correspondentes. Não refazer andares visitados, remover salas seguras nem mudar controles. Validar catálogo completo, exemplos de impacto, população, brechas e legibilidade na câmera de jogo.

Adendo aprovado por Rafa. Sobre os valores da quinta entrega aplicar +40% de PV aos chefes e +10% aos minichefes em andares novos. Testar avanço isolando densidade e resistência e gravar progressão real do protótipo. Incluir piso-caverna.js para posições transitáveis adicionais sem deslocar marcos, testes de orçamento da Matriarca e do Wyrm e piloto em testes/ e evidencia/. 

### Evidência da sexta entrega

- A curva de 54 a 116 criaturas se aplica na primeira visita. Na varredura de 101 andares por semente (45, 46, 713), foram 25.755 posições, todas válidas em PisoCaverna.clear e sem cortes de população. A menor distância inicial entre centros foi 45,25 px. Não mede circulação em combate em todos os andares.
- Cada uma das 28 espécies tem condição e pista próprias. O acerto direto ativa uma janela de 2,4 s com multiplicador 2,05 na etapa de vulnerabilidade, sem acumular outros multiplicadores dessa etapa. Recarga de 7 s desde o início da janela. Sequências permitem 3 s entre os passos. A última curva de vida aplica ×1,4 e ×1,1 sobre os PV anteriores arredondados dos chefes e minichefes, respectivamente.
- 537 testes Node passaram em 86 arquivos. Pistas iniciais conferidas na câmera do bestiário em evidencia/chefes-28-fraquezas.jpg. Condições testadas em isolamento para todas as espécies e impactos integrados em casos selecionados. Sem campanha completa dos 101 andares ou vitória manual contra cada chefe.
- Piloto testes/avanco-fraquezas.cjs com nível 8, espada de aço, armadura média de ferro, habilidades C05, C01, M05 e M10. Início em cópia controlada na escada do 9º andar. Meta de vencer a Rainha e alcançar o 11º. Doze sementes 713, 45, 46, 121, 242, 363, 484, 605, 726, 847, 968, 1089. A simulação usa caminhos de Mundo, movimento aproximado em passos de 50 ms no piso e ações de jogo. Nenhuma reposição de vida artificial. Em evidencia/avanco-fraquezas.csv há 96 amostras. Sem poções e com três pequenas, respectivamente, atingiram a meta 5 e 11 com população anterior e PV anteriores, 7 e 9 só com PV extras, 2 e 8 só com população maior e 2 e 6 com os dois ajustes. As quatro configurações usam as novas fraquezas. Não estimar taxa de vitória humana por esta amostra.
- Vídeo em evidencia/combate-fluidez-avanco.mp4 com áudio e tempo original. Execução separada no navegador com comandos de movimento e ações do jogo, semente 713, sem poções, 9º ao 11º, 29 abates e 19 PV finais. A Rainha de 185 PV cai a cerca de 51 s. Sem erros registrados. O ajuste de posição das placas nas bordas da câmera foi verificado separadamente nas capturas do bestiário.

## Sétima entrega · leitura e exploração das galerias
Rafa autorizou substituir a placa preta, integrar retrato e vida do último chefe ou minichefe atingido por perto, preservar visibilidade ao cruzar objetos, ampliar e redesenhar a decoração e os quebráveis com animação e sorteio de ouro, minério e itens, e compor bandos procedurais pela lore. Escopo web em aventura, mundo, combate-animado, encontros-caverna, biomas-caverna, piso-caverna, galerias-profundas, app, arte e testes correspondentes. Biomas por faixas com transições por semente somente fora dos marcos. Manter snapshots, fechaduras de história e atalhos. Catálogo e roster em docs/design/gameplay/cave. Arte de referência em arte/cozinha-vale.png e imagem de Rafa. Piso horizontal com profundidade para cima na tela, câmera frontal elevada, tampo e frente legíveis, verticais retas, centro de apoio na base. Quebráveis menores que o herói, pórtico maior. Madeira com veios quentes, aro de metal, luz lateral, sombra de contato única. Conferir na câmera do protótipo.

### Ajustes solicitados durante a revisão das galerias

- Remover os indicadores automáticos de interação e o nome sugerido pela proximidade no mundo. Preservar o uso explícito de revelação, diálogos e avisos de combate. Sem instruções de fraqueza ou PV numéricos na barra do guardião. Usar o último atingido nos 264 px próximos, voltando ao mais próximo quando ele sair da área.
- Objetos comuns das galerias recebem golpes, magia ofensiva e rolagem. Uma rolagem destrói no máximo um objeto e desconta 2 PV do herói se houver quebra. Sem atalho de interação. Fragmentos e saque usam a posição do objeto e o estado da visita.
- Reduzir espessura e opacidade dos avisos no chão, inclusive das explosões. Manter a área real e reforçar o traço somente no final. Evitar anéis concêntricos após o impacto.
- Incluir grimorio, personagem-animado e testes de interação, combate, captura e renderização no escopo web. Sem alteração de Unity.
- Conferência no Chromium em evidencia/guardioes-retratos.jpg, evidencia/guardiao-celular.jpg e evidencia/quebra-caixote.jpg. Varredura de três sementes em 303 andares com 25.755 criaturas, nenhuma sobreposição inicial ou posição bloqueada. Não mede a circulação de todos os grupos durante as lutas.

### Revisão dos efeitos solicitada por Rafa

Continuação aprovada para as cinco escolas. Diferenciar as 75 técnicas ativas, incluindo as etapas consecutivas, e conferir na árvore e na câmera de combate. Usar os contatos e deslocamentos efetivos como referência dos efeitos. Preservar resolução, custos, save e tempos. Incluir efeitos compartilhados, eventos visuais do grimório e provas no navegador.

Rafa pediu sincronizar as prévias da árvore com os efeitos de combate. Compartilhar a apresentação das técnicas ativas em todas as patentes, manter as demonstrações de passivas e verificar a seleção, os controles de reprodução e a compra no protótipo. Inclui grimorio-painel, grimorio.html, gerador portátil e testes do navegador.

Começar pelas magias, priorizar raios, depois revisar outros ataques e reduzir os círculos. Escopo de apresentação em grimorio-efeitos, magias-visuais, poderes-visuais e combate-animado, testes e captura web. Referência local em evidencia/avisos-galerias.jpg. Piso horizontal com profundidade para cima na tela, altura do herói de 42 unidades, mão como origem, efeitos verticais sobre a base dos alvos e fragmentos de 1 a 3 pixels. Usar fases distintas de preparação, contato e dissipação. Preservar alvos, tempos, áreas e dano. Referências de ritmo e diferenciação elemental em Wizard of Legend e CrossCode. Arte original.
