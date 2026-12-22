# Minichefes, recompensa e reação ao sinal

Duas cópias de partidas da campanha chegaram aos seus marcos de viagem já descobertos pelo mapa e caminharam até o minichefe. O navegador recebeu cliques na cena e comandos de ataque, magia e guarda. A leitura do estado orientou o percurso. Os outros habitantes continuaram ativos e o tempo das duas cópias ficou fora da campanha principal.

| Encontro, nível e equipamento | Do primeiro dano à queda | Ações principais liberadas | PV do jogador, da entrada ao abate | Recompensa no instante do abate |
|---|---:|---:|---:|---|
| Matriarca, andar 55, nível 32, espada de aço + barreira | 4,19 s | 2, garra e salto | 100 → 97 | 210 XP e um tendão |
| Senhor da Guerra, andar 80, nível 50, arco básico + espinho de gelo | 1,06 s | 1, investida | 86 → 58 | 400 XP e um minério de ferro |

Cada minichefe começou com vida cheia e foi o único abate no intervalo em que o contador da espécie aumentou. Descontou-se também a flecha disparada no golpe final contra o Orc. A opção Salvar agora e a reabertura de cada partida conservaram a morte, a contagem e o XP. Os PV da tabela incluem toda a pressão da sala. [Matriarca](matriarca.json) · [Orc](orc.json)

O Orc morria em 0,46 s enquanto dez inimigos mais próximos o mantinham fora do grupo de IA que age a cada passo. Ele também só iniciava a investida canônica depois de alcançar distância de contato. Confirmamos a primeira falha isolando o Orc e repetindo na mesma posição com nove escoltas. Agora cada preparação iniciada tem prioridade, seguida pelos guardiões, pelos minichefes e pelos demais oponentes visíveis. Repetimos o passo com as nove escoltas prontas a atacar. Na campanha, o Orc teve tempo para avisar e concluir uma investida. A Matriarca, que antes só tinha completado a garra, conseguiu concluir também o salto. Ambos ainda caíram rápido nessa composição. [Antes, com arco](orc-antes.json) · [Antes, com espada](matriarca-antes.json) · [Regressões antes](regressoes-antes.txt) · [12 regressões depois](regressoes-depois.txt)

O Orc passou a selecionar a investida dentro do alcance autorado do movimento. A mira permanece na posição indicada. Numa aproximação separada, o Orc começou a 165 px do herói, e o jogador andou para o lado e apertou Espaço. Saiu com os mesmos 85 PV, a 122 px do Orc, enquanto o erro abriu uma janela de 3,5 s para contra-atacar. [Esquiva no navegador](orc-esquiva.json)

Após corrigir também o saque de minichefes, repeti o andar 80 a partir do checkpoint da R9. O golpe final entregou **400 XP, um minério de ferro e duas essências do vazio**. A mochila passou de 30 para 32 essências. A reabertura conservou as 32 e o Orc derrotado. [Entrega e persistência](orc-essencias-combate.json) · [Cena ao final](orc-essencias-combate-final.webp)

## Executar

Abaixo de 30% de vida, o corte de contato do Senhor da Guerra avisa o jogador pela postura e pelo brilho vermelho na lâmina e no corpo. O bônus de dano bruto exige que o jogador esteja abaixo do limiar tanto no aviso quanto na liberação. Curar-se durante a preparação remove o bônus. Uma queda tardia de vida durante um corte comum preserva o dano anunciado.

O checkpoint para este par saiu de uma aproximação real no andar 80. O jogador chegou a 21 PV, abriu as opções e gravou a partida. Em cada repetição o jogador equipou a Barreira Arcana pela interface e a conjurou. O aviso ocorreu com 20 PV. Durante a preparação, o bando reduziu a vida a 13. Em uma tentativa o corte completou, consumiu os 13 PV restantes e derrubou o personagem. Na cópia idêntica a esquiva defletiu o corte, que causou zero, e o personagem ficou vivo com 13 PV. [Animação no navegador](executar-em-combate.webp) · [Captura do aviso](orc-executar-barreira-sinal.webp) · [Golpe recebido](orc-executar-barreira.json) · [Esquiva do corte](orc-executar-barreira-esquiva.json)

A comparação inicial identificou lacunas na tempestade de cinzas e nas essências. Os testes seguintes confirmaram o mergulho, a tempestade e a entrega das essências. O cutelo único, a pena da Matriarca e a travessia de colunas pelo Orc continuam pendentes de autoria. [Matriarca após os ajustes](matriarca.md) · [Saques por família](../essencias/resultado.md)
