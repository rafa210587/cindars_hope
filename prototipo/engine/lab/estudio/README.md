# Vaalara · Estúdio de mundos 4

Editor web local para criar RPGs em grade. O programa portátil reúne scripts, estilos, dados e imagens em um HTML. A edição a partir de index.html é possível sem compilação. A opção **Exportar jogo** aparece no editor portátil.

## Escolha um ponto de partida

Abra Vaalara.html no Chrome ou Edge. No Windows, Vaalara.exe abre o mesmo conteúdo em janela de aplicativo pelo navegador instalado. Os executáveis são locais e sem assinatura. Os HTMLs com nomes de jogos abrem diretamente a partida.

- **Ofícios do Vale** abre por padrão numa instalação limpa. Clique em Jogar e procure Caio pelo painel Ir até. Experimente uma escolha, salve e volte ao editor. Em Projeto, escolha um modelo antes de começar uma campanha própria.
- **Cartas da cidade** adapta dados do protótipo para uma nova planta. A cidade, 24 interiores e 100 andares formam 125 mapas. Há 28 comerciantes, 65 receitas e 21 etapas adaptadas. Os objetivos e o posicionamento dos móveis diferem da campanha original.
- **O pomar do vale** e **A guarda de Âmbar** são exemplos menores com regras da versão 3.
- **Clássico** é outra pasta. Abra Classico4/editor.html para editar itens, receitas, personagens e lojas numa cópia local do RPG. Mantenha a pasta inteira junto do editor. Exporte ajustes em JSON. As gravações são separadas. Esse modo preserva a estrutura do protótipo e substitui o comparador de vídeos pelo acesso à edição.

## Primeiros passos

1. Abra o editor e clique em **Jogar** para experimentar. **Editar** encerra o teste. Na aba **Projeto**, carregue O pomar do vale ou A guarda de Âmbar. Use **Salvar JSON** antes de trocar de projeto.
2. **Novo** abre uma área vazia 12×12 com exploração livre. Os catálogos iniciais ficam disponíveis para edição. Para ter missões, coloque os personagens e as peças necessárias, edite História e marque História em Projeto.
3. Em **Mapa**, escolha uma ferramenta e clique no piso. Arraste para pintar trilhas, água, solo, calçada ou árvores. Para mover um objeto selecione **Mover**, clique na base e no destino. **Apagar** remove a peça, ou restaura o piso quando não há peça. O início precisa de uma casa livre. A câmera aceita roda do mouse, Shift e arrasto, setas e os botões no topo. Clique na porcentagem para enquadrar. As setas curvas desfazem e refazem.
4. Em **Editar região ou criar outra**, escolha nome, largura e altura entre 5 e 192 e ambiente. **Aplicar** altera a área atual sem cortar peças. **Criar região** cria outra. Ilhas e labirintos são desenhados a partir de uma semente e ficam gravados como piso editável. O desenho não é recalculado em viagens.
5. Para construir uma casa, crie uma região com ambiente Interior. Volte ao exterior, selecione **Passagem**, escolha o interior e clique no lote. A fachada aparece no exterior e uma saída é reservada na frente da sala. Outro destino exterior cria uma viagem. Mover uma passagem conserva o par. Apagá-la remove as duas pontas. Garanta acesso e uma rota até todas as regiões.
6. Escolha **Morador** ou outro objeto e defina o conteúdo no seletor que aparece acima da paleta. A ferramenta **Rotina** define o segundo ponto do morador na mesma região. O nome ocupa a posição atual e II indica a alternativa. As duas casas devem ficar acessíveis. Cada personagem tem uma única posição principal.
7. **Projeto → Verificar projeto** testa IDs, dados, pares de passagem e circulação. O teste de jogo e a publicação repetem a verificação. **Salvar JSON** aceita regiões ainda desconectadas para continuar a edição mais tarde.

## Recursos da versão 4

- **Mapa** → Camadas e seleção permite marcar dois cantos e colar piso, acabamento, objetos ou o conjunto. Use paredes, móveis giratórios e passagens com escada para ligar pavimentos. Em Galerias conectadas escolha semente, quantidade de 1 a 100 e uma célula de entrada. O projeto guarda o desenho gerado. A partida preserva as alterações ao voltar e dormir nessas galerias.
- **Ação** configura o personagem, equipamento visível e combate em arena. Use oito direções, J para ataques em sequência, espaço para esquivar, K para magia, L para cura e Esc para fugir. Há botões na tela, projéteis, efeitos de estado e chefes.
- **Produção** ajusta irrigação, adubo, ferramentas, colheita automática, estoque, reposição e preços por comerciante.
- **Sociedade** configura horários, deslocamentos entre regiões e decisões em um grafo de missões. Teste cada caminho de escolha separadamente.
- **Ambiente** controla sons por localização e transições. Interaja com a página para ativar áudio. Confira sombras e iluminação em horários distintos. Ao colocar luminárias, ajuste cor e alcance.
- **Interface** permite arrastar indicadores e ajustar janelas da partida. **Ferramentas** inclui diagnóstico de entidades e simulação. F7 mostra métricas de execução no navegador, F8 pausa ou retoma e F9 avança um quadro. As métricas de CPU não medem a GPU.
- **Continuar** verifica a integridade do histórico. Se a gravação principal estiver danificada, o carregamento tenta a reserva. **Recuperar anterior** permite abri-la diretamente. A reserva usa o mesmo armazenamento local, portanto também pode ser perdida se o navegador for limpo.

## Catálogo de autoria

| Aba | O que se edita | Módulo |
| --- | --- | --- |
| Mapa | Regiões, planta da casa, móveis, objetos, recursos, pontos de interação e escuridão local | mapas.js, mundo.js, cena.js |
| História | Moradores, rotina de dois pontos por dia, escolhas encadeadas, afinidade, objetivos, condições e premiações em ouro e itens | historia.js |
| Aventura | Atributos, XP, materiais, preços, armas, armaduras, consumíveis, receitas, magias, inimigos, táticas e recompensas | aventura.js |
| Campo | Duração das estações, chuva, época de plantio, sementes, regas, rebrotas, criação, produção animal, isca, pesca e rendimento | campo.js |
| Mídia | Folhas de quadros, altura, cadência, intervalo, repetição, luz, partículas, timbre, sons de evento e música | midia.js, ../efeitos.js |
| Projeto | Nome, personagem, modelos e ativação separada de história, campo, combate, comércio e oficina | modelos.js, app.js |

Use PNG com quadros de largura igual em uma única linha. Depois de importar, selecione a imagem em **Aparência** antes de colocar a peça. Em **Projeto**, selecione as imagens do personagem parado e andando. O herói padrão tem direções próprias. Uma imagem importada usa o mesmo clipe em todos os rumos. O editor aceita 64 imagens, 1 a 64 colunas e até 4.194.304 pixels por PNG. Sons WAV, MP3 e OGG dependem dos codecs do navegador. Cada arquivo admite até 5 MiB e a biblioteca completa até 15 MiB em base64. A música pode ser ligada na partida. Sem sons personalizados as ações usam tons sintetizados.

## Jogar e salvar

Clique no mapa ou em **Ir até**. As setas avançam nos eixos do piso. O personagem se aproxima antes de interagir. A conversa concede afinidade diária e conclui uma etapa por vez. Eventos concedem prêmios uma única vez. O balcão disponibiliza a loja e a forja permite fabricar. Cultivos e animais têm estado individual. Dormir avança o calendário e recupera o personagem. Também renova inimigos e recursos fora das galerias persistentes. A derrota exige descanso antes de continuar.

- **O pomar do vale** — recolha duas frutas e procure Caio. Na horta, plante a fruteira, regue, durma e colha. Encontre Caio novamente, observando a mudança de posição.
- **A guarda de Âmbar** — colete minério na Mata do norte e volte. Entre na Oficina do cais, visite a forja, produza e equipe a espada. Fale com Breno, derrote o limo com Faísca e ataque e volte a Breno.

O rascunho automático é único por origem. **Abrir** lê projetos JSON de até 24 MiB, incluindo conversão dos formatos 1 e 2 para o esquema 3 estendido. **Salvar JSON** guarda o projeto e sua mídia. **Exportar jogo** gera uma aventura HTML independente. As três partidas por versão de projeto ficam no IndexedDB do navegador, isoladas pelo conteúdo do projeto. **Continuar** reproduz o histórico de comandos. Alterar o projeto pode mudar a chave. Mudança de navegador, permissões locais ou limpeza de armazenamento pode tornar gravações indisponíveis. Partidas antigas do Estúdio 3 podem ser retomadas com o projeto correspondente. Saves do RPG e da Unity ficam separados.

## Como validar

Na raiz do repositório com Node e Chrome ou Edge, escolha um arquivo de destino novo.

~~~powershell
node --test prototipo/testes/engine.test.cjs prototipo/testes/mundo.test.cjs prototipo/testes/caminho-ruas.test.cjs prototipo/engine/lab/*.test.cjs prototipo/engine/lab/estudio/*.test.cjs prototipo/engine/lab/estudio/classico/*.test.cjs
node prototipo/engine/lab/estudio/empacotar.cjs Vaalara.html
node prototipo/engine/lab/estudio/navegador.cjs Vaalara.html --exemplos
./prototipo/engine/lab/estudio/windows/compilar.ps1 -Html (Resolve-Path Vaalara.html).Path -Destino (Join-Path (Get-Location).Path Vaalara.exe)
node prototipo/engine/lab/estudio/classico/criar.cjs Classico4
node prototipo/engine/lab/estudio/classico/navegador.cjs Classico4/editor.html
~~~

O runner usa perfil temporário e áudio silenciado. A opção --exemplos grava os quatro jogos ao lado do editor e verifica os arquivos. A pasta evidencia contém capturas do teste. O desenho externo usa vetores (46,24) e (−46,24), pés no centro da célula e herói de 61 px antes do zoom. O interior tem frente aberta, passo horizontal de 72 e vertical de 48. Artes reutilizadas do protótipo e dos diretórios Assets/_Game/Art/Generated/World e Assets/_Game/Resources.

## Limites

Os projetos sem Ação mantêm o combate por turnos. Sem horários personalizados, a rotina básica alterna duas posições. A validação de acesso é conservadora com as duas posições dos moradores. O autor precisa testar se sua economia e a combinação de condições permitem concluir a campanha. Prédios e móveis bloqueiam uma célula cada. A verificação automatizada não garante oclusão perfeita em qualquer arranjo, fidelidade sonora nem desempenho em projetos extremos. O estúdio é independente da campanha principal e não migra o código Unity.
