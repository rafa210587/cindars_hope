# Rodada 30 · desafio, progressão e economia

Foram 45 min e 0,081 s ativos sequenciais no Chromium, com uma janela de 15 minutos por arma. A rodada começou na fazenda, com andar 96 registrado no checkpoint anterior. O percurso principal chegou ao 96. Os ensaios paralelos de toque, duelos isolados, cultivo e venda estão fora desse relógio.

| Arma | Andares de combate | Abates | Poções usadas | XP bruto | Derrotas |
|---|---|---:|---:|---:|---:|
| Espada de aço | 90–93 | 74 | 30 | 35.328 | 0 |
| Arco meteórico | 95–96 | 7 | 61 | 1.000 | 0 |
| Cajado meteórico | 85, 95–96 | 41 | 76 | 21.744 | 1 |

No 96, o arco encontrou seis a oito hostis próximos e precisou de seis retiradas consecutivas. A tática de atirar e recuar produziu abates, mas o arco não chegou ao 97. No 85, três criaturas acertaram o mago nos dois segundos finais. A derrota removeu 31.003 XP. Entre as 71 decisões de retirada, a campanha registrou 70 chegadas com vida à superfície. A recuperação frequente e o uso de 167 poções merecem uma comparação com equipamentos, grupos e andares idênticos. As armas enfrentaram composições diferentes. A campanha carregou o Talho corrigido aos 15min09,806s e a comparação controlada validou sua nova letalidade. Cinco Rasgos de Fase na campanha causaram 28 a 41 PV. Dos 122 abates, 35 duelos completos entraram na distribuição de duração, com mediana de 8,39 s e percentil 90 de 16,94 s. Não houve duelo elegível de chefe.

O personagem subiu do nível 71 ao 72. Inteligência passou de 20 a 21, dano mágico exibido de 42 a 43 e Flecha Sangrante da patente 2 à 3. O save final reabriu na caverna, incursão 183, andar 85, com 130 PV e 20.364 XP. As 192 movimentações de carteira reconciliaram de 245.240 a 239.583 ouro. [Comparação por arma](frentes.json) · [Carteira](resumo-financeiro.json) · [Reabertura](reabertura-atributos.json) · [Duração dos duelos](resumo-confrontos.json)

## Golpes e controles

No andar 91, repetimos cinco respostas ao Talho Corrompido com o mesmo personagem de 137 PV, a mesma armadura e o mesmo escudo. Antes, ficar parado, defender, recuar e circular pelas costas custavam 1 PV cada. O golpe agora anuncia e atinge o mesmo semicírculo frontal de 70,4 px, com preparação de 0,8 s. Tomar o golpe em cheio custou 49 PV, defender pela frente custou 14 PV, e sair do arco a tempo, por esquiva, recuo ou flanco, evitou o impacto e a corrupção. [Medições anteriores](talho/antes.json) · [Medições atuais](talho/depois.json)

No andar 92, o Rasgo de Fase anuncia a investida por 0,9 s e silencia por dois segundos quando acerta. No ensaio de navegador o impacto causou 28 PV. O passo lateral evitou o impacto e preservou o acesso às habilidades. As duas tomadas começaram com veneno pré-existente, que custou mais 2 PV em ambas. Magia e habilidades ativas ficam indisponíveis durante o silêncio. Ataque básico e deslocamento continuam acessíveis. [Vídeo comparativo](rasgo/rasgo-de-fase.mp4) · [Eventos do duelo](rasgo/navegador.json)

Oito repetições no corredor do andar 100 compararam teclado e dois toques simultâneos, em retrato e paisagem. Com o pouso livre, a esquiva avançou 51,3 px por 6 de vigor. Com o pouso ocupado, as duas entradas terminaram a cerca de 0,1 px uma da outra. O toque foi emulado no Chromium. [Medições de toque](toque/resultado.md)

## Fazenda e cidade

Uma semente de 6 ouro rendeu duas cenouras em quatro dias. O personagem usou ambas e uma medida de água para produzir um ensopado. A mesma porção rendeu 1 ouro antes da correção e 35 depois, deixando 29 ouro após a semente. Vender as duas cenouras cruas valeria 28, de modo que cozinhar agregou 7 ouro. Conferimos também os valores de quatro outros pratos afetados pela exportação com preço zero. [Colheita, cozinha e venda](fazenda/resultado.md)

Abrir a cidade pelo arquivo local podia interromper o desenho assim que a cascata tentava ler a arte no canvas. A reprodução pelas frentes de campanha e fazenda antecedeu a correção. No reteste, o mercado abriu nos dois modos. Por arquivo local, 309 quadros foram concluídos com a animação alternativa. Por HTTP local, foram 307 quadros e 364 composições da textura animada completa. [Prova do moinho ao mercado](cascata/resultado.md)

## Validação

598 testes automatizados passaram. O teste integrado do Chromium cobriu plantio, missão, venda, compra, combate, recarga, quatro ambientes e dois layouts. A suíte automatizada também passou depois da correção do Talho. A consulta com os agregados autorizados ao Fable 5.2 retornou HTTP 429 com código `credits_required`. Revisão externa pendente. [Regressões](regressoes.txt)
