# Vaalara · Estúdio 53.1

Abra index.html da pasta principal para escolher entre jogar, editar e comparar as duas versões de Cindar’s Hope. Os jogos são locais. Chrome ou Edge recente é necessário inclusive para os lançadores Windows. Extraia o ZIP antes de abrir os arquivos.

## Repetir a montagem pelos controles

Abra Montagem.html e clique em **Montagem guiada**. Escolha o projeto antes do primeiro passo. O arquivo abre o mesmo editor vazio e inclui dois roteiros de exemplo. **Aplicar passo** preenche um controle. **Montar seção** percorre os controles até a próxima aba ou seleção de arquivos. Use **Já fiz** apenas quando você mesmo executou o passo destacado. Para começar do zero com suas próprias ideias e sem roteiro, abra Estudio.html.

Em Cindar, aguarde cada uma das sete solicitações de arquivos. No campo destacado, selecione todos os arquivos da pasta indicada em Materiais. Aguarde a leitura e continue com Montar seção. As pastas são Tabelas, retratos, folhas, atlas, criaturas, Andares e Fundos. Permita que a edição termine antes de mexer na próxima aba. Ao final, oculte o guia, confira em Verificar, altere qualquer elemento e use Salvar JSON e Exportar jogo. O roteiro depende dos códigos e da ordem dos registros. Faça mudanças estruturais após a montagem.

## O que há na entrega

- Estudio.html abre o estúdio sem campanha. Use **Jogo livre** para ligar regiões por passagens. **Rotas em branco** mantém o modo de campanhas postais.
- Em Cindar e Orla, abra editor.html para alterar a aventura. **Salvar JSON** guarda o projeto editável. **Exportar jogo** produz um HTML independente. O JSON do projeto e as gravações da partida têm finalidades diferentes.
- Para experimentar uma partida avançada, inicie Cindar, abra **Menu**, use **Importar partida** e escolha **Antes da escolha.json** na pasta principal. Use um espaço livre para preservar a partida em curso. Vá até Padre Corvus e escolha Conversar e negociar. No fim da lista estão as três opções. Reimporte a gravação para experimentar outro destino.
- Para criar sua própria partida, escolha um dos três espaços no título. O salvamento é local ao navegador. Em Menu use Exportar partida para levar uma cópia. O formato desta edição difere do formato de save do protótipo original.

## Cindar’s Hope

Na fazenda, o menu **Caminhar até…** percorre caminhos reais. Também é possível clicar no cenário ou usar WASD e setas. Entre na cabana e clique em Cama. Vá à Horta para usar o painel de cultivo, profissões e combate. O painel Explorar oferece o cultivo por sementes do catálogo. Os sete itens de RPG têm vínculo com a mochila da campanha. Veja em RPG → Mochila compartilhada.

Viaje pela placa Cindar’s Hope. Procure Padre Corvus, converse e use a opção de missão. As escolhas abrem novos nós de diálogo. Cumprimente moradores em dias diferentes para ganhar afinidade. As mercadorias aparecem junto às opções do comerciante. Missões sem interlocutor são entregues pelo Correio e diário da fazenda.

A partir do Vale Sul, procure Galeria da caverna e selecione Descer às galerias. A janela da mina acompanha o herói. Use Mapa para alternar o minimapa. Selecione o alvo no mapa ou use o botão para escolher o mais próximo. Derrote os guardiões antes de avançar. Sair recupera a vida e mantém o estado dos andares. O painel de combate em tempo real é outra atividade.

Na mina, use WASD ou setas para andar, E para extrair e espaço para atacar. F executa o golpe leve, Q ativa a guarda, Shift esquiva e R dispara o projétil. Observe o aviso de ataque e o vigor antes de agir. O mapa menor também aceita cliques. Ao chegar ao andar 101, derrote os três guardiões em sequência. Para testar o evento, importe **Dia do torneio.json** no Menu em um espaço livre. No dia 56 de cada ano, procure Alaric para participar do torneio. Vença os três duelos para somar um líder Grimfang ao objetivo do Eiran. Voltar ao painel no mesmo dia mantém o progresso.

Em **Cavernas → Desenhar andar e encontros**, escolha o andar, desenhe a planta, marque entrada e saída, posicione os encontros e aplique. Para programar uma sequência pelo pincel, adicione um Guardião e depois um Guardião em espera por etapa. A tela também aceita várias plantas em JSON. Importar um lote substitui as edições nos números selecionados. O botão de conferência considera o torneio anual como fonte recorrente para tarefas sem limite de andar. Para configurar o evento, abra **Torneio anual**, escolha o organizador e o dia, adicione oponentes na ordem desejada e salve.

## Orla de Cristal

Carregue a ampola. Cada passo aceito move o relógio do evento. Ao terceiro, a nota sai da lista e acende a luz. Visite a guardiã para experimentar a arena. Aprenda Brasa e lance a magia duas vezes, esperando a recarga. Na torre, toque o acorde. O objetivo da história pode ser atingido sem a batalha.

## Oficina

1. Em História, escolha título, código próprio e modo de gravação. Em Ilhas, defina as dimensões e pinte a planta. Em Peças, marque a entrada, defina nomes e coloque os atores.
2. Em Regiões, conecte duas peças de mapas diferentes. Defina edifícios com lotes livres e porta acessível. Em Edifícios, ajuste telhado, anexos, andares e mobiliário. Física pinta terreno, colisão e zonas. Clima controla estações, hora, Lua, partículas e luzes.
3. Sprites cria desenhos e quadros. Esqueleto permite montar anatomias e ajustar juntas, direções, gestos e camadas. Em Imagens, importe retratos e folhas pelo código do ator. Atlas aceita páginas e recortes posicionados no mundo.
4. Em Vida, edite os registros individualmente ou por planilha, usando a ordem exibida para as colunas. As respostas ligam uma fala de origem a um destino. A primeira fala inicia a conversa. A ordem da tabela de campanha define a sequência dos objetivos. Em Rotinas, configure os horários e desenhe os percursos.
5. RPG configura classes, talentos, equipamentos, inimigos, luta, profissões e fazenda. Vincule cada serviço a uma peça. Cavernas configura entrada, semente e profundidade. Os andares já visitados permanecem na mesma expedição.
6. Em Blocos, crie funções e eventos com nomes distintos. Chamar função usa o nome exato. Emitir evento aciona todos os ouvintes desse nome. Agendar evento espera uma quantidade de passos. Uma lista armazena números na ordem de entrada. Mudar estado e Se estado usam o nome da mesma máquina. Abra Orla e estude os quatro fluxos.
7. Em Interface, monte as telas, associe atalhos e arraste componentes. Em Efeitos, configure uma sequência com disparo, música, texto, quadro e partículas. Abra Diagnóstico para percorrer ações em cópia, inspecionar variáveis, conferir o replay e baixar o relatório. O simulador não opera todos os diálogos especializados.
8. Verifique e teste antes de publicar. Ao mudar regras ou conteúdo de campanha, mantenha cópia do projeto e da gravação anteriores. A assinatura das regras protege contra a retomada em uma campanha incompatível.

## Ferramentas do Estúdio 53

- A moldura de aventura permite escolher relógio por passos, normal ou relaxado. Em Cindar, clique na hora para aguardar uma hora. O tempo normal avança cinco minutos de jogo a cada dez segundos na superfície ou quinze no subsolo. O relógio para durante os menus comuns. A hora importada é arredondada para baixo em intervalos de cinco minutos.
- Para desenhar os exteriores, ajuste pixels por célula, largura, altura do personagem e foco na planta. Aplique a malha, pinte o terreno e confira os caminhos até as entradas. Use a luz rural por estação no ambiente. Cada estação de Cindar dura 28 dias.
- As peças têm imagem, posição e ponto de apoio. Ao mover uma fachada, confira a porta e a colisão no jogo. Nos interiores, confira os cômodos, móveis e passagens. A mochila permite pesquisar, separar pilhas e equipar itens.
- Nas cavernas, escolha os biomas e as imagens de escada antes de habilitar a tela cheia. Carregue os terrenos de Fundos após as plantas de Andares. A edição manual do andar troca o fundo vinculado pela grade até restaurar a planta. Ajuste os valores de combate e teste o tempo de resposta de cada ação.

## Outros controles

- **Ilhas → Projeção exterior** alterna entre isométrica e frontal elevada. A mudança recalcula o ponto de apoio da decoração livre. Confira a escala e os acessos ao mudar de projeção. Os outros projetos continuam isométricos por padrão.
- **Atlas** aceita arquivos PNG ou WebP. Para uma fachada, selecione a página e o prédio em Ancorar em. Arraste na folha para escolher o recorte e clique no mapa para posicionar o pé da imagem. Use Aplicar camada. Acrescente uma camada para a porta. Escolha uma camada pelo nome para refazer o recorte, ajustar a posição ou excluir.
- **Vida → Caderno de tabelas** importa arquivos TSV com cabeçalho. Baixe o modelo da tabela e abra numa planilha. Preserve o nome do arquivo e das colunas. Escolha uma ou mais tabelas, confira as amostras, desmarque o que quiser manter e aplique. Use Desfazer para reverter o lote. Os modelos de Cindar estão em Materiais/Tabelas. As referências a pessoas e peças exigem que os códigos existam nos mapas.
- **RPG → Mochila compartilhada** permite vincular um item a um código da tabela de Vida ou ligar todos os nomes iguais e únicos. Faça os vínculos antes de começar uma partida.
- **Interface → Acabamento** permite escolher moldura clássica com barras de vida e mana que acompanham os máximos da classe.
- **História → Configurar gravações** habilita a conversão parcial de JSON web v2 em Jogo livre com Vida e RPG. Em Menu → Importar partida, confira os dados e confirme apenas num espaço de teste. O arquivo original fica intacto. Dia, região, ouro, itens reconhecidos, nível, XP, vida e mana são lidos. Na planta em escala, a posição fracionária é mantida até caminhar se a célula de destino estiver acessível. Em outros casos, a posição é aproximada. A restauração inclui andares visitados, parte das relações, tarefas, cultivos e equipamentos. O restante da conversão depende de quais itens, talentos e personagens existem no projeto. Preserve o original. Itens desconhecidos interrompem a operação.

## Alcance das provas

O projeto de Cindar é uma adaptação jogável. O original usa composição e controles próprios. A grade exterior, os edifícios e a câmera, os sistemas de luta, as regras de progressão, a economia, os inventários, os menus, o áudio e os saves têm diferenças. Os testes dos desfechos comprovam a possibilidade de percorrer este projeto. Não comprovam equivalência integral nem compatibilidade Unity.
