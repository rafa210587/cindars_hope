# Cabeça e corpo em movimento

Acesse [a galeria](../../personagens.html?cortes=npc_sylveth) e use o seletor de morador. A primeira linha de cada vídeo é a versão anterior. A segunda é a versão revista. A [prancha](comparacao.png) mostra Gurd, Hess, Sylveth, Renko, Mirela e Zrix nessa ordem.

## O que foi comparado

30 moradores, incluindo o Peregrino como controle. Cada vídeo tem 8 rumos de 24 quadros a 60 ms por quadro, em L, NE, N, NO, O, SO, S e SE. As duas colunas civis são capturas do catálogo com o desenho da cidade em fundo liso, ampliado para inspeção. Cada ciclo foi normalizado para 1,44 s. A atividade é a primeira do perfil de trabalho de cada morador, incluindo guarda e atendimento. A terceira coluna usa a câmera da caverna com o golpe pesado do kit, inclusive disparo quando aplicável. O inimigo é o batedor kobold. O modo Decisão da IA inclui também o leve e a técnica.

## Revisão visual

- Eiran recebeu um contorno afunilado sob o rosto nas diagonais frontais. Em Zrix, a máscara do bico e o tecido da gola excluem o pergaminho antigo. A trança de Sylveth aparece atrás do ombro.
- Gurd e Hess deixaram de carregar pixels brancos do fundo da folha entre o braço e o tronco. O encaixe anterior dos chifres de Hess permanece. A tentativa de aproximar a altura da fonte em cada direção fez a oscilação chegar a 5,05 px. Com o encaixe preservado ela fica em 1,15 px. Em relação à folha, S fica 4,3 px abaixo e NE e NO ficam 4,3 px acima. Conferi o topo dos chifres na captura completa.
- Renko recuperou o vermelho do casaco e a mão sobre a bolsa. Orlan recebeu chaves e avental mais estreito. Em perfil ainda há sobreposição da manga distante. Mella conserva mangas largas, com dedos e punhos mais visíveis na bandeja. Tovin, Tibbet e Yael receberam ajustes na pega de objetos.
- A barra civil duplicada foi retirada em Corvus, Liora, Mirela, Nymiriano, Thalindra, Tibbet e Velorin. A túnica usada com equipamento continua independente.
- Alaric, Brumdar, Dagna, Gruta, Hund, Maelor, Mara, Nimble, Ozzra, Pip, Sael, Savra e o Peregrino serviram de controle. Não identifiquei corte inequívoco que justificasse mexer na arte desses 13.
- Três revisores abriram as pranchas anteriores e reviram as ressalvas. A última rodada em Gurd, Eiran, Zrix, Orlan e Tibbet foi conferida pelo implementador. A revisão visual usa poses selecionadas e ampliações. O exame automático cobre o ciclo civil completo. Nem o teste de margens nem o de juntas certifica anatomia. Aprovação humana pendente.

## Reprodução e medições

1. Na raiz, execute `node prototipo/testes/auditar-articulados.cjs` e `node prototipo/testes/simular-tecnicas-caverna.cjs`. A saída de marcha permaneceu idêntica. A simulação registrou 1.312 decisões e 2.880 cenários sem falha.
2. Com o servidor de prototipo em loopback e PROTO_POSTURA=1, rode `node prototipo/testes/navegador.cjs`. A porta padrão é 8785. Após falhas de carregamento nessa porta, a repetição usou PROTO_POSTURA_PORT em servidor local dedicado. Resultado de 4.800 amostras, juntas com resposta, porte médio e variação dentro dos limites. Três diferenças perante a referência de Hess, descritas acima.
3. Para comparar rodadas, preserve as capturas de IA em Library/IA30, incluindo poses.png. Execute o mesmo cenário de postura com PROTO_CORTES=antes antes das alterações e depois com PROTO_CORTES=depois. A referência desta rodada contém as lutas registradas antes da correção e os ciclos civis congelados no início da auditoria. Foram 11.520 quadros civis por versão. Nenhum contorno tocou a borda da captura. As ilhas de pelo menos cinco pixels apareceram em ações com notas de Liora, linha de Mirela, pesca de Sael e moedas de Renko e Yael. Os pontos dourados de Yael em NE e NO se separam da mão durante a troca.
4. Rode `node prototipo/testes/piloto-protagonista.cjs --jogo --hitboxes --elenco-rig --ia-elenco --npc=<ids separados por vírgula>` para os 30 kits e os dois montadores `node prototipo/testes/dupla/montar-ia.cjs` e `node prototipo/testes/dupla/montar-cortes.cjs`. Em 720 encontros, a identidade, a cronologia dos quadros, o alvo e os PV coincidiram entre as versões. Veja [os dados](auditoria.csv). As margens e componentes valem para os ciclos civis com transparência. No combate, o evento indica o dano do ataque ou a ativação da técnica.
5. A suíte existente `node --test prototipo/testes/elenco.test.cjs` passou nos 26 casos. Validação da galeria com `node prototipo/testes/estilos-gurd/capturar.cjs guarda --dupla --galeria --companhia --cortes`.

Escopo do protótipo web. Sem alterações no projeto Unity, em dano, inventário ou tempos das ações.

## Reprodução na galeria

A primeira reprodução demorou demais ao trocar para Brumdar em SE. A versão final usa um quadro-chave no início de cada direção e o teste aguarda até 12 s para decodificar. O Chrome abriu os 30 vídeos de 1320 × 900 com 11,52 s, conferiu os quatro atalhos, fez os 240 saltos por rumo e avançou e voltou um quadro em cada arquivo. A menor margem civil registrada foi de 42 pixels na captura de 200 × 208.
