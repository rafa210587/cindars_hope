# Vale dos Ventos

Abra index.html no Chrome ou Edge. O arquivo é independente e funciona sem servidor. O jogo tem música original sintetizada e um botão de som no canto da tela. A primeira partida começa no Pátio das Andorinhas.

## A primeira rota

1. Busque a mala no correio. O envelope dourado indica o próximo objetivo. Você pode explorar por conta própria ou usar Ir até lá.
2. No moinho, leia a pista e gire a vela. Quando dois moinhos compartilham uma correia, girar um também desloca o outro. Ao alinhar as velas, feche o painel para voltar à ilha.
3. Recolha fibras e cristais. Se faltar algo, vá ao mercado. É possível vender excedentes, comprar o que falta ou dormir de graça para renovar as fontes.
4. No cais, estique o cabo e escolha o voo. Mova o planador na vertical, colete os selos e evite rajadas. Pular o voo não bloqueia a história. O diário conserva a melhor marca por destino.
5. Escolha a resposta de cada destinatário. As recompensas mudam durante a viagem e o desfecho relembra as escolhas. Há duas decisões finais no farol.

Clique ou toque no piso para andar e nas peças para interagir. Também pode usar WASD ou as setas nos eixos da ilha. Espaço interage, J abre o diário e Esc volta. A gravação é local ao navegador e à versão do projeto. O menu de pausa permite recuperar a gravação anterior quando disponível. Use Exportar partida e Importar partida no menu de pausa para transferir o progresso entre dispositivos na mesma versão da aventura. Mudar de navegador ou limpar os dados pode tornar o histórico inacessível.

## Estúdio de Rotas 20

Abra editor.html para editar a recriação ou vazio.html para começar sem modelo. Os dois funcionam offline. O número 11 no JSON identifica a família do formato de campanha. A versão 20 do Estúdio usa módulos opcionais nesse formato. Abra projetos antigos no editor novo. Editores antigos desconhecem os módulos novos.

### Do terreno vazio à publicação

1. Em História, escolha um nome, código único, protagonista e abertura. Em Ilhas, defina nome e identificador antes de vincular regras. Expanda Dimensões e geração de terreno. Use Preservar para redimensionar sem repintar ou escolha uma forma e uma semente. A planta aceita um símbolo por célula. Use ponto para relva, p para caminho, f para flores, = para tábuas, # para rochas e ~ para vazio.
2. Em Peças, clique nas ferramentas do mapa ou insira por coluna e linha, contadas a partir de 1. Escolha o início numa célula livre da primeira ilha. Insira um porto em cada ilha, correio na primeira e farol na última. Em cada ilha anterior à última, coloque pelo menos um mercado, um moinho e uma fonte de cada material básico. Use Acrescentar ilha vazia para criar de 2 a 12 ilhas. Mantenha uma passagem até as peças. O custo da última ilha precisa ser zero.
3. Em Mundo, personalize o ambiente e cada peça. Copiar visual reutiliza uma configuração. O papel no jogo é independente do desenho. Um moinho com aparência de casa ainda pode ser girado. A paleta de um novo tema substitui as cores do terreno. A arte usa componentes de fachada e vegetação predefinidos.
4. Em Elenco, crie modelos e insira destinatários. Em Poses, escolha um personagem e crie o esqueleto, se necessário. Arraste juntas sobre o corpo base. Em Novo movimento, ajuste quadros e duração e escolha o disparo. Use as teclas 1 a 9 no jogo para testar gestos. Uma peça de 16 × 16 pixels acompanha a junta selecionada. Os arquivos de esqueleto e aparência são independentes.
5. Em Itens, edite estoque, calendário e renovação. Crie recursos, escolha fontes e mercados e defina preços e moeda de troca. O diário mostra os extras. Em Regras, use ações como requisitos de outras ações. Um grupo positivo comum cria alternativas exclusivas. Configure a progressão da ilha para exigir um desafio, uma missão ou um diálogo. Teste os dois lados de cada escolha. O verificador recusa referências inválidas e ciclos diretos, mas condições incompatíveis ainda podem tornar objetivos impossíveis.
6. Em Voo, clique na pista para inserir selos e rajadas. Ajuste a duração, o controle e a intensidade. Testar voo executa o percurso sem mexer na partida. Em Tela e som, configure o enquadramento, os painéis, os textos, o tema e a música. O compositor usa semitons relativos ao dó central. O botão Jogar mostra a interface e o áudio da campanha.
7. Salvar JSON guarda também construções incompletas como rascunhos. Abra o arquivo para continuar. Verificar e Jogar exigem uma campanha completa. Exportar jogo baixa o HTML independente. Teste-o em uma pasta separada. Alterações no código da campanha, nos mapas ou nas regras podem mudar o espaço de gravação. Para conservar a versão anterior, guarde uma cópia do projeto e exporte a partida antes de editar.

### Partir de uma campanha existente

O editor.html abre o Estúdio de rotas. A edição em memória não substitui o jogo publicado. Salve o JSON para voltar ao trabalho depois.

- Novo com modelo cria uma campanha curta de duas ilhas. Troque título, visual da protagonista e abertura. Insira novas ilhas antes da chegada. Escolha o tema e o custo da rota.
- Clique no mapa para selecionar uma peça. Use Mover e clique no novo apoio. Para mudar o piso, escolha a ferramenta de terreno e clique na célula. Use Verificar para conferir o acesso às peças.
- Dê um texto ao correio, mude os destinatários, crie respostas e edite os finais no farol. Configure pistas e ligações dos moinhos. As ligações não podem formar ciclos.
- Jogar abre uma prévia temporária. Exportar jogo baixa um HTML independente. A arte, a animação, o áudio e as regras viajam junto. O arquivo JSON conserva o conteúdo editável.

Este modo cria aventuras de rotas aéreas. O sistema de missões usa a sequência de ilhas, coleta, moinhos, entregas e decisões finais. Novos gêneros, verbos de interação e arquiteturas exigem extensões de código.

## Criar e reutilizar personagens

Abra Elenco. Os quatro personagens de Vale dos Ventos já estão vinculados ao jogo. Para trabalhar numa cópia, escolha Duplicar. Criar gera um modelo independente. Clique numa miniatura para mudar a direção ampliada.

- Rosto ajusta formato, pele, olhos, íris, sobrancelhas, nariz, boca, sardas e expressão. Natural usa a boca escolhida. As outras expressões mudam a boca. Escolha 0 para desativar a piscada.
- Cabelo reúne penteados, barba, acessórios e brincos. Traje ajusta a roupa, as cores e a capa. Corpo ajusta as cinco medidas.
- Aplicar visual copia a aparência e as medidas para o destino escolhido. O nome, a carta e as respostas do destino permanecem. Inserir na ilha cria uma nova pessoa a partir do modelo. Selecione a ilha antes de clicar num piso livre. Em Peças, escreva a carta e as respostas.
- Exportar na linha Criar e Duplicar baixa um personagem JSON com aparência e medidas. Em outro projeto deste Estúdio, use Importar no mesmo local. O modelo entra separado, sem substituir ninguém.
- Salvar JSON guarda o projeto completo, inclusive os modelos. Para continuar depois, use Abrir. Exportar jogo gera o HTML jogável atualizado. O jogo já exportado permanece independente.
- Para trazer uma partida antiga, importe a gravação na campanha correspondente antes de fazer alterações. Nas novas gravações, mudanças no visual e nas medidas preservam o progresso. Alterar os nomes na história ou inserir uma pessoa muda a campanha.

## Medidas avulsas na aba Corpo

Em Elenco, selecione um personagem e uma das oito direções. Compare o corpo neutro com o ajustado em movimento ou repouso. As espessuras visuais vão de 80% a 140%. As cinco chaves são legs, chest, waist, hem e arms. A barra abaixo da cintura é hem. Escolha Exportar este ID para trocar um personagem com outro ateliê que conheça o mesmo ID. O jogador usa player. Os outros perfis são vinculados aos IDs de destinatários. Importar uma tabela externa adiciona perfis ao projeto, sem transferir texturas ou escrever no outro jogo.
