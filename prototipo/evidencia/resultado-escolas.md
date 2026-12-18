# Nove árvores de Vaalara no protótipo

Esta análise precede a revisão de atributos e armas. Consulte os [resultados com as 27 especializações](resultado-especializacoes.md) para os valores atuais.

Abra o [grimório](../grimorio.html?tecnica=J1) ou pressione **U** na campanha. A busca aceita nomes e códigos. O grimório mantém quatro atalhos e uma suprema equipada. As 97 ativas ocupam 291 combinações de técnica e patente. Há 55 passivas. Os IDs antigos continuam válidos. O herói e o aliado guardam ecos e invocações separadamente.

## Builds para experimentar

[Crescimento, compras e distribuições de atributos](atributos-escolas.md) · 4.200 simulações com 12 rotações, incluindo quatro armas para a mesma rotação de duelista. As distribuições extremas servem para medir diferenças. Não incluem margem para erros, esquiva ou investimento em vida.

- Combate leve usa o maior entre Força e 80% da Destreza nas técnicas ágeis. O ataque da arma também contribui. Na espada de aço, 49 de Força renderam 5.870 de dano em 60 s e 49 de Destreza renderam 4.563. Nas adagas de aço a diferença caiu para 4.858 contra 4.475. A cadência de ataques básicos e a mobilidade não entram nesse ensaio. A validação corrigiu a restrição que impedia usar adagas duplas nas quatro técnicas leves novas.
- Tempestade com 29 de Inteligência e 20 de Vontade fez 3.200 de dano em 60 s, contra 2.341 com 49 de Inteligência. Nos primeiros 10 s a especialização em Inteligência venceu por 795 a 647. O custo de mana cria uma escolha entre abertura e sustentação.
- A rotação de Lobo, Bosque, Selo e Bola exige pelo menos 26 pontos para os quatro atalhos III. No nível 50, troque Selo por Laço de Gelo para aproveitar o caminho de Bola de Fogo e fechar a rota em 23 pontos.

- **Cerco do bosque** combina Lobo de Thandra, Bosque de Espinhos, Selo de Kanthor e Bola de Fogo. Dê a ordem do lobo, espere os inimigos se aproximarem, use o selo e feche a saída com espinhos. Pip pode prender um alvo com Pino da Caçada.
- **Combustão tóxica** combina Poça de Veneno e Bola de Fogo. Complete com Maré da Fonte e Corrente Relâmpago. A explosão combina 80% da potência da bola com metade dos pulsos pendentes da poça. O dano da detonação é venenoso. Guarde a onda para quando conseguir molhar várias presas.
- **Sangue febril** combina Toque do Véu, Febre Pálida, Flecha Sangrante e Servo de Cinzas. Mantenha um arco em condições de uso e leve flechas. O movimento antecipa um pulso, sem criar um ciclo de dano infinito. Repetir o atalho do servo na patente III o sacrifica para absorver um golpe.

As três patentes mudam o alcance, a duração, a quantidade de impactos ou a resposta ao ambiente. [Galeria de técnicas antigas](assinaturas.png) · [Novas técnicas em movimento](escolas-efeitos.webp) · [Aura e invocação](escolas-forja-lobo.png). Há 28 técnicas das árvores e duas preparadas com aparições divinas.

## Elementos ofensivos

Contagem por classificação ofensiva, sem contar munição, efeitos de equipamento, passivas, reações ou aparência das auras. Uma técnica que molha pode não causar dano de água.

| Elemento | Quatro árvores mágicas | Armas e Jornada | Magias preparadas |
|---|---:|---:|---:|
| Fogo | 3 | 0 | 3 |
| Água | 1 | 0 | 0 |
| Gelo | 3 | 0 | 2 |
| Raio | 2 | 1 | 0 |
| Veneno | 2 | 0 | 0 |
| Arcano | 2 | 0 | 2 |
| Terra | 1 | 1 | 0 |
| Vento | 0 | 2 | 0 |
| Luz | 2 | 2 | 0 |
| Sombra | 1 | 2 | 0 |
| Sem elemento ofensivo | 15 | 57 | 7 |

## Criaturas

O [catálogo hostil](../escolas-monstros.js) associa 32 espécies a 12 técnicas adaptadas da patente I. Os piromantes preferem a bola a distância ou contra alvos presos. Arqueiros alternam sangramento e tiro carregado. Xamãs e raízes desaceleram, armadilheiros lançam bombas e combatentes pesados usam varreduras ou golpes de postura. O primeiro ataque usa o repertório nativo. Depois a decisão considera distância, estado do alvo, reservas, preparação e recarga. Há aviso de 0,78 a 1,15 s, pagamento ao soltar e intervalo de pelo menos 8 s entre técnicas de escola. Interrupções não cobram o recurso.

As 178 espécies têm reservas internas inicializadas ao entrar em atividade. Base de 180 de mana e 210 de vigor, com mais 80 de cada para elites ou 180 para chefes. Recuperam 0,45 e 0,7 por segundo, respectivamente. O HUD não exibe esses recursos. Somente técnicas de escola gastam essas reservas. Chefes preservam suas sequências próprias.

## Evidências e limites

- [Árvores](balanco-escolas.md) · 3.060 cenários. Nível 50, patente III, alvo único e 60 s. Distância passou de 4.434 a 2.762 e Ofício de 3.968 a 2.745. Contra seis alvos, Ofício passou de 22.105 a 12.348. A munição era abundante. Evocação ainda lidera a abertura contra grupos. O ensaio não impõe o custo de compra das rotas.
- [Duplas](balanco-duplas.md) · 3.360 lutas. Contra o perfil do guardião do andar 50, a versão inicial de Combustão Tóxica III venceu 0 de 20. Após preservar veneno, venceu 20 de 20 em 40,2 s de mediana, contra 13 de 20 em 50,4 s sem preparo. O alvo não reproduz deslocamento nem fases. Estilhaço de Osso, Travessia de Gelo e Olho da Tempestade perderam a janela nesse cenário por imunidades.
- [Companheiros](balanco-aliados.md) · 9.000 lutas e 100 controles. As 360 vagas foram exercitadas também em isolamento. Após ajustar prioridades de Gruta, Sylveth e Zrix, ninguém passou de 115% da mediana do papel no indicador escolhido no nível 100. A IA usa apenas as técnicas adequadas a cada encontro.
- [Run em Chromium](run-escolas.json) · Ficha preparada de nível 30 com Pip na Floresta Subterrânea, andar 26. Em uma tentativa com o selo cedo, derrota após três baixas. Na repetição com o lobo primeiro e uso posterior do selo, quatro baixas, 40 PV, 82 de mana e quatro acertos do lobo. O teste confirmou Cerco do Bosque, Pino da Caçada, Tiro Triplo e retomada do save com baixas, prática, atalhos, tática e equipe. [Impacto](run-escolas-fogo.webp) · [Retomada](run-escolas-retomada.webp). A duração depende da cadência do navegador.
- A suíte geral executada na raiz com `node --test prototipo/testes/*.test.cjs` teve 1.602 sucessos e 15 falhas. Quatorze falhas se repetiram carregando os módulos do commit fedc2f46, em desfecho, mapa, elites, esquiva, chefes, ruínas, mineração, punho, estalagem, serviços e agarrão. A falha rural variou entre agricultura lunar e criação. As duas suítes rurais passaram juntas na repetição isolada. A validação de criaturas é separada em `node prototipo/testes/escolas-monstros.cjs`.
- A prévia cobre as 291 combinações. A inspeção visual foi por amostragem. As arenas e o trecho jogado não substituem uma campanha completa ou uma avaliação com jogadores iniciantes.

## Arquivos principais

Catálogo, regras e combate em escolas-catalogo.js, grimorio.js, grimorio-duplas.js, escolas-ritos.js, aventura.js e aventura-dados.js. Companheiros em grimorio-dados.js, escolas-aliados.js e grupo-campanha.js. Criaturas em escolas-monstros.js. Interface e efeitos em app.js, grimorio.html, grimorio-painel.js, grimorio-efeitos.js, escolas-efeitos.js, assinaturas.js, aparicoes-vaalara.js, combate-animado.js e poderes-visuais.js. Carregamento em index.html, previa-modular.html e piso-visual-worker.js. Testes e capturas ficam em testes/ e evidencia/.
