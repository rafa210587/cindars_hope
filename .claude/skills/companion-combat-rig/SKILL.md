---
name: companion-combat-rig
description: Reproduzir o estilo pixel art articulado do protagonista e do Gurd em outros NPCs de Cindar's Hope. Usar para montar atlas e esqueleto isométrico, integrar movimentos civis, trabalho e luta, corrigir braços e armas, auditar equipamentos, habilidades e IA em oito direções e gravar vídeos na câmera do protótipo.
---

# Articulação civil e de combate

## Preservar a qualidade da arte aprovada

**Reprove qualquer revisão que reduza a qualidade visual, mesmo quando os testes do esqueleto passarem.** Antes de animar, congele o original, compare o mesmo personagem na mesma câmera e siga a [revisão de fidelidade e anatomia](references/revisao.md). Preserve rosto, porte, textura e peças originais ao mudar a pose. Para anões mantenha a cabeça proporcionalmente maior, a barba e o corpo compacto. O modelo de proporções do herói não se aplica a todo o elenco.

Solicite uma auditoria independente de anatomia ao agente de revisão visual antes de apresentar o resultado como aprovado. Exija também parecer de fidelidade ao original. Se faltar evidência de uma das duas revisões, marque-a pendente. Mantenha a arte anterior como padrão e impeça que uma tentativa reprovada ocupe a posição de versão aprovada na galeria.

Para criar ou revisar um personagem, siga a [receita visual do protagonista e do Gurd](references/personagem.md). Para reproduzir o caso do braço, verificar máscaras, ampliar o catálogo ou filmar, abra o [roteiro de auditoria](references/auditoria.md). Ambos partem da raiz do projeto.

Identifique primeiro a versão solicitada. O estudo em `prototipo/testes/dupla` aplica uma aparência opcional aos mesmos sistemas de pose. Registre se a entrega é um estudo, uma integração no protótipo ou uma validação Unity. Preserve a aparência padrão até que a integração seja parte do pedido.

## Identificar o caminho que o jogo usa

Parta do ID do NPC. Abra o atlas aprovado em prototipo/arte/habitantes e uma captura atual da cidade. Anote porte, lado da arma, costuras relativas ao peito, apoios dos pés e acessórios. Use isometric-character-motion para projeção, npc-rig-fidelity para recortes e companion-visual-integration para a escala ao lado do protagonista.

Rastreie os dois caminhos em prototipo/. A cidade passa por HabitantesAnimados.draw → ElencoArticulado.draw → options. A caverna passa por Mundo → GrupoCampanha.draw → equipped → ElencoArticulado.companion. Ambos usam Piloto.pose e Oficina.paint. Confira a escolha entre native e costume quando a armadura muda. A lista pilots não contém todos os aliados. Leia Grimorio.kits e confira a arma em GrupoCampanha.members com Grimorio carregado.

Antes de editar, salve as fontes da versão em uso em uma pasta de trabalho separada, incluindo mudanças locais. Rode os simuladores abaixo no estado de entrada. Grave o encontro e preserve as entradas para repetir a captura.

## Compartilhar o corpo

- Derive largura, profundidade, costura e vistas da mesma configuração de options. Reutilize o figurino de origem e mantenha a identidade com armadura alternativa. Restrinja ferramentas civis ao uso correspondente. A rede deve sair quando o arco ocupa as mãos.
- Projete as costuras em relação ao peito. Na passada axial mantenha a camada das mangas estável. No golpe permita rotação da clavícula. Calcule a transferência de peso antes de resolver os braços. Preserve punhos, corda, segunda mão, escudo, pés, deslocamento lógico e janela de dano.
- Inspecione a união ombro–cotovelo e punho–arma no repouso, maior alcance, contato e recuperação em cada vista. Confira a pose após trocar de equipamento e guardar a arma. Aproxime apenas o recorte final da câmera, com vizinho mais próximo.

## Verificar em camadas

Execute na raiz. Os simuladores de movimentos e habilidades abaixo cobrem Sael e Gurd. A pasta `testes/dupla/` compara o protagonista e o Gurd. Para ampliar o elenco, atualize os IDs, kits, distâncias, efeitos esperados e controles de identidade antes de afirmar cobertura.

1. Rode `node prototipo/testes/auditar-articulados.cjs`. Confira a passagem da fase 19 para 0 e a sobreposição das mangas.
2. Rode `node prototipo/testes/simular-movimentos-dupla.cjs`. A opção `--rapido` limita a pintura de ciclos equipados. Revise a lista stationary. O Canvas simulado verifica comandos e coordenadas. Observe os pixels na câmera separadamente.
3. Rode `node prototipo/testes/simular-habilidades-dupla.cjs`. Isole as ativas por recarga das demais e confira alvo, pulsos e estado resultante. Verifique exclusão das passivas e os bônus nos dois graus. Diferencie efeito automático, técnica acionada e animação exclusiva.
4. Rode `node --test prototipo/testes/prontidao-companheiros.test.cjs prototipo/testes/elenco.test.cjs prototipo/testes/empunhadura.test.cjs` e `node prototipo/testes/piloto-empunhadura.cjs`. Compare a costura nos dois corpos e conte impactos por ataque.

## Evidenciar no jogo

Use o cenário de prototipo/historico/npcs/duelo-elenco/README.md e o navegador local com perfil temporário. Passe por Aventura.tick, Mundo.mount e o canvas #world. Registre relógio, posições, câmera, direção, ataque, técnica e vida. Interrompa a comparação se os registros divergirem em uma revisão puramente visual. Compare antes e depois lado a lado em velocidade normal e repita o primeiro ataque em câmera lenta. Identifique oclusões pelo HUD e invocações.

Relate separadamente ciclos simulados, ataques decididos pela IA, efeitos verificados e cenas que foram vistas. Não atribua o repertório do mostruário à IA. A validação do protótipo não cobre Unity. Para sprites existentes, prefira reutilizar a arte local. Teste ferramentas externas com uma única vista problemática e autorização para qualquer gasto ou envio.

## Confirmar um golpe e incorporar a correção

Ao corrigir uma falha reproduzida, registre aqui ou na referência de auditoria o personagem, o ângulo, o quadro que falhava, a causa, a correção validada e como repetir. Preserve o caso no simulador correspondente. Uma medição positiva de contato permite registrar alcance. Só a comparação visual justifica registrar uma pose como aprovada.

- No arco, compare pré-puxada, tensão, soltura e recuperação. Na sequência de 60 ms use os quadros 5, 7 e 9 como ponto de partida. Veja NE, N e NO com cabelo, chifres, capuz e mochila. Verifique a mão da pega sobre a madeira e a outra na corda. Corrija a trajetória local pela postura antes de alterar a ordem das camadas. Desenhe os dedos da pega traseira sobre a arma e sob o corpo. Preserve a oclusão natural do braço distante. Inspecione o cotovelo e a direção da flecha ao mudar de quadrante.
- Compare o painel nativo e a armadura alternativa separadamente. Confira brasão de Alaric abaixo da barba, faixa de Liora atrás do corpo, borda de Nymiriano de perfil, escamas de Savra e frascos de Ozzra. Emblemas usam o contexto que está pintando a pose. Um canvas de outra camada pode receber o desenho sem que ele apareça no quadro final.
- Em Pip, Renko e Tibbet a espada pesada ficava curta em N e NO. O mesmo alcance lógico com corpos pequenos requer conferir o comprimento projetado da arma. No cenário de 29 unidades, mantenha o alvo fixo e compare a máscara opaca no primeiro dano, com tolerância de um pixel. O pesado deve estar na pose 29 e o básico de espada ou martelo na 13. Confira também a silhueta em repouso, o cabo e a mão de apoio. Preserve a cabeça e a escala corporal.
- O ensaio antigo --tecnicas-elenco é dirigido e continua disponível para comparação. Para comparar o pesado nesse ensaio, o simulador conduz a animação e o tempo de impacto após a escolha do alvo. O dano continua sendo do ataque básico. Informe a troca para espada dos usuários de arco, cajado e varinha. Nunca reporte este ensaio como escolha espontânea de pesado ou como multiplicador de dano.
- Consulte Grimorio.kits em vez de presumir uma arma, alcance ou quantidade de técnicas. Maelor sem eco precisa estar próximo. Para N2 e N4 obtenha o eco com N1. Prepare vida, condições negativas e durabilidade conforme o efeito. Isole a escolha pela recarga das demais. Verifique separadamente seleção, destino, pulsos, efeito e passivas. Uma barreira pode acompanhar o dano básico sem ser sua causa.

### Repetição na caverna

Execute na raiz com os recursos locais do mostruário. O ensaio de efeitos testa regras e maestria. O segundo usa Aventura.tick no terreno gerado, o terceiro filma o pesado e uma ativa por personagem. A gravação não representa todas as técnicas.

```powershell
node prototipo/testes/simular-habilidades-dupla.cjs
node prototipo/testes/simular-tecnicas-caverna.cjs
node prototipo/testes/piloto-protagonista.cjs --jogo --hitboxes --elenco-rig --tecnicas-elenco
node prototipo/testes/dupla/montar-tecnicas.cjs
node prototipo/testes/estilos-gurd/capturar.cjs guarda --dupla --galeria --companhia
```

Para repetir só uma falha use, por exemplo, `--npc=npc_pip,npc_renko,npc_tibbet --so-pesado` no capturador. Regrave também os modos de básico e vestuário quando mudarem as mãos ou as roupas. Guarde as versões anteriores em pasta exclusiva. Em personagens.html confirme os três modos, a duração própria, oito saltos, quadro a quadro e o arquivo aberto. Compare os tempos de simulação aos do vídeo com arredondamento para o primeiro quadro posterior. O clipe duplo tem 32 quadros por rumo a 60 ms, o básico usa 40 ms.

### Resíduo de mão civil na ação armada

Renko, N, quadros 7 a 9 do disparo D13. O punho verde continuava na cintura mesmo com as duas mãos ocupadas. A bolsa recortada da vista lateral incluía o punho civil. Use a bolsa da vista de costas e confira a região da cintura em NE, N e NO. Em Mara, L, a faixa do tórax ainda incluía o livro. Recorte tecido limpo e preserve a abertura da camisa. Um teste de duas articulações por pose não detecta uma terceira mão impressa. Compare o acessório e o tecido contra a folha neutra em pelo menos dois instantes de tensão. Se a interface ocultar o punho, abra a pose equivalente do vestuário na câmera sem barras, como em Alaric e Savra ao sul. Registre essa imagem como prova complementar, sem confundir a pose dirigida com a luta real.

## Decisão da IA com o equipamento do kit

O modo atual é `--ia-elenco`. A campanha decide por meio de GrupoCampanha.advance, Grimorio.allyIntent e EscolasAliados.choose. Não altere o ataque iniciado, o instante do dano ou a arma para conseguir um resultado no vídeo. Guarde as entradas e confira os campos intent, action, arma equipada, arma desenhada, alvo, custo, primeiro dano e técnica efetiva. Um disparo carregado usa a mesma pose shot do leve. Confira o tempo de tensão e soltura, não infira o peso pelo nome da pose. Confira também as armas secundárias próprias de Renko e Yael ao lançar técnicas de adaga.

1. Rode `node prototipo/testes/simular-tecnicas-caverna.cjs`. Compare a abertura curta, a longa, a escolha sem restrição, a finalização, a recarga e o socorro. O socorro urgente tem prioridade. Uma técnica ofensiva não pode somar o básico. Revalide alcance e alvo no impacto. Ao trocar o equipamento descarte a continuação do leve.
2. Faça também encontros livres sem fixar a janela de recuperação. A primeira versão passava no controle e nunca carregava contra o batedor em 15 s. Confira as sequências reais em livre.csv. Um leve conectado pode preparar um pesado no mesmo alvo enquanto as habilidades recarregam. Considere a posição do aliado em relação ao ataque anunciado. Não force um rodízio de golpes para cumprir a contagem.
3. Grave `node prototipo/testes/piloto-protagonista.cjs --jogo --hitboxes --elenco-rig --ia-elenco`. Use `--npc=npc_gurd,npc_sael` para repetir uma amostra. Execute `node prototipo/testes/dupla/montar-ia.cjs` e valide a página com o comando de galeria acima. O MP4 tem 24 quadros de 60 ms por rumo. As colunas mostram três encontros independentes com recuperação de 0,50 s, 1,42 s ou sem abertura inicial e as técnicas do kit liberadas. A ativação não é o instante de dano de uma técnica. Confira separadamente o cenário das 360 entradas ativas do elenco nas oito direções.
4. Preserve o ensaio dirigido e o básico com recarga como controles históricos. No modo Decisão da IA use apenas o kit próprio. Compare os perfis de martelo, espada, arco, cajado e varinha e procure mãos duplicadas, soltura sem flecha, arma atravessando rosto e dano anterior ao impacto. Não aprove a aparência só por ter medido os eventos.

Para uma oclusão ao norte, use `node prototipo/testes/piloto-protagonista.cjs --jogo --hitboxes --elenco-rig --ia-elenco --isolar-pegada`. Em Library/IA30/npc_brumdar e npc_gurd, abra pegada.png. As colunas separam corpo completo sem HUD ou alvo, corpo sem rosto e camadas de arma e braços sem torso. O diagnóstico preserva a pose do quadro de impacto ou ativação. Verifique se cada painel tem pixels de desenho. Compense a translação interna de Oficina.paint ao extrair camadas. No pesado do Brumdar a trança encobre o martelo e, na técnica do Gurd, os escudos encobrem os braços. A confirmação de punhos presentes na camada isolada não resolve a oclusão na câmera.

### Comparar oclusões na luta real

1. Reproduza a captura de IA acima antes da edição. Preserve os PNG e JSON com `node prototipo/testes/dupla/montar-oclusao.cjs --congelar`. Uma referência existente em `Library/Oclusao30/antes` bloqueia a sobrescrita. Para outra rodada, arquive a referência anterior separadamente. Registre a versão e preserve os mesmos equipamentos, atores, inimigos, câmeras e janelas da IA.
2. Isole a causa por camada. Em N e NO confira a cabeça do martelo e a haste ao lado da trança de Brumdar e da crista de Gurd. Verifique apoio das duas mãos e continuidade entre ombro, cotovelo e punho. Ajuste a empunhadura antes de resolver o braço, contrabalance o tronco e preserve a amplitude sobre a cabeça. Confira o contato na máscara real da criatura em cada porte. A abertura lateral de Gurd pode errar o alvo em Dagna. Preserve a escala do retrato, o cabelo, a paleta e a roupa.
3. Nos arcos inspecione a preparação, a soltura e a recuperação em NE, N e NO. Confira a mão de apoio ao voltar para a guarda. Nos cajados acompanhe a haste depois da técnica, inclusive no primeiro instante parado em NO. No C23 confira punhos e ombros durante toda a expansão dos escudos. Desenhe invocações de aliados atrás dos atores no ponto simulado. Confira o HUD com ambos os aliados em campo, sobretudo S, SO e SE. Inspecione ainda o recorte do vídeo, que pode cortar números nas bordas.
4. Repita a captura após a edição. Rode `node prototipo/testes/dupla/montar-oclusao.cjs --pranchas` e `node prototipo/testes/dupla/montar-ia.cjs`. Para uma amostra acrescente `--npc=npc_brumdar` ao primeiro comando. Confira os pares em `poses.png` nas duas pastas. As fileiras por modo mostram L, NE, N, NO e O, SO, S, SE. A amostra usa o primeiro quadro gravado a partir do dano ou 180 ms após a ativação. O CSV usa o instante exato do evento. A distância do centro pode ser positiva mesmo com contato da superfície. O veredito de contato usa a superfície amostrada da arma.
5. Abra **Antes e depois** em `prototipo/personagens.html` e valide os controles com o comando de galeria. Compare a linha de cima com a de baixo a 0,25× e quadro a quadro. Peça revisão anatômica independente. Registre quais quadros foram vistos, quais encontros só passaram pela medição e as oclusões restantes. A coincidência das linhas de tempo protege a simulação. A legibilidade requer revisão visual e aprovação humana separadas.

### Armas contra o alvo e efeitos sobre os dedos

- Para a rodada de armas e efeitos, o montador usa `Library/Oclusao30/armas-antes`. A pasta `antes` conserva a primeira rodada. Preserve ambos os controles. Use `--congelar` apenas com a pasta de referência livre.
- Identifique qual camada encobriu a arma. Separe oclusão anatômica pelo próprio torso, ordem de profundidade do alvo, partículas, HUD e corte da câmera. A ordem dos pés continua definindo a profundidade dos corpos. Reapresente só o recorte da arma e da pega contra o alvo atingido. Preserve a mão de apoio, a secundária, o equipamento real e a oclusão da própria cabeça. Nunca recalcule o golpe ou publique um segundo contato ao produzir a máscara.
- Antes dos efeitos salve os pixels já compostos sob a máscara e restaure-os depois. Confira se um obstáculo continua opaco, se a trajetória de magia permanece visível e se não há pedaços duplicados. Teste a transição para guarda, inclusive quando o disparo já terminou e a técnica continua ativa. Confira Nimble S/SE, Savra e Tovin L/SO, Thalindra NO, Maelor N, Renko S e Sael NE.
- A captura de IA mede as passagens por quadro na câmera. O CSV registra pixels que mudaram pelo menos 12 níveis em algum canal RGB numa região de 200 × 160 em torno do aliado, no evento e no pico de cada encontro. O valor zero é legítimo se não havia sobreposição. Um valor alto também pode indicar desenho indevido. Confira as pranchas e o movimento. O montador compara juntas, escolhas, tempo, vida, arma e contato para evitar mascarar regressões da simulação com a composição visual.
- Para um rosto sob capuz abra a folha original, confira recorte, ancoragem na gola, largura, orelhas, nariz e direção do olhar. Preserve os traços individuais. Verifique a leitura final na escala de jogo em S, SO, SE, nos dois perfis e nas três vistas de costas. Compare o rosto parado e durante o golpe. O Peregrino usa o recorte de 96 px e o volume do capuz de cada vista.
- Na galeria, os atalhos do Peregrino, Nimble, Savra e Thalindra abrem o momento crítico. Rode o comando de galeria com `--atalhos` para revisar os saltos diretos e sem essa opção para a validação completa.

### Contorno de cabeça sob capuz

- Compare a folha e a câmera nas cinco vistas e respectivos espelhos. A máscara de pele pode afunilar antes do queixo. Desenhe a forração completa atrás da amostra do rosto, ligando nuca e gola. Em perfil confira o espaço sob o nariz até a gola. Nas diagonais traseiras procure uma bochecha solta e na vista norte confirme as duas orelhas. Compare também um ciclo completo para detectar frestas durante a inclinação.
- Rode o cenário PROTO_POSTURA=1 de `node prototipo/testes/navegador.cjs` e inspecione porte, base e desvios por rumo. Uma alteração da copa pode aumentar a altura civil mesmo que as juntas permaneçam idênticas. Preserve a escala da arma e os contatos já validados. Para uma revisão individual mantenha os PNG e JSON da versão imediatamente anterior e passe a pasta com `--npc=<id> --referencia=<pasta>` ao montador de oclusões. Exemplo em `prototipo/evidencia/oclusao-elenco/revisao.md`.

### Cabeça e corpo nas oito direções

- Preserve o estado que está em uso antes de tocar no rig. Com o servidor local do protótipo em 8785 (ou PROTO_POSTURA_PORT), valide a marcha e grave a IA de todos os kits conforme a seção de combate. Gere as pranchas de poses. Defina PROTO_POSTURA=1 e PROTO_CORTES=antes e rode `node prototipo/testes/navegador.cjs`. O cenário conserva a referência em Library/Cortes29/antes. Arquive a rodada anterior antes de iniciar outra. Não substitua o antes por uma simulação da versão antiga.
- Abra civil.png de cada NPC. As linhas mostram fonte, marcha e dois instantes da primeira atividade de RotinasCidade. Leia L, NE, N, NO, O, SO, S, SE. Confira também poses.png para leve, pesado e técnica. Compare a escala original e a ampliação inteira. Siga da copa até as botas, incluindo ponta da trança, chifres, orelhas, bico, mandíbula, gola, ombros, cotovelos, punhos, dedos, objetos, barra, cauda e pés. Procure pedaços de um objeto antigo dentro da máscara do rosto, tecido duplicado sob a barra e troca de paleta. Verifique mão próxima e distante antes de mudar a ordem de desenho.
- Examine os 24 quadros de cada ciclo nas folhas andar e oficio quando houver suspeita. O cenário mede bordas e componentes com alfa ≥ 96, oito vizinhos e pelo menos cinco pixels. Uma ilha pode ser moeda, nota ou linha. Uma cabeça truncada pode continuar ligada ao corpo. Compare o quadro anterior e o seguinte com a fonte e identifique a camada causadora. Confira uma correção piloto antes de estender a regra.
- Repita com PROTO_CORTES=depois e depois remova PROTO_CORTES para testar a postura completa. Confira tanto o desvio frente à fonte quanto a variação entre rumos. Melhorar um à custa de um salto de altura reprova a alteração. Repita a captura de IA após recarregar o jogo. Rode `node prototipo/testes/dupla/montar-cortes.cjs`, `node prototipo/testes/dupla/montar-ia.cjs` e `node prototipo/testes/estilos-gurd/capturar.cjs guarda --dupla --galeria --companhia --cortes`. Abra personagens.html?cortes=npc_renko e confira também os casos sem mudança. Identifique as colunas de catálogo com duração normalizada e a câmera de combate. Registre medições, revisão visual independente e aceite humano separadamente.


### Chifres, mangas e retomada de uma revisão

- Em Hess, alinhe os olhos e a nuca na câmera e compare a abertura dos chifres da raiz à ponta nas cinco vistas e nos espelhos. Verifique em especial S, NE e NO. Modifique o contorno local antes da redução de escala. Meça separadamente a altura relativa à folha e o salto entre rumos. Uma referência que corta o topo deve ser conferida na célula inteira.
- Em Orlan e Mella, siga a manga do ombro à dobra do cotovelo e deixe o antebraço livre até a mão. Confira o braço distante no início, recuo máximo e fim do ciclo SO e SE. Se a manga desaparecer atrás do avental, confira a costura e a trajetória do punho antes da cinemática inversa. Preserve o contato com o livro ou a bandeja e confira o mesmo tecido em combate sem transportar os objetos da cidade para a arma.
- Para uma revisão parcial defina CORTES_RODADA com um nome novo em minúsculas, CORTES_NPCS com os IDs separados por vírgula e mantenha esses valores nas duas capturas PROTO_CORTES. Exemplo desta revisão em Library/Cortes29/acabamento com npc_hess,npc_orlan,npc_mella. Congele antes de editar, grave depois, recapture a IA desses IDs e rode `node prototipo/testes/dupla/montar-cortes.cjs --rodada=acabamento` substituindo o nome conforme a rodada. Cada pasta contém o próprio CSV. Em ajustes de arte sem mudança de combate, compare também as juntas de todos os quadros. Atualize o caminho dos revisados na galeria e no teste de navegação. Confirme os atalhos e as outras entradas do elenco.
- Ao alterar mangas, rode também `node prototipo/testes/simular-trajes.cjs` antes da gravação final. Em Mella use a vista lateral limpa da coluna neutra para braço e dobra. Confira as duas mãos ao equipar outra armadura e ao voltar ao traje original, sem trazer o pão ou o pano xadrez para o cotovelo.

### Flexão da manga e estabilidade dos chifres

- Em Mella, estime a flexão pelos vetores ombro–cotovelo e cotovelo–mão projetados. Se um segmento encurtar até zero, use uma dobra neutra. Oriente a barra pelo braço, recue o tecido na flexão e module a sombra interna e a luz externa sem alterar a mão. Verifique perfil carregando a bandeja, cotovelo encurtado de frente, extensão com o cajado e retorno ao traje original. Rode `node prototipo/testes/simular-trajes.cjs`.
- Nos chifres de Hess, preserve a faixa central da crista e reprojete apenas as faixas laterais em S, NE e NO. Em vez de deslocar a cabeça para reproduzir a altura total de cada célula, compare cada fase com a anterior, incluindo os cinco rumos de controle. A diferença de altura perante a fonte e o movimento adicional da cabeça são medições distintas.
- A rodada `flexao` de `node prototipo/testes/dupla/montar-cortes.cjs --rodada=flexao` compara os pixels RGB antes da codificação. Confira em chifres.csv o desvio do topo, a última linha alterada e a ausência de mudanças nos controles. A linha −1 significa imagens iguais. Abra as pranchas para localizar a alteração, pois o limite da região sozinho não comprova anatomia. Em combate compare também as juntas e inspecione o contraste com alvo e efeitos.

### Sprites diagonais e oclusão do Prisma

- Abra o atlas completo do morador antes de alterar a máscara. Compare a coluna neutra e as fases da passada, os espelhos e as capturas na escala do jogo. Para alongar chifres mantendo a cabeça estável, desloque as faixas laterais ao longo da curva e complete a união com a raiz. Conserve a crista central. Verifique a largura da copa, a continuidade das pontas e a altura quadro a quadro. Procure também resíduos de um a quatro pixels em ampliação inteira.
- Inspecione a arte do efeito no caminho usado pela luta. No Prisma de Alihana, A3, confira o arco branco e os cristais de Assinaturas e EscolasEfeitos. Compare a ativação, o pico e a saída contra o inimigo. Se a arte estiver íntegra, trate a ordem de desenho. Capture o retrato visível após ordenar os atores e antes das partículas. Não restaure o personagem sobre um inimigo à frente e não preencha o espaço transparente entre chifres.
- A rodada prisma de Hess usa a técnica na terceira coluna. Grave a técnica anterior junto com a marcha e o ofício usando CORTES_RODADA=prisma, CORTES_NPCS=npc_hess e os dois valores de PROTO_CORTES em momentos distintos. Em outra rodada preserve as pastas existentes. Rode `node prototipo/testes/dupla/montar-cortes.cjs --rodada=prisma` após a captura da IA. Verifique chifres.csv nos quatro rumos diagonais e nos quatro controles. Confira prisma.csv para a passagem da máscara de retrato em NO. O total de pixels restaurados inclui a arma e as mãos. A prova visual continua necessária.

### Sprites, técnicas e oclusões do elenco

- Preserve a captura anterior em `Library/Efeitos29/antes/<npc>/skill.json` e `skill0.png` a `skill7.png` antes de editar. Compare o PNG original, a composição articulada e a cena com o inimigo. Examine cabelo, chifres, punhos, manga, cabo, fio, barra da roupa e pés. Um único pixel quase transparente na borda merece inspeção, não um recorte automático.
- Comece por `node prototipo/testes/auditar-articulados.cjs` e `node prototipo/testes/simular-tecnicas-caverna.cjs`. Registre separadamente a escolha livre da IA e cada técnica ativa com as demais em recarga. Para N2 e N4 obtenha o eco por N1. Preserve alvo, rumo, arma, PV e instante de ativação.
- Use `node prototipo/testes/piloto-protagonista.cjs --jogo --hitboxes --elenco-rig --ia-elenco --somente-tecnica --npc=npc_dagna,npc_sael` para filmar o ciclo e repita trocando `--somente-tecnica` por `--amostrar-efeitos --refazer` para as pranchas. Passe os IDs da rodada. Hess mantém a comparação própria de Prisma em NO. Se mudar o código, refaça as capturas afetadas. Aqueça a câmera antes da primeira luta e compare pontos da arma inclusive no primeiro quadro a leste.
- Preserve a profundidade. Recupere o que estava visível antes das partículas depois de ordenar os atores. Verifique se o inimigo à frente continua à frente. Abra o halo na saída sem deslocar o impacto. Em defesa, confira também o rosto do herói e o selo da guarda. Em magia de área, confira se o alvo continua identificável dentro do núcleo.
- Rode `node prototipo/testes/dupla/montar-efeitos.cjs` e `node prototipo/testes/estilos-gurd/capturar.cjs guarda --dupla --galeria --companhia --efeitos`. Confira o vídeo nas oito direções, os saltos, o passo de quadro e as pranchas. A amostra de 200 ms pode anteceder um projétil ou perder um pulso tardio. Inspecione o ciclo dos casos suspeitos. Registre medições, imagens vistas por revisor independente, limitações e aprovação humana em separado. Pixels restaurados incluem mãos e armas e não medem sozinhos a qualidade do rosto.

### Auditoria de ciclo completo contra inimigo

1. Congele a versão anterior da arte e dos efeitos antes de alterar o desenho. Use o cenário da caverna com mundo 713, piso 1-1, kobold batedor com 200 PV e kit próprio. Execute `node prototipo/testes/simular-tecnicas-caverna.cjs`. A escolha isolada restringe as demais técnicas por recarga e segura a retaliação do inimigo. A decisão espontânea da IA tem uma prova separada.
2. Use `node prototipo/testes/piloto-protagonista.cjs --jogo --hitboxes --elenco-rig --ia-elenco --ciclos` para as 12 técnicas ativas dos 30 NPCs nas oito direções. Filtre com `--npc=npc_thalindra` e `--ids=M05,M20`. Confira a preparação antes do primeiro pulso, inclusive a saída do projétil. Guarde as folhas de Library/Ciclos30 antes de mudar o disparo. Repita com `--complemento` para os relógios adicionais, campos, descargas e disparos ao sul. Use `--refazer` nos casos alterados, preservando o controle anterior. Nunca use uma folha de outra versão sem conferir o rumo, os tempos, o número de pulsos e os PV.
3. Simule a cada 50 ms. Acompanhe q.step até q.p.count, zonas, invocações e auras até expirarem. Registre separadamente barreiras sem prazo, que dependem de dano. Filme a cada 100 ms até pelo menos 1,4 s depois do último pulso. Nos efeitos persistentes além dessa janela, indique a aceleração de 5× quando amostrar a cada 500 ms. Um pulso mede a resolução da habilidade e pode curar ou proteger.
4. Examine o quadro anterior e posterior aos picos de oclusão do rosto, tronco e alvo. Compare a cena sem partículas com as duas composições. A diferença em uma janela de pixels inclui clarão de dano e movimento. Confirme visualmente antes de corrigir. Confira pulsos encadeados e áreas persistentes, que usam caminhos de desenho diferentes. Preserve silhueta, cor, profundidade, sinais hostis e o ponto de impacto. Mantenha a referência visual anterior durante o teste e audite por um segundo revisor.
5. Regressões importantes incluem M05 e J1 em S aos 600 ms, quando a cauda do tiro atravessava o rosto, M20 em NO sobre o número de dano, O18 em L aos 700 ms sobre o tronco, N6 em N aos 4,5 s sobre o herói e os pulsos de M10 e O23 sobre o alvo. Números ou nomes na borda do recorte exigem conferir a cena ampla antes de diagnosticar um corte de sprite.
6. Execute `node prototipo/testes/dupla/montar-ciclos.cjs` e `node prototipo/testes/estilos-gurd/capturar.cjs guarda --dupla --galeria --companhia --ciclos`. A duração varia por técnica e por direção. Navegue pelos índices reais de quadro do manifesto. Verifique duração, decodificação, último pulso e avanço quadro a quadro. Publique contagens de ciclos, pulsos e amostras, ressalvas da revisão visual e o estado da aprovação humana.

## Origem das animações da galeria

Para elenco.html, siga a seção Grade de campanha em prototipo/testes/SIMULACOES.md. Nunca publique as folhas civis de Cortes29 como marcha de campanha. Confira GrupoCampanha.draw, RigEmCampo e o rigKey efetivo em Oficina.paint com os atlas carregados. A prévia de ofícios compartilha o acabamento de campanha e deve ser identificada separadamente da rotina da cidade. Teste as oito direções de cada ação, examine uma pose extrema, a continuidade e a margem das ferramentas. Abrir os arquivos só comprova disponibilidade. Mantenha versões substituídas em prototipo/historico/npcs, fora da seleção da galeria atual. Preserve os comparativos ativos e a referência de arte.

### Porte e procedência

Use tools/aseprite/RACE_TRAITS_REFERENCE.md e HabitantesAnimados.porte. Compare o elenco no mesmo chão, câmera e recorte, incluindo marcha e trabalho. Meça a mediana da altura visível na faixa central por direção. Chifres, armas e gestos podem cruzar a faixa, portanto confira a imagem. Compare Peregrino com Renko, Brumdar com Dagna, Sael com os humanos e Zrix com Savra. Nos atlas especiais calibre a altura pintada antes de aplicar o porte. Após mudar escala, simule leve, pesado e técnica nos oito rumos e confira o contato do martelo ao norte.

Verifique a seleção de arte em Mundo.img, ArteHD e rig-em-campo.js. Confira as fontes efetivamente desenhadas por NPC em captura.json e as assinaturas em fontes.json. Recapture ao trocar a arte ou o código associado. Identifique vídeos gravados antes do ajuste de escala. Registre a revisão visual separada das medidas.

### Revisão individual dos 30, equipamentos e técnicas

Siga a seção “Regravação de equipamentos e ciclos por porte” em prototipo/testes/SIMULACOES.md. Comece por uma comparação na escala da grade e da caverna. Antes de substituir mídia, preserve a versão consultada e confira as fontes associadas à marcha, ofício e atlas especial. Grave de novo após mudar o porte, incluindo cada usuário da técnica alterada. Use --porte --refazer na captura de ciclos e --porte --publicar na montagem final. A pasta histórica de complementos não deve fornecer nem a preparação de disparo para sul. Os dois lados do comparativo devem compartilhar o mesmo tick, aparência e estatura. Explique que a comparação isola efeitos.

Para cada NPC leia as oito colunas L, NE, N, NO, O, SO, S, SE em quatro linhas. Preserve a janela inteira da grade (184 × 184), o equipamento (192 × 176) e o efeito (200 × 192). Cortes em miniaturas precisam ser confrontados com o quadro original, em especial cajados, boia e projéteis. Inspecione a região de maior alteração no rosto ou tronco entre as 12 técnicas de cada direção. Compare o mesmo instante antes e depois de ajustes e repita a seleção dos picos. Em personagens baixos verifique o apoio e as mãos. A proteção de explosões e impactos deve acompanhar o porte sem apagar a leitura no inimigo. Registre por NPC a pose inspecionada, riscos e sobreposições residuais.

Use as pranchas como amostras e o filme para continuidade. Separar o que foi visto do que foi medido. Abertura de arquivo não prova identidade, duração, pulso ou anatomia. Confira os 30 cartões, os 150 conjuntos, os 360 vídeos de técnica, os 2.880 saltos e os atalhos. Guarde o relatório individual em prototipo/evidencia/elenco-campo/revisao.md.

## Trabalho dos 30 companheiros na prévia de campanha

- Compare `prototipo/elenco.html?oficios=1&comparar=1` com o arquivo de referência em `historico/npcs/oficios-porte5`. Preserve a captura anterior antes de substituir uma versão. Cada par usa o mesmo quadro e período de HabitantesAnimados. Compare preparo, ação, contato e retorno nas oito direções, em especial 4, 8 e 12 de 24.
- No protótipo, use os módulos de ofício em `testes/dupla`. Em gestos-oficio, defina a trajetória local de cada mão antes da solução dos cotovelos. Em camadas-oficio, recorte tecido, punho e mão da própria folha, respeitando o pintor específico. Em ferramentas-oficio, fixe a peça à mão ou entre as palmas e respeite o plano dianteiro ou traseiro. Preserve retrato, roupa, altura e escala da marcha. Confira se o item não cobre o rosto e se o punho segue visível no perfil.
- Caso de regressão na vista sul nos quadros 4 e 12. A projeção axial encurtava o martelo de Gurd e Brumdar sobre o corpo e alinhava a vara do Sael à linha. Mantenha uma componente lateral pelo lado da mão direita, normalize a direção do cabo e confira o arco da vara também em N e nas diagonais. A prévia desses três usa o acabamento de campanha. Verifique a rotina civil separadamente.
- Rode o cenário de grade e a inspeção de galeria descritos em `prototipo/testes/SIMULACOES.md`. Confira hashes, articulações, margem do recorte, movimento e duração por ofício. Registre os quadros vistos separadamente. Uma folha diferente da referência não garante melhora visual.

### Proposta de peças individuais em lote

Use `--grade-campo --atlas27` conforme SIMULACOES.md. O jogo carrega atlas-elenco, atlas-bracos e atlas-pernas no index. A opção verifica o desenho em uso, sem injetar peças. A referência anterior está em historico/npcs/antes-atlas27. Para verificar a procedência compare os hashes em fontes.json, o porte, a altura central e a folha de origem por ID. Compare a grade em `elenco.html?atlas27=1&comparar=1` com os mesmos instantes e o mesmo recorte de 184 px em ambos os lados.

Revise os painéis traseiros em N, NE e NO, na marcha 4/16 e no ofício 4/8/12/20. Em Mella, o painel rígido cobria o laço do avental. Em Zrix, apagava a dobra diagonal da capa. Preserve o pintor dorsal da roupa específica quando houver sobreposição desse tipo e confira também Orlan e Gruta. Verifique se o recorte da prancha comporta o cajado inteiro. Uma revisão da prévia não cobre a partida nem autoriza substituir os vídeos de luta.

### Integração no protótipo e comparação de combate

1. Abra a partida sem parâmetro. Garanta que a cidade, o retrato de trabalho e a campanha consomem o traje próprio. Na campanha confira o campo atlasIndividual de costume e na cidade o de opt. O vendedor da caverna também pode aparecer como aliado. Identifique o ator pela rota e pelo ID antes de concluir que falta um atlas.
2. Alaric, Sylveth e Liora partem da base equipada. Aplique as peças à base deles apenas para a roupa inicial. Ao trocar a armadura, mantenha o traje escolhido e o retrato. Confira marcha e trabalho contra todos os 432 arquivos da proposta antes de renovar a grade padrão. Preserve Gurd, Brumdar e Sael.
3. Execute os comandos de combate em SIMULACOES.md. Compare o instante e o dano do ataque leve e pesado, arma, direção e inimigo. Para as 12 técnicas, use os quadros da câmera com os efeitos já revisados nos dois lados. O antes é a coluna direita de CiclosPorte. Confira os tempos, PV e pulsos da gravação anterior antes de juntar cada par. Não confunda uma técnica de proteção sem dano com uma falha de ativação.
4. Confira na galeria a troca de NPC, cada técnica e os oito atalhos de direção. A seleção de uma habilidade isolada testa execução e duração. A escolha livre da IA e as demais combinações de equipamento exigem cenários próprios. Registre separadamente amostra visual e contagens automáticas.

### Troca e retirada de armadura no elenco

- Em Savra, compare N, NE e NO nos quadros de marcha 4 e 16 e no trabalho. O desenho vertical da folha original fica sob o painel de escamas. Preserve o painel dorsal nativo como em Mella e Zrix. Confira a cauda e a crista separadamente, inclusive durante o ataque.
- Use o cenário de equipamentos em SIMULACOES.md. Filme o traje original, pesada, média, leve e arcana e volte ao traje original. Verifique cinco IDs distintos. Se o traje inicial já for couro leve ou aço pesado, use couro reforçado ou pedra negra na prova correspondente. Confira o ID do atlas ao vestir e retirar, a variante, a arma, o escudo e o retrato. A seleção da armadura deve prevalecer sobre o desenho do traje inicial.
- Mantenha escala, fase da marcha e instante do golpe na repetição final. Compare os 32 quadros de cada rumo com os da entrada, antes da compressão. Verifique as bordas do recorte na câmera, inclusive a ponta iluminada da lança de Savra nos perfis com túnica arcana (janela de 256 × 240, margem de três pixels). Confira o vídeo codificado e os atalhos nas duas galerias. Preserve a gravação anterior fora da pasta publicada.

### Conferência conjunta dos 30

Use o cenário de panorama em prototipo/testes/SIMULACOES.md. Compare a grade completa com a seleção de 27 nas mesmas fases e confirme que o trio está na grade completa. Preserve o porte em relação ao chão. A altura central inclui armas acima da cabeça, como nos martelos de Nimble, Tovin e Gurd ao norte. Confira a cabeça sem usar a ponta da arma como referência.

- Compare marcha 4 e 16, ofício 12 e as fases vizinhas. Em Nymirian ao sul, eleve as duas mãos e confira se ainda há dedos azuis impressos no quadril. Separe a faixa do cinto da barra bordada.
- Em Sael confira a continuidade da linha até a boia em L 20–22, SO 18–19 e NE 19, inclusive na menor escala. Um ponto de apoio válido em cada ponta não garante uma linha visível.
- Em Gurd e Brumdar acompanhe a segunda elevação do martelo quadro a quadro de 9 a 15 em S e SE. Confira a ordem de mão, cabo e peito, o punho na frente do cabo e os dois contatos aos 335 e 595 ms. Preserve os tempos de jogo.
- Compare os eventos de leve, pesado e técnica por ID e rumo com a câmera completa. Diferencie a técnica escolhida pela IA da matriz das 12. Revise cortes na gravação original antes de atribuir uma falha à sprite. Registre em separado os quadros vistos, as medições e a aprovação do jogador.

### Repetir as 12 técnicas do elenco atual

Para a galeria completa use o [cenário dos 2.880 ciclos](../../../prototipo/testes/SIMULACOES.md#ciclos-dos-30-com-as-sprites-atuais). A seleção de 27 continua disponível para estudar mudanças de desenho. A aba Habilidades usa uma única fonte para todos, inclusive Sael, Gurd e Brumdar. Nos dois lados do vídeo o personagem, a escala e o instante são atuais. A esquerda desliga a proteção visual dos efeitos aliados. A direita mantém a composição do jogo.

1. Preserve as capturas anteriores. Use --revisao30 --ciclos --refazer para gerar uma rodada nova. Abra o jogo padrão. Verifique os 27 atlas individuais e confira a arte própria do trio. Isole uma habilidade por recarga e mantenha um inimigo da simulação. A reação do kobold é adiada. Não atribua ao cenário a validação de decisões livres da IA.
2. Verifique ativação, último pulso, expiração, PV e todos os instantes contra a versão anterior de cada NPC. Confira o preparo de N2 e N4, as técnicas de suporte sem dano e a transição para 5×. Conte separadamente passos de simulação, amostras gravadas e imagens que alguém examinou.
3. Ordene os picos de alteração do aliado, tronco, protagonista e inimigo. As janelas de 17 × 17 servem para triagem. Inspecione quadros vizinhos e o vídeo no tamanho da câmera. No gelo M03 e na onda J2 confira o rosto do alvo a oeste e ao sul. O interior da magia precisa deixar a reação legível sem apagar a silhueta externa do efeito. Confira também A3 no peito de Hess e O20 e O21 junto ao protagonista.
4. Após uma correção, regrave todos os usuários das técnicas afetadas nas oito direções. Publique só depois de completar os 360 arquivos e validar as séries. Nas duas galerias confira o caminho real do MP4, o manifesto associado e os oito saltos, inclusive no trio. Na página detalhada confira também último pulso, destaque e passo de quadro.

## Preservar a referência v1 dos 30 NPCs

1. Na raiz, execute `node prototipo/testes/dupla/referencia30.cjs`. Exija a cópia histórica e as fontes, folhas e vídeos atuais íntegros. Se houver diferença, registre os caminhos antes de editar. Nunca use `--criar` para resolver divergências.
2. Depois de alterar uma pose, rode `node prototipo/testes/piloto-protagonista.cjs --jogo --hitboxes --elenco-rig --ia-elenco --grade-campo --conferir-v1`. Confira 480 folhas de 24 quadros, incluindo os três personagens com arte própria. Uma seleção de 27 só cobre 432 folhas. Preserve os arquivos candidatos em Library/GradeCampo até comparar com a mesma direção e fase da v1.
3. Compare as alturas na mesma linha dos pés e zoom. Confira rosto, cabelo, chifres, mangas, mãos, arma, costas e oclusões. Para ataques, equipamento e poderes, compare novas gravações com os MP4 históricos por direção, incluindo preparo, contato e recuperação. A igualdade das folhas civis não cobre combate.
4. Uma alteração intencional exige revisão lado a lado e aprovação explícita antes de promover outra versão. Preserve a v1 e seu hash. Se faltar o histórico, registre a verificação como pendente e recupere a cópia original.
