# Marcas de Vaalara · navegador

Escopo autorizado pelo pedido “refine cada item e vamos implementar” após a proposta de seis etapas em prototipo/evidencia/marcas-de-vaalara.html. Aprovação estética final pendente. Referências de domínio em docs/design/lore/VAALARA_GAME_CANON_DIRECTION_v1.0.md §30–32 e proporções em docs/design/art/ART_DIRECTION_ILLUSTRATOR_GUIDE.md. Base visual do protótipo atual.

## Contrato e ordem

1. Identidade. Usar motivos legíveis em pixels inteiros, materiais e silhuetas locais. Anya é água e arcos separados, Thandra espiga, Tandra galhada, Finan moeda vazada, Merithus lacre, Thoren três dentes, Kanthor escudo, Kaand conflito. Alihana branca, Senya escarlate, Nyx violeta escura. Os motivos são escolhas gráficas, sem acrescentar fatos à narrativa.
2. Fazenda. Em fazenda-visual.js, interiores-fazenda.js e módulos de arte relacionados, aplicar palha trançada a construções e cercas, distinguir a Fonte do poço, identificar remessas e interiores por objeto e atividade. Usar estados existentes de evolução, vento e estações. Manter livre a lavoura.
3. Cidade. Em módulos de cenário, interiores-jogo.js e arte urbana, identificar praça, templo público de Kanthor, bancas e forja por arquitetura e sinais. Reservar o vestígio de Anya para detalhe discreto. Alinhar nome público e tradução mantendo House_Temple. Não alterar a oficina do usuário.
4. Mina. Em biomas de caverna, desenhar vestígios de dragões e ruínas nas bordas por bioma, sem revelar o encontro. Usar coordenadas existentes e tempo visual, sem consumir RNG nem editar geração, save, colisões ou replay.
5. Luz. Em atmosfera-rural.js, arte-lunar.js e camadas visuais, distinguir noites nas quatro estações com reflexos locais, preservar cores da pele, áreas interativas e movimento reduzido.
6. Interfaces e progressão. Em app.js, index.html, CSS e arte do protótipo, distinguir páginas por ornamentos, integrar abertura, mapa, calendário, diário, comércio, construção e retorno. Diferenciar ferramentas e equipamentos com acabamento ligado à evolução já existente. Manter HUD e ícones compartilhados. Sem novos comandos, desbloqueios, bônus ou mudança de IDs.

## Integração e aceite

Cada módulo desenha nos pontos existentes do canvas 2D com coordenadas locais, save/restore de contexto e reaproveitamento das camadas estáticas. Não acumular efeitos ao reabrir a tela. Testar o protótipo em testes/navegador.cjs com fixtures isoladas e testes Node específicos. Comparar capturas da fazenda, cidade, interiores, mina, luzes e menus em evidencia/. Conferir ausência de erros JS, legibilidade na escala de jogo, repetição de quadros e retorno ao mapa. Registrar riscos e lacunas de cobertura. Reversão por remoção das camadas visuais e estilos sem migração. Unity fora do escopo.

## Evidência de 15/12/2026

Validação visual integrada do protótipo com fixtures locais. [Galeria de 37 capturas](../../prototipo/evidencia/vaalara-em-jogo.html). Aceite estético pendente, sem promoção da spec. Conferir se a espiga e a gota são reconhecíveis em escala normal, se o templo comunica proteção, se as luas são distintas no cais e se os três relevos separam parede e chão.

Na raiz do projeto, 279 testes passaram na seleção abaixo. A primeira execução em prototipo/ não resolveu o caminho relativo de um asset. A repetição na raiz passou.

```powershell
node --test --test-reporter=spec prototipo/testes/*fazenda*.test.cjs prototipo/testes/*rural*.test.cjs prototipo/testes/*lunar*.test.cjs prototipo/testes/*interior*.test.cjs prototipo/testes/aldeia.test.cjs prototipo/testes/ambiente-detalhes.test.cjs prototipo/testes/biomas-caverna.test.cjs prototipo/testes/plantas-anexos.test.cjs prototipo/testes/arsenal-visual.test.cjs prototipo/testes/gestos-campo.test.cjs prototipo/testes/*ferrament*.test.cjs prototipo/testes/personagem.test.cjs prototipo/testes/hud-heroi.test.cjs prototipo/testes/atributos*.test.cjs prototipo/testes/*mochila*.test.cjs prototipo/testes/grimorio*.test.cjs
$env:PROTO_MARCAS='1'
node prototipo/testes/navegador.cjs
$env:PROTO_MARCAS='praca'
node prototipo/testes/navegador.cjs
$env:PROTO_MARCAS='galeria'
node prototipo/testes/navegador.cjs
```

As 37 imagens abriram no Chrome, com avanço e retorno à primeira. A praça isolada em 1280 × 800 teve três amostras de 90 intervalos de requestAnimationFrame com mediana de 16,7 ms e p95 de 16,7–16,8 ms. Em execução concorrente houve mediana de 33,3 ms. Sem conclusão sobre hardware real, transições ou desempenho do jogo inteiro. Os cenários recriam estados, sem campanha contínua. A galeria é um registro estático desta rodada. Cobre três dos nove biomas em tela, quatro pares de lua e estação, calendário e ficha no celular. Não cobre a animação de retorno após derrota, todos os equipamentos ou cada combinação de lua e estação. A oficina de edição separada mantém a nomenclatura anterior. Sem validação de Unity nesta entrega de navegador.

## Revisão visual solicitada depois da galeria inicial

[Galeria do caderno do vale](../../prototipo/evidencia/caderno-do-vale.html). Capturas atuais da Fonte, remessas, obras, jardim e cidade substituem as referências correspondentes acima. Em prototipo/, app.js, caderno.css, marcas-vaalara.css, caderno-vale.css e index.html compartilham a moldura. Os emblemas em arte/selo-*.svg usam as onze marcas de marcas.js. Revisados fazenda-visual.js, interiores-jogo.js e fonte-kanthor.js. A skill ui-modal-stack documenta a aplicação do padrão.

Na raiz, a mesma suíte Node acrescida de prototipo/testes/circulacao-servicos.test.cjs e prototipo/testes/atlas-vaalara.test.cjs passou em 284 casos. Executar node prototipo/testes/navegador.cjs em processos separados com PROTO_MARCAS=vale, templo ou galeria-vale, PROTO_OBRAS_FAZENDA=1 ou PROTO_MANIFESTO_REMESSAS=1. Cenários com estado isolado. Conferidos 1280, 360 e 320 px, oferenda, bloqueios, retorno sem confirmar destino, construção, pagamento e cancelamento. Aceite visual humano pendente. Sem alteração de saves ou fórmulas.

## Revisão das telas e das peças da fazenda

[Galeria offline](../../prototipo/evidencia/todas-as-telas.html) com 75 capturas de telas e situações, cinco estados adicionais da ficha e dos talentos, cada um em duas larguras, e 12 imagens da fazenda. As telas representam o trecho visível de cada painel. Estados condicionais, conteúdo abaixo da rolagem e todas as combinações de progresso não estão documentados de forma exaustiva.

O protótipo compartilha os elementos do caderno em caderno.css, marcas-vaalara.css e paginas-*.css. O cabeçalho das marcas da mina acompanha a divindade local. Os documentos de serviços têm contraste medido sobre o fundo das taxas. Em fazenda-componentes.js, fazenda-visual.js e mundo.js, 11 recipientes e um banco passaram a usar desenho independente, com seleção no editor. O cenário conserva relevo, cercas, parte da vegetação e detalhes arquitetônicos no fundo. [Inventário da varredura](../../prototipo/evidencia/varredura/componentes.json).

A suíte Node da revisão anterior passou em 285 casos. Para reproduzir no Chrome, executar node prototipo/testes/navegador.cjs em processos separados com PROTO_FOLIO=1, PROTO_VARREDURA=1, PROTO_TELAS_VALE=1, PROTO_MANIFESTO_REMESSAS=1 e PROTO_DOCUMENTOS=1. Gerar o arquivo com node prototipo/testes/galeria-telas.cjs e conferir com PROTO_TELAS_VALE=galeria. Testes em cenários isolados do navegador. Unity fora do escopo. Aceite visual humano pendente.

## Jardim, profundidade e interação do protótipo

[Comparação do jardim e desempenho](../../prototipo/evidencia/camadas/jardim.html). A rodada posterior à revisão das telas substitui a contagem da sede por 213 peças. Há 200 com posição editável, 13 fixas e 16 trechos de cerca. A mata fechada e as encostas continuam agrupadas por setor, com exemplares de primeiro plano separados. Camadas em camadas-vale.js, arbustos-vale.js, fazenda-componentes.js, fazenda-visual.js, ambiente-animado.js, oficina-quintal.js, mundo.js, terreno-livre.js, index.html e previa-modular.html.

Conforme pedido de Rafa, 15 recipientes bloqueiam a base até serem quebrados por clique ou toque. Reaparecem ao voltar à sede. A visita fica em memória e não altera o editor, o inventário ou os dados persistentes. Em mundo.js e app.js o clique prioriza o minério, a leitura de vestígios mostra a mensagem e a ação única segura evita abrir seletores de água, coleta e cultivo. O uso contextual mantém as pistas junto do minério. Ações com escolha de semente, gasto de ingredientes, compra ou confirmação conservam o seletor.

Executar node prototipo/testes/navegador.cjs com cada variável separadamente. PROTO_VARREDURA=1, PROTO_VASOS=1, PROTO_CLIQUE_DIRETO=1, PROTO_EDITAR_FAZENDA=1. A medição de oclusão ao caminhar com teclado variou entre duas execuções, com 68% e 90% do corpo detectado à frente da macieira, acima do mínimo de 80% apenas na segunda. Para desempenho, PROTO_FPS_CAMPO=antes na revisão de referência e PROTO_FPS_CAMPO=depois na versão atual. Gerar com node prototipo/testes/galeria-camadas.cjs e validar com PROTO_FPS_CAMPO=galeria. As câmeras do pomar, jardim e cais mantiveram 60 FPS em 180 intervalos cada, em Chrome headless a 1280 × 800 com GPU desativada e após aquecimento. O identificador interno pasto designa a câmera no pomar. A medição não cobre entrada a frio nem hardware móvel.
