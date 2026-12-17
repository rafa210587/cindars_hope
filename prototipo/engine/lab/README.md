# Vaalara Estúdio · laboratório web

O laboratório é independente do jogo principal. A versão 0.1 continua em ../index.html. Abra index.html para editar ou gere um HTML portátil para distribuir um jogo. Não é necessário iniciar o servidor do RPG.

## Criar e jogar

1. Em **Mapa**, escolha um modelo no fim da paleta ou use **Novo** para abrir uma vila com as peças essenciais. Nomeie o projeto. Selecione uma das três regiões, escolha uma peça e pinte o piso. A porta da casa se move junto com o início da sala. A peça Chão apaga itens comuns. Para mover uma peça única, selecione-a na paleta e clique no destino.
2. Em **História**, edite o morador, os dois pontos de rotina alternados por dia, os diálogos e a sequência de missões. O jogador precisa conversar para concluir cada etapa. Os eventos são automáticos e pagam uma vez. Há até 12 de cada.
3. Em **Regras**, configure custos, vida, recursos iniciais, cultivo e combate. **Efeitos** controla o intervalo e o ritmo dos quadros existentes, a iluminação, o som sintetizado e as partículas.
4. Clique em **Jogar**. Caminhe clicando no mapa ou use um atalho à direita. As ações da horta e da galinha aparecem ao chegar perto. Dormir recupera vida e mana, avança o dia, renova recursos e inimigos. Chove a cada terceiro dia. A galinha alimentada rende uma venda ao amanhecer.
5. **Salvar** guarda a sequência de ações da partida no navegador. **Continuar** a reproduz para a mesma configuração de projeto. Alterar o projeto muda a chave. **Editar** encerra o teste. **Salvar JSON** guarda o projeto, incluindo mapas incompletos. **Abrir** aceita o formato 2. O rascunho automático é único por origem e depende de armazenamento local. Guarde o JSON antes de trocar de modelo.
6. No HTML portátil, **Exportar jogo** empacota a aventura em outro HTML autônomo. Quem o abrir inicia a partida. Os dados de personagem em andamento ficam no navegador e não acompanham o arquivo.

## Dois percursos

- **O pomar do vale** — obtenha duas frutas, fale com Caio, visite a horta, plante, regue, durma, colha e procure Caio novamente.
- **A guarda de Âmbar** — viaje ao desfiladeiro, recolha minério, forje e equipe a espada, volte e fale com Breno. Enfrente uma criatura no desfiladeiro, use magia e ataque, retorne a Breno.

## Catálogo de módulos

| Módulo | Entrada e responsabilidade |
| --- | --- |
| ../grade.js | buscar calcula caminhos. É a dependência já compartilhada com a versão 0.1 e o RPG web. |
| mundo.js | validar, pintar, iniciar, mapa, rota, passo, interagir e acao coordenam três mapas e as transições. |
| sistemas.js | iniciar e acao controlam mochila, loja, receita, cultivo, clima, galinha e combate por turnos. |
| narrativa.js | iniciar, interagir e avaliar controlam rotina, afinidade, condições e recompensas. |
| efeitos.js | quadro, ativar, tocar e desenhar controlam o atlas do herói, som e luz. |
| modelos.js | Dois projetos de exemplo com dados separados. |
| cena.js | Projeção, ordenação por pés, transparência, seleção de peças e desenho. |
| app.js | Editor, reprodução, histórico da sessão, save local e exportação. |
| empacotar.cjs | Incorpora folhas, imagens, scripts e estilos. Exige arquivo novo. |

Referências visuais locais em Assets/_Game/Art/Generated/World, Assets/_Game/Resources/EnemySprites e prototipo/arte. A grade externa usa vetores (46,24) e (-46,24), câmera elevada e personagem de 59 px. A casa mostra frente e lado esquerdo. O interior tem passo horizontal de 72 px, vertical de 48 px e frente aberta.

## Reproduzir a validação

Na raiz do projeto, em PowerShell com Node e Chrome ou Edge instalados, use um caminho de saída novo.

~~~powershell
node --test prototipo/testes/engine.test.cjs prototipo/testes/mundo.test.cjs prototipo/testes/caminho-ruas.test.cjs prototipo/engine/lab/*.test.cjs
node prototipo/engine/lab/empacotar.cjs Vaalara-Estudio.html
node prototipo/engine/lab/navegador.cjs Vaalara-Estudio.html --exemplos
~~~

O parâmetro opcional --exemplos grava dois HTMLs novos ao lado do editor. O runner usa perfil temporário isolado e salva capturas em evidencia/.

## Alcance e adoção

Laboratório de autoria com três mapas fixos 9×9, uma casa, um morador, uma parcela, uma galinha, uma receita e um arquétipo de inimigo. A validação verifica circulação e alguns pré-requisitos. Ela não garante que qualquer economia editada seja vencível. A animação usa os quadros existentes. JSON da versão 0.1 e saves da campanha principal são formatos distintos.

Não existe ativação automática nem migração do RPG. Para decidir adoção, ainda falta comparar os contratos com os sistemas reais de Cindar’s Hope, testar uma integração reversível com uma cópia da campanha e verificar saves, rotas, áudio, legibilidade, oclusão e desempenho antes da revisão humana. A configuração global das demais sessões permanece intacta.
