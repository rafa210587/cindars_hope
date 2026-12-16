# Grimório de Vaalara

[Estudo interativo](grimorio.html) · [Proposta anterior](atlas-talentos.html)

## Direção proposta para Cindar’s Hope

A captura do atlas anterior, inventario-vaalara-desktop.webp, loja-brumdar-oferta-desktop.webp e diario-missoes-desktop.webp mostram um padrão recorrente. Há barras de abas empilhadas, comandos de teste na mesma hierarquia das ações, dados repetidos em cada cartão e rolagens dentro de janelas. O inventário mostra a posição e o nome em cada espaço. No mercado, a tabela compete com o vendedor e o objeto. O diário já usa papel e o retrato do autor.

O fundo do estudo usa arte/entrada-entardecer.webp. O herói vem de arte/personagem.png com o corpo articulado do projeto. A paleta quente, os contornos escuros e a perspectiva seguem a direção do guia de arte. Os materiais, símbolos e layouts são propostas para avaliação.

- **Talentos**. Ramos sobre a paisagem, medalhões de 22 px ampliados sem suavização, ativos redondos e passivas em losango. Mostrar a descrição de uma escolha por vez. O piso da demonstração usa losangos de 64 × 32 numa janela de 320 × 224. Oito vistas com atores verticais, alvos ordenados pela posição dos pés e alcance projetado no piso.
- **Mochila e equipamento**. Abrir a bolsa sobre o cenário. Exibir o herói equipado à esquerda e uma grade de objetos com quantidade à direita. Manter os espaços vazios. Mostrar nome, ações e mudanças de atributos só na seleção. Uma tecla alterna o conjunto de equipamento.
- **Mercado e oficina**. Deixar vendedor, bancada e mercadoria visíveis. Preço na etiqueta da peça. Na seleção, mostrar custo, saldo após compra e mudanças relevantes. Reservar a comparação completa para um comando secundário.
- **Diário e relações**. Uma página de marcadores por região e uma carta com retrato, objetivo e recompensa. Usar um selo para acompanhar a missão. Na página do morador, separar afinidade, missão pessoal e prova de confiança, com a próxima ação indicada em texto.
- **Mapa e viagem**. Usar o mapa como superfície principal, com bandeirolas para destinos e trilha para o caminho. Revelar tempo e custo ao selecionar. Manter legenda recolhível.
- **HUD, fazenda e caverna**. Priorizar mundo, vida, vigor e item em uso. Na fazenda, relógio e clima. Na caverna, situação do único acompanhante e perigo imediato. A instrução de interação aparece junto do objeto. Comandos de desenvolvimento ficam fora da apresentação do jogo.
- **Pausa e opções**. Preservar a cena escurecida, uma lista curta de ações e foco visível. Manter texto amplo, navegação por teclado, contraste de leitura e controles convencionais para volume e acessibilidade.

## Referências de estudo

[Stardew Valley](https://stardewvalleywiki.com/Player_Menu) para a relação entre personagem e mochila. [Hollow Knight](https://hollowknight.wiki/w/Charms) para símbolos colecionáveis e combinações. [Ori](https://oriandtheblindforest.fandom.com/wiki/Ability_Tree_%28Ori_and_the_Blind_Forest%29) para leitura dos caminhos. [Regras básicas de D&D](https://www.dndbeyond.com/sources/dnd/br-2024/spell-descriptions) para diferenciar projétil explosivo, área sustentada, descargas repetidas e bloqueio elemental. A poça e as reações com breu são adaptações para Vaalara.

## Critérios para a próxima rodada

Verificar a 1280 × 720 e em retrato estreito. A ação principal deve permanecer alcançável sem rolagens aninhadas. Testar rótulos longos, alto contraste, navegação por controle, distinção dos 120 ícones e leitura de aliados sob efeitos. As outras telas são propostas de direção. O estudo implementa apenas o grimório.

## Revisão do grimório

[Ícones](grimorio-icones.png) · [Pranchas por habilidade e direção](grimorio-revisao/index.html)

Prévia local, sem save, sem seed e sem gastos na campanha. Selecione uma árvore, clique no talento e alterne I e II. A câmera mantém o piso fixo ao girar. O marcador do tempo permite pausar e inspecionar a pose. Os números são propostas de balanceamento. Os bonecos mostram os impactos sem simular vida, defesa ou resistência. A escala de referência é 20 pixels por metro no eixo horizontal.

A chuva começa com 8 quedas em 4 segundos e raio de 2 m. Cada impacto tem 26 de dano proposto. Na segunda patente são 14 em 6 segundos, raio de 3 m e 34 de dano por queda. A janela de reprodução inclui 2 segundos adicionais para preparação e dissipação. Os impactos se distribuem pela área e não atingem necessariamente o mesmo inimigo. Rever a sobreposição de dano em chefes antes de integrar.

Ruptura Sísmica passa de 2 para 3 ondas, Chuva da Lua Nova de 14 para 20 flechas, Tempestade de Raios de 3 para 5 descargas, Mísseis Arcanos de 3 para 5 dardos, Aurora Vital de 3 para 4 pulsos e Bateria de Cerco de 3 para 5 disparos. A duração de outras técnicas é condensada. As passivas têm uma vinheta de benefício e um emblema próprio, sem reproduzir todas as condições reais de ativação.

## Progressão

Sete camadas com 0, 1, 2, 4, 8, 12 e 16 pontos investidos. Cada compra custa um ponto. Com um ponto a cada dois níveis, é possível chegar à suprema no nível 34. A rota sugerida passa por 01, 02, 03, 06, 10, 17, 20 e 22 na segunda patente e então 24. Os marcos 10 e 20 são obrigatórios. A suprema exige também uma escolha entre 21, 22 e 23.

### Corpo a corpo · Aço profundo

Impacto, contra-ataque e proteção da dupla.

1. **Avanço de Aço** (ativa) — Dê um passo até o alcance da arma e freie no primeiro alvo.
2. **Pegada de Ferro** (passiva) — O primeiro ataque após uma esquiva custa menos vigor.
3. **Guarda de Travessia** (ativa) — Cubra um aliado próximo até o próximo impacto.
4. **Fluxo de Duas Lâminas** (passiva) — Alternar as mãos acelera a recuperação do segundo golpe.
5. **Corte Giratório** (ativa) — Afaste inimigos ao redor sem deslocar chefes.
6. **Corte Cruzado** (ativa) — Cruze dois golpes que interrompem ataques leves e atingem inimigos lado a lado.
7. **Base de Pedra** (passiva) — Manter a posição contra um impacto reduz a perda de postura.
8. **Grito de Desafio** (ativa) — Desvie para si a atenção de um agressor comum por 2 s.
9. **Ímpeto de Duas Mãos** (passiva) — Acertar com a ponta do arco de uma arma pesada aumenta a quebra de postura.
10. **Martelo da Muralha** (ativa) — Golpeie o chão e rompa a postura em uma faixa frontal. Chefes acumulam desequilíbrio.
11. **Arrancada de Combate** (ativa) — Atravesse uma abertura e saia em guarda.
12. **Treino de Esquiva** (passiva) — Esquiva precisa devolve parte do vigor gasto, uma vez por ataque.
13. **Salto Devastador** (ativa) — Salte para uma célula livre e empurre inimigos menores para fora do centro.
14. **Postura Guardada** (passiva) — O primeiro bloqueio depois de parar recebe estabilidade extra.
15. **Sentença do Pomo** (ativa) — Golpeie o chão e atordoe em cone. Alvos vulneráveis sofrem uma segunda onda.
16. **Investida Quebra-Guarda** (ativa) — Atravesse a primeira defesa e detenha-se diante da segunda.
17. **Ritmo de Batalha** (passiva) — Três acertos alternados preparam uma recuperação curta no golpe seguinte.
18. **Segundo Ímpeto** (ativa) — Após acertar, encadeie outra técnica sem a recuperação da primeira. Não reinicia recargas.
19. **Sangue Frio** (passiva) — Uma aparada perfeita impede o próximo recuo leve.
20. **Ruptura Sísmica** (ativa) — Quebre o chão em um círculo. A segunda onda derruba inimigos com postura rompida.
21. **Lâminas do Vendaval** (ativa) — Gire duas vezes e arraste inimigos leves para o centro do corte.
22. **Última Guarda** (passiva) — Bloquear com pouca vida protege também o aliado próximo. Uma vez por confronto.
23. **Muralha de Kanthor** (ativa) — Erga uma linha de escudos que absorve uma salva e responde com um empurrão.
24. **Voto do Aço Profundo** (ativa) — Por 8 s, Kanthor converte aparadas em proteção ou Kaand converte quebras em golpes extras. Escolha um voto no descanso.

### À distância · Três Luas

Marcas, precisão e salvas sobre vários alvos.

1. **Presa Marcada** (ativa) — Marque um alvo visível por 8 s. O próximo disparo mostra o ponto de entrada.
2. **Mira Longa** (passiva) — A mira estabiliza mais cedo se o arqueiro não se mover.
3. **Disparo Carregado** (ativa) — Segure para aumentar a penetração e solte antes de perder firmeza.
4. **Encaixe Rápido** (passiva) — Após atingir uma marca, a próxima preparação de flecha é mais curta.
5. **Tiro Triplo** (ativa) — Abra um leque que só atinge cada inimigo uma vez.
6. **Flecha Sangrante** (ativa) — Aplique uma ferida que reage ao deslocamento do alvo.
7. **Mão Firme** (passiva) — Tomar um golpe leve mantém parte da carga da mira.
8. **Linha Perfurante** (ativa) — Perfure até três inimigos alinhados, com dano decrescente.
9. **Passos de Caça** (passiva) — Caminhar lateralmente com a mira erguida custa menos vigor.
10. **Chuva da Lua Nova** (ativa) — Cubra uma área com duas salvas. A segunda segue a presa marcada dentro da zona.
11. **Tiro de Recuo** (ativa) — Salte um passo para trás e dispare ao aterrissar.
12. **Olho de Trilheiro** (passiva) — A marca persiste por mais tempo ao perder visão, sem permitir tiro por paredes.
13. **Pino da Caçada** (ativa) — Prenda um inimigo leve ao chão. Grandes sofrem lentidão.
14. **Afinação de Projétil** (passiva) — A primeira colisão reduz menos o dano de tiros perfurantes.
15. **Flecha de Sino** (ativa) — Atraia patrulhas com uma onda sonora. A segunda onda rompe a concentração.
16. **Ricochete Lunar** (ativa) — Escolha uma superfície e faça um disparo com um único desvio visível.
17. **Foco da Águia** (passiva) — Acertar a marca sem sofrer dano recupera parte da precisão.
18. **Eclipse de Caça** (ativa) — Consuma uma marca para atingir três ângulos da mesma presa e espalhar marcas menores.
19. **Contagem de Penas** (passiva) — O último tiro de uma série retorna parte do vigor se atingir uma presa.
20. **Constelação de Flechas** (ativa) — Dispare em cinco direções. Cada presa marcada recebe um segundo disparo.
21. **Flecha Solar** (ativa) — Um tiro atravessa a fileira e explode ao atingir o último inimigo.
22. **Caça em Dupla** (passiva) — Acertos do aliado mantêm a marca por mais tempo.
23. **Órbita Lunar** (ativa) — Três flechas orbitam o arqueiro e atingem quem se aproxima.
24. **Caçada das Três Luas** (ativa) — Durante 8 s, três disparos contra a presa deixam ecos. O terceiro reúne os ecos em um impacto e transfere a marca se ela cair.

### Magia · Cólera dos elementos

Explosões, terreno hostil e reações elementais.

1. **Fagulha Ígnea** (ativa) — Acenda um foco de calor no primeiro alvo atingido.
2. **Fio Arcano** (passiva) — Alternar elementos reduz o custo da próxima magia básica.
3. **Laço de Gelo** (ativa) — Prenda pés de inimigos leves e freie os maiores.
4. **Poço de Mana** (passiva) — Fora de perigo, a primeira pausa de canalização restaura mana.
5. **Bola de Fogo** (ativa) — Lance uma esfera que explode no ponto escolhido. Incendeia breu e converte gelo em vapor.
6. **Guarda Elemental** (ativa) — Erga um escudo do último elemento usado por 3 s.
7. **Canalização Rápida** (passiva) — Depois de dissipar um efeito, reduza o preparo do próximo feitiço.
8. **Rajada Gélida** (ativa) — Projete uma onda fria que desacelera a frente inimiga.
9. **Domínio do Raio Arcano** (passiva) — Acertos consecutivos com o raio estabilizam seu custo.
10. **Corrente Relâmpago** (ativa) — Salte por até quatro alvos. Superfícies molhadas ampliam um salto, sem repetir alvos.
11. **Poça de Veneno** (ativa) — Cubra o chão por 6 s. Inimigos na poça sofrem dano a cada segundo. Raízes prolongam a exposição.
12. **Escultura Arcana** (passiva) — Áreas persistentes deixam uma pequena passagem de saída ao aliado.
13. **Sigilos Lentificantes** (ativa) — Coloque duas runas que formam uma faixa de lentidão.
14. **Memória do Gelo** (passiva) — O degelo prolonga o estado molhado, sem repetir imobilização.
15. **Sopro de Anya** (ativa) — Consuma um foco elemental para curar o herói ou seu aliado ferido.
16. **Passagem de Cinza** (ativa) — Desloque-se para uma posição visível e deixe uma brasa no ponto de saída.
17. **Vontade Ancorada** (passiva) — O primeiro dano leve não quebra a concentração.
18. **Tempestade de Raios** (ativa) — Raios sucessivos atingem a área marcada, priorizando alvos molhados.
19. **Equilíbrio Térmico** (passiva) — Uma reação entre opostos devolve mana uma vez por alvo.
20. **Vórtice Arcano** (ativa) — Puxe inimigos leves para uma espiral e detone o centro. Chefes perdem postura.
21. **Mísseis Arcanos** (ativa) — Dardos perseguem uma presa. Cada acerto abala a concentração.
22. **Condutor de Mana** (passiva) — Acertar três alvos distintos com um feitiço devolve parte da mana.
23. **Muralha de Gelo** (ativa) — Erga uma barreira transversal por 4 s. Ao quebrar, lança estilhaços.
24. **Chuva de Meteoros** (ativa) — Invoque uma chuva de meteoros sobre o círculo. Cada queda explode, deixa brasas e abala a postura dos inimigos.

### Sobrevivência · Trilha de Telisandra

Armadilhas, resgate e domínio do terreno.

1. **Instinto de Sobrevivência** (ativa) — Leia pegadas, perigos e um abrigo próximo no chão explorado.
2. **Pulmões da Caverna** (passiva) — Reduza a perda de vigor em corredores hostis.
3. **Isca de Pólen** (ativa) — Atraia uma patrulha e solte pólen que adormece os inimigos leves.
4. **Pele Dura** (passiva) — O primeiro contato com espinhos causa menos dano.
5. **Bálsamo de Campo** (ativa) — Gaste uma bandagem para estancar sangramento e curar em uma área curta.
6. **Sinal de Retirada** (ativa) — Chame o companheiro e ganhe um breve impulso de fuga.
7. **Passo Seguro** (passiva) — Pisos instáveis demoram mais para punir o primeiro passo.
8. **Laço de Raízes** (ativa) — Prepare uma única armadilha vegetal que prende o primeiro perseguidor.
9. **Rações Curtas** (passiva) — O primeiro alimento após um combate prolongado sustenta por mais tempo.
10. **Campo Seguro** (ativa) — Monte uma área sustentada que corta o primeiro efeito de terreno e acelera recuperação fora de combate.
11. **Passo na Névoa** (ativa) — Escape de um cerco com uma esquiva que encobre a saída por 1 s.
12. **Hábito do Frio** (passiva) — Recupere velocidade mais cedo ao sair do gelo.
13. **Unguento Antídoto** (ativa) — Gaste um preparado para limpar veneno e deixar imunidade breve à reaplicação.
14. **Têmpera do Calor** (passiva) — O primeiro contato com calor intenso acumula menos exposição.
15. **Facho de Resgate** (ativa) — Ilumine uma rota curta até o aliado ou o último ponto seguro.
16. **Cordão de Vida** (ativa) — Vincule-se ao aliado por 4 s para dividir uma cura. Sozinho, receba a segunda parte depois.
17. **Senso Tóxico** (passiva) — Identifique o limite de gases antes de pisar neles.
18. **Último Fôlego** (ativa) — Ao cair abaixo de 30% de vida, abra uma janela para quebrar a lentidão, recuperar vigor e escapar. Uma vez por encontro.
19. **Recuperação Instintiva** (passiva) — Sair de uma zona hostil com esquiva precisa recupera vigor.
20. **Bosque de Espinhos** (ativa) — Raízes prendem os perseguidores em uma área e ferem quem tenta avançar.
21. **Aurora Vital** (ativa) — Ondas de cura atravessam a dupla. A última remove veneno.
22. **Pacto de Jornada** (passiva) — Resgatar o aliado reduz o custo do próximo kit de emergência.
23. **Olho do Vendaval** (ativa) — Afaste inimigos em volta da dupla e dissipe o gás do terreno.
24. **Sopro de Telisandra** (ativa) — Uma vez por expedição, abra por 10 s uma rota de resgate que limpa a dupla, reduz custos de fuga e protege contra um golpe fatal. Sem ressuscitar.

### Ofício · Forja de Thoren

Engenhos, explosivos e reparos de campo.

1. **Remendo de Campo** (ativa) — Gaste um retalho para restaurar durabilidade e criar um escudo breve.
2. **Mãos Ágeis** (passiva) — A primeira troca de ferramenta depois de colher é mais rápida.
3. **Bomba Improvisada** (ativa) — Consuma uma carga e desestabilize inimigos em uma área pequena.
4. **Olho de Material** (passiva) — Mostre o recurso abundante em um veio já examinado.
5. **Irrigador Portátil** (ativa) — Consuma água e molhe três canteiros contíguos ou um pequeno arco no chão da caverna.
6. **Reparo Incandescente** (ativa) — Restaure uma peça com uma descarga que afasta inimigos próximos.
7. **Mochila Ordenada** (passiva) — A primeira retirada de um consumível após trocar de sala é mais rápida.
8. **Grampo de Aço** (ativa) — Fixe uma armadilha mecânica com uma carga e recolha-a se ainda não disparou.
9. **Cuidado no Reparo** (passiva) — Remendos feitos fora de combate preservam mais durabilidade.
10. **Bigorna de Marcha** (ativa) — Monte uma bancada temporária para reparar a dupla ou reforçar o próximo lote. Requer um kit e materiais.
11. **Frasco de Breu** (ativa) — Cubra o chão com óleo que reduz velocidade e pode ser aceso uma vez.
12. **Foco de Bancada** (passiva) — Um lote sem interrupção conserva o ajuste da ferramenta para a próxima peça.
13. **Estaca Condutora** (ativa) — Crave um condutor que pode receber um salto de raio e descarregar no chão.
14. **Método de Salvamento** (passiva) — Desmontar material comum preserva melhor uma peça, sem duplicar valor.
15. **Selo de Eficiência** (ativa) — Marque uma área de trabalho. A dupla poupa desgaste enquanto permanecer dentro dela.
16. **Tela de Cobre** (ativa) — Monte uma rede que absorve um projétil comum antes de cair.
17. **Acabamento Durável** (passiva) — Equipamento finalizado na bancada ganha durabilidade adicional limitada.
18. **Engenho de Cerco** (ativa) — Converta uma engenhoca montada em três pulsos de ruptura. Consome a montagem e respeita terreno.
19. **Senso de Mercado** (passiva) — Mostre a margem líquida do lote antes de gastar material.
20. **Bateria de Cerco** (ativa) — Monte um morteiro que bombardeia a área em sequência. Consome uma carga.
21. **Minas em Cadeia** (ativa) — Distribua três minas. A primeira explosão dispara as vizinhas em sequência.
22. **Reaproveitamento** (passiva) — Desmontar um engenho intacto recupera parte dos materiais.
23. **Bobina de Thoren** (ativa) — Uma bobina dispara três arcos elétricos próximos. Breu atingido entra em combustão.
24. **Forja Viva de Thoren** (ativa) — Uma vez por dia, escolha entre acabamento excepcional de um lote ou despertar um engenho para proteger a dupla e romper postura. Mesmo uso diário.