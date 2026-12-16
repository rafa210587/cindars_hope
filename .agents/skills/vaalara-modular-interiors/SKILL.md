---
name: vaalara-modular-interiors
description: Crie, refine ou audite interiores modulares de Vaalara na prévia HTML do protótipo de Cindar’s Hope. Use para casas, lojas, oficinas, áreas públicas, identidade visual por endereço, comparação com a planta original, retorno à fachada, controles por peça e validação visual em lote. Para colisão, gameplay ou Unity, encaminhe ao fluxo próprio do projeto.
---

# Interiores modulares de Vaalara

Aplique a regra **Projeção isométrica do mundo** de `AGENTS.md` por endereço. Use vista frontal elevada no interior. Mantenha os cantos a 90°, o piso reto e a cabeceira da cama paralela à parede. Só os objetos podem mostrar um ângulo discreto. Marque a soleira, os cantos e o sentido de abertura antes de posicionar o mobiliário. Confira o trajeto da entrada à frente de cada móvel acessível e a volta, os balcões com atendentes e a posição da pessoa deitada sob a colcha.

## Comece pelo pedido e pela referência

1. Identifique quais endereços o pedido abrange e se é criação, revisão ou correção. Em revisão entregue achados sem editar. Mantenha a prévia isolada quando esse for o escopo. Consulte AGENTS.md e docs/project/CURRENT_STATE.md. Só abra a spec pertinente quando houver uma. Para recurso novo no jogo siga o fluxo de aprovação do projeto.
2. Confira a imagem do usuário e a vista Original do mesmo endereço. Use a prévia existente da fazenda, de Mirela e de Renko para calibrar a linguagem visual. Separe o que já foi aprovado das escolhas desta rodada. Uma referência de gênero orienta acolhimento, legibilidade e composição. Desenhe motivos originais.
3. Consulte [Mapa de implementação](references/implementacao.md) para localizar o renderizador, o catálogo, as plantas e os testes. Compare conjuntos de IDs. Inclua anexos urbanos, serviços e moradias conforme o recorte. Não deduza cobertura pelo número de capturas ou pela lista de fachadas.

## Planeje a composição

- Para cada casa registre endereço, seletor, cômodos, atividade principal, peça que identifica o lugar, cor de tecido, contraste, material e passagem que precisa ficar visível. Preserve áreas compartilhadas e privadas. Leia nomes e usos das peças na planta.
- Comece pela câmera da prévia. Observe o personagem inteiro junto à entrada, profundidade dos tampos, vão livre, escala da cama, altura da bancada e largura dos corredores. Compare silhuetas ocupadas no mesmo enquadramento. A altura vertical do personagem e a profundidade projetada de uma cama têm eixos diferentes.
- Trabalhe com parede posterior visível, retornos laterais, divisórias e frente aberta quando a referência usar essa projeção. Mantenha a perspectiva elevada coerente. Use material de piso compatível com o cômodo. Oriente o tapete pela peça principal ou pelo corredor livre. Evite tecido sob fogo, cubas e áreas molhadas.
- Diferencie lugares pela função. Exemplo possível para uma padaria é combinar forno, área de preparo e exposição. No arquivo, use documentos, armazenamento e mesa de leitura. Evite repetir o mesmo brasão em todas as prateleiras. Equilibre grupos de objetos e áreas livres.

## Monte as peças

1. Conserve o endereço real, as coordenadas dos apoios e a geometria da fonte. Crie descritores locais com cópias das peças antes de ordenar ou anotar. Nunca transforme o cache do mapa nem faça uma nova campanha para mostrar um interior.
2. Separe piso, paredes, janelas, tecidos, mobiliário, instrumentos de trabalho, decoração, luz e personagem. Desenhe em coordenadas locais usando a base do móvel como origem. Isole transformações com save e restore. Reaproveite módulos desenhados por código quando compatíveis. Desenhe variantes para diferenças funcionais.
3. Limite o revestimento ao contorno projetado do cômodo. Preserve os pixels externos, a textura original do terreno e as transições nas entradas. Evite recortes de uma cena, fundos opacos em sprites, grama plana e retângulos para esconder peças antigas. A vista Original deve continuar mostrando a fonte.
4. Preserve o tamanho dos clusters e contornos, o sentido da luz, sombras curtas de contato e o desgaste discreto nas bordas. Desative interpolação ao ampliar pixel art. Use variação estável entre tábuas. Para chamas e bolhas, varie apenas a parte móvel com o relógio da prévia. Respeite o controle de luz.
5. Desenhe os móveis em ordem de profundidade. Ligue acessórios ao suporte correspondente para que a retirada do móvel leve também seus objetos, reflexos e sombras. Garanta controle de categoria e por ocorrência quando solicitado. Móveis com o mesmo nome podem coexistir.
6. Ligue seletor, URL direta, Original, Montagem, Sem as peças, restauração e ida e volta à fachada certa. Mantenha as opções existentes. Confira se uma mudança de endereço limpa seleções anteriores e se os controles cabem na tela.

## Valide e entregue

Execute [Roteiro de validação](references/validacao.md) por endereço. Abra de fato as comparações. Priorize até três falhas visíveis por rodada, faça uma correção coerente e confira a versão atualizada. Use as skills pixel-art-direction e scene-composition-review para decisões de escala, encaixe e identidade. Se faltar evidência marque o critério como não verificado.

Relate cobertura esperada e observada, links da prévia, arquivos tocados, testes, achados e limites. Separe aprovação humana, revisão visual estática, comportamento do navegador e circulação física. A prévia não comprova funcionamento em Unity ou no jogo principal.
