# Habilidades equipadas no celular

O controle anterior oferecia Atacar, Magia, Guarda, Dash e o painel Golpes. Os quatro atalhos já equipados só eram acessíveis pelo teclado ou abrindo o painel, que solta o direcional. O HTML do APK arquivado também contém os quatro comandos básicos e nenhum botão de slot.

A barra de toque do protótipo web agora mostra as habilidades pelos nomes que o jogador equipou. Um toque aciona um encaixe comum. No Disparo Carregado, pressionar inicia a carga e soltar resolve o disparo; o cancelamento pelo sistema descarta a carga. A fileira se mantém na área de controles abaixo do cenário e desaparece fora da caverna ou quando não há slots equipados.

| Chromium emulado | Área disponível para o cenário | Botão de slot | Movimento durante a carga |
|---|---:|---:|---:|
| Retrato 412 × 850 | 569 px de altura | 73,75 × 44 px | 74,6 px de mundo |
| Paisagem 850 × 412 | 174,16 px de altura | 140,25 × 44 px | 74,6 px de mundo |

Nos dois formatos, a bancada preparou o mesmo kit de quatro habilidades, 12 flechas e um corredor livre. Usou eventos de toque do Chromium com dois identificadores de contato. O direcional continuou movendo o personagem enquanto o outro dedo manteve o disparo pressionado. A munição permaneceu em 12 durante a carga e passou a 11 ao soltar. Linha Perfurante, Flecha Sangrante e Tiro Triplo entraram em recarga e deixaram 10, 9 e 6 flechas, respectivamente. Nenhuma ação exigiu abrir o menu. O controle com cancelamento manteve as 12 flechas. A geometria e o teste de acerto na tela confirmaram todos os botões dentro do viewport, abaixo do cenário e à direita do direcional.

A liberação do disparo usou um evento CDP touchEnd contendo exclusivamente o identificador do dedo da habilidade. O primeiro dedo permaneceu pressionado no direcional. Em ambos os formatos, o personagem andou mais 20,2 px após o disparo e antes de levantar o primeiro dedo. Houve apenas uma cobrança.

Na primeira captura, o aviso “Tiro Triplo · sem contato” cobria a primeira fileira em retrato e interceptava a área do cenário e dos controles em paisagem. O aviso agora tem uma faixa de 29 px entre o cenário e os botões. A altura se adapta a mensagens que quebrem em mais linhas. A prova geométrica com a mensagem visível encontrou zero interseções com cenário, vitais, direcional, botões ou dock nos dois formatos. Dentro de Golpes, a mensagem real de recarga aparece no rodapé interno, após a área rolável e dentro dos limites do diálogo.

O teste anterior do direcional, ataque, magia, guarda, dash, interação, toque no mapa e retorno ao desktop também passou. Não houve execução física em Android. O APK arquivado continua sendo a versão anterior. Evidências em `aviso-antes.json`, `skills-toque.json`, `skills-toque-412.webp`, `skills-toque-850.webp`, `aviso-dialogo-412.webp` e `aviso-dialogo-850.webp`.
