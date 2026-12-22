# Segunda rodada de campanhas e correções

Os percursos de espada, arco e magia começaram na tela inicial do protótipo web, em perfis vazios do Chromium. Os controles foram automatizados. Sementes, armas e alvos diferiram entre partidas. Use os resultados para verificar aquisição, custo, progressão e persistência de cada estilo.

| Campanha | Resultado | Registro |
|---|---|---|
| Espada | Oito abates levaram ao nível 2. O dano leve bruto passou de 22 para 23 ao subir de nível e para 24 ao gastar o ponto em Pegada de Ferro. O nono abate, a arma e o talento permaneceram após recarregar. | [Partida](campanha-espada-organica.json) |
| Arco | O jogador preparou a terra, comprou o arco e dois feixes na cidade por 75 moedas e chegou à caverna com 20 flechas. Um disparo derrotou um goblin, deixou 19 flechas e rendeu 13 XP. | [Partida](campanha-arco-organico.json) |
| Magia | Projétil Arcano consumiu oito de mana. Uma segunda entrada durante a recarga preservou o saldo. Sete disparos derrotaram um rato de pedra. A recarga da página preservou os 13 XP e dormir recuperou a mana. Corrigido o foco de teclado preso no inspetor fechado do mapa. | [Partida](campanha-magia-organica.json) |

## Problemas reproduzidos e retestados

- **Save entre abas.** Abrir o título antes de outra aba criar a campanha permitia substituir o saldo de 235 pelas 100 moedas iniciais. O botão de início agora lê a revisão atual. Um escritor antigo também continua impedido de sobrescrever uma revisão mais recente após salvar no slot de teste.
- **Armazenamento temporariamente indisponível.** Viajar para a cidade com a gravação bloqueada e retornar ao título podia descartar a viagem quando o disco voltava. O protótipo mantém a campanha pendente em memória, tenta gravar novamente e verifica a revisão antes de aceitar a escrita.
- **Diário.** Guardar uma anotação apagava as observações que outra aba registrara desde a abertura do painel. A gravação relê os registros atuais. No Chromium, duas novas observações simultâneas foram preservadas junto com as duas anteriores. [Teste com duas abas](../../testes/duas-abas.cjs)
- **Árvores.** Mochila Ordenada permite reservar pilhas e guardar o conjunto de seis atalhos. Os dois nós aposentados pela spec Fable 70 saíram do catálogo e os pontos antigos voltam uma única vez. A bancada comprou 66 de 66 nós. [Matriz de habilidades](../playtest-integral/habilidades-reteste.csv)
- **Serviços.** Cada um dos 23 serviços teve o efeito medido pelo motor em estados de acesso preparados. Entre as correções estão a patrulha de Alaric em andar sem armadilha, a têmpera cobrada em arma íntegra e a recompra lucrativa de Renko e Ozzra. [Matriz por serviço](servicos-dos-moradores.md)
- **Eventos.** Caravana exige duas emboscadas e Torneio exige três duelos. Fuga, derrota e mortes fora do evento preservam a expedição e o contador. A primeira bateria isolou cada encontro e verificou retomada e vitória no Chromium. [Duelo retomado no portão](torneio-portao.webp)

O Fable revisou os resultados informados e pediu verificar como o jogador chega a um serviço, a um confronto de festival e a um talento final desde uma campanha vazia. [Parecer](fable-rodada-2.json)

## Contraprovas desde a tela inicial

- **Caravana.** O jogador dormiu vinte noites na fazenda, inscreveu-se na praça no dia 21, viajou até a carga, recarregou a primeira emboscada e venceu os dois combates. Voltou à praça e recebeu 60 moedas, chegou ao nível 2 e terminou com 100 PV. A caminhada expôs um erro no mapa que enviava o jogador de volta à barraca. As paradas da carga agora aparecem como destinos próprios. A partida confirma que o evento é concluível. A dificuldade continua sem uma amostra representativa. [Percurso](caravana-organica.json) · [Entrega na praça](caravana-organica-entrega.webp)
- **Pip.** Duas campanhas chegaram à remessa expressa pelos três pedidos do próprio NPC. Na segunda, o jogador terminou os pedidos no dia 3, usou a remessa e recarregou: as 523 moedas, a mochila, o serviço e a caixa esvaziada persistiram. Os pedidos agora indicam os endereços de busca e os itens que sustentam missões ou serviços ficam protegidos contra venda acidental. [Percurso](campanha-pip-organica.json)
- **Ritmo de Batalha.** Em 267,7 segundos na semente 1492271417, a rota Combate levava a um ponto fixo e a campanha continuava com zero XP. Voltamos ao mesmo save depois da correção. A rota encontrou caminho até um Pale Grub, a vitória rendeu 3 XP e o painel de preparação permaneceu disponível separadamente. A interface também passou a exibir corretamente o limite de uma patente dessa afinidade. O talento final exige 26 pontos investidos na árvore e dois pré-requisitos. A compra por campanha orgânica segue sem comprovação. [Tentativa](campanha-talento-final.json) · [Rejogo na mesma semente](rota-combate-mesma-semente.json)

As 69 etapas de missões dos moradores têm bases de recompensa e níveis correspondentes ao C#. Os 419 de ouro dos três pedidos de Pip são um pagamento único. A comparação entre os 23 moradores mostrou que essa é a cadeia com menor recompensa total. A curva foi mantida. [Valores por cadeia](servicos-dos-moradores.md#os-419-de-pip)

Uma revisão de persistência ainda encontrou dois casos adversos. Com a leitura de armazenamento bloqueada desde o título, recuperar a permissão podia gravar uma campanha provisória sobre uma existente. Durante uma gravação do diário, a confirmação podia apagar o rascunho da nota seguinte. A regressão em duas abas agora cobre ambos, além de notas concorrentes e quota de escrita. A passagem de hora que mostrava 09h60 no HUD também foi corrigida. [Teste integrado](../../testes/duas-abas.cjs)

O Fable revisou o resultado das contraprovas. Uma cadeia social foi alcançada organicamente, e as outras 22 tiveram seus serviços exercitados em estados preparados. O Torneio foi testado com o calendário preparado. O teste de controles em celular usou emulação de retrato e paisagem no Chromium. [Parecer final](fable-fechamento-rodada-2.json) · [Saída da suíte](regressoes-rodada-2.txt) · [Circuito de navegador](circuito-rodada-2.txt)
