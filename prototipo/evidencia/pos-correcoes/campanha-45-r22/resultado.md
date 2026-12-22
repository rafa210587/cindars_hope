# Rodada 22 · combate perto do nível 64

## Campanha principal em Chromium

Foram 45 min e 0,29 s de atividade sequencial em 59,13 minutos de relógio. O ponto de partida veio da rodada 21. Cada etapa entrou pelo marco 60 descoberto anteriormente. O maior andar alcançado por descidas consecutivas foi o 68. A conferência final reabriu o save na cidade com 100 PV, nível 64 e 2.434 XP.

| Etapa | Andar mais fundo | Abates | Derrotas | Poções usadas |
|---|---:|---:|---:|---:|
| Espada | 63 | 39 | 0 | 56 |
| Arco | 68 | 81 | 2 | 36 |
| Magia | 62 | 70 | 5 | 65 |

O personagem ganhou 28.076 XP, perdeu 25.800 XP em sete derrotas e teve ganho líquido de 2.276 XP. A carteira caiu de 31.530 para 23.129 moedas, com 224 lançamentos reconciliados. Na fazenda, a colheita levou o estoque de uvas de três a cinco. Uma conversa e um presente elevaram a amizade de Alaric de três a seis. As 157 poções usadas recuperaram 4.595 PV.

A mediana entre o primeiro dano e a morte foi de 3,14 s para 138 inimigos comuns e de 3,90 s para 20 elites. A campanha produziu cinco lutas de guardião com tempo completo e nenhum minichefe com medição completa. Usar Espinho de Gelo, Fagulha e recuar permitiu vencer o Artífice e voltar à cidade para reabastecer. As etapas usaram incursões e equipamentos diferentes. Para separar o efeito das armas, a próxima comparação precisa manter semente, caminho, armadura e grupo de inimigos iguais. A reação humana ao aviso no celular permanece por medir.

Passaram os 551 testes e a verificação em Chromium de plantio, missão, comércio, combate, recarga de save e dois layouts. Na incursão 126, já com a correção, a terceira fase do Artífice anunciou a sobrecarga por 1,20 s. A consulta externa ao Fable retornou HTTP 429 (`credits_required`).

[Tempo e progressão](resumo-jogabilidade.json) · [Etapas por arma](frentes.json) · [Tempos de combate](resumo-confrontos.json) · [Caixa diário](caixa-diario.md) · [Checkpoint final](partida-final.json) · [Regressões](regressoes.txt)

## Como responder aos golpes

A Besta Rúnica mudava a direção depois de anunciar a investida e ainda acertava duas vezes quando o herói saía 120 px para o lado. No protótipo corrigido, a criatura prepara por 0,9 s, compromete a direção e acerta uma vez. Em Chromium, com o mesmo herói de 90 PV e o mesmo ataque, ficar parado custou 38 PV. Sair pelo flanco, esquivar a tempo ou acertar a guarda frontal preservou a vida. Um relâmpago durante a preparação interrompeu a investida e abriu 0,6 s para atacar. [Ver os três exemplos em vídeo](duelos/besta-runica-em-combate.mp4)

O campeão orc do 64 exige outra leitura. Dar um passo de 54 px deixou o herói dentro da área da pancada e custou 54 PV. Esquivar durante o impacto preservou toda a vida. Já o projétil do sacerdote rúnico causou 6 PV parado e passou ao lado quando o herói se deslocou. As medições usaram cópias controladas do checkpoint. [Condições, alcance e resultados por espécie](duelos/resultado.md)

No andar 68 da campanha principal, a investida atingiu o arqueiro com 37 PV restantes e o derrotou. Repetimos um encontro do andar 64 a partir do mesmo instante de aviso, com seis bestas e outras espécies nas posições da campanha. Parado, o arqueiro perdeu 32 PV na investida e caiu em 3,84 s. Com duas esquivas e uma mudança de direção, percorreu 579 px em 4,14 s e preservou os 61 PV que tinha no início do aviso. As cópias de comparação ficam fora da duração da campanha.

## Guardião do andar 60

Na incursão 122, o arco meteórico tirou os 483 PV do Artífice em sete flechas de 69. Passaram 4,648 s entre o primeiro dano e a morte. A luta revelou que a fase final continuava a invocar sentinelas e omitia a sobrecarga prevista no bestiário.

A repetição com o arco e o andar reconstruído pela mesma semente confirmou a abertura com duas sentinelas, o dobro de resistência a dano de postura na segunda fase e três faixas elétricas anunciadas na terceira. O herói perdeu 19 PV ao ficar na faixa. Entrar no corredor seguro preservou a vida, com 1,5 s para contra-atacar. O arco ainda pode matar o guardião antes que a última descarga se complete. [Captura da sobrecarga](duelos/artifice-faixas.webp) · [Condições de reconstrução e duelos](duelos/resultado.md)

## Mercado e Caravana

A loja agora informa a falta de espaço antes de confirmar a compra. Em Chromium com tela de 412 × 840, tentar comprar a armadura com mochila cheia preservou 31.530 moedas e o estoque. Depois de liberar espaço, comprar, equipar e reabrir o jogo preservou o equipamento. A poção de 40 moedas curou 35 PV com meia vida, 10 PV perto do máximo e foi preservada com vida cheia. [Compras, cura e proteção](economia/resultado.md)

Em outra cópia, o personagem saiu do andar 46, despachou mercadorias na fazenda e dormiu três noites. Venceu as duas emboscadas da Caravana e recebeu 60 moedas e 80 XP uma vez. A remessa da fazenda rendeu 1.160 moedas em separado. O personagem de nível 64 perdeu só 2 PV durante a escolta; os adversários do evento estavam nos níveis 35 e 36. [Percurso, captura e conferência da entrega](festival/resultado.md)
