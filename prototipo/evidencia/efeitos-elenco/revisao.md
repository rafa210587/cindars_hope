# Sprites e habilidades dos 29 aliados

Abrir `../../personagens.html?efeitos=npc_thalindra`. Em cada vídeo, o lado esquerdo mostra a captura anterior e o direito a revisão. A ordem é L, NE, N, NO, O, SO, S, SE. Oito trechos de 1,44 s, com 24 quadros por trecho. A prancha ao lado de cada vídeo traz as técnicas por linha e os rumos por coluna. Hess mantém a comparação anterior do Prisma.

## O que mudou

- Os três revisores compararam os 29 originais e as poses de combate nas oito direções. Não encontraram recorte anatômico inequívoco que justificasse redesenhar o PNG. A revisão preservou a arte, as proporções e as cores.
- A máscara da cabeça recupera a cena visível depois da ordenação dos atores e antes das partículas. Ela acompanha a técnica ativa e mantém a precedência de um inimigo à frente. A contagem da máscara inclui mãos e armas.
- Dagna e Brumdar ganharam espaço na saída de P1. Sael e Nymiriano receberam o ajuste de E1. O brilho ainda pode tocar a borda do arco.
- A Fagulha de Mella e Tibbet ao sul parte à esquerda do avental e converge no alvo. O Vórtice de Thalindra tem o centro aberto e braços mais finos. O efeito ainda cruza a área da luta.
- No bloqueio do herói com aliado, o selo azul desce até a base da guarda. A revisão de Alaric e Gurd confirmou o rosto livre do selo. A borda dourada de A1 também passou a nascer aberta para não subir pelos olhos.

## Como conferir

1. `node prototipo/testes/auditar-articulados.cjs` antes e depois produziu a mesma saída. `node prototipo/testes/simular-tecnicas-caverna.cjs` registrou 2.880 cenários sem falhas e 1.312 decisões incluindo Hess. `node prototipo/testes/simular-aliados.cjs` registrou 360 ativações, 30 recargas e 30 posturas.
2. Com o estado anterior guardado em `Library/Efeitos29/antes`, usar `node prototipo/testes/piloto-protagonista.cjs --jogo --hitboxes --elenco-rig --ia-elenco --somente-tecnica --npc=npc_alaric,npc_savra` e repetir pelos IDs em ia.csv. No duelo, o batedor kobold tem 200 PV e o aliado usa a própria arma. Nos 232 pares o montador compara a escolha, ativação, PV, dano, pontos de arma e direção. A câmera é estabilizada antes do primeiro trecho. Consulte ia.csv.
3. Trocar `--somente-tecnica` por `--amostrar-efeitos --refazer` para isolar as 12 habilidades ativas por personagem. Usar alvo a 29 px, herói com 10 PV e 10 de energia, arma desgastada e demais técnicas em recarga. N1 prepara o eco para N2 e N4. Foram validados 2.784 lançamentos, com o mesmo rumo pedido, retrato e captura aos 200 ms. Consulte amostras.csv.
4. `node prototipo/testes/dupla/montar-efeitos.cjs` exporta as pranchas e os filmes. `node prototipo/testes/dupla/montar-ia.cjs` atualiza os vídeos de decisão. `node prototipo/testes/estilos-gurd/capturar.cjs guarda --dupla --galeria --companhia --efeitos` verificou 30 vídeos incluindo Hess, 240 saltos, avanço e retorno de quadro e quatro atalhos.
5. `node --test prototipo/testes/elenco.test.cjs prototipo/testes/auras27.test.cjs prototipo/testes/escolas-aliados.test.cjs prototipo/testes/grimorio.test.cjs prototipo/testes/grupo-campanha.test.cjs prototipo/testes/pares-campanha.test.cjs` passou nos 78 testes existentes.

## Alcance da evidência

A inspeção visual incluiu originais, poses de ativação e sequências dos casos sinalizados. A câmera é do protótipo jogável na caverna. Apenas a escolha espontânea da IA tem o trecho completo filmado. Uma amostra aos 200 ms pode anteceder um impacto ou pulso posterior. As verificações automáticas de pose, máscara e tempo não garantem ausência de toda sobreposição em movimento. Aprovação humana pendente. Unity fora do escopo.
