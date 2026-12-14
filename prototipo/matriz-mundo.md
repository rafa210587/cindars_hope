# Mundo navegável

O navegador compõe as quatro áreas em Canvas 2D. As duas plantas ilustradas representam a fazenda e a cidade. Interiores e caverna são compostos a partir de seus dados e sprites. WASD e setas movem o personagem, a roda aproxima a câmera, clique ou toque calcula o percurso, e E interage com o ponto próximo. Selecionar um destino no mundo executa sua ação ao chegar. As ações usam o mesmo estado das telas e dos atalhos de playtest.

| Capacidade | Origem no projeto | Acesso e resultado observável |
|---|---|---|
| Explorar o vale e viajar | `docs/art_catalog/_reference_keyart_GPT/farm_enclosed_valley_approved_v2.png` | A câmera acompanha o jogador nas estradas. Mina noroeste e estrada leste levam à caverna e à cidade. O lago e as encostas restringem a caminhada. |
| Cultivar | `Art/Generated/World/{tiles,crops}`, `Aldeia` | Canteiros centrais. A parcela desenha terra cultivável, rega e estágio da semente conforme o save. As outras hortas pintadas pertencem à composição da ilustração. |
| Rebanho e vida da fazenda | `Art/Generated/World/animals/{herd_motion_v19,chicken_motion_v18}` | Pasto e galinheiro. Vaca, cabra, ovelha e galinha têm poses e movimento. Visitas, estufa, casa, baú, remessas, bosque e oficina abrem as respectivas ações. O rebanho ilustrativo também aparece na campanha inicial. |
| Água e pesca | `Art/Generated/World/ambient/*.json` e respectivas folhas | Píer, queda d’água e Fonte de Anya. Barco, fonte, cascata e peixe percorrem os quadros respeitando a duração Aseprite de cada quadro. |
| Cidade | `docs/art_catalog/_reference_keyart_GPT/town_keyart_layout_chatgpt_web_candidate_v2.png` | Praça, feira, taverna, moradores, fonte, serviços, missões, companheiros e endereços. A composição foi selecionada no projeto como candidata. Os endereços foram posicionados nas fachadas da ilustração para esta versão. |
| Acesso aos imóveis | `Data/City/Interiors/House_*_Interior.asset` | 24 endereços físicos. Abrir a porta e atravessá-la usa a agenda e os IDs do domínio. A saída interna retorna à posição externa guardada. |
| Explorar interiores | Mesmas 24 definições, `Art/Generated/World/interior` | Cada casa lê seu próprio tamanho, limites de 102 cômodos, 297 posições de mobília e responsável. Os props são traduzidos para os sprites de mobiliário disponíveis. Portas entre cômodos, móveis sólidos, balcão, conversa e saída são acessíveis por caminhada e toque. |
| Personagem | `Resources/PlayerSprites` e fontes Aseprite em `arte/` | 281 quadros originais em 36 sequências. Caminhada, espada, golpe pesado e arco têm oito direções. A distância percorrida determina a fase dos passos. As folhas de gestos, rega e esquiva usam quatro direções. A rega integra corpo, regador e água em 12 poses por direção. A esquiva usa seis poses por direção em 310 ms. A pesca compõe pose e ferramenta no Canvas. |
| Moradores e animais | `Resources/NpcWalkSprites`, `Resources/CatCompanion` e arte do rebanho | Folhas direcionais, repouso orientado para a última direção, pausas de trajeto e caminhada até o próximo destino. O rebanho alterna deslocamento, alimentação e repouso. |
| Caverna | `Art/Generated/World/cave/biome_stone_cavern`, `Art/Generated/World/props/rock_ore_0..5`, `Aventura.view` | A Pedra usa chão e parede do Unity. Os demais biomas e o epílogo têm terreno próprio e detalhes selecionados do kit. O relevo, os vestígios, os objetos e os nós de minério acompanham o snapshot do andar. |
| Inimigos e efeitos | `Resources/EnemySprites`, `Resources/EnemyAnimSprites`, `Aventura.view` | 31 espécies têm ciclos de movimento autorados. Quando disponível, a folha fornece também repouso e ataque. E e toque próximo atacam o alvo; corte, magia, guarda, impacto e derrota têm leitura visual. A fase do Arquivista pode ocultar sua barra. Sem imagem válida, usa-se uma criatura substituta. |
| Clima e tempo | `Aldeia.advanceHours`, `s.village.weather` | Chuva, neve, brilho da água e luz ao anoitecer alteram a vista durante a campanha. |

As copas, juncos e estandartes usam recortes da própria ilustração com movimento localizado. A roda do moinho gira; chaminés, portas e janelas animam sobre as fachadas. Interiores ganham luz e poeira, e a caverna tem goteiras e fungos luminosos. Nos confrontos, observe a preparação do inimigo, o trajeto ou área do ataque e a reação ao acerto. Os efeitos visuais de fogo, gelo, raio, veneno, cura e proteção usam a identidade do golpe.

Veja em movimento a [caminhada](evidencia/caminhada.webp), a [rega](evidencia/rega.webp), o [combate](evidencia/combate.webp), os [moradores e animais](evidencia/habitantes.webp), a [fazenda](evidencia/ambiente-farm.webp), a [cidade](evidencia/ambiente-town.webp) e o [interior](evidencia/ambiente-interior.webp).

A cena de abertura usa a ilustração `docs/art_catalog/npcs/portrait_backgrounds/bg_beira_C.png`. As chamas e a mariposa foram desenhadas em camadas na [fonte da abertura](arte/entrada-entardecer.aseprite). A versão atual da [rega](evidencia/rega-aseprite.webp) e da [esquiva](evidencia/esquiva-aseprite.webp) tem comparativos próprios.

Na Caverna de Pedra, os quatro pisos de 128 × 128 px do Unity, a face e o topo da parede, as estalactites, os trilhos e a picareta partida são peças do kit de 36 PNGs já empacotado em `arte/sprites-1.png`. O carrinho, os baús e as escadas também vêm desse kit. As seis rochas compartilhadas de 59–65 × 64 px originam a rocha de afloramento e as aparências de minério. As inclusões de prata, mithril e cristal arcano receberam cores próprias no protótipo. [Prancha com captura real e amostras](evidencia/biomas/arte-unity-reutilizada.webp).

Os outros sete biomas e o epílogo combinam as ilustrações locais com detalhes antigos compatíveis, como musgo e cogumelos na Floresta Subterrânea e ossos no Abismo. A direção artística aprovada pede paredes em três quartos, massas rochosas e chão modular. Ela registra oito ilustrações de referência e três guias em `art/world_gpt/raw/cave_guides/`. Esses 11 PNGs não foram localizados na cópia restaurada nem nas cópias locais pesquisadas. [Direção visual dos biomas](../docs/design/gameplay/cave/CAVE_BIOME_VISUAL_REFERENCE.md).

No menu **Comparar animações**, as versões anteriores e atuais podem ser vistas no mesmo tempo de ação. A revisão traz poses de corpo e mãos para enxada, semeadura, conjuração, guarda e esquiva, apoio das patas e repouso para o gato de Eiran, além da abertura e fechamento das mandíbulas do besouro no contato. [Gestos do personagem](evidencia/gestos-personagem-antes-depois.webp) · [Gato](evidencia/gato-antes-depois.webp) · [Besouro](evidencia/rot-beetle-antes-depois.gif).

Os caminhos e escalas são próprios da maquete de navegador. As imagens já contêm árvores, edifícios, figuras e cultivos pintados. A colisão usa corredores traçados sobre a arte e geometria dos interiores. Os conjuntos exportados em `mundo-dados.js` e `arte/` permitem abrir essa representação sem acessar o Editor.

As fontes da fazenda e da cidade têm bases sólidas. O percurso da praça foi gravado com teclado, desde a aproximação pela frente até a passagem por trás. A mesma sessão abriu, atravessou e saiu da pousada. Nos interiores, os tapetes são parte do chão e paredes e móveis entram na ordem de desenho pela base. Os testes de rota verificam também os espaços entre os pontos de navegação nas 24 casas. [Volta na fonte](evidencia/volta-na-fonte.webp) · [Ambientes em movimento](evidencia/ambiente-aseprite.webp).

Na caverna, pés, esquiva, investida e recuo consultam as rodas da carroça e a base dos veios de minério. Esgotar um veio libera o espaço. A criação de andares evita posicionar minério dentro da carroça ou das saídas. Um veio de save antigo sobreposto à carroça ganha um ponto acessível de apresentação e interação, preservando seu ID, a quantidade restante e o registro do andar.

## Verificação

Na malha de navegação, 177 combinações de destino e cena deram um trajeto alcançável ou já estavam ao alcance da interação. Incluem todos os marcos e portas do mapa, e os destinos usuais nos 24 interiores. Testados também dois pontos de água inacessíveis, na fazenda e na cidade. `node --check prototipo/mundo.js` encerrou com código 0.

O smoke gráfico grava os quatro locais em 1280 × 800 e 412 × 780 em [evidencia](evidencia/). A revisão das imagens na resolução maior levou a ampliar os móveis e divisórias dos interiores, afastar o rótulo de proximidade da cabeça do jogador e ajustar a posição das parcelas cultiváveis. A circulação e o ritmo para o jogador ainda dependem do playtest humano.

## Marcas dos deuses e ameaças da Fonte

As 11 definições, magnitudes, condições, exceção de Anya e bandas de aparecimento foram transcritas de `Scripts/World/Altars/GodMarkCatalog.cs`. As orações são limitadas por marca e dia conforme `GodMarkService.cs`. O sorteio da caverna usa FNV-1a, uma chance em seis por andar e ordenação dos IDs descrita em `GodMarkCaveResolver.cs`. Usuários podem visitar as Marcas tanto pelos marcos locais como pelos painéis do santuário e da mineração.

| Local | Marca e ação testável |
|---|---|
| Fazenda | **Nicho da Colheita** consome uma colheita escolhida; o crédito da próxima manhã ganha 2%. **Espelho de Alihana** fica disponível na noite do dia 7 da estação, apresenta sonho-pista e aumenta a chance de semente rara em 5%. |
| Cidade | **Pedra de Juramento** aumenta estabilidade da guarda em 2%. **Selo de Merithus** aumenta o total remetido hoje em 2%. **Mastro de Senya** aumenta XP de magia em 5% no dia 14 da estação ou em um dos oito festivais. |
| Caverna | **Moeda Enterrada**, **Bigorna Fria**, **Pedra do Desafio**, **Poço Sem Lua** e **Raiz Trançada** alteram ouro encontrado, desgaste, dano causado e sofrido, chance de segredo à noite e chance de loot de fera. Cada marca exige seed e banda elegíveis. |
| Santuário | **As Três Águas** mostra a memória dos guardiões. A oração preserva vida, mana, inventário e ouro. |
| Fonte e caverna | Vestígios de esquecimento, água turva, água corrompida, drenagem de alma e convergência podem ser investigados e registrados no save. O Arco da Memória se revela a partir do ato 2; Sethra e a Pedra Negra a partir do ato 3. Purificação menor, avançada, contenção ritual e escolha final seguem `Scripts/MainProgression/Threats/ThreatContracts.cs`. A distribuição das cinco investigações pelos andares é uma proposta para o playtest. |
| Praça | Eiran caminha com o gato cosmético de `Resources/CatCompanion/gpt_cat.png`; o animal acompanha sua curva com atraso, sem interação ou colisão. |

`node --test prototipo/testes/marcas.test.cjs prototipo/testes/mundo.test.cjs` passou em 13 testes. A rota ativada antes do primeiro frame após continuar também chega ao destino. A cobertura inclui oferenda consumida uma única vez, efeito persistido, remessa com 40 unidades, fase e festival, ausência de bônus em Anya, bandas e seed estáveis, não acúmulo por deus e bloqueios de purificação.
