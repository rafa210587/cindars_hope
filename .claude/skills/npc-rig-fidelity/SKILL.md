---
name: npc-rig-fidelity
description: Revisar e corrigir a fidelidade de um personagem articulado à arte aprovada de Cindar’s Hope. Aplicar a montagem por camadas do Sael e a revisão do Brumdar quando houver recortes, perda de volume, poses estranhas, pés flutuantes, roupa sem contraste ou acessórios soltos durante giros, gestos e trocas de equipamento.
---

# Fidelidade do manequim por personagem

Trabalhe um personagem por vez. Use o Brumdar como referência de acabamento. Preserve a anatomia, as cores, o ofício e a escala do personagem em análise. O método está em `prototipo/manequim.js`, em especial nas cinco vistas, na separação das peças e no encaixe das juntas. Para criação de folhas consulte também `npc-walk-animation`.

## Procedimento obrigatório para cada personagem

Leia [Método do Sael](metodo-sael.md) antes de editar. Comece pela aprovação da própria folha, parte por parte. Preencha a ficha do método para cada ID e rota visual. Em lote, separe a lista de IDs que receberam apenas mudanças comuns dos que tiveram as próprias peças reconstruídas e revisadas. Só declare o método completo após validar as peças, os contatos e o movimento no jogo.

## 1. Diagnosticar antes de editar

Em caminhada, compare a saída de `node prototipo/testes/auditar-articulados.cjs` nas duas revisões. Avalie a pose que chega ao desenho. Para Sael inclua `SaelCamadas.attach`, para Brumdar use `Manequim.rig`, e para Gurd confira o alcance depois do ajuste da costura. Alterações de perspectiva podem mudar a distância projetada entre mão e ombro. Confira o lado oposto e os segmentos antes da projeção antes de concluir que um braço esticou.

- Abra a referência aprovada e `prototipo/arte/habitantes/<id>.png`. Compare em escala nativa e ampliada com `testes/atelie-movimento.html` e `testes/catalogo-npcs.html` servidos da raiz do protótipo. No catálogo, a URL guarda personagem, ação e direção. Pause no defeito.
- Anote ID, ação, direção, fase, roupa, objeto, diferença observada e causa provável. Distinga traço ausente na fonte, máscara estreita, pivô errado, ordem de desenho e erro de escala. Repita com o lado oposto.
- Meça na célula de 96 px a linha das solas, centros do quadril, cinto e crânio, limites do queixo, ombros, mãos, largura do peito e barra. Compare a mesma fase. Na caminhada há 20 passos de animação por ciclo, cinco colunas na folha e oito rumos projetados. Consulte `HabitantesAnimados.gait` para a linha, coluna e reflexão reais.

## Prova por camadas antes de trocar o desenho

Use [o protocolo de silhueta](silhueta.md) quando cabeça, tórax ou roupa perderem a identidade do sprite. Compare a arte, a última versão aceita e o estudo. Preserve a versão jogável até revisar os três conjuntos na mesma fase.

## 2. Corrigir de dentro para fora

1. Ajuste o perfil em `Manequim.proportions` e a geometria local em `elenco-articulado.js`. Preserve os pontos de contato da simulação. Teste apoio, passagem dos pés, impulso e retorno de cada perna. Confira a sombra no piso da câmera. A profundidade projetada desloca cada sola de maneira diferente.
2. Defina o encaixe do pescoço por vista. Use máscaras próprias para mandíbula, orelhas, chifres, focinho, nariz, barba e tranças. Separe cabelo longo e cauda nas camadas corretas. Verifique a silhueta contra fundos claro e escuro.
3. Separe peito, barra, capa, mangas, punhos e botas. Confira os pixels de origem de cada peça. Uma capa recortada da folha inteira pode carregar a mão e o cajado antigos. Cubra a junta sob o tecido e preserve dobras, bordas, sombra, luz e textura na escala de jogo. Escolha detalhes de cor coerentes com o personagem.
4. Isole a capa sem adereços e verifique frente, perfil, costas e diagonais. No Corvus, use o teste de capa em `elenco.test.cjs`. Ao recolocar o cajado, conte uma gema, uma empunhadura e uma ponteira na mesma haste. Confira a continuidade ao cruzar a nuca e a distância do rosto nos dois perfis.
5. Fixe cada objeto à mão anatômica. Verifique oclusão na frente, perfil, costas e diagonais. Confira base do cajado, alça da caneca, ferramenta e contato com o alvo. Solte o adereço ao dormir, saudar ou ocupar as mãos com outra ação. Preserve a identidade quando a armadura substitui o traje.
6. Confira as rotas civil, ofício, companheiro e equipamento. Não substitua o ciclo articulado por uma pose inteira colada ou por rotação plana. Evite cache compartilhado entre trajes, vistas ou personagens. Mantenha IDs, inventário e colisões.

## 3. Procurar cortes internos em cada pose

Use a Gruta como caso de regressão. Abra `testes/catalogo-npcs.html#npc_gruta/walk/3` e troque para `/4`. Na diagonal, siga a lateral da trança e do avental até a mão livre. No perfil, siga a manga traseira até o cotovelo e o punho. Observe também a mão na alça da caneca e os pixels soltos junto ao cabelo. A margem vazia ao redor do personagem não descarta um corte interno.

1. Varra os 20 quadros em cada um dos oito rumos da caminhada, inclusive os espelhados. Nas demais ações use a sequência real de cada uma. Compare cada suspeita com o quadro anterior e o seguinte, incluindo a volta do ciclo. Procure bordas retas que ficam imóveis enquanto o membro se move, pontas truncadas, buracos e pedaços que somem por um único quadro.
2. Congele a mesma pose em fundo claro e escuro, a 1× e ampliada sem interpolação. Compare a prancha com o desenho direto em uma superfície com margem extra. Isole a peça na folha, no recorte de origem, após a máscara e na composição final. O primeiro estágio em que o contorno quebra indica onde investigar.
3. Oculte temporariamente a camada da frente. Aceite oclusão somente quando a peça de trás continuar íntegra e a camada da frente explicar toda a parte escondida. Confira a reaparição. Se o corte persistir, verifique limites do recorte, transformação, máscara e restauração do contexto. Para cortes exclusivos da prancha, corrija a captura e repita a inspeção.
4. Reprove a pose com corte confirmado. Registre ID, ação, rumo, quadro, lado anatômico, peça e estágio da falha. Se não conseguir distinguir corte de oclusão, marque como pendente. Após corrigir, reveja a sequência, o rumo oposto e a cena jogável.

## 4. Conferir o encaixe mesmo com a silhueta fechada

1. Para cada vista, marque nuca, gola e ombros na referência e na pose renderizada. Compare na mesma escala, com a linha dos pés alinhada. Separe a altura da cabeça da extensão do cabelo. Um capuz longo muda a máscara, mas a junta continua na nuca.
2. Prepare as partes ocultas antes de articulá-las. Prolongue o pescoço sob a gola e complete as mechas atrás dos ombros. Separe franjas, cabelo posterior, capuz e adereços quando atravessarem planos diferentes. Arredonde as extremidades que giram juntas. Siga o [guia de recorte para animação do Spine](https://esotericsoftware.com/blog/How-to-cut-your-assets-for-animation).
3. Compare a fonte, a cabeça isolada, o corpo sem cabeça e a montagem. Alterne as camadas no mesmo quadro. Procure linhas horizontais, mudanças bruscas de textura, partes duplicadas e extremidades retas. Se a área escondida não existe na folha, reconstrua a peça antes de ampliar a máscara.
4. Verifique no catálogo os casos abaixo em repouso e nos extremos da passada. Repita espelhado, em fundo claro e escuro. Reprove qualquer emenda visível mesmo quando a análise de pixels mostrar uma única ilha conexa.

| Caso de regressão | O que acompanhar |
| --- | --- |
| Gruta, walk/1 e /3 | Curva da manga até o pulso, mão livre fora do avental, dedos sobre a alça |
| Corvus, walk/5 e /6 | Fios prateados sobre a gola azul, sem faixa bege da roupa antiga ou segunda haste |
| Liora, walk/3 e /4 | Mechas abaixo das orelhas sobre a capa, sem trazer a manga ou a harpa junto |
| Zrix, walk/7 e /5 | Dobras contínuas do capuz até o ombro, sem linha de corte ou fragmento de pergaminho |

## 5. Reprovar desalinhamento de postura e contaminação entre peças

- Fixe a mesma fase, direção e escala. Compare a linha entre a nuca e o meio dos ombros com a linha entre peito e quadril. Marque também a posição da fivela. Respeite a inclinação da ação original. Se a cabeça virar e a fivela continuar frontal, corrija o painel do tronco antes de alterar a nuca.
- Faça três passagens do mesmo quadro. Primeiro mostre cabelo traseiro, rosto e tranças separados. Depois mostre o corpo sem cabeça e procure cabelo impresso no vestido, manga no capuz ou objeto na barba. Por fim, sobreponha as peças em roupa civil, armadura e roupa civil novamente. Mantenha o pivô comum nas duas camadas do cabelo.
- Para cada ponta suspeita, teste uma coordenada que deve permanecer e uma vizinha que deve ficar livre. Verifique também se o renderizador final chama a camada, inclusive depois de trocar o equipamento. Testar a máscara isolada deixa escapar camadas ausentes na montagem.
- Use Gruta SE/SO como referência de regressão. As duas tranças passam sobre o avental e o volume ruivo cai atrás da manga. A fivela acompanha a direção e o cinto atravessa a cintura sem degrau. Nos perfis confira a continuidade da nuca até a barra. Nas diagonais de costas procure a manga branca colada ao cabelo.
- Reconfira Mirela e Nymiriano de perfil e em três quartos, Pip de costas, Tibbet e Tovin pela ponta da barba e Peregrino pelas orelhas e pela borda da touca. Inspecione também o figurino da Mella sob a bandeja.
- Entregue ao revisor a fonte e as mesmas fases antes e depois, com os rumos identificados. Registre cada reprovação por personagem e peça. Reabra os quadros após a correção. Sem rechecagem, mantenha o caso pendente.

## 6. Evidenciar e decidir

- Percorra as oito direções no catálogo em velocidade normal e a 0,25×. Inspecione os 20 quadros da passada dos dois lados, em especial os cruzamentos. Compare com o repouso, a saudação, o trabalho próprio e o sono. A cama e o trabalho rural têm vista fixa. Verifique espada, arco e cajado e os efeitos no contato. No ateliê confira uma armadura e o retorno ao traje original.
- Execute `node --test prototipo/testes/elenco.test.cjs prototipo/testes/habitantes.test.cjs prototipo/engine/manequim.test.cjs`. Acrescente uma regressão para a causa concreta. Confira o catálogo e uma cena jogável na escala de uso.
- Registre antes/depois por ID, vistas e ações verificadas, defeitos corrigidos, pendências e caminhos das evidências. Contagem de pixels ou de quadros distintos só detecta ausência ou congelamento. Não aprove a estética pelo total de testes. Só propague uma correção compartilhada depois de revisar os afetados individualmente.

## Calibrar pelo sprite original de cada morador

1. Abra a folha de arte/habitantes do próprio ID. Confira a orientação real pelo rosto, cauda, ombreira e objeto. Aplique o espelhamento só depois dessa leitura. O original pode ter altura variável ou trocar um objeto de mão. Registre a decisão quando conservar a anatomia exigir uma diferença.
2. Com prototipo servido em 127.0.0.1:8785, abra /testes/catalogo-npcs.html?comparar=1#npc_sael/walk/2 e use **Comparar sprite** ao caminhar. Compare os mesmos rumos e contatos, incluindo o cruzamento das pernas. Mantenha a escala do jogo e o eixo dos pés. Não ajuste o zoom de cada figura para forçar coincidência.
3. Marque o centro entre as solas, fivela, esterno, ombros, queixo, topo do cabelo e punhos. Compare segmentos e inclinação. Ajuste o comprimento do tórax separado do quadril, alcance do punho separado da largura da manga, apoio separado da colisão. Observe mãos livres, objetos nas costas e passagem do braço diante do tronco. Use tecidos sem mão ou equipamento impresso. Faça a camada de trás continuar sob o membro articulado.
4. No PowerShell defina $env:PROTO_POSTURA='1' e execute node prototipo/testes/navegador.cjs. Inspecione Library/postura-npcs/alturas.json e as pranchas PNG. O teste mede 20 fases em oito rumos por morador. A faixa de 1,5 px entre médias do topo é uma triagem. Confira também comparison, com altura, base e diferença para a fonte por quadro. Abra revisar.json para as vistas com diferença média absoluta acima de 3 px na altura ou 2 px na base. Compare a variação da própria folha antes de mudar o porte. Use escala constante por ID para evitar saltos. Cauda, cajado, chifres e rede podem definir os extremos. Qualquer diferença persistente exige inspeção da anatomia antes de calibrar.
5. Use Sael sul e perfis para detectar tórax curto, manga estreita e rede misturada à perna. Confira Hess NE pela orientação dos chifres, Zrix SO/NO pela altura e cauda, Peregrino SO pela orelha e nariz. Reprove prancha que corte acessórios. Revise a 1× e ampliado com outro revisor, em movimento e com armadura. Registre o que ainda diverge por ID antes de repetir a solução no elenco.

## Critérios de aceitação do porte

Use [a ficha de silhueta](silhueta.md) para cada ID. Antes de alterar o rig, meça a folha e o jogo com a mesma câmera e o protagonista ao lado. Registre altura média da figura, topo relativo ao solo, base dos pés, largura dos ombros e comprimento visível do tronco. Meça largura sem objetos carregados. Confira separadamente a figura inteira com acessórios. Não transfira as medidas do Sael para os demais.

Reprove variação de escala por fase ou direção, deformação da cabeça para compensar altura, costura que desliza no tórax e cópia de pele ou mandíbula na textura da roupa. Confira na saída de jogo, sem parâmetros de estudo. Execute node --test prototipo/testes/elenco.test.cjs e o teste PROTO_POSTURA. Registre a lista residual de vistas por ID mesmo com os testes verdes. Não conclua fidelidade só pela média.
