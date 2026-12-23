# Magias, técnicas e ataques especiais de Vaalara

[Galeria de quadros](index.html) · [Bestiário animado](../refino-13/bestiario.html) · [Grimório](../../grimorio.html)

## Segunda revisão no protótipo

[Comparação em escala comum](escala.png) com o primeiro quadro da marcha, direção sul solicitada, ampliação 2× e alturas individuais do jogo. A amostra reúne Gurd, Brumdar, Sael e nove criaturas. A wyvern perde definição nas asas e no rosto. O campeão orc tem pouco contraste entre mão, arma e armadura. O kobold e o berserker têm silhuetas mais fáceis de identificar. Algumas criaturas usam a mesma vista oblíqua em vários sentidos. Oito entradas de direção não garantem oito desenhos distintos.

- O bestiário espera a arte da espécie e usa o mesmo desenho e tratamento de lados do jogo. A captura também aguarda os lotes isométricos. A comparação inicial podia mostrar uma versão provisória.
- Nova de gelo e ruptura passaram a usar 420 × 420, com o conjurador perto do centro. Nenhum dos 491 exemplos voltou a tocar a borda nos quadros medidos.
- As bestas usam o instante de soltura e o tempo de voo de cada ataque. A amostra da besta pesada de aço mostra a seta no quarto quadro e a reação no quinto. Os reparos usam o tempo da ferramenta. O remendo é o único caso sem efeito frontal separado. O instrumento aparece junto à mão.
- A preparação de especiais com sufixo `_special` recebeu duas marcas convergentes. Nos especiais de brasa em área, o centro perde opacidade após o impacto e as chamas passam às laterais. A amostra do rastejador preserva melhor o tronco do alvo.
- Das 94 ações sem vínculo ativo, 86 usam a espécie do conjunto alternativo e oito usam associação pelo nome. As 94 continuam identificadas como prévias. Nenhuma foi adicionada à IA.
- O teste dos guardiões apresentou uma falha intermitente de imunidade antes dos ajustes. A prévia sorteava o mundo antes de receber a semente. O cenário agora fixa o sorteio durante a criação e restaura a função ao sair. O teste passou na repetição. A causa da variação original não foi isolada.
- Para reproduzir a prancha use `node prototipo/testes/piloto-protagonista.cjs --jogo --hitboxes --comparar-criaturas`. Para conferir a página use `node prototipo/testes/piloto-protagonista.cjs --galeria-bestia`. O cenário `bestia178` mede cinco imagens de superaquecimento do golem durante os quatro segundos de exposição do núcleo. Essa fase não tem impacto nos quadros 7 e 8.

### Resultado da repetição

A porta compartilhada 8785 recusou parte das requisições. A execução isolada com `$env:PROTO_REVIEW13='bestia178'; node prototipo/testes/piloto-protagonista.cjs --galeria-bestia` abriu as 178 espécies, verificou repouso e primeira ação nas oito direções e percorreu 149.888 quadros sem falhas nos critérios de margem, presença e fases. A galeria de poderes decodificou as 491 pranchas. Os cenários de escolas e dos quatro guardiões passaram. Os 1.008 arquivos da referência v1 conferem. A inspeção visual foi amostral. As sprites originais, as regras de dano e a Unity ficaram fora das alterações.

## Primeira rodada preservada para comparação

1. [Nova de gelo](index.html#spells-spell_ice_nova) e [ruptura de Senya](index.html#spells-senya_rupture) chegam à borda do visor. A expansão do gelo perde parte do contorno. Repetir com margem maior e comparar o raio com a área de dano na câmera jogável antes de alterar a arte.
2. [Besta de aço pesada](index.html#heavy-weapon_crossbow_steel) muda a pose, porém nenhuma das seis amostras destaca efeito frontal. O mesmo sinal aparece nas bestas de madeira, mithril e meteórica e em `skill_crafting_field_patch` e `skill_crafting_quick_repair`. Seguir a saída do projétil no relógio do combate. Nos reparos, procurar a resposta visual junto às mãos e ao item. A amostra não permite concluir que houve falha no disparo ou na habilidade.
3. No [especial do rastejador de cinzas](index.html#enemyActions-action_ash_crawler_special), o aviso é pequeno perto da mancha de fogo que cobre o alvo depois. Testar uma antecipação mais legível no chão, preservar a silhueta no impacto e reduzir a duração do centro opaco. Comparar com os ataques comuns do mesmo inimigo.
4. Os 268 golpes vinculados usam dez famílias visuais considerando o primeiro usuário de cada golpe. Aço (68), fenda (42) e brasa (33) são as mais frequentes. A família compartilhada não implica movimentos idênticos. Priorizar distinção pela forma, direção e ritmo dos especiais de elite e dos chefes antes de multiplicar partículas.

Para a próxima comparação, usar os critérios de [clareza visual da Riot](https://www.leagueoflegends.com/en-us/news/dev/clarity-in-league/) sobre ameaça, hierarquia e área atingida. Manter o desenho em pixel art 2D. A [articulação do Meshy](https://docs.meshy.ai/en/api/rigging) opera em modelos 3D e pouco ajudaria a ajustar aviso, tempo e composição dessas camadas. Nenhum crédito usado.

## Cobertura e limites da primeira rodada

O visor produziu 491 pranchas e 2.946 quadros. São 14 magias, 31 habilidades, 42 ataques leves, 42 pesados e 362 ações de inimigos. Cada grupo de armas inclui o ataque desarmado. Há 383 vínculos entre 174 criaturas e 268 ações distintas, incluindo especiais. Para 94 ações sem usuário identificado em `sets.actions`, o visor usa `enemy_rot_beetle` como substituto. Isso não comprova uso em partida nem permite descartar ações. Os quatro guardiões têm verificação separada.

A primeira amostra usa 55% do preparo estimado no visor. As demais ficam em −35, +45, +165, +325 e +595 ms em relação à liberação estimada. Cada quadro mede 420 × 178. Contamos pixels cuja soma das diferenças absolutas RGB chega a 110 ao desenhar a camada frontal. Chão e atores já estavam desenhados. A borda sinaliza risco de corte. A revisão visual direta foi por amostragem, incluindo gelo, fogo e besta pesada. O visor não mede colisão e não repete as seis imagens nas oito direções.

## Comandos e resultados iniciais

Na raiz do projeto, executar separadamente em PowerShell. Para o bestiário, manter o servidor local do protótipo ativo. Usar uma sessão limpa para cada perfil de navegador.

| Cenário | Comando | Esperado e observado |
|---|---|---|
| Marcha | `node prototipo/testes/auditar-articulados.cjs` | Relatório reproduzido sem mudança de conteúdo |
| Técnicas dos NPCs | `node prototipo/testes/simular-tecnicas-caverna.cjs` | 30 × 12 × 8 contra kobold, 2.880 combinações passaram |
| Escolas dos monstros | `node prototipo/testes/escolas-monstros.cjs` | 178 reservas e perfis, 21 poderes acionados nos cenários sem chefe. Incluir 24 px além de 32, 65 e 108 para alcançar o campeão orc |
| Guardiões | `node prototipo/testes/chefes-e-epilogo.cjs --golpes` | Mundo 713, direção inicial à esquerda. Quatro guardiões passaram, incluindo dois impactos sucessivos do espadão. Conferidas também imunidade a veneno e reação do kobold |
| Sprites das criaturas | `$env:PROTO_LOCAL_HTTP='1'; $env:PROTO_REVIEW13='bestia178'; node prototipo/testes/navegador.cjs` | 178 criaturas, oito direções, 16 fases por pose, 149.888 quadros. Zero falhas nos critérios de célula vazia, margem e mudança entre aviso e contato nas ações verificadas |
| Efeitos do grimório | `$env:PROTO_GRIMORIO='efeitos'; node prototipo/testes/navegador.cjs` | Desenho confirmado para 97 efeitos × 3 níveis, oito direções, amostras em 990, 1.190 e 1.340 ms |
| Captura | `node prototipo/testes/piloto-protagonista.cjs --jogo --hitboxes --visor-poderes` | Seis instantes por entrada. Dois alertas de borda e seis sem alteração frontal detectada |
| Galeria | `node prototipo/testes/piloto-protagonista.cjs --galeria-poderes` | 491 imagens decodificadas |

As correções foram nos cenários e na cobertura do simulador. A arte e as regras de combate permanecem como estavam. Não houve campanha completa, validação na Unity ou inspeção humana quadro a quadro de todas as combinações.
