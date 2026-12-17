# Manequins articulados de Vaalara no protótipo web

Aprovada em 17/12/2026. Em execução. Escopo visual civil, aliados e protagonista. Preservar o desenho de referência de cada morador, as ações existentes e os IDs. Sem alteração em saves, rotas, dano, IA, itens ou regras de jogo.

## Contrato e sequência

1. Registrar o repertório anterior com RotinasCidade.profiles, HabitantesAnimados.gait, workPose, ElencoArticulado.options, companion e Piloto.pose. Manter relógio, evento de contato, apoio, sockets de equipamento e ordenação por profundidade. Conferir o atlas de cada biotipo e a relação de altura com o protagonista.
2. Adicionar em prototipo/manequim.js uma camada de apresentação que consome juntas já projetadas por Piloto.pose. Modelar peito, cintura, braços, mãos e pernas com volumes contíguos e roupa por cima. Ancorar acessórios às juntas. Conservar cabeça, cabelo, barba e sinais pessoais por vista. Cada face da peça deve terminar atrás da junta. Usar a skill npc-walk-animation e sprite-animation-review. Evitar recortes de torso com braços impressos e o retorno a células inteiras de cinco poses.
3. Integrar em prototipo/piloto-arte.js e elenco-articulado.js. Primeiro Brumdar e Gurd. Exibir caminhada real em oito direções antes de aplicar ao restante. Validar corpo em escala e ampliado, além de frentes, diagonais, costas e perfis. Comparar ciclos com a versão anterior.
4. Depois da demonstração, cobrir os demais perfis de RotinasCidade e protagonista com o mesmo contrato de pose. Preservar as camadas específicas de capas, caudas, tranças, aventais, sono, ofícios, itens e empunhadura. Conferir aliados com e sem equipamento e ações do piloto. Integrar em index.html, ateliê, testes e carregadores pertinentes. A sessão da engine cuida do contrato reutilizável futuro em seu próprio escopo.
5. Não redesenhar em cada tick se a pose está em cache. A integração deve manter leitores e renderizadores de teste compatíveis e dispensar mutação do estado de gameplay.

## Validação

Rodar node --test nos testes de elenco, habitantes, corpos, aliados e piloto e adicionar regressões do manequim. Cobrir os 30 IDs em oito direções, 20 fases de passo, 12 de repouso e gestos de ofício, com coordenadas finitas e sem perda de camadas ou props. Exercitar o protagonista nas ações do catálogo, verificar posições das mãos e pés, equipamento e retorno. No Chromium conferir reprodução, transições e quadros individuais. Registrar os ciclos medidos separadamente das vistas revistas a olho. Bloquear conclusão se houver regressões de movimento. A evidência do piloto é obrigatória antes da expansão.

## Recorte atual do piloto

O pedido posterior concentra a primeira prova em Brumdar. O ateliê permite ensaiar as cinco medidas do corpo nos 30 IDs, exportar e importar sem tocar no save. A montagem específica por peça e os três trajes ficam primeiro em Brumdar. As cinco projeções de origem usam espelhamento lateral para completar oito rumos. Verificar assimetrias antes de reutilizar o método. Gurd e os demais aguardam revisão individual. O protagonista e a integração de armaduras de inventário seguem pendentes.

## Verificação do provador

Após a comparação do ferreiro, o pedido foi estendido aos 30 NPCs e ao protagonista. Os perfis são multiplicadores por atlas. O seletor de equipamento lê as 18 entradas de Mostruario.slots.armor com HeroiEquipado.look e usa Oficina.paint. Não equipa o inventário da campanha. Brumdar tem recortes específicos e três trajes de estudo. Os outros usam o montador comum com os respectivos painéis e acessórios. A comparação com o protagonista cobre marcha e repouso.

O teste de elenco percorre 4.320 combinações de NPC, armadura e direção na fase inicial. O teste de separação horizontal dos pés cobre 2.400 poses diagonais. Esses números medem execução e geometria, não aprovação visual individual de cada combinação. O vídeo de prova mostra o Brumdar e o protagonista em marcha.
