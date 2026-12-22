# Rodada 28 · defesa, retirada e cura

A campanha sequencial jogou 45 min e 0,210 s ativos no Chromium, em 62,08 minutos de relógio. Retomou o save do 101, voltou à superfície e testou incursões a partir do marco 95. Na expedição 161, a espada percorreu as escadas do 95 ao 100. Mais tarde o cajado recuou ao 90 e venceu o Arauto, com 26 impactos registrados e interrupção para reabastecer. O primeiro acesso ao 101 pertence à rodada anterior.

| Arma principal | Abates creditados | Derrotas | Poções usadas | XP ganho | XP perdido |
|---|---:|---:|---:|---:|---:|
| Espada | 73 | 6 | 28 | 44.126 | 52.843 |
| Arco | 22 | 7 | 34 | 13.372 | 22.926 |
| Cajado | 44 | 10 | 42 | 29.312 | 10.770 |

O personagem terminou no nível 70 com apenas 271 XP líquidos. A carteira passou de 255.740 para 252.789 moedas. O save final reabriu no andar 90, na expedição 182, com 150/150 PV, 18.542 XP e o cajado meteórico. O checkpoint da chegada ao 100 também reabriu. [Etapas por arma](frentes.json) · [Tempos de combate](resumo-confrontos.json) · [Caixa](caixa-diario.md) · [Reabertura](reabertura-atributos.json) · [Save final](partida-final.json)

## O que muda quando o jogador espera para curar

Das 45 decisões explícitas de retirada sob pressão, 20 levaram o herói até a superfície, 22 terminaram em KO e três foram interrompidas por um checkpoint técnico. O menor intervalo contínuo entre doses no mesmo piso e sessão foi 8,528 s. [Retiradas e impactos](retiradas-e-impactos.json)

O piloto esperou pelo menos 8,5 s entre doses, tentou curar com a vida baixa e fez retiradas para repor o estoque. Nas três frentes consumiu 104 doses. Houve 23 derrotas. Na rodada anterior, com 201 doses e cura livre, houve zero. A comparação de campanha mistura formações diferentes, mudanças na rota e refinamentos de tática. Na primeira queda, por exemplo, a espada ainda usava a veste do mago e estava sem escudo.

Para isolar o intervalo, quatro sequências de movimento e ataque foram repetidas no Chromium com a mesma maga, o mesmo guardião do 80 e as mesmas doze poções. Quatro segundos entre doses encurtaram uma luta e oito segundos encurtaram três. Com movimento e ataques espaçados, a maga sobreviveu 202,95 s nas três condições. Todos esses duelos terminaram em derrota. Essa é uma medida de sobrevivência de quatro sequências em uma formação. [Tabela dos duelos e replays](cura/ensaio.md)

O jogo permite duas doses com a mochila aberta e o combate pausado. Na prova do 100, o herói passou de 61 para 114 e depois para 150 PV em dois comandos, consumindo duas unidades. O catálogo especifica recarga interna para o draught de vigor. Nenhum intervalo obrigatório foi introduzido para vida ou mana. No caminho de consumo que examinamos no código Unity, as quatro poções de vida e mana ainda precisam de validação de paridade dos efeitos em Play Mode. [Ensaio de inventário, HUD e catálogo](provisoes/resultado.md)

## Correções jogáveis

- No 95, o shambler acertou 143 ms antes da volta de um montante. Corrigimos a reserva do segundo contato anunciado. No mesmo cenário controlado, o espaçamento entre atacantes passou de zero para 600 ms com atualização a cada 150 ms. Os três golpes conservaram o dano. Caminhar durante o aviso preservou os 82 PV nessa montagem. [Queda e reprodução](bando95/resultado.md)
- A Blackstone Wyvern agora mira o pouso e envenena com o ferrão. O Draconic Void Wyrm prepara um feixe direcional de corrupção. Na comparação do 98 e do 100, receber os ataques parado custou 33 e 37 PV de impacto. Caminhar lateralmente evitou ambos. A campanha também registrou impacto de 10 PV do ferrão com guarda. [Vídeo curto](wyvern-e-sopro.mp4) · [Ataques e método](ataques.md)
- A receita do manto arcano funcionou de ponta a ponta. Na cópia da campanha, dez lãs renderam cinco tecidos e uma peça. A mochila antecipou a queda de 11 para 5 de proteção ao trocar a veste meteórica pelo manto. O botão agora usa o mesmo nome localizado do seletor nos dois idiomas. A peça adicionou 5 de proteção e 1% de resistência física em relação ao personagem sem armadura. [Fabricação e comparação](tunica/resultado.md)

Na campanha principal, o personagem colheu uvas, conversou com Alaric, pescou no cais, liberou a vaga da cozinha, grelhou o peixe e o comeu. A saciedade passou de 69,48 para 100.

Passaram 588 testes automatizados e a validação geral em Chromium em quatro ambientes e duas resoluções. O Claude Fable 5.2 retornou HTTP 429, `credits_required`, ao receber a consulta com métricas agregadas. Faltam uma comparação de vitória entre jogadores em mais de uma semente e uma medição em aparelho físico antes de escolher um intervalo global de cura. [Regressões](regressoes.txt)
