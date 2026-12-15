# Estilos de combate · evidência de 15/12/2026

[Spec e distribuições](../../.specs/a_implementar/spec_prototipo_estilos_combate_v1.md)

## Revisão da mobilidade · 120 campanhas finais

A suíte `node --test --test-concurrency=3 "prototipo/testes/*.test.cjs"` passou em 1.047 testes na pasta compartilhada. Uma cópia isolada a partir de 25d2fc8e, com apenas as mudanças de combate, passou nos 91 testes de aventura, atributos, estilos, grimório, ritmo, fuga e reação. A primeira execução isolada precisou dos assets originais de armas para a checagem de catálogo. A ficha passou de novo no Chromium a 360 e 1.280 px.

### Simulação

[Registro individual das 120 tentativas](estilos-campanhas.csv). Cada perfil usa as mesmas 15 sementes. Partida nova, sem companheiro, rota trilha, compras por ações do jogo, XP por combate e encerramento no primeiro KO, falta de recursos ou obtenção do fragmento da Esperança. A simulação posiciona o herói entre encontros e simplifica viagens e comércio. Mede a caverna até a Fonte, sem executar a escolha narrativa posterior. Os segundos simulados contam apenas atualizações de combate. As horas UTC são do processo.

Exemplo com `node prototipo/testes/campanha-builds.cjs C 305 agil trilha humano esquivar`. Omitir o último argumento para a defesa mista. Para os demais perfis, usar arma e modo do CSV. C, D e M usam espada, arco e cajado. A distribuição ágil investe três em Destreza, dois em Constituição e um em Força a cada seis pontos. As demais seguem os ciclos descritos na rodada anterior. A reação observa sinais visíveis a cada 100 ms, com atraso de 200 a 400 ms, 6% de chance de perder o aviso e estimativa aprendida de golpes anteriores. O modo esquivar troca as decisões de guarda por tentativas de esquiva lateral. O tempo real de impacto continua oculto.

Vitória exige o resultado **Fonte vencida**. Quatro personagens chegaram ao 101 e morreram lá. Das 120 tentativas, 25 venceram nos níveis 77 ou 78, 94 terminaram em KO e uma sem flechas. As três últimas colunas são médias entre quem alcançou o andar 100, inclusive derrotas.

| Perfil | Chegou ao 100 | Venceu de 15 | Níveis das vitórias | Poções | Descansos | Minutos em combate |
|---|---:|---:|---|---:|---:|---:|
| Espada | 13 | 5 | 77, 78, 77, 78, 78 | 340 | 85 | 45 |
| Arco | 11 | 2 | 77, 77 | 415 | 100 | 58 |
| Mago | 10 | 7 | 77, 78, 77, 78, 77, 77, 77 | 338 | 85 | 123 |
| Espada ágil | 9 | 0 | — | 439 | 109 | 54 |
| Ágil só com esquiva | 11 | 3 | 77, 78, 78 | 408 | 101 | 53 |
| Espada híbrida | 10 | 2 | 77, 78 | 396 | 98 | 51 |
| Arco híbrido | 11 | 4 | 77, 77, 77, 77 | 431 | 101 | 63 |
| Mago híbrido | 10 | 2 | 77, 78 | 384 | 97 | 125 |

Na primeira rodada o simulador do mago ignorava o Projétil Arcano inicial. O teste corrigido usa o feitiço preparado até aprender M01. As repetições de diagnóstico não entram na amostra final. Para a espada ágil, a mudança na escala de técnicas elevou de 7 para 9 as chegadas ao andar 100 com defesa mista. Priorizar esquiva elevou esse total para 11 e produziu as três vitórias. Em ambos os casos o herói usa a mesma distribuição. A amostra não prova equivalência entre estilos.

### Retorno por atributo

Cada coluna representa uma ficha separada com todos os pontos no atributo indicado, sem equipamento defensivo. A leitura usa espada de aço ou cajado de carvalho. Os custos de C20 II e M24 III são projeções controladas, inclusive nos níveis que ainda não permitem a compra.

| Nível | Força · golpe leve | Destreza · marcha % / esquiva s / golpe s | Constituição · PV | Fôlego · vigor / por s / custo C20 | Inteligência · projétil / custo M24 | Vontade · mana / por s / resistência a fogo % |
|---|---:|---|---:|---|---|---|
| 1 | 19 | 100 / 1,2 / 0,32 | 100 | 100 / 4,5 / 15 | 12 / 33 | 100 / 2 / 0 |
| 21 | 51 | 119 / 1 / 0,29 | 200 | 140 / 5,14 / 14 | 32 / 31 | 180 / 2,28 / 7,11 |
| 50 | 97 | 136,5 / 0,83 / 0,28 | 345 | 198 / 5,62 / 13 | 61 / 29 | 296 / 2,5 / 12,47 |
| 100 | 177 | 145 / 0,75 / 0,27 | 595 | 298 / 5,85 / 12 | 111 / 28 | 496 / 2,6 / 15 |

- Força mantém a vantagem de dano direto e postura. Espada de uma mão e adagas agora aproveitam 80% da Destreza quando o resultado supera a Força na parcela de atributo das técnicas ofensivas.
- Destreza recompensa o reposicionamento. O ganho de caminhada para em 75 pontos. Cadência e crítico não recebem o multiplicador de caminhada. O bônus externo de 20% foi conferido nas cenas, sem medir a duração de um dia rural.
- Constituição dobra a vida com 20 pontos. Todas as distribuições simuladas priorizam alguma vida. Falta medir se builds com pouca Constituição ainda são viáveis.
- Fôlego passa a economizar vigor nas técnicas de espada e arco. A variante híbrida do arco venceu mais vezes, mas continuou consumindo muitas poções.
- Inteligência privilegia dano e economia imediatos. O mago especialista venceu mais vezes e gastou mais do dobro do tempo de combate da espada entre quem alcançou o andar 100.
- Vontade beneficia mana, efeitos prolongados e mitigação. O mago híbrido troca Inteligência por Destreza e Vontade juntas. O resultado não isola o valor de Vontade. Medir lutas longas com suporte e dano elemental antes de concluir que os seis atributos estão equilibrados.

## Rodada anterior · mobilidade de até 19%

As medições de campanha abaixo são históricas. A tabela de dez fichas foi recalculada com a curva nova.

## AC1 a AC3 · regras e interface

- `node --test "prototipo/testes/*.test.cjs"` passou em 1.038 testes, incluindo seis em estilos-combate.test.cjs. Cobertura de Destreza de 0 a 99, recarga com capa, tempo de proteção, cinco pesos, custo e regeneração, duas leituras do save e combinações entre árvores.
- `$env:PROTO_FICHA_VAALARA='1'; $env:PROTO_ESTILOS='1'; node prototipo/testes/navegador.cjs` passou no Chromium. A ficha projetou o marco de 30 pontos investidos e salvou a compra. Capturas locais em [360 px](../evidencia/estilos-atributos-360.png) e [1.280 px](../evidencia/estilos-atributos-1280.png).
- Conferência isolada da função sheet do grimório com perfil real, DOM simulado, 75 em Vontade e patente II. C24, S06, S11, S16, S24 e O24 exibiram respectivamente 12, 6, 6, 7,2, 15,6 e 14,4 segundos. S06 e S11 mantiveram o texto de proteção em 0,6 s.

### Comparação da ficha no nível 75

Leitura de A.stats na caverna com 74 pontos distribuídos conforme a spec, espada de aço comum em todos e sem talentos. A armadura varia para mostrar o efeito conjunto. Estes são exemplos de distribuição. As simulações abaixo seguem outro protocolo.

| Estilo | Proteção | PV | Vigor | Mana | Defesa | Marcha % | Custo esquiva | Distância px | Recarga s | Vigor/s |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Berserker | Média | 150 | 110 | 100 | 12 | 96,6 | 5,84 | 48,6 | 1,21 | 4,21 |
| Assassino | Couro | 135 | 130 | 100 | 6 | 134 | 5,56 | 54 | 0,85 | 5 |
| Sentinela | Pesada + torre | 275 | 110 | 100 | 32 | 70 | 5,84 | 35,1 | 1,34 | 3,27 |
| Duelista | Couro | 160 | 128 | 100 | 6 | 125,4 | 5,58 | 54 | 0,94 | 4,97 |
| Caçador | Couro | 175 | 130 | 100 | 6 | 132 | 5,56 | 54 | 0,87 | 5 |
| Arquimago | Vestes | 140 | 100 | 172 | 5 | 105 | 6 | 59,4 | 1,2 | 4,95 |
| Paladino | Pesada + torre | 220 | 112 | 156 | 32 | 70 | 5,81 | 35,1 | 1,34 | 3,3 |
| Espadachim arcano | Média | 170 | 112 | 132 | 12 | 101,2 | 5,81 | 48,6 | 1,16 | 4,24 |
| Monge | Couro | 150 | 164 | 100 | 6 | 121,4 | 5,22 | 54 | 0,98 | 5,38 |
| Druida | Vestes | 200 | 116 | 196 | 5 | 111,3 | 5,75 | 59,4 | 1,14 | 5,26 |

## AC4 · campanha solo

Exemplo reproduzível com `node prototipo/testes/campanha-builds.cjs C 192 hibrido trilha humano`. Repetir para C (espada), D (arco), M (magia), seis sementes e duas distribuições. Em loja, gastar dois pontos no atributo principal e um em Constituição a cada três. Em hibrido, a cada seis gastar dois no principal, dois em Constituição e os demais em Destreza e Fôlego para espada, dois em Fôlego para arco ou Destreza e Vontade para magia.

Reação variável simulada, deslocamento simplificado, compra de itens, orçamento acumulável de um descanso por andar e dois adicionais por chefe vivo. A primeira derrota encerra a tentativa. O nível vem do XP ganho. O cenário não mede a capacidade humana de repetir uma luta após perder nem o tempo de calendário da fazenda.

Quatro vitórias em 36 tentativas, duas de espada, uma de arco e uma de magia. Cada distribuição venceu duas vezes. Todas terminaram no nível 77. A espada venceu nas duas distribuições com a mesma semente. As seis sementes compartilhadas limitam a inferência sobre equilíbrio. O arco vencedor gastou 467 poções e 111 descansos. Investigar a sustentação em sessões humanas antes de mudar o custo das poções.

| Arma | Distribuição | Semente | Andar | Nível | Poções | Descansos | Resultado |
|---|---|---:|---:|---:|---:|---:|---|
| C | loja | 192 | 64 | 48 | 123 | 31 | KO |
| C | hibrido | 192 | 64 | 47 | 136 | 34 | KO |
| D | loja | 192 | 64 | 47 | 128 | 29 | KO |
| D | loja | 441 | 8 | 5 | 6 | 2 | KO |
| D | hibrido | 441 | 70 | 52 | 149 | 34 | KO |
| C | loja | 441 | 101 | 77 | 355 | 88 | Fonte vencida |
| D | hibrido | 192 | 100 | 75 | 442 | 103 | KO |
| M | loja | 192 | 90 | 68 | 253 | 63 | KO |
| C | hibrido | 441 | 101 | 77 | 421 | 103 | Fonte vencida |
| M | hibrido | 192 | 100 | 75 | 374 | 95 | KO |
| C | loja | 713 | 100 | 76 | 326 | 81 | KO |
| C | hibrido | 713 | 100 | 75 | 362 | 89 | KO |
| D | loja | 713 | 100 | 75 | 430 | 102 | KO |
| D | hibrido | 713 | 73 | 55 | 184 | 42 | KO |
| M | loja | 441 | 100 | 76 | 310 | 78 | KO |
| M | hibrido | 441 | 100 | 75 | 352 | 88 | KO |
| M | loja | 713 | 86 | 65 | 210 | 54 | KO |
| M | hibrido | 713 | 101 | 77 | 389 | 99 | Fonte vencida |
| D | loja | 305 | 30 | 23 | 30 | 6 | KO |
| C | loja | 305 | 70 | 52 | 145 | 35 | KO |
| C | hibrido | 305 | 64 | 48 | 140 | 35 | KO |
| C | loja | 528 | 100 | 76 | 323 | 80 | KO |
| D | hibrido | 305 | 100 | 75 | 432 | 103 | KO |
| C | hibrido | 528 | 100 | 76 | 384 | 95 | KO |
| M | hibrido | 528 | 10 | 7 | 13 | 3 | KO |
| D | loja | 528 | 101 | 77 | 467 | 111 | Fonte vencida |
| M | loja | 305 | 100 | 76 | 338 | 88 | KO |
| M | hibrido | 305 | 100 | 76 | 376 | 95 | KO |
| D | hibrido | 528 | 90 | 67 | 328 | 75 | KO |
| M | loja | 907 | 8 | 5 | 8 | 2 | KO |
| C | hibrido | 907 | 70 | 52 | 158 | 39 | KO |
| C | loja | 907 | 100 | 76 | 309 | 78 | KO |
| M | loja | 528 | 90 | 68 | 233 | 58 | KO |
| D | loja | 907 | 100 | 75 | 373 | 92 | KO |
| D | hibrido | 907 | 100 | 74 | 414 | 99 | KO |
| M | hibrido | 907 | 100 | 75 | 370 | 97 | KO |

## Validação humana pendente

Repetir o mesmo guardião com Duelista e Sentinela. Conferir a distância para sair de um golpe anunciado, o tempo para voltar a esquivar, o vigor ao bloquear e a oportunidade de contra-atacar. Depois testar Espadachim arcano alternando C12, S02 e magia. Conferir a prévia no grimório e na ficha, salvar na superfície e recarregar. Registrar se a armadura pesada oferece sobrevivência suficiente para compensar a mobilidade e se a opção ágil exige precisão.
