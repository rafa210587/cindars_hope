# Protagonista de Cindar’s Hope · plano de animação e equipamento

Proposta para o protótipo de navegador. Primeira decisão de arte após o piloto. A implementação em Unity fica para uma etapa posterior.

## O que o jogador deve perceber

De costas na fazenda, dá para distinguir o arco guardado da espada embainhada. Ao virar na diagonal e atacar, o protagonista firma o pé, gira o tronco e termina apoiado na perna da frente. Trocar ferro por outro material preserva a técnica. Trocar espada por lança muda base, mãos e trajetória. Vestir uma túnica muda a silhueta até de costas e a barra acompanha a parada.

Preservar o rosto, a proporção da cabeça, a paleta e a perspectiva isométrica atuais. Avaliar primeiro na escala de jogo, inclusive com o corpo de cerca de 42 px na caverna. Usar ampliação inteira para diagnosticar pixels.

## Diagnóstico no protótipo

| Fonte | O que aproveitar | Onde intervir |
|---|---|---|
| [personagem-animado.js](personagem-animado.js) e [personagem-quadros.js](personagem-quadros.js) | Oito rumos, apoio nas solas, caminhada por distância, espada leve e pesada com 18 entradas por rumo cada | Caminhada com 6 a 10 entradas. Vários gestos usam quatro vistas e 6 entradas, rega usa 12. Desenhar diagonais e separar as partes que precisam trocar de roupa |
| [arqueiro-corpo.js](arqueiro-corpo.js) | 12 quadros em oito vistas e duas mãos marcadas | Refinar tensão, sustentação, soltar e baixar o arco. Medir a trilha instalada em execução |
| [arsenal-visual.js](arsenal-visual.js) | Perfis de nove famílias incluindo a pá, além de mãos livres, materiais, encaixes e contato | Distinguir o movimento pelo uso da arma e permitir exceções por modelo |
| [golpes-corporais.js](golpes-corporais.js) | Tempos próprios de avanço, salto, giro, golpe secundário e outras técnicas | Marcar as poses exclusivas que cada técnica exige |
| [mundo.js](mundo.js) e [aventura.js](aventura.js) | O estado do equipamento já chega à pose. Armadura e escudo têm IDs equipados | Resolver a aparência do mesmo estado usado em combate, inclusive após carregar a partida |

Contagens de catálogo incluem possíveis repetições. Na primeira rodada registrar, para cada ação e rumo, trilha efetivamente selecionada, desenhos distintos, duração, eventos e quadros que aparecem em velocidade normal. Incluir habilidades, interrupções e ações sem pose dedicada.

## Como produzir em escala

A técnica de camadas combináveis é documentada em [Spine Skins](https://esotericsoftware.com/spine-skins). O [Universal LPC](https://github.com/LiberatedPixelCup/Universal-LPC-Spritesheet-Character-Generator) exemplifica a montagem de personagens em pixel art. Para a futura integração, avaliar [Sprite Swap do Unity](https://docs.unity3d.com/Packages/com.unity.2d.animation@10.0/manual/SpriteSwapIntro.html). Usar essas referências para organização. Toda a arte será própria de Vaalara.

1. **Movimento.** Ação, família, direção e fase selecionam uma pose desenhada. Preservar o corpo inteiro como referência de anatomia. Separar pernas e tronco só onde a combinação funciona, como caminhar com guarda. Para giro, salto ou golpe pesado, desenhar o corpo em conjunto e exportar as camadas alinhadas.
2. **Encaixe.** Cada pose registra sola, quadril, costas, cabeça, ombros, mãos e orientação da empunhadura em pixels nativos. Registrar a ordem de desenho e as máscaras de oclusão. A mão próxima cobre o cabo, o braço distante pode sumir atrás do peito. Manter a mesma mão dominante ao inverter a direção.
3. **Item.** ID equipado seleciona família de movimento, modelo, material, posição guardada e pontos de apoio. Reaproveitar os perfis atuais. Pré-desenhar os ângulos visíveis da peça e corrigir as vistas encurtadas. Em duas mãos validar os dois encaixes. No arco, separar mão da corda e mão da empunhadura.
4. **Roupa.** Começar com roupa atual, couro leve, armadura média, placas e túnica. Para cada uma criar frente, costas e laterais de tronco, mangas, parte inferior e peças salientes conforme a pose. Referenciar o mesmo desenho sempre que dobra e oclusão coincidirem. Botas, luvas e ombreiras podem pertencer ao conjunto mesmo sem slot separado. Variar material e acabamento por ID. Desenhar novas silhuetas para peças que mudam de forma.
5. **Acabamento.** Barra e cabelo atrasam discretamente na mudança de direção. Placas acompanham o segmento rígido. Corrigir manualmente cotovelos, joelhos, bainha, escudo e aljava nos cruzamentos. Reservar margem no atlas para pontas longas e rastros. Separar efeitos do corpo.
6. **Continuidade.** Guardar a arma para trabalhar, reapresentá-la ao finalizar e respeitar as combinações que o jogo permite. Ao trocar item entre ações, invalidar a composição anterior. Durante uma ação seguir a regra de troca do combate, sem exibir uma arma diferente da que gerou o evento. Item desconhecido usa aparência segura e entra no relatório de cobertura. Preservar o save.

Exemplo de custo para seis espadas, dois golpes, oito rumos e 24 posições por golpe. A produção individual teria 2.304 posições de corpo equipado. A proposta compartilha 384 posições corporais e acrescenta seis modelos com as vistas e ajustes de mão necessários. A economia real depende das correções e das peças de roupa. Medir horas e tamanho de atlas no piloto.

## Metas por ação e direção

Faixas propostas para poses visivelmente diferentes no ciclo completo. Contar pausas, repetições e efeitos em separado. Revisar os totais após assistir ao piloto a 30 e 60 fps.

| Movimento | Meta | Leitura desejada |
|---|---:|---|
| Repouso | 8–12 | Respiração irregular, piscar independente, peso em uma perna |
| Caminhada | 12–16 | Contato, compressão, passagem e impulso em cada perna. Braço oposto e quadril alternam |
| Corrida, quando ativa | 12–16 | Passada mais longa, inclinação e parada com peso |
| Arranque, parada e mudança de rumo | 3–6 por transição | Preservar o pé de apoio e responder à entrada imediatamente |
| Sacar e guardar | 6–10 por ação | Mão encontra o cabo, item troca de camada uma vez, sem bloquear comandos |
| Espada leve / pesada | 20–24 / 24–30 | Corte lateral com transferência e frenagem. Pesado usa quadril, ombro e recuperação ampla |
| Adaga / mãos livres | 12–18 | Cotovelo junto, avanço curto, retorno rápido |
| Lança | 18–24 | Base lateral, estocada, recuo da ponta e apoio de mão conforme a empunhadura |
| Machado / martelo | 20–28 | Machado puxa em diagonal. Martelo concentra o peso na descida e exige recomposição |
| Arco | 18–24 + sustentação de 4–6 | Erguer, puxar, ancorar, soltar, relaxar. Cancelamento devolve a corda sem disparo |
| Cajado / varinha / conjuração livre | 16–24 | Apoio amplo, gesto de pulso ou palmas, respectivamente. Canalização em ciclo próprio |
| Entrar em guarda / absorver / sair | 6–8 / 6–10 / 4–6 | Ombro atrás do escudo, recuo curto ao receber impacto, guarda sustentável |
| Esquiva / reação ao dano | 10–14 / 6–10 | Impulso, deslocamento e retomada. Reação segue a direção recebida |
| Queda / levantar | 16–24 / 12–18 | Joelhos cedem e mão busca o chão. Integrar apenas onde o estado existir |
| Enxada, pá, picareta e corte de árvore | 16–22 cada | Compartilhar a preparação quando compatível. Terra, minério e tronco têm alturas de contato diferentes |
| Regar | 16–20 | Inclinar o regador, começar e parar o fluxo no bico |
| Semear, adubar, colher e coletar | 12–18 cada | Compartilhar agachamento, distinguir soltar sementes, espalhar e puxar |
| Pescar | 16–22 por lançamento e recolhimento | Linha acompanha a ponta. Espera em ciclo de 6–8 |
| Técnicas especiais | 16–32 conforme duração | Reutilizar a base quando couber. Desenhar apoio, voo, giro, mão secundária ou investida quando mudam a mecânica |

### Sincronização

O relógio do combate comanda a pose. Marcar preparação, sustentação opcional, contato ou soltura e recuperação. Preservar velocidade de ataque, janela de cancelamento, invulnerabilidade, dano, colisão e gasto de recursos. A apresentação acompanha a velocidade efetiva. Não disparar eventos de dano a partir da troca de desenho.

Exemplo para espada leve com 20 posições. Usar 1–4 para apoio e antecipação, 5–9 para acelerar, 10 para contato, 11–14 para atravessar o arco e 15–20 para recuperar. Posicionar o quadro 10 no instante de contato informado pelo perfil. Se o tempo encurtar, priorizar apoio, contato e saída. Uma esquiva de 0,31 s ocupa cerca de nove intervalos a 30 fps. Validar a leitura mesmo com quadros intermediários omitidos.

Para andar, manter fase por distância percorrida e calibrar o comprimento do passo pelo deslocamento real. Ao bater numa parede, parar de avançar a passada. Girar sem reiniciar o ciclo. Testar ataque parado sem alvo, em movimento, após esquiva e sob aumento de velocidade.

## Sequência de trabalho

| Lote | Entrega | Condição para avançar |
|---|---|---|
| 0 · Referência | Matriz de ações, IDs, rumos e eventos. Gravação atual na fazenda e na caverna. Medir tempo de quadro e memória no celular de teste | Toda ação conhecida tem um destino ou pendência explícita |
| 1 · Piloto | Mesmo trecho com duas espadas existentes, escudo compatível e arco. Roupa inicial, couro e túnica. Repousar, andar, virar, sacar, cortar leve e pesado, defender, esquivar, mirar e soltar | Antes e depois aprovado em oito rumos. Segunda espada reutiliza o corpo. Túnica cobre as pernas corretamente |
| 2 · Corpo e arsenal | Completar transições, dano, queda e demais famílias. Validar perfis, combinações legais e armas guardadas | Nenhuma mão flutuante, troca de lado ou ponta cortada |
| 3 · Vestuário | Completar média e placas, variantes e identificação por ID. Conferir todas as poses anteriores | Equipar, desequipar e recarregar preservam a aparência e os atributos |
| 4 · Habilidades | Mapear cada habilidade ativa a uma pose e aos eventos reais. Separar canalização, projétil, área, avanço, salto e giro. Passivas sem gesto ficam registradas | Cada habilidade tem justificativa de reuso ou animação específica. Efeito nasce no ponto correto |
| 5 · Vida diária | Fazenda, mina, pesca e interações. Testar troca entre ferramenta e equipamento em sequência | Sem duplicar peças ou ferramentas. Contato coincide com o objeto |
| 6 · Integração | Ativar por grupos no navegador, manter retorno à trilha anterior e documentar o contrato de exportação para Unity | Comparar desempenho com a referência, revisar saves e publicar matriz de cobertura e exceções |

## Revisão de cada lote

- Entregar fonte editável em Aseprite com camadas, etiquetas, duração e células compartilhadas conferidas após reabrir. Exportar atlas e dados de pose versionados juntos.
- Mostrar antes/depois no mesmo piso, câmera, velocidade e equipamento. Página de inspeção com oito rumos, pausa, passo a passo, 0,5× e 1×, alternância de camadas e marcação dos apoios. Incluir clipe curto para celular.
- Verificar na escala real e ampliada. Meta inicial de erro de encaixe de até um pixel nativo na mão e no pé plantado, descontando movimento da câmera. Conferir lado dominante, recortes claros, cintilação, diagonais, oclusão, impacto e leitura sem efeitos.
- Automatizar cobertura de IDs e combinações permitidas, referências de quadros, ausência de partes duplicadas e conservação dos tempos de combate. Comparar o mesmo comando e estado antes e depois. Revisar visualmente os casos de maior risco.
- Carregar só os atlas necessários e limitar o cache de composições. Medir memória, tempo de quadro no percentil 95 e primeira troca de roupa contra o lote 0. Evitar gerar a combinação inteira de todos os itens.
- Aprovar o piloto antes de multiplicar o trabalho. Anotar falhas por ação, rumo, equipamento e fase. Separar testes executados de testes pendentes.
