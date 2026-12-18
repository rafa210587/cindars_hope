# Estúdio de Rotas · Vale dos Ventos

O [guia](guia.md) explica como jogar e criar outra aventura. O projeto [vale.json](vale.json) usa o esquema 11. A CLI e a aba Rotas aéreas do Estúdio compartilham o mesmo gerador. O formato 10 continua disponível para as campanhas baseadas no protótipo. O formato 11 não usa as cenas, os diálogos, os catálogos de itens ou o sistema de missões de Cindar.

## Integração

- motor.js valida e executa a sequência de ilhas, entregas, economia, giro simultâneo dos moinhos, decisões, voos e desfechos. Usa a busca de caminhos de ../grade.js e a função de histórico de ../lab/estudio/arquivo.js. O histórico reproduz comandos conforme o hash da campanha.
- ../formato.js compartilha a verificação estrutural do JSON com ../nativo/projeto.js. O empacotador usa as funções de pose do piloto e o [manequim da engine](../manequim.md). O manifesto enumera os módulos. A renderização de ilhas, o elenco, a música e o voo são locais. A câmera mantém os vetores (46,24) e (−46,24) antes do zoom e âncora nos pés. Este jogo não tem cenas de interior.
- Em Elenco, a tabela medidas é opcional. O ID player representa a protagonista e os demais IDs correspondem aos destinatários. Para Brumdar, importe no editor uma tabela com npc_brumdar e use Exportar este ID para retornar os cinco campos ao ateliê. O corpo externo aparece com textura genérica. O desenho específico do protótipo fica a cargo da sessão do jogo original.
- Publicação Windows opcional com ../lab/estudio/windows/compilar.ps1 para cada HTML usando caminhos absolutos. Os lançadores locais são independentes, sem assinatura, e usam Edge ou Chrome.

## Reprodução a partir da raiz do repositório

~~~powershell
$dir = Join-Path $env:TEMP 'Rotas-novo'
node prototipo/engine/nativo/construir.cjs $dir prototipo/engine/ventos/vale.json
node prototipo/engine/ventos/navegador.cjs "$dir/index.html" rede
node prototipo/engine/ventos/navegador.cjs "$dir/index.html" casa
node prototipo/engine/ventos/navegador.cjs "$dir/index.html" mobile
node prototipo/engine/ventos/navegador.cjs "$dir/editor.html" editor
node --test prototipo/engine/ventos/*.test.cjs prototipo/engine/manequim.test.cjs prototipo/testes/elenco.test.cjs prototipo/testes/habitantes.test.cjs prototipo/testes/corpos-mundo.test.cjs prototipo/testes/prontidao-companheiros.test.cjs prototipo/testes/arsenal-visual.test.cjs prototipo/engine/nativo/*.test.cjs prototipo/engine/lab/estudio/*.test.cjs prototipo/engine/lab/estudio/classico/*.test.cjs prototipo/engine/lab/*.test.cjs prototipo/testes/engine.test.cjs
~~~

## Evidência

202 testes passaram no conjunto acima. A campanha publicada chegou a [Um céu de janelas](evidencia/final-rede.png) em 29 interações e [A ilha que criou raízes](evidencia/final-casa.png) em 26. Nos dois percursos, a automação usou o botão de navegação do próprio jogo, efetuou escolhas e reabriu a partida na segunda ilha. Houve um [voo completo](evidencia/voo.png) e uso da opção de pular nos outros. O caminho por toque em [390 × 844](evidencia/ilha-mobile.png) foi até a primeira entrega da mala no correio, sem assistência do botão. Áudio silenciado nos testes Chrome.

O [editor](evidencia/editor.png) abriu uma nova campanha, adicionou uma ilha, mudou seu nome, desfez e refez a alteração, testou e exportou o HTML de três ilhas e o iniciou no Chrome. A [aba Elenco](evidencia/elenco.png) leu e devolveu o exemplo de Brumdar sem perda. As cinco medidas foram inspecionadas em [80%](evidencia/medidas-80.png) e [140%](evidencia/medidas-140.png) numa direção em movimento. A avaliação de movimento e os testes de sockets constam no documento do manequim. Sem validação de todo o elenco por inspeção humana. Sem migração das demais sessões, testes em celular físico ou aprovação da Unity.


## Criador de personagens de Rotas

Acesse editor.html#elenco. A seção Elenco do guia explica os controles e o intercâmbio. O projeto conserva elenco por ID e medidas separadas para o adaptador do manequim. O arquivo portátil versão 1 contém tipo personagem, visual e medidas. A importação cria uma cópia sem comandos, carta ou ligação com a campanha anterior. O atlas em rostos.js é produzido no navegador para cada visual e reutilizado entre quadros. O limite é de 48 atlas. As opções estão em personagens.js. Projetos V11 sem elenco recebem os modelos ao abrir no editor. A partida usa uma assinatura sem elenco nem medidas e reconhece a chave antiga com as medidas originais.

Para repetir o ensaio no Chrome, execute na raiz com os caminhos publicados.

```powershell
node prototipo/engine/ventos/navegador.cjs CAMINHO/editor.html criador
node prototipo/engine/ventos/navegador.cjs CAMINHO/index.html rostos
```

O primeiro ensaio duplica a protagonista, cria Lia, exporta e importa em outro projeto, aplica o visual, insere uma destinatária, salva, reabre e executa a publicação. Veja evidencia/criador.png e evidencia/elenco-publicado.png. O segundo verifica as piscadas e gera evidencia/rostos.png. Os testes de contrato e compatibilidade ficam em personagens.test.cjs.

## Estúdio 20 · autoria e validação da reconstrução

Extensão web da spec_vale_dos_ventos_independente aprovada na sessão. O formato base continua em 11 por compatibilidade. O estúdio e o manifesto identificam a geração 20. O construtor usa o novo projeto quando chamado com vale20.json. A fonte vale.json é conservada como referência de regressão. O editor embutido que abrir sem argumento usa vale20.json. Nenhum carregador de outro jogo foi alterado.

| Etapa | Escopo comprovado | Arquivos principais |
| --- | --- | --- |
| 12 | Projeto vazio, rascunho, redimensionamento, semente, planta e coordenadas | mapas20.js, editor.js |
| 13 e 14 | Fachadas, peças, árvores, bioma, atmosfera e partículas por ID | mundo20.js, paisagem.js |
| 15 | Ajuste das 15 juntas do Piloto, clipes, disparos e peças pixeladas | poses20.js, vista.js |
| 16 e 17 | Inventário, fontes, comércio, tempo, missões, diálogos, condições e efeitos | regras20.js, motor.js |
| 18 | Sequência interativa, ações e percurso de voo com física e pontuação | regras20.js, voo20.js, voo.js |
| 19 | Interface parametrizada, câmera, composição e efeitos de áudio | painel20.js, musica.js, jogar.js |
| 20 | Editor autônomo, recriação por formulários e publicação local | publicar.cjs, recriar20.cjs, vale20.json, rotas.js |

Para reproduzir em uma pasta de trabalho nova fora do protótipo, execute a partir de prototipo/engine/ventos. O modo recriar grava recriado.json, publicado.html e autoria.json ao lado da página vazia. O navegador deve ser Chrome ou Edge. Para compilar no Windows, use o compilador local em ../lab/estudio/windows/compilar.ps1.

```powershell
node -e "require('fs').writeFileSync(process.argv[1],require('./publicar.cjs').estudio(null))" PASTA/vazio.html
node navegador.cjs PASTA/vazio.html recriar
node ../nativo/construir.cjs NOVA_PASTA PASTA/recriado.json
node navegador.cjs NOVA_PASTA/editor.html modulos
node navegador.cjs NOVA_PASTA/editor.html editor
node navegador.cjs NOVA_PASTA/editor.html criador
node navegador.cjs NOVA_PASTA/index.html rede
node navegador.cjs NOVA_PASTA/index.html casa
node navegador.cjs NOVA_PASTA/index.html mobile
node navegador.cjs NOVA_PASTA/index.html rostos
```

Resultado web em 17/12/2026. O robô leu a referência no lado do teste. A página abriu com ModeloRotas nulo e recebeu 683 comandos sobre controles de autoria, sem abrir, importar ou injetar o projeto anterior. Os campos originais serializados coincidiram, inclusive cinco plantas, 43 peças e quatro perfis. As ferramentas de ambiente, peça, pose, economia, som e voo materializaram os padrões do Estúdio. O HTML publicado pelo navegador, o editor vazio e o JSON coincidiram por SHA-256 com os distribuídos. Os dois finais, a retomada, a edição entre projetos, a importação do rascunho, a pista de voo e o experimento com senha e recompensa passaram em Chrome. A suíte Node indicada neste README passou em 228 de 228, sem testes ignorados. Veja evidencia/20-vazio.png, 20-ilha-0.png a 20-ilha-4.png, 20-ossos.png, 20-voo.png, 20-inverno.png, 20-diario.png e final-*.png. Os 13 arquivos do ZIP foram conferidos e os executáveis passaram na verificação dos HTMLs incorporados.

Limites. A ferramenta usa as famílias de arte, a hierarquia de juntas, os tipos de ação e os componentes de interface disponíveis na engine. A campanha continua no gênero de rotas aéreas. A criação de novas primitivas de renderização, física ou comportamento requer extensão em código. A validação não garante que toda combinação de requisitos criada pelo autor seja solucionável. Não houve confirmação humana, teste de som audível, abertura gráfica dos lançadores ou toque em aparelho real. Sem mudança de status global ou ativação de outras sessões.

Unity validation: NOT RUN
Reason: escopo web autônomo
Command attempted: nenhum comando Unity
Residual risk: Unity compile not validated locally

## Estúdio 30 · provas de autoria no navegador

[Guia de uso](guia30.md) · [Galeria em execução](evidencia/30-galeria.png) · [Projetos e registros](provas30/)

A versão do editor é 30. O formato de Rotas permanece 11 e aceita módulos opcionais. Os projetos anteriores continuam disponíveis.

| Versão | Ferramenta | Implementação |
|---|---|---|
| 21 | Pintura, recorte, paleta, camadas e quadros | artes30.js |
| 22 | Lote, telhado, planta, andares, móveis e circulação | casas30.js |
| 23 | Hierarquia, limites, encaixes e cinemática inversa de dois segmentos | artes30.js |
| 24 | Chaves de movimento, curvas, transições e eventos | artes30.js |
| 25 | Telas, arraste, barras, atalhos e vínculos | telas30.js |
| 26 | Fluxos, condições, variáveis e efeitos | blocos30.js |
| 27 | Receitas editáveis para cultivo, combate, pesca, coleta, fabricação, construção, comércio, amizade e fome | blocos30.js |
| 28 | Colisores na grade, áreas e pista de projéteis com obstáculos e gravidade | fisica30.js |
| 29 | Cópias, vínculos, variantes, revisão e intercâmbio | biblioteca30.js |
| 30 | Três projetos, galeria e ensaios | provas30.cjs, ensaios30.cjs, galeria30.cjs |

A automação de autoria opera os controles do editor vazio. Usa o mapa, a posição das peças, as escolhas e os textos de vale.json como referência e os desenhos de planos30.json como entradas do pincel de matriz. Não carrega um modelo de campanha nem importa um projeto nas provas. O terreno, a música sintetizada e as mecânicas disponíveis pertencem à engine. Os arquivos de autoria registram seletores, valores e índices. Os desenhos podem ser vistos e alterados em Sprites. O jogo livre admite um mapa. Os blocos têm operações predefinidas e rejeitam ciclos. A física de projéteis ocorre em uma pista própria.

Para repetir, execute em ventos com uma pasta nova fora do protótipo. Use um perfil isolado em cada ensaio. A CLI de navegador requer Chrome ou Edge.

```powershell
node publicar.cjs C:/Temp/Estudio30Teste provas30/vale.json
foreach ($id in 'vale','campo','cabana') { node navegador.cjs C:/Temp/Estudio30Teste/vazio.html $id }
foreach ($fim in 'rede','casa','mobile') { node navegador.cjs C:/Temp/Estudio30Teste/vale.html $fim }
node navegador.cjs C:/Temp/Estudio30Teste/campo.html jogar-campo
node navegador.cjs C:/Temp/Estudio30Teste/cabana.html jogar-cabana
node navegador.cjs C:/Temp/Estudio30Teste/cabana.html mobile30
```

A pasta acima serve para repetir a autoria. Para conferir a distribuição extraída, execute navegador.cjs com o index.html da galeria e o argumento galeria30.

### Validação de 17/12/2026

- 252 testes Node passaram na suíte indicada acima, sem exclusões. Também passaram os ensaios editor, criador e modulos com a base do Estúdio 20.
- Vale dos Ventos teve 823 operações, 5 ilhas, 43 peças e 13 sprites. Dois percursos de 26 e 29 ações chegaram aos finais. Testados voo e acesso ao correio com toque emulado.
- A última semente teve 315 operações e 11 fluxos. Testados bloqueio inicial, plantio, rega, descanso, colheita, geodo, combate, recarga e final.
- Cindar’s Hope teve 288 operações e 13 fluxos. Recorte da fazenda de Dornécia com cabana, cama, fogão, cultivo, conversa e pesca. Testados circulação, saída e retomada em desktop e com toque emulado. A fidelidade integral à região do jogo de origem continua fora desta prova.
- A galeria abriu os três editores, que republicaram HTMLs idênticos aos originais. O ensaio transferiu uma variante da fera para outro projeto, vinculou a peça e atualizou a revisão. Os sete executáveis passaram pela verificação do HTML incorporado. As partidas foram testadas em navegador. O ZIP foi conferido por SHA-256 de cada uma das 34 entradas.
- Alterações isoladas da adoção por outras sessões. Nenhuma integração com Unity executada.

```text
Unity validation: NOT RUN
Reason: Entrega web e empacotamento para Windows
Command attempted: nenhum
Residual risk: Unity compile not validated locally
```

## Estúdio 50 · 17/12/2026

Veja [guia de autoria e jogo](guia50.md) e [resultado das quatro provas](RELATORIO50.md). Reconstrução parcial, independência e aventura original aprovadas, equivalência reprovada. Os JSON em provas50 são exportações dos controles do editor. Para montar a galeria após gerar os dois projetos no navegador e a gravação escolha.json, execute nesta pasta `node distribuir50.cjs <destino-novo> <pasta-das-exportacoes>`. Não há ativação para outras sessões.

## Estúdio 51 · rodada de equivalência

[Guia](guia51.md) e [resultado das quatro provas](RELATORIO51.md). A opção de projeção frontal foi autorizada para a cópia. Os demais projetos mantêm a projeção isométrica por padrão. O publicador expõe estudio(null) para o editor vazio e guiado() para a montagem orientada. Materiais de autoria em materiais51, projetos e registros em provas51. Para empacotar após a execução do navegador, use `node distribuir51.cjs <destino-novo> <pasta-com-exportacoes-e-escolha.json>` na pasta ventos. A recuperação parcial v2 não substitui o save original. A equivalência integral segue aberta.

## Estúdio 52 · expedição e torneio

O roteiro do editor carrega 101 plantas em materiais51/Andares e as folhas de criaturas. O modo mina52 verifica o retorno após importar a partida web. Para conferir a coleção, execute `node --test expedicao52.test.cjs` a partir desta pasta. O teste de campanha em referencia50.test.cjs usa a variável CINDAR50_JSON com o caminho absoluto de provas51/cindar50.json. Guia e relatório continuam nos mesmos caminhos.

## Estúdio 53 · planta, interiores, relógio e combate

[Guia da edição](guia51.md) · [Critérios, resultados e limites](RELATORIO51.md). O roteiro usa materiais51 e a montagem pelos controles de provas51.cjs. Os projetos exportados e seus registros de autoria estão em provas51. O teste relogio53.test.cjs verifica o relógio, a migração, as estações e os cliques da mina.
