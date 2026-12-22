# Aprovação por personagem e por movimento

## Antes de alterar a arte

1. Abra o atlas original, a melhor versão aprovada pelo usuário e o personagem em jogo. Anote o caminho efetivamente carregado pela cidade, pela campanha e pela galeria. Preserve os arquivos de entrada e as capturas. Não use a última tentativa como referência se ela foi rejeitada.
2. Compare no mesmo chão, câmera, zoom, escala, luz, fase, direção e equipamento. Alinhe pelos pés. Não mude o tamanho só de uma coluna para compensar perda de detalhe. Guarde uma imagem sem perdas no tamanho de jogo e uma ampliação inteira com vizinho mais próximo. Confira ainda o vídeo final já codificado no HTML.
3. Registre altura total, caixa da cabeça, proporção cabeça/corpo, distância entre os olhos visíveis, largura de ombros, extensão da roupa e tamanho das botas. Compare silhueta, contraste, paleta e detalhes identificadores. Use o desenho de cada raça como referência. Não aplique um limite universal de tamanho de cabeça.
4. Prefira mover os recortes originais, alterando pivôs, máscaras e profundidade. Preserve o detalhe de origem até a composição final. Evite reduzir e reampliar atlas, substituir tecido por preenchimento liso, trocar mãos ou botas entre raças, esticar peças, apagar acessórios ou perder fios do cabelo. Formas de teste servem apenas para diagnosticar a pose.

| Referência | Sinais de regressão que bloqueiam a aprovação |
| --- | --- |
| Sael | Rosto encolhido, olhos sem leitura, chifres e orelhas cortados, casaco sem gola, pregas, bainha ou fivela, botas simplificadas, cauda desconectada ou rede na mão do arco. |
| Brumdar e outros anões | Cabeça pequena para o corpo compacto, barba encurtada, tranças perdidas, botas genéricas, metal liso, desaparecimento dos rebites, couro e braços descobertos da referência. Preserve as particularidades de cada anão. |
| Gurd | Perda de massa muscular, olhar baixo, pescoço que salta, ombro recortado, dedos desconectados do cabo ou punho aparecendo nas costas. |
| Protagonista | Manga sem volume, cotovelo aberto, punho livre rígido, alteração do porte ou perda de definição ao equipar. |

## Revisão independente de anatomia

Use o agente somente leitura `pixel-art-scene-reviewer` quando disponível e autorizado. Envie o atlas, os dois vídeos sincronizados, log de poses, arma, direção e relógio. Peça primeiro uma leitura independente do movimento. Exija evidências por personagem, lado anatômico, ação, direção, fase e quadro. Se o agente estiver indisponível, registre a limitação e faça revisão quadro a quadro sem alegar validação independente.

- Assista em velocidade normal, em câmera lenta e por quadros nas oito vistas. Compare repouso, antecipação, impulso, contato, extensão, retorno e costura do ciclo. Confira pés plantados, apoio do peso, bacia, coluna, pescoço, clavícula, cotovelo, punho, orientação dos dedos e ferramenta.
- Meça comprimentos e alcance em coordenadas locais. Teste a ordem lateral e o avanço de cada mão, o sentido da dobra, a distância entre punhos e o eixo projetado do cabo. Uma distância constante pode coexistir com braços cruzados ou travados.
- Confira no desenho final a ordem de manga, antebraço, escudo, cabo e dedos. Uma mão oculta pelo peito pode estar correta. Uma mão sobre as costas segurando um cabo que passa pela frente reprova. A mudança de profundidade do ombro não deve trocar o braço inteiro de camada. Verifique também a continuidade entre quadros e a saída da arma do outro lado do corpo.
- Reproduza o caso do Gurd ao norte, leve 10→11 e 20→21, pesado 25→26 e 39→40, índices a partir de zero por golpe. Em nordeste confira os 68 quadros e a extensão do pesado. Em noroeste confira a separação entre punho e manga. Revise a mão livre do herói no leve sudoeste, quadro 10. Preserve essas reproduções ao ampliar a suíte.

## Publicação

Registre separadamente fidelidade, anatomia, simulação e inspeção do arquivo final, com PASS, FAIL ou PENDENTE. A primeira perda visual interrompe a propagação para novos NPCs. Volte à peça aprovada, corrija a causa e repita o caso e as oito direções afetadas. Publique tentativas para avaliação somente com rótulo de estudo. Atualize os links no HTML e abra cada vídeo pelo seletor. Se a versão anterior for melhor, preserve-a. A aprovação artística final cabe ao usuário.

## Verificar o corpo inteiro na galeria

Teste rosto, roupa e pernas de modo independente. Um rosto idêntico não aprova um tronco simplificado. Preserve a qualidade dos ombros, braços, cotovelos e mãos em movimento e faça a revisão anatômica desses elementos na composição final. Para Sael e Brumdar, use o original de cada vista em ElencoArticulado.companion, inclusive native e portrait. Mude alvos, profundidade e encaixe antes de redesenhar peças. Mantenha a cabeça maior e a silhueta baixa dos anões. Registre e explique qualquer diferença de pixels. Uma mudança de arte intencional exige nova aprovação visual.

Na raiz, depois dos simuladores, reproduza o estudo com os comandos abaixo. Para outro NPC, amplie as tabelas de atores, os testes de identidade, os kits e a galeria antes de anunciar cobertura.

~~~powershell
foreach ($acao in 'andar','trabalho','luta','guarda') {
  node prototipo/testes/estilos-gurd/capturar.cjs $acao --dupla --npcs
}
node prototipo/testes/dupla/montar-npcs.cjs andar trabalho luta guarda
node prototipo/testes/estilos-gurd/capturar.cjs guarda todos --dupla --npcs --catalogo
node prototipo/testes/dupla/validar-npcs.cjs
node prototipo/testes/estilos-gurd/capturar.cjs guarda --dupla --npcs --fidelidade
node prototipo/testes/estilos-gurd/capturar.cjs guarda --dupla --npcs --quadros
node prototipo/testes/estilos-gurd/capturar.cjs guarda --dupla --galeria
~~~

A prova por camada compara pixels RGBA dos recortes a 3× descontando a translação. Ela não avalia posição relativa, sobreposições nem realismo do gesto. Abra prototipo/personagens.html e compare a composição completa. Em Sael ou Brumdar, use “Comparar os corpos” para ler os oito PNGs sem perdas. Em Gurd, confira “Lutar” nas vistas N e NE. Preserve o vídeo anterior ao recapturar. Para novos personagens, registre as chaves de movimento em lista e os arquivos em prototipo/evidencia/dupla, sem depender de rede ou anexos do chat.
