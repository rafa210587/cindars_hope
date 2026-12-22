# Rodada 26 · Andar 92, defesa e provisões

Foram 45 min e 0,369 s de jogo ativo sequencial no Chromium, em 54,76 minutos de relógio. A espada usou o marco 85 e percorreu os cinco lances até o 90. Depois de derrotar um Arauto de vida cheia, o arqueiro desceu as escadas do 90 para o 91 e do 91 para o 92. Um checkpoint separado conserva a primeira chegada ao 91 com 116 PV e o arco meteórico equipado. [Primeira entrada no 91](checkpoint-primeiro-91.json)

| Frente de 15 minutos | Abates | Derrotas | Poções | XP ganho | XP perdido |
|---|---:|---:|---:|---:|---:|
| Espada | 64 | 0 | 54 | 34.254 | 0 |
| Arco | 35 | 1 | 58 | 31.250 | 29.547 |
| Cajado | 62 | 6 | 87 | 34.720 | 48.128 |

O personagem alcançou o nível 67 e investiu o ponto em Inteligência, que passou de 15 para 16. Os sete recibos de derrota reconciliaram os 77.675 XP perdidos. As 199 poções recuperaram 8.819 PV. Em 93 ocasiões a dose seguinte veio menos de quatro segundos depois no mesmo piso. Houve 221 guardas direcionadas, com 52 impactos mitigados e outros 25 registrados sem perda de vida durante a guarda. [Etapas](frentes.json) · [Defesa e consumo](defesa-e-consumo.json)

## O que venceu no combate

O primeiro Arauto do 90 preservou a vida durante três retiradas da espada para reabastecer e durante a troca de arma. O arco completou os 107 PV restantes. Na incursão 153 o arqueiro derrubou outro Arauto, desde 743 PV, em 30,16 s e 22 impactos contínuos. Em 104 confrontos contínuos observados desde a vida cheia, o intervalo mediano entre primeiro dano e abate foi de 9,14 s, com percentil 90 de 41,26 s. [Confrontos](resumo-confrontos.json)

O cavaleiro Ninrorin conseguia acertar com o montante mesmo depois de o jogador passar para trás dele ou recuar para 64 px. O combo agora tem dois cortes dentro de um arco frontal de 35,2 px. Na cópia da campanha, parado, o jogador sofreu 39 + 17 PV. Recuando durante o aviso, manteve os 82 PV. A corrupção vem com o segundo corte. [Vídeo](montante/combo-do-montante.mp4) · [Comparação de posição, defesa e tempo](montante/resultado.md)

No 70, a espada voltou a vencer em cerca de quatro segundos nas três sementes ensaiadas. Entre 12 duelos houve sete vitórias, três derrotas e dois duplos KOs. As vitórias rápidas em contato deixaram o jogador com 6 a 23 PV. Corrigimos uma espera de até oito segundos que podia impedir o guardião ainda vivo de iniciar o chamado dos filhotes ao passar da segunda para a terceira fase. Um golpe fatal durante a preparação ainda interrompe a chamada. A ninhada encontrou dois lugares livres em 134 resoluções. [Duelos e ocupação das salas](duelos/resultado.md)

No mesmo checkpoint do 80, permanecer parado conjurando levou à derrota em 8–10 s sem cura, 17–19 s com duas poções e 81–86 s com doze. Cada par usou a mesma ficha e o mesmo grupo. A pilha de poções agora exibe a quantidade e fica desabilitada ao esgotar. [Ensaios e capturas da barra no celular](provisoes/resultado.md)

## Economia, relações e save

A fortuna passou de 140.962 para 263.513 moedas, contando o ouro nos restos do último KO. As 785 escamas e os 1.093 couros já presentes antes da rodada renderam 126.295. Descontados esses lotes, o saldo variou −3.744, antes da taxa de recuperação. Os 258 lançamentos fecharam. A amizade de Alaric passou de 15 para 18 após conversa e presente de uva. [Caixa diário](caixa-diario.md)

Uma cópia do save caminhou pelo Festival das Luas até o pagamento. A Fonte de Anya passou a constar nos destinos da fazenda. Após ouvir os três ecos à noite, o personagem recebeu 50 moedas e 90 XP uma única vez. O bolo e o amuleto sobreviveram à recarga, e o bolo pôde ser consumido. [Percurso do festival](evento/resultado.md)

O último KO aconteceu no andar 90. O save oficial reabriu com o personagem vivo na cidade, nível 67, 150 PV, 180 de mana, carteira vazia e o cajado, os trajes e as 263.513 moedas nos restos. O hash SHA-256 é `4eb8bd6af922395c8d2283bc00a07291aab0e8ab51466ff881066418a071212f`. [Restauração](reabertura-atributos.json) · [Save oficial](partida-final.json)

Uma cópia do save final confirmou a recuperação na Fonte mesmo com a carteira vazia. Anya cobrou 30 moedas dos restos, devolveu 263.483 à carteira e reequipou cajado, roupa, anel e amuleto. O resgate persistiu ao reabrir a cópia. [Recibo da Fonte](resgate/resultado.json)

A suíte passou em 579 testes, e o smoke geral do Chromium passou em quatro ambientes e duas resoluções. A tentativa de revisão no Fable 5.2 retornou HTTP 429, `credits_required`. O efeito do limite de poções ainda precisa ser medido com o mago se reposicionando nas mesmas condições. A campanha sequencial desta rodada terminou antes de percorrer os andares 93–100. [Regressões](regressoes.txt)
